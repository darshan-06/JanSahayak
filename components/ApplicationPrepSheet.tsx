"use client";

import { useState } from "react";
import type { AppLanguage, SeedScheme } from "@/data/schemes/types";
import type { EligibilityEvaluationResult } from "@/lib/eligibility/evaluator";
import {
  getLocalizedDocumentName,
  getLocalizedSchemeText,
} from "@/lib/schemes/i18n";

interface ApplicationPrepSheetProps {
  schemes: SeedScheme[];
  evaluations: Record<string, EligibilityEvaluationResult>;
  lang: AppLanguage;
  onClose: () => void;
}

const DOC_HELPER_LINKS: Record<
  string,
  { portalName: string; url: string; knTip: string; hiTip: string; enTip: string }
> = {
  income_certificate: {
    portalName: "Nadakacheri",
    url: "https://nadakacheri.karnataka.gov.in/",
    knTip: "ನಾದಕಛೇರಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ",
    hiTip: "नादकचेरी पोर्टल पर आवेदन करें",
    enTip: "Apply online via Nadakacheri portal",
  },
  caste_income_rd: {
    portalName: "Nadakacheri",
    url: "https://nadakacheri.karnataka.gov.in/",
    knTip: "RD ಸಂಖ್ಯೆ ಪಡೆಯಲು ನಾದಕಛೇರಿ ಬಳಸಿ",
    hiTip: "RD नंबर के लिए नादकचेरी का उपयोग करें",
    enTip: "Get RD Number via Nadakacheri",
  },
  fruits_id: {
    portalName: "RaithaMitra / FRUITS",
    url: "https://raitamitra.karnataka.gov.in/",
    knTip: "ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ (RSK) ನೋಂದಾಯಿಸಿ",
    hiTip: "नजदीकी रैता संपर्क केंद्र (RSK) में पंजीकरण करें",
    enTip: "Register at nearest Raitha Samparka Kendra (RSK)",
  },
  rtc_pahani: {
    portalName: "Bhoomi / Nadakacheri",
    url: "https://nadakacheri.karnataka.gov.in/",
    knTip: "ಗ್ರಾಮ ಒನ್ ಅಥವಾ ನಾದಕಛೇರಿಯಲ್ಲಿ ಪಹಣಿ ಪಡೆಯಿರಿ",
    hiTip: "ग्राम वन या नादकचेरी से भूमि रिकॉर्ड प्राप्त करें",
    enTip: "Collect RTC / Pahani at Grama One or Nadakacheri",
  },
  bpl_aay_ration_card: {
    portalName: "Ahara Portal",
    url: "https://ahara.kar.nic.in/",
    knTip: "ಆಹಾರ ಇಲಾಖೆ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ e-KYC ಪರಿಶೀಲಿಸಿ",
    hiTip: "आहार पोर्टल पर e-KYC की स्थिति जांचें",
    enTip: "Check ration card e-KYC on Ahara portal",
  },
};

