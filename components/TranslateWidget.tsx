"use client";

import { useState } from "react";
import type { AppLanguage } from "@/data/schemes/types";

const MAYURA_LANGUAGES = [
  { code: "kn-IN", label: "ಕನ್ನಡ (Kannada)" },
  { code: "hi-IN", label: "हिंदी (Hindi)" },
  { code: "en-IN", label: "English" },
  { code: "ta-IN", label: "தமிழ் (Tamil)" },
  { code: "te-IN", label: "తెలుగు (Telugu)" },
  { code: "ml-IN", label: "മലയാളം (Malayalam)" },
  { code: "mr-IN", label: "मराठी (Marathi)" },
  { code: "bn-IN", label: "বাংলা (Bengali)" },
  { code: "gu-IN", label: "ગુજરાતી (Gujarati)" },
  { code: "pa-IN", label: "ਪੰਜਾਬੀ (Punjabi)" },
  { code: "od-IN", label: "ଓଡ଼ିଆ (Odia)" },
] as const;

interface TranslateWidgetProps {
  textToTranslate: string;
  lang: AppLanguage;
}

export default function TranslateWidget({
  textToTranslate,
  lang,
}: TranslateWidgetProps) {
  const [targetLang, setTargetLang] = useState<string>(
    lang === "kn" ? "ta-IN" : lang === "hi" ? "kn-IN" : "hi-IN"
  );
  const [translated, setTranslated] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleTranslate = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: textToTranslate,
          target_language_code: targetLang,
          source_language_code: "auto",
        }),
      });
      const data = (await res.json()) as {
        translated_text?: string;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Translation failed.");
        return;
      }
      setTranslated(data.translated_text ?? "");
    } catch {
      setErrorMsg("Could not reach translation service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          🌐{" "}
          {lang === "kn"
            ? "ಇತರ ಭಾರತೀಯ ಭಾಷೆಗೆ ಅನುವಾದಿಸಿ (Sarvam Mayura)"
            : lang === "hi"
              ? "अन्य भारतीय भाषा में अनुवाद करें (Sarvam Mayura)"
              : "Translate to any Indian language (Sarvam Mayura)"}
        </span>

        <div className="flex items-center gap-2">
          <select
            aria-label="Target translation language"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {MAYURA_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={loading}
            onClick={handleTranslate}
            className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600"
          >
            {loading
              ? "..."
              : lang === "kn"
                ? "ಅನುವಾದಿಸಿ"
                : lang === "hi"
                  ? "अनुवाद करें"
                  : "Translate"}
          </button>
        </div>
      </div>

      {translated && (
        <p className="mt-2.5 whitespace-pre-wrap rounded-lg border border-emerald-200 bg-white p-2.5 text-xs leading-relaxed text-slate-800 dark:border-emerald-800/60 dark:bg-[#111b16] dark:text-slate-200">
          {translated}
        </p>
      )}

      {errorMsg && (
        <p className="mt-2 text-xs font-medium text-amber-800 dark:text-amber-300">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
