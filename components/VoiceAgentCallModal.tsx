"use client";

import { useEffect } from "react";
import type { AppLanguage } from "@/data/schemes/types";

interface VoiceAgentCallModalProps {
  lang: AppLanguage;
  onClose: () => void;
}

const SAMVAAD_SCRIPT_ID = "sarvam-voice-agents-embed-script";
const SAMVAAD_SCRIPT_SRC =
  "https://cdn.jsdelivr.net/npm/@sarvam/voice-agents-embed@1.0.0";

export default function VoiceAgentCallModal({
  lang,
  onClose,
}: VoiceAgentCallModalProps) {
  const widgetApiKey = process.env.NEXT_PUBLIC_SARVAM_WIDGET_API_KEY?.trim();
  const agentId = process.env.NEXT_PUBLIC_SARVAM_AGENT_ID?.trim();
  const orgId = process.env.NEXT_PUBLIC_SARVAM_ORG_ID?.trim();
  const workspaceId = process.env.NEXT_PUBLIC_SARVAM_WORKSPACE_ID?.trim();

  const isConfigured = Boolean(widgetApiKey && agentId && orgId && workspaceId);

  useEffect(() => {
    if (!isConfigured) return;
    if (document.getElementById(SAMVAAD_SCRIPT_ID)) return;

    const script = document.createElement("script");
    script.id = SAMVAAD_SCRIPT_ID;
    script.src = SAMVAAD_SCRIPT_SRC;
    script.defer = true;
    document.body.appendChild(script);
  }, [isConfigured]);

  const buttonText =
    lang === "kn" ? "ಕರೆ ಪ್ರಾರಂಭಿಸಿ" : lang === "hi" ? "कॉल शुरू करें" : "Begin call";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="samvaad-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="w-full max-w-lg rounded-t-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#111b16] sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              Sarvam Voice Agents (Samvaad)
            </span>
            <h2
              id="samvaad-modal-title"
              className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg"
            >
              {lang === "kn"
                ? "📞 ನೇರ ಧ್ವನಿ ಸಹಾಯವಾಣಿ (Live Call)"
                : lang === "hi"
                  ? "📞 लाइव वॉइस हेल्पलाइन कॉल"
                  : "📞 Live Voice Helpline (Samvaad)"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400"
          >
            ✕
          </button>
        </div>

        <div className="mt-4">
          {isConfigured ? (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {lang === "kn"
                  ? "ಕೆಳಗಿನ Sarvam Samvaad ಕರೆ ವಿಜೆಟ್ ಬಳಸಿ ನಿಮ್ಮ ಯೋಜನೆಗಳು ಮತ್ತು ಅರ್ಹತೆ ಕುರಿತು ನೇರವಾಗಿ ಮಾತನಾಡಿ."
                  : lang === "hi"
                    ? "नीचे दिए गए Sarvam Samvaad कॉल विजेट का उपयोग करके सीधे योजनाओं और पात्रता पर बात करें।"
                    : "Click below to start a real-time Samvaad voice call about government schemes and eligibility."}
              </p>
              <div className="flex min-h-40 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                {/* @ts-expect-error Custom web component provided by @sarvam/voice-agents-embed */}
                <sarvam-widget
                  api-key={widgetApiKey}
                  app-id={agentId}
                  org-id={orgId}
                  workspace-id={workspaceId}
                  user-id="jansahayak-citizen"
                  button-text={buttonText}
                  interaction-type="call"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <p className="font-semibold">
                {lang === "kn"
                  ? "Samvaad Live Call ಕಾನ್ಫಿಗರ್ ಮಾಡಲಾಗಿಲ್ಲ."
                  : lang === "hi"
                    ? "Samvaad लाइव कॉल कॉन्फ़िगर नहीं है।"
                    : "Samvaad Live Call is not configured yet."}
              </p>
              <p className="mt-1.5">
                {lang === "kn"
                  ? "ನಿಮ್ಮ Samvaad Embed ಸ್ನಿಪೆಟ್‌ನಿಂದ ಕೆಳಗಿನ 4 ಮೌಲ್ಯಗಳನ್ನು .env.local / Vercel ನಲ್ಲಿ ಸೇರಿಸಿ:"
                  : lang === "hi"
                    ? "अपने Samvaad Embed स्निपेट से नीचे दिए गए 4 मान .env.local / Vercel में जोड़ें:"
                    : "Add these 4 values from your Samvaad Embed snippet to .env.local / Vercel Environment Variables:"}
              </p>
              <ul className="mt-2 list-disc space-y-0.5 pl-4 font-mono text-[11px]">
                <li>NEXT_PUBLIC_SARVAM_WIDGET_API_KEY</li>
                <li>NEXT_PUBLIC_SARVAM_AGENT_ID</li>
                <li>NEXT_PUBLIC_SARVAM_ORG_ID</li>
                <li>NEXT_PUBLIC_SARVAM_WORKSPACE_ID</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