function readChecklistState(slug: string): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(`jansahayak-checklist-${slug}`);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export default function ApplicationPrepSheet({
  schemes,
  evaluations,
  lang,
  onClose,
}: ApplicationPrepSheetProps) {
  const [copied, setCopied] = useState(false);

  const actionableSchemes = schemes.filter((s) => {
    const ev = evaluations[s.id];
    return !ev || ev.outcome !== "not_eligible";
  });

  const handleCopySummary = async () => {
    const header =
      lang === "kn"
        ? "ಜನಸಹಾಯಕ — ಅರ್ಜಿ ಸಿದ್ಧತಾ ಪಟ್ಟಿ (Application-Ready Sheet)\n"
        : lang === "hi"
          ? "जनसहायक — आवेदन तैयारी पत्रक (Application-Ready Sheet)\n"
          : "JanSahayak — Application-Ready Prep Sheet\n";

    const lines = actionableSchemes.map((scheme, idx) => {
      const st = getLocalizedSchemeText(scheme, lang);
      const checked = readChecklistState(scheme.slug);
      const missingDocs = scheme.documents
        .filter((d) => !checked[d.document_key])
        .map((d) => `- [ ] ${getLocalizedDocumentName(d, lang)}`);
      const readyDocs = scheme.documents
        .filter((d) => checked[d.document_key])
        .map((d) => `- [x] ${getLocalizedDocumentName(d, lang)}`);

      return [
        `${idx + 1}. ${st.name}`,
        `   Portal: ${scheme.official_application_url}`,
        ...readyDocs,
        ...missingDocs,
      ].join("\n");
    });

    try {
      await navigator.clipboard.writeText(`${header}\n${lines.join("\n\n")}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prep-sheet-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111b16] sm:rounded-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur dark:border-slate-800 dark:bg-[#111b16]/95 print:static">
          <div>
            <h2
              id="prep-sheet-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              {lang === "kn"
                ? "ಅರ್ಜಿ ಸಿದ್ಧತಾ ಪಟ್ಟಿ (Grama One / Seva Sindhu Ready)"
                : lang === "hi"
                  ? "आवेदन तैयारी पत्रक (CSC / पोर्टल तैयार)"
                  : "Application-Ready Prep Sheet (Grama One / Portal Ready)"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === "kn"
                ? "ನೀವು ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಬೇಕಾದ ದಾಖಲೆಗಳು ಮತ್ತು ಅಧಿಕೃತ ಕೊಂಡಿಗಳ ಸಾರಾಂಶ"
                : lang === "hi"
                  ? "आवेदन के लिए आवश्यक दस्तावेज़ों और आधिकारिक पोर्टल लिंक का सारांश"
                  : "Summary of matching schemes, missing documents, and official application links"}
            </p>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handleCopySummary}
              className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              {copied
                ? lang === "kn"
                  ? "ಕಾಪಿ ಆಗಿದೆ ✓"
                  : lang === "hi"
                    ? "कॉपी हो गया ✓"
                    : "Copied ✓"
                : lang === "kn"
                  ? "WhatsApp ಗೆ ಕಾಪಿ ಮಾಡಿ"
                  : lang === "hi"
                    ? "WhatsApp के लिए कॉपी करें"
                    : "Copy Summary"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
            >
              {lang === "kn"
                ? "ಪ್ರಿಂಟ್ / PDF"
                : lang === "hi"
                  ? "प्रिंट / PDF"
                  : "Print / PDF"}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          {actionableSchemes.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {lang === "kn"
                ? "ಪ್ರಸ್ತುತ ಯಾವುದೇ ಸಕ್ರಿಯ ಯೋಜನೆಗಳು ಆಯ್ಕೆಯಾಗಿಲ್ಲ."
                : lang === "hi"
                  ? "अभी कोई सक्रिय योजना चयनित नहीं है।"
                  : "No matching schemes selected yet."}
            </p>
          ) : (
            actionableSchemes.map((scheme) => {
              const st = getLocalizedSchemeText(scheme, lang);
              const checked = readChecklistState(scheme.slug);
              const ev = evaluations[scheme.id];
              const missingDocs = scheme.documents.filter(
                (d) => !checked[d.document_key]
              );

              return (
                <div
                  key={scheme.id}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {st.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {st.department}
                      </p>
                    </div>
                    {ev && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          ev.outcome === "eligible"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                        }`}
                      >
                        {ev.outcome === "eligible"
                          ? lang === "kn"
                            ? "ಅರ್ಹರು"
                            : lang === "hi"
                              ? "पात्र"
                              : "Eligible"
                          : lang === "kn"
                            ? "ಮಾಹಿತಿ ಬೇಕು"
                            : lang === "hi"
                              ? "जानकारी चाहिए"
                              : "Needs Info"}
                      </span>
                    )}
                  </div>

                  {/* Document Status + Gap Finder */}
                  <div className="mt-3 space-y-1.5">
                    {scheme.documents.map((doc) => {
                      const isDone = !!checked[doc.document_key];
                      const helper = DOC_HELPER_LINKS[doc.document_key];
                      return (
                        <div
                          key={doc.document_key}
                          className="flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <span
                            className={
                              isDone
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-slate-700 dark:text-slate-300"
                            }
                          >
                            {isDone ? "✓ " : "○ "}
                            {getLocalizedDocumentName(doc, lang)}
                          </span>
                          {!isDone && helper && (
                            <a
                              href={helper.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-medium text-emerald-700 underline dark:text-emerald-400"
                            >
                              {lang === "kn"
                                ? helper.knTip
                                : lang === "hi"
                                  ? helper.hiTip
                                  : helper.enTip}{" "}
                              ↗
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">
                      {missingDocs.length === 0
                        ? lang === "kn"
                          ? "ಎಲ್ಲಾ ದಾಖಲೆಗಳು ಸಿದ್ಧವಾಗಿವೆ!"
                          : lang === "hi"
                            ? "सभी दस्तावेज़ तैयार हैं!"
                            : "All documents ready!"
                        : lang === "kn"
                          ? `${missingDocs.length} ದಾಖಲೆಗಳು ಬಾಕಿ ಇವೆ`
                          : lang === "hi"
                            ? `${missingDocs.length} दस्तावेज़ बाकी हैं`
                            : `${missingDocs.length} document(s) pending`}
                    </span>
                    <a
                      href={scheme.official_application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      {scheme.official_application_url} ↗
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
