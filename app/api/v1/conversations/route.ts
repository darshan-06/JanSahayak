import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { ConversationMessage } from "@/types/database";

interface SaveConversationBody {
  session_token?: string;
  language?: string;
  jurisdiction?: string;
  messages?: ConversationMessage[];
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
      messages: [],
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
      messages: [],
    });
  }

  const { data: conv, error } = await supabase
    .from("conversations")
    .select("id, messages, language, jurisdiction, updated_at")
    .eq("citizen_profile_id", profile.id)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    persisted: "supabase",
    conversation_id: conv?.id ?? null,
    messages: conv?.messages ?? [],
  });
}

export async function POST(request: NextRequest) {
  let body: SaveConversationBody;
  try {
    body = (await request.json()) as SaveConversationBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body.session_token) {
    return NextResponse.json(
      { error: "Field 'session_token' is required." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({
      persisted: "local",
      message: "Supabase service role not configured; saved in browser.",
    });
  }

  const { data: profile, error: profErr } = await supabase
    .from("citizen_profiles")
    .upsert(
      {
        session_token: body.session_token,
        preferred_language: body.language ?? "kn-IN",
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

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("citizen_profile_id", profile.id)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    const { error: updErr } = await supabase
      .from("conversations")
      .update({
        messages: body.messages ?? [],
        language: body.language ?? "kn-IN",
        jurisdiction: body.jurisdiction ?? "all",
      })
      .eq("id", existing.id);

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    return NextResponse.json({
      persisted: "supabase",
      conversation_id: existing.id,
    });
  }

  const { data: inserted, error: insErr } = await supabase
    .from("conversations")
    .insert({
      citizen_profile_id: profile.id,
      language: body.language ?? "kn-IN",
      jurisdiction: body.jurisdiction ?? "all",
      messages: body.messages ?? [],
      status: "active",
    })
    .select("id")
    .single();

  if (insErr || !inserted) {
    return NextResponse.json(
      { error: insErr?.message ?? "Failed to save conversation." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    persisted: "supabase",
    conversation_id: inserted.id,
  });
}
