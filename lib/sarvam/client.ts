const SARVAM_BASE_URL = "https://api.sarvam.ai";

export class SarvamConfigError extends Error {
  constructor(message = "SARVAM_API_KEY is not configured on the server.") {
    super(message);
    this.name = "SarvamConfigError";
  }
}

export class SarvamApiError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "SarvamApiError";
    this.status = status;
  }
}

function getSarvamApiKey(): string {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) {
    throw new SarvamConfigError();
  }
  return key;
}

export interface TranscribeResult {
  transcript: string;
  language_code: string | null;
}

/**
 * Transcribes short audio (<= 30s) in Kannada using Sarvam Saaras v4.
 */
export async function transcribeKannadaAudio(
  audioBlob: Blob,
  filename = "recording.webm",
  languageCode = "kn-IN"
): Promise<TranscribeResult> {
  const apiKey = getSarvamApiKey();
  const baseMime =
    (audioBlob.type || "audio/webm").split(";")[0].trim() || "audio/webm";
  const normalizedBlob =
    audioBlob.type && audioBlob.type.includes(";")
      ? new Blob([await audioBlob.arrayBuffer()], { type: baseMime })
      : audioBlob;

  const form = new FormData();
  form.append("file", normalizedBlob, filename);
  form.append("model", "saaras:v4");
  form.append("mode", "transcribe");
  form.append("language_code", languageCode);

  const res = await fetch(`${SARVAM_BASE_URL}/speech-to-text`, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new SarvamApiError(
      `Sarvam STT failed (${res.status}): ${errText}`,
      res.status
    );
  }

  const data = (await res.json()) as {
    transcript?: string;
    language_code?: string;
  };

  return {
    transcript: data.transcript ?? "",
    language_code: data.language_code ?? languageCode,
  };
}

export interface SpeakResult {
  audio_base64: string;
  mime_type: string;
}

/**
 * Synthesizes Kannada speech using Sarvam Bulbul v4 Flash (up to 2,500 chars).
 */
export async function speakKannadaText(
  text: string,
  languageCode = "kn-IN",
  speaker?: string
): Promise<SpeakResult> {
  const apiKey = getSarvamApiKey();
  const trimmed = text.trim().slice(0, 2500);
  const resolvedSpeaker =
    speaker ??
    (languageCode === "en-IN"
      ? "aparna_en_companion"
      : languageCode === "hi-IN"
        ? "shreya_hi_conversational"
        : "chaitra_kn_conversation");

  const res = await fetch(`${SARVAM_BASE_URL}/text-to-speech`, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: trimmed,
      language_code: languageCode,
      model: "bulbul:v4-flash",
      speaker: resolvedSpeaker,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new SarvamApiError(
      `Sarvam TTS failed (${res.status}): ${errText}`,
      res.status
    );
  }

  const data = (await res.json()) as { audios?: string[] };
  const audio = data.audios?.[0];
  if (!audio) {
    throw new SarvamApiError("Sarvam TTS returned no audio payload.", 502);
  }

  return {
    audio_base64: audio,
    mime_type: "audio/wav",
  };
}

export interface SarvamToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export interface SarvamChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: SarvamToolCall[];
  tool_call_id?: string;
}

export interface SarvamToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export interface SarvamChatResponse {
  choices: Array<{
    message: {
      role: "assistant";
      content: string | null;
      tool_calls?: SarvamToolCall[];
    };
  }>;
}

/**
 * Calls Sarvam-105B via POST /v2/chat/completions with optional tool definitions.
 */
