import { NextRequest, NextResponse } from "next/server";
import {
  SarvamApiError,
  SarvamConfigError,
  transcribeKannadaAudio,
} from "@/lib/sarvam/client";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");
    const languageCode =
      (formData.get("language_code") as string | null) ?? "kn-IN";

    if (!(audio instanceof Blob) || audio.size === 0) {
      return NextResponse.json(
        { error: "Missing non-empty 'audio' file in form data." },
        { status: 400 }
      );
    }

    const filename =
      audio instanceof File && audio.name ? audio.name : "recording.webm";
    const result = await transcribeKannadaAudio(audio, filename, languageCode);

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof SarvamConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (err instanceof SarvamApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unexpected error during Kannada transcription." },
      { status: 500 }
    );
  }
}
