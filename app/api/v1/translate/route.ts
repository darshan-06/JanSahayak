import { NextRequest, NextResponse } from "next/server";
import {
  SarvamApiError,
  SarvamConfigError,
  translateWithMayura,
} from "@/lib/sarvam/client";

interface TranslateBody {
  input?: string;
  target_language_code?: string;
  source_language_code?: string;
}

export async function POST(request: NextRequest) {
  let body: TranslateBody;
  try {
    body = (await request.json()) as TranslateBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body.input || !body.input.trim()) {
    return NextResponse.json(
      { error: "Field 'input' is required." },
      { status: 400 }
    );
  }

  if (!body.target_language_code) {
    return NextResponse.json(
      { error: "Field 'target_language_code' is required." },
      { status: 400 }
    );
  }

  try {
    const result = await translateWithMayura(
      body.input,
      body.target_language_code,
      body.source_language_code ?? "auto"
    );
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof SarvamConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (err instanceof SarvamApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unexpected error during Mayura translation." },
      { status: 500 }
    );
  }
}
