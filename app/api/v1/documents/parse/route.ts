import { NextRequest, NextResponse } from "next/server";
import {
  chatWithSarvam,
  getDocumentJobResults,
  getDocumentJobStatus,
  SarvamApiError,
  SarvamConfigError,
  submitDocumentParseJob,
} from "@/lib/sarvam/client";

interface ExtractedDocumentSummary {
  summary_kn: string;
  summary_en: string;
  document_type: string;
  matched_document_keys: string[];
  profile_fields: {
    district?: string;
    occupation?: string;
    age?: number;
    gender?: string;
    annual_income_inr?: number;
    ration_card_type?: "BPL" | "AAY" | "APL";
    category_tag?: string;
  };
}

function collectTextFromResults(obj: unknown, depth = 0): string[] {
  if (depth > 8 || obj === null || obj === undefined) return [];
  if (typeof obj === "string") {
    const trimmed = obj.trim();
    return trimmed.length > 0 ? [trimmed] : [];
  }
  if (Array.isArray(obj)) {
    return obj.flatMap((item) => collectTextFromResults(item, depth + 1));
  }
  if (typeof obj === "object") {
    const record = obj as Record<string, unknown>;
    const priorityKeys = ["text", "content", "markdown", "value", "blocks", "pages"];
    const lines: string[] = [];
    for (const key of priorityKeys) {
      if (key in record) {
        lines.push(...collectTextFromResults(record[key], depth + 1));
      }
    }
    if (lines.length === 0) {
      for (const val of Object.values(record)) {
        lines.push(...collectTextFromResults(val, depth + 1));
      }
    }
    return lines;
  }
  return [];
}

async function analyzeDocumentText(
  rawText: string
): Promise<ExtractedDocumentSummary> {
  const snippet = rawText.slice(0, 6000);
  const res = await chatWithSarvam([
    {
      role: "system",
      content:
        "You extract structured citizen eligibility details from Indian government documents (ration card, income certificate, caste certificate, aadhaar, land record, or govt notice). Return ONLY valid JSON with keys: summary_kn (1-2 sentences in Kannada), summary_en (1-2 sentences in English), document_type (short string), matched_document_keys (array of matching keys from: [\"ration_card\", \"bpl_aay_ration_card\", \"bpl_card\", \"aadhaar\", \"aadhaar_ekyc\", \"income_certificate\", \"caste_income_rd\", \"rtc_pahani\", \"land_record\", \"fruits_id\", \"bank_passbook\", \"bank_account\", \"birth_certificate\", \"electricity_bill\"]), and profile_fields (optional keys: district, occupation, age, gender, annual_income_inr, ration_card_type [BPL|AAY|APL], category_tag). Omit unknown fields; never guess.",
    },
    {
      role: "user",
      content: `Document text:\n${snippet}`,
    },
  ]);

  const rawContent = res.choices[0]?.message?.content ?? "{}";
  const cleaned = rawContent
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as Partial<ExtractedDocumentSummary>;
    return {
      summary_kn:
        parsed.summary_kn ?? "ದಾಖಲೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಓದಲಾಗಿದೆ.",
      summary_en:
        parsed.summary_en ?? "Document parsed successfully.",
      document_type: parsed.document_type ?? "Government Document",
      matched_document_keys: Array.isArray(parsed.matched_document_keys)
        ? parsed.matched_document_keys
        : [],
      profile_fields: parsed.profile_fields ?? {},
    };
  } catch {
    return {
      summary_kn: "ದಾಖಲೆಯನ್ನು ಓದಲಾಗಿದೆ. ವಿವರಗಳನ್ನು ಕೆಳಗೆ ಪರಿಶೀಲಿಸಿ.",
      summary_en: "Document parsed. Please review the extracted text.",
      document_type: "Government Document",
      matched_document_keys: [],
      profile_fields: {},
    };
  }
}

async function waitForCompletion(jobId: string, maxPolls = 10, delayMs = 1500) {
  for (let i = 0; i < maxPolls; i++) {
    const status = await getDocumentJobStatus(jobId);
    const state = status.job_state;
    if (state === "completed" || state === "partially_completed") {
      return { done: true as const, status };
    }
    if (state === "failed" || state === "rejected") {
      throw new SarvamApiError(
        status.error_message ?? `Document job ${state}.`,
        502
      );
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return { done: false as const };
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof Blob) || file.size === 0) {
      return NextResponse.json(
        { error: "Missing non-empty 'file' in form data." },
        { status: 400 }
      );
    }

    const filename =
      file instanceof File && file.name ? file.name : "document.pdf";
    const job = await submitDocumentParseJob(file, filename);

    const check = await waitForCompletion(job.job_id);
    if (!check.done) {
      return NextResponse.json({
        status: "processing",
        job_id: job.job_id,
      });
    }

    const results = await getDocumentJobResults(job.job_id);
    const extractedText = collectTextFromResults(results).join("\n").trim();
    const analysis = extractedText
      ? await analyzeDocumentText(extractedText)
      : {
          summary_kn: "ದಾಖಲೆಯಲ್ಲಿ ಪಠ್ಯ ಕಂಡುಬಂದಿಲ್ಲ.",
          summary_en: "No readable text found in document.",
          document_type: "Unknown",
          matched_document_keys: [],
          profile_fields: {},
        };

    return NextResponse.json({
      status: "completed",
      job_id: job.job_id,
      extracted_text_preview: extractedText.slice(0, 800),
      ...analysis,
    });
  } catch (err) {
    if (err instanceof SarvamConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (err instanceof SarvamApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unexpected error during document parsing." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get("jobId");
  if (!jobId) {
    return NextResponse.json(
      { error: "Query parameter 'jobId' is required." },
      { status: 400 }
    );
  }

  try {
    const status = await getDocumentJobStatus(jobId);
    if (
      status.job_state === "failed" ||
      status.job_state === "rejected"
    ) {
      return NextResponse.json(
        {
          status: "failed",
          job_id: jobId,
          error: status.error_message ?? `Job ${status.job_state}`,
        },
        { status: 502 }
      );
    }

    if (
      status.job_state !== "completed" &&
      status.job_state !== "partially_completed"
    ) {
      return NextResponse.json({
        status: "processing",
        job_id: jobId,
        job_state: status.job_state,
      });
    }

    const results = await getDocumentJobResults(jobId);
    const extractedText = collectTextFromResults(results).join("\n").trim();
    const analysis = extractedText
      ? await analyzeDocumentText(extractedText)
      : {
          summary_kn: "ದಾಖಲೆಯಲ್ಲಿ ಪಠ್ಯ ಕಂಡುಬಂದಿಲ್ಲ.",
          summary_en: "No readable text found in document.",
          document_type: "Unknown",
          matched_document_keys: [],
          profile_fields: {},
        };

    return NextResponse.json({
      status: "completed",
      job_id: jobId,
      extracted_text_preview: extractedText.slice(0, 800),
      ...analysis,
    });
  } catch (err) {
    if (err instanceof SarvamConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (err instanceof SarvamApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unexpected error checking document job." },
      { status: 500 }
    );
  }
}
