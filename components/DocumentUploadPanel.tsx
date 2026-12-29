"use client";

import { useRef, useState } from "react";

import type { AppLanguage } from "@/data/schemes/types";
import TranslateWidget from "@/components/TranslateWidget";

export interface ExtractedProfileFields {
  district?: string;
  occupation?: string;
  age?: number;
  gender?: string;
  annual_income_inr?: number;
  ration_card_type?: "BPL" | "AAY" | "APL";
  category_tag?: string;
}

interface ParsedDocumentResponse {
  status: "completed" | "processing" | "failed";
  job_id: string;
  document_type?: string;
  summary_kn?: string;
  summary_en?: string;
  matched_document_keys?: string[];
  profile_fields?: ExtractedProfileFields;
  error?: string;
}

interface DocumentUploadPanelProps {
  lang: AppLanguage;
  onApplyExtractedFields: (
    fields: ExtractedProfileFields,
    matchedDocKeys?: string[]
  ) => void;
}

export default function DocumentUploadPanel({
  lang,
  onApplyExtractedFields,
}: DocumentUploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ParsedDocumentResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pollUntilDone = async (jobId: string): Promise<ParsedDocumentResponse> => {
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const res = await fetch(
        `/api/v1/documents/parse?jobId=${encodeURIComponent(jobId)}`
      );
      const data = (await res.json()) as ParsedDocumentResponse;
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to poll document status.");
      }
      if (data.status === "completed") {
        return data;
      }
    }
    throw new Error(
      lang === "kn"
        ? "ದಾಖಲೆ ವಿಶ್ಲೇಷಣೆ ಸಮಯ ಮೀರಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
        : "Document processing timed out. Please try again."
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setResult(null);
    setUploading(true);

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("/api/v1/documents/parse", {
        method: "POST",
        body: form,
      });
      let data = (await res.json()) as ParsedDocumentResponse;

      if (!res.ok) {
        setErrorMsg(data.error ?? "Document parsing failed.");
        return;
      }

      if (data.status === "processing" && data.job_id) {
        data = await pollUntilDone(data.job_id);
      }

      setResult(data);
      const hasFields =
        data.profile_fields && Object.keys(data.profile_fields).length > 0;
      const hasDocKeys =
        data.matched_document_keys && data.matched_document_keys.length > 0;
      if (hasFields || hasDocKeys) {
        onApplyExtractedFields(
          data.profile_fields ?? {},
          data.matched_document_keys
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === "kn"
            ? "ದಾಖಲೆ ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
            : "Could not read document."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              Sarvam Document AI
            </span>
            <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
              {lang === "kn"
                ? "ದಾಖಲೆ ಸ್ಕ್ಯಾನ್ ಮತ್ತು ಸ್ವಯಂ-ಭರ್ತಿ"
                : lang === "hi"
                  ? "दस्तावेज़ स्कैन और ऑटो-चेक"
                  : "Scan Document & Auto-Verify"}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {lang === "kn"
                ? "ಪಡಿತರ ಚೀಟಿ, ಆದಾಯ/ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ ಅಥವಾ ಸರ್ಕಾರಿ ಆದೇಶ (PDF / ಚಿತ್ರ) ಅಪ್‌ಲೋಡ್ ಮಾಡಿ."
                : lang === "hi"
                  ? "राशन कार्ड, आय/जाति प्रमाण पत्र या सरकारी नोटिस (PDF / फोटो) अपलोड करें।"
                  : "Upload a Ration Card, Income/Caste Certificate, or Govt Notice (PDF / Image)."}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 text-center transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-900/40">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
            id="sarvam-doc-upload"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700/10 px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-700/20 disabled:opacity-60 dark:bg-emerald-950/80 dark:text-emerald-300 dark:hover:bg-emerald-900/80"
          >
            <span>📄</span>
            <span>
              {uploading
                ? lang === "kn"
                  ? "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ..."
                  : lang === "hi"
                    ? "स्कैन हो रहा है..."
                    : "Scanning..."
                : lang === "kn"
                  ? "ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (PDF / ಚಿತ್ರ)"
                  : lang === "hi"
                    ? "दस्तावेज़ अपलोड करें (PDF / फोटो)"
                    : "Upload Document (PDF / Image)"}
            </span>
          </button>
        </div>
      </div>

      {result && (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-800/60 dark:bg-emerald-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-300">
              {result.document_type ?? "Document"}
            </span>
            {result.matched_document_keys &&
              result.matched_document_keys.length > 0 && (
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  ✓{" "}
                  {lang === "kn"
                    ? "ದಾಖಲೆ ಪಟ್ಟಿಯಲ್ಲಿ ಸ್ವಯಂ ಗುರುತಿಸಲಾಗಿದೆ"
                    : lang === "hi"
                      ? "दस्तावेज़ सूची में स्वतः चिह्नित"
                      : "Auto-checked on checklists"}
                </span>
              )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
            {lang === "kn" ? result.summary_kn : result.summary_en}
          </p>

          {result.profile_fields &&
            Object.keys(result.profile_fields).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.entries(result.profile_fields).map(([key, val]) =>
                  val !== undefined && val !== null && val !== "" ? (
                    <span
                      key={key}
                      className="rounded-full border border-emerald-300 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-emerald-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {key}: <strong>{String(val)}</strong>
                    </span>
                  ) : null
                )}
              </div>
            )}

          {(result.summary_kn || result.summary_en) && (
            <div className="mt-3">
              <TranslateWidget
                lang={lang}
                textToTranslate={
                  (lang === "kn" ? result.summary_kn : result.summary_en) ??
                  result.summary_en ??
                  ""
                }
              />
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200"
        >
          {errorMsg}
        </div>
      )}
    </div>
  );
}
