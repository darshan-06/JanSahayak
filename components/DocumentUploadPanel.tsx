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
  profile_fields?: ExtractedProfileFields;
  error?: string;
}

interface DocumentUploadPanelProps {
  lang: AppLanguage;
  onApplyExtractedFields: (fields: ExtractedProfileFields) => void;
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
      if (
        data.profile_fields &&
        Object.keys(data.profile_fields).length > 0
      ) {
        onApplyExtractedFields(data.profile_fields);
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
    <div className="mt-4 rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-slate-100 sm:text-sm">
            {lang === "kn"
              ? "📄 ದಾಖಲೆ ಸ್ಕ್ಯಾನ್ (Sarvam Vision / Document AI)"
              : lang === "hi"
                ? "📄 दस्तावेज़ स्कैन (Sarvam Vision / Document AI)"
                : "📄 Scan Document (Sarvam Vision / Document AI)"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {lang === "kn"
              ? "ಪಡಿತರ ಚೀಟಿ, ಆದಾಯ/ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ ಅಥವಾ ಸರ್ಕಾರಿ ಆದೇಶ (PDF / ಚಿತ್ರ) ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — ವಿವರಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಭರ್ತಿ ಮಾಡಲಾಗುತ್ತದೆ."
              : lang === "hi"
                ? "राशन कार्ड, आय/जाति प्रमाण पत्र या सरकारी नोटिस (PDF / फोटो) अपलोड करें — विवरण अपने आप भर जाएंगे।"
                : "Upload a Ration Card, Income/Caste Certificate, or Govt Notice (PDF / Image) to auto-fill and check eligibility."}
          </p>
        </div>

        <div className="shrink-0">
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700/30 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
          >
            {uploading
              ? lang === "kn"
                ? "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ..."
                : lang === "hi"
                  ? "स्कैन हो रहा है..."
                  : "Scanning..."
              : lang === "kn"
                ? "ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ"
                : lang === "hi"
                  ? "दस्तावेज़ अपलोड करें"
                  : "Upload Document"}
          </button>
        </div>
      </div>

      {result && (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-800/60 dark:bg-emerald-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-300">
              {result.document_type ?? "Document"}
            </span>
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
