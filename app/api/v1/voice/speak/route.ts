import { NextRequest, NextResponse } from "next/server";
import {
  SarvamApiError,
  SarvamConfigError,
  speakKannadaText,
} from "@/lib/sarvam/client";

interface SpeakBody {
  text?: string;
  language_code?: string;
  speaker?: string;
}

export async function POST(request: NextRequest) {
  let body: SpeakBody;
  try {
    body = (await request.json()) as SpeakBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body.text || !body.text.trim()) {
    return NextResponse.json(
      { error: "Field 'text' is required." },
      { status: 400 }
    );
  }

  try {
    const result = await speakKannadaText(
      body.text,
      body.language_code ?? "kn-IN",
      body.speaker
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
      { error: "Unexpected error during Kannada speech synthesis." },
      { status: 500 }
    );
  }
}
