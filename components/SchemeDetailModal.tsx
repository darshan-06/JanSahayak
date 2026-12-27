"use client";

import { useEffect, useState } from "react";
import type { AppLanguage, SeedScheme } from "@/data/schemes/types";
import type { EligibilityEvaluationResult } from "@/lib/eligibility/evaluator";
import {
  getLocalizedDocumentName,
  getLocalizedSchemeText,
} from "@/lib/schemes/i18n";
import TranslateWidget from "@/components/TranslateWidget";

interface SchemeDetailModalProps {
  scheme: SeedScheme;
  evaluation?: EligibilityEvaluationResult;
  lang: AppLanguage;
  onClose: () => void;
}

function getOrCreateSessionToken(): string {
  try {
    const existing = localStorage.getItem("jansahayak-session-token");
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `js-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem("jansahayak-session-token", created);
    return created;
  } catch {
    return `js-${Date.now()}`;
  }
}

export default function SchemeDetailModal({
  scheme,
  evaluation,
  lang,
  onClose,
}: SchemeDetailModalProps) {
  const storageKey = `jansahayak-checklist-${scheme.slug}`;
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [syncStatus, setSyncStatus] = useState<null | "saved_cloud" | "saved_local">(null);
  const st = getLocalizedSchemeText(scheme, lang);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCheckedDocs(JSON.parse(raw) as Record<string, boolean>);
      } else {
        setCheckedDocs({});
      }
    } catch {
      setCheckedDocs({});
    }
  }, [storageKey]);

  const toggleDoc = (docKey: string) => {
    setCheckedDocs((prev) => {
      const next = { ...prev, [docKey]: !prev[docKey] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }

      // Sync checklist progress to Supabase when configured
      const sessionToken = getOrCreateSessionToken();
      fetch("/api/v1/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_token: sessionToken,
          scheme_id: scheme.id,
          preferred_language:
            lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN",
          jurisdiction: scheme.jurisdiction,
          eligibility_status: evaluation?.outcome ?? "needs_information",
          checklist_items: scheme.documents.map((d) => ({
            document_key: d.document_key,
            label_kn: d.name_kn,
            label_en: d.name_en,
            is_completed: !!next[d.document_key],
          })),
        }),
      })
        .then((res) => res.json())
        .then((data: { persisted?: string }) => {
          setSyncStatus(
            data.persisted === "supabase" ? "saved_cloud" : "saved_local"
          );
        })
        .catch(() => {
          setSyncStatus("saved_local");
        });

      return next;
    });
  };

  const completedCount = scheme.documents.filter(
    (d) => checkedDocs[d.document_key]
  ).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scheme-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111b16] sm:rounded-2xl">
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur dark:border-slate-800 dark:bg-[#111b16]/95">
          <div>
            <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              {st.department}
            </span>
            <h2
              id="scheme-modal-title"
              className="mt-1.5 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl"
            >
              {st.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {st.secondaryName} ·{" "}
              {lang === "kn"
                ? "ಪರಿಶೀಲಿಸಿದ ದಿನಾಂಕ:"
                : lang === "hi"
                  ? "सत्यापित तिथि:"
                  : "Last verified:"}{" "}
              {scheme.last_verified_at}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === "kn" ? "ಮುಚ್ಚಿ" : "Close"}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5">
          {/* Evaluation Breakdown if evaluated */}
          {evaluation && (
            <div
              className={`rounded-xl border p-4 ${
                evaluation.outcome === "eligible"
                  ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/60 dark:bg-emerald-950/40"
                  : evaluation.outcome === "not_eligible"
                    ? "border-red-200 bg-red-50/70 dark:border-red-900/60 dark:bg-red-950/30"
                    : "border-amber-200 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30"
              }`}
            >
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {lang === "kn" ? evaluation.summary_kn : evaluation.summary_en}
              </p>
              <ul className="mt-2.5 space-y-1 text-xs">
                {evaluation.passed.map((item) => (
                  <li
                    key={`pass-${item.field}`}
                    className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300"
                  >
                    <span>✓</span>
                    <span>{lang === "kn" ? item.label_kn : item.label_en}</span>
                  </li>
                ))}
                {evaluation.failed.map((item) => (
                  <li
                    key={`fail-${item.field}`}
                    className="flex items-center gap-1.5 text-red-700 dark:text-red-300"
                  >
                    <span>✕</span>
                    <span>{lang === "kn" ? item.label_kn : item.label_en}</span>
                  </li>
                ))}
                {evaluation.missing_fields.length > 0 && (
                  <li className="text-amber-800 dark:text-amber-300">
                    {lang === "kn"
                      ? `ಅಗತ್ಯವಿರುವ ಮಾಹಿತಿ: ${evaluation.missing_fields.join(", ")}`
                      : `Missing fields: ${evaluation.missing_fields.join(", ")}`}
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Benefit */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {lang === "kn" ? "ಪ್ರಯೋಜನ" : lang === "hi" ? "लाभ" : "Benefit"}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {st.benefit}
            </p>
          </div>

          {/* Eligibility & Exclusions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {lang === "kn"
                  ? "ಅರ್ಹತಾ ನಿಯಮಗಳು"
                  : lang === "hi"
                    ? "पात्रता नियम"
                    : "Eligibility Criteria"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {st.eligibility}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {lang === "kn"
                  ? "ಹೊರತುಪಡಿಸಿದವರು"
                  : lang === "hi"
                    ? "अपवाद / कौन पात्र नहीं"
                    : "Exclusions"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {st.exclusions}
              </p>
            </div>
          </div>

          {/* Interactive Document Checklist */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {lang === "kn"
                  ? "ಅರ್ಜಿ ಸಿದ್ಧತೆ — ಅಗತ್ಯ ದಾಖಲೆಗಳ ಪಟ್ಟಿ"
                  : lang === "hi"
                    ? "आवेदन तैयारी — आवश्यक दस्तावेज़ सूची"
                    : "Application Prep — Document Checklist"}
              </h3>
              <div className="flex items-center gap-2">
                {syncStatus && (
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    {syncStatus === "saved_cloud"
                      ? lang === "kn"
                        ? "ಉಳಿಸಲಾಗಿದೆ ✓"
                        : lang === "hi"
                          ? "सहेजा गया ✓"
                          : "Saved ✓"
                      : lang === "kn"
                        ? "ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ"
                        : lang === "hi"
                          ? "ब्राउज़र में सहेजा गया"
                          : "Saved locally"}
                  </span>
                )}
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                  {completedCount} / {scheme.documents.length}
                </span>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {scheme.documents.map((doc) => {
                const isChecked = !!checkedDocs[doc.document_key];
                return (
                  <label
                    key={doc.document_key}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                      isChecked
                        ? "border-emerald-500 bg-white dark:border-emerald-700 dark:bg-slate-900/80"
                        : "border-slate-200 bg-white/80 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleDoc(doc.document_key)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <div className="flex-1">
                      <span
                        className={`text-xs font-semibold sm:text-sm ${
                          isChecked
                            ? "text-emerald-800 line-through dark:text-emerald-400"
                            : "text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {getLocalizedDocumentName(doc, lang)}
                      </span>
                      {!doc.is_mandatory && (
                        <span className="ml-2 text-[11px] text-slate-500 dark:text-slate-400">
                          (
                          {lang === "kn"
                            ? "ಐಚ್ಛಿಕ"
                            : lang === "hi"
                              ? "वैकल्पिक"
                              : "Optional"}
                          )
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Application Procedure & Official Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {lang === "kn"
                ? "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ"
                : lang === "hi"
                  ? "आवेदन कैसे करें"
                  : "How to Apply"}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
              {st.procedure}
            </p>
          </div>

          <TranslateWidget
            lang={lang}
            textToTranslate={`${st.name}\n${st.benefit}\n${st.eligibility}\n${st.procedure}`}
          />

          {/* Sources */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap gap-2">
              {scheme.sources.map((src) => (
                <a
                  key={src.source_url}
                  href={src.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                  {src.title} ↗
                </a>
              ))}
            </div>
            <a
              href={scheme.official_application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:text-sm"
            >
              {lang === "kn"
                ? "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗೆ ಹೋಗಿ ↗"
                : lang === "hi"
                  ? "आधिकारिक पोर्टल पर जाएं ↗"
                  : "Go to Official Portal ↗"}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