export async function chatWithSarvam(
  messages: SarvamChatMessage[],
  tools?: SarvamToolDefinition[]
): Promise<SarvamChatResponse> {
  const apiKey = getSarvamApiKey();

  const payload: Record<string, unknown> = {
    model: "sarvam-105b",
    messages,
    temperature: 0.3,
    max_tokens: 900,
    stream: false,
  };

  if (tools && tools.length > 0) {
    payload.tools = tools;
  }

  const res = await fetch(`${SARVAM_BASE_URL}/v2/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new SarvamApiError(
      `Sarvam-105B chat failed (${res.status}): ${errText}`,
      res.status
    );
  }

  return (await res.json()) as SarvamChatResponse;
}

export interface DocumentJobSubmitResult {
  job_id: string;
  job_state?: string;
}

export interface DocumentJobStatusResult {
  job_id: string;
  job_state:
    | "pending"
    | "accepted"
    | "running"
    | "completed"
    | "partially_completed"
    | "failed"
    | "rejected"
    | string;
  error_message?: string;
}

/**
 * Submits a PDF or image to Sarvam Document AI (Sarvam Vision) for parsing.
 */
export async function submitDocumentParseJob(
  fileBlob: Blob,
  filename = "document.pdf"
): Promise<DocumentJobSubmitResult> {
  const apiKey = getSarvamApiKey();
  const form = new FormData();
  form.append("file", fileBlob, filename);

  const res = await fetch(`${SARVAM_BASE_URL}/doc-ai/v1/job/parse`, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new SarvamApiError(
      `Sarvam Document AI submit failed (${res.status}): ${errText}`,
      res.status
    );
  }

  return (await res.json()) as DocumentJobSubmitResult;
}

/**
 * Checks the status of a Sarvam Document AI job.
 */
export async function getDocumentJobStatus(
  jobId: string
): Promise<DocumentJobStatusResult> {
  const apiKey = getSarvamApiKey();
  const res = await fetch(
    `${SARVAM_BASE_URL}/doc-ai/v1/job/${encodeURIComponent(jobId)}/status`,
    {
      method: "GET",
      headers: {
        "api-subscription-key": apiKey,
      },
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new SarvamApiError(
      `Sarvam Document AI status failed (${res.status}): ${errText}`,
      res.status
    );
  }

  return (await res.json()) as DocumentJobStatusResult;
}

/**
 * Fetches structured JSON results for a completed Sarvam Document AI job.
 */
export async function getDocumentJobResults(
  jobId: string
): Promise<Record<string, unknown>> {
  const apiKey = getSarvamApiKey();
  const res = await fetch(
    `${SARVAM_BASE_URL}/doc-ai/v1/job/${encodeURIComponent(jobId)}/results`,
    {
      method: "GET",
      headers: {
        "api-subscription-key": apiKey,
      },
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new SarvamApiError(
      `Sarvam Document AI results failed (${res.status}): ${errText}`,
      res.status
    );
  }

  return (await res.json()) as Record<string, unknown>;
}

export interface TranslateResult {
  translated_text: string;
  source_language_code: string;
  target_language_code: string;
}

/**
 * Translates text across Indian languages using Sarvam Mayura (mayura:v1).
 */
export async function translateWithMayura(
  input: string,
  targetLanguageCode: string,
  sourceLanguageCode = "auto",
  mode = "modern-colloquial"
): Promise<TranslateResult> {
  const apiKey = getSarvamApiKey();
  const trimmed = input.trim().slice(0, 950);

  const res = await fetch(`${SARVAM_BASE_URL}/translate`, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      input: trimmed,
      source_language_code: sourceLanguageCode,
      target_language_code: targetLanguageCode,
      model: "mayura:v1",
      mode,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new SarvamApiError(
      `Sarvam Mayura Translate failed (${res.status}): ${errText}`,
      res.status
    );
  }

  const data = (await res.json()) as {
    translated_text?: string;
    source_language_code?: string;
  };

  return {
    translated_text: data.translated_text ?? "",
    source_language_code: data.source_language_code ?? sourceLanguageCode,
    target_language_code: targetLanguageCode,
  };
}

export interface PrismTriageResult {
  category: string;
  category_confidence: number;
  intent: string;
  intent_confidence: number;
}

/**
 * Uses Sarvam Prism (sarvam-prism, POST /v2/systemone) for fast (~44ms)
 * structured citizen intent and category triage. Returns null on non-fatal errors.
 */
export async function classifyWithPrism(
  citizenQuery: string
): Promise<PrismTriageResult | null> {
  const apiKey = getSarvamApiKey();

  try {
    const res = await fetch(`${SARVAM_BASE_URL}/v2/systemone`, {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sarvam-prism",
        state: citizenQuery.trim().slice(0, 1000),
        questions: {
          category: {
            type: "choice",
            criteria: {
              farmers: "Agriculture, crops, landholding, or farmer welfare",
              women: "Women welfare, financial aid, or LPG",
              students_youth: "Scholarships, education, or youth unemployment",
              families: "Ration cards, electricity, or family health",
              senior_citizens: "Old-age pensions or senior citizen care",
              general: "General or unclear citizen queries",
            },
          },
          intent: {
            type: "choice",
            criteria: {
              discover_schemes: "Citizen wants to find relevant government schemes",
              check_eligibility: "Citizen wants to verify if they qualify",
              document_help: "Citizen asks about required documents or certificates",
              portal_link: "Citizen asks where or how to apply",
            },
          },
        },
      }),
    });

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as {
      answers?: {
        category?: { choice?: string; confidence?: number };
        intent?: { choice?: string; confidence?: number };
      };
    };

    const cat = data.answers?.category;
    const intent = data.answers?.intent;
    if (!cat?.choice && !intent?.choice) {
      return null;
    }

    return {
      category: cat?.choice ?? "general",
      category_confidence: cat?.confidence ?? 0,
      intent: intent?.choice ?? "discover_schemes",
      intent_confidence: intent?.confidence ?? 0,
    };
  } catch {
    return null;
  }
}

export interface DictateResult {
  text: string;
  transcript: string;
  corrections?: unknown[];
}

const SCHEME_VOCABULARY = [
  "Gruha Lakshmi",
  "Gruha Jyothi",
  "Yuva Nidhi",
  "Anna Bhagya",
  "Shakti",
  "Sandhya Suraksha",
  "Vidyasiri",
  "Raitha Vidya Nidhi",
  "Krishi Bhagya",
  "Yeshasvini",
  "Udyogini",
  "Bhagyalakshmi",
  "PM-KISAN",
  "Ayushman Bharat",
  "PM-JAY",
  "Ujjwala",
  "Sukanya Samriddhi",
  "Atal Pension",
  "Nadakacheri",
  "Seva Sindhu",
  "Seva One",
  "RaithaMitra",
  "FRUITS ID",
  "BPL",
  "AAY",
];

/**
 * Converts speech directly into clean, domain-formatted search/query text
 * using Sarvam Dictate (POST /v2/dictate, model: dictate-v1).
 */
export async function dictateSpeech(
  audioBlob: Blob,
  filename = "dictate.webm",
  languageCode = "kn-IN"
): Promise<DictateResult> {
  const apiKey = getSarvamApiKey();
  const baseMime =
    (audioBlob.type || "audio/webm").split(";")[0].trim() || "audio/webm";
  const normalizedBlob =
    audioBlob.type && audioBlob.type.includes(";")
      ? new Blob([await audioBlob.arrayBuffer()], { type: baseMime })
      : audioBlob;

  const form = new FormData();
  form.append("file", normalizedBlob, filename);
  form.append("language_code", languageCode);
  form.append("model", "dictate-v1");
  form.append("vocabulary", JSON.stringify(SCHEME_VOCABULARY));
  form.append(
    "context",
    JSON.stringify({
      text: "A citizen dictating a search query about Central or Karnataka government welfare schemes.",
    })
  );

  const res = await fetch(`${SARVAM_BASE_URL}/v2/dictate`, {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new SarvamApiError(
      `Sarvam Dictate failed (${res.status}): ${errText}`,
      res.status
    );
  }

  const data = (await res.json()) as {
    text?: string;
    transcript?: string;
    corrections?: unknown[];
  };

  return {
    text: data.text ?? data.transcript ?? "",
    transcript: data.transcript ?? data.text ?? "",
    corrections: data.corrections,
  };
}




