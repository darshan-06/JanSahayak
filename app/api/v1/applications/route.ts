import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { EligibilityOutcome } from "@/types/database";

interface ChecklistInputItem {
  document_key: string;
  label_kn: string;
  label_en: string;
  is_completed: boolean;
}

interface SaveApplicationBody {
  session_token?: string;
  scheme_id?: string;
  preferred_language?: string;
  jurisdiction?: string;
  eligibility_status?: EligibilityOutcome;
  eligibility_reasons?: string[];
  checklist_items?: ChecklistInputItem[];
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionToken = searchParams.get("sessionToken");

  if (!sessionToken) {
    return NextResponse.json(
      { error: "Query parameter 'sessionToken' is required." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({
      persisted: "local",
      applications: [],
    });
  }

  const { data: profile } = await supabase
    .from("citizen_profiles")
    .select("id")
    .eq("session_token", sessionToken)
    .maybeSingle();

  if (!profile) {
    return NextResponse.json({
      persisted: "supabase",
      applications: [],
    });
  }

  const { data: apps, error } = await supabase
    .from("applications")
    .select(
      `
      id,
      scheme_id,
      eligibility_status,
      preparation_status,
      updated_at,
      application_checklist_items (
        id,
        label_kn,
        label_en,
        is_completed,
        sort_order
      )
    `
    )
    .eq("citizen_profile_id", profile.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    persisted: "supabase",
    applications: apps ?? [],
  });
}

export async function POST(request: NextRequest) {
  let body: SaveApplicationBody;
  try {
    body = (await request.json()) as SaveApplicationBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body.session_token || !body.scheme_id) {
    return NextResponse.json(
      { error: "Fields 'session_token' and 'scheme_id' are required." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({
      persisted: "local",
      message: "Supabase service role not configured; saved locally in browser.",
    });
  }

  // 1. Upsert citizen profile by anonymous session_token
  const { data: profile, error: profErr } = await supabase
    .from("citizen_profiles")
    .upsert(
      {
        session_token: body.session_token,
        preferred_language: body.preferred_language ?? "kn-IN",
        jurisdiction: body.jurisdiction ?? "karnataka",
      },
      { onConflict: "session_token" }
    )
    .select("id")
    .single();

  if (profErr || !profile) {
    return NextResponse.json(
      { error: profErr?.message ?? "Failed to upsert citizen profile." },
      { status: 500 }
    );
  }

  const items = body.checklist_items ?? [];
  const allComplete =
    items.length > 0 && items.every((item) => item.is_completed);

  // 2. Upsert application preparation record
  const { data: appRow, error: appErr } = await supabase
    .from("applications")
    .upsert(
      {
        citizen_profile_id: profile.id,
        scheme_id: body.scheme_id,
        eligibility_status: body.eligibility_status ?? "needs_information",
        eligibility_reasons: body.eligibility_reasons ?? [],
        preparation_status: allComplete ? "ready_to_apply" : "in_progress",
      },
      { onConflict: "citizen_profile_id,scheme_id" }
    )
    .select("id, preparation_status")
    .single();

  if (appErr || !appRow) {
    return NextResponse.json(
      { error: appErr?.message ?? "Failed to save application record." },
      { status: 500 }
    );
  }

  // 3. Sync checklist items
  if (items.length > 0) {
    await supabase
      .from("application_checklist_items")
      .delete()
      .eq("application_id", appRow.id);

    const { error: itemErr } = await supabase
      .from("application_checklist_items")
      .insert(
        items.map((item, idx) => ({
          application_id: appRow.id,
          label_kn: item.label_kn,
          label_en: item.label_en,
          is_completed: item.is_completed,
          sort_order: idx,
        }))
      );

    if (itemErr) {
      return NextResponse.json(
        { error: itemErr.message },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    persisted: "supabase",
    application_id: appRow.id,
    preparation_status: appRow.preparation_status,
  });
}
