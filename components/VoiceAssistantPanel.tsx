"use client";

import { useEffect, useRef, useState } from "react";
import type {
  AppLanguage,
  GovernmentScope,
  SeedScheme,
} from "@/data/schemes/types";
import type {
  CitizenContext,
  EligibilityEvaluationResult,
} from "@/lib/eligibility/evaluator";

interface PrismTriage {
  category: string;
  category_confidence: number;
  intent: string;
  intent_confidence: number;
}

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  triage?: PrismTriage | null;
}

const CONVO_STORAGE_KEY = "jansahayak-conversation-turns";

function getSessionToken(): string {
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

interface VoiceAssistantPanelProps {
  lang: AppLanguage;
  jurisdiction: GovernmentScope;
  profile: CitizenContext;
  onResultsUpdate?: (
    schemes: SeedScheme[],
    evaluations: Record<string, EligibilityEvaluationResult>
  ) => void;
}

const KANNADA_VOICES = [
  { id: "chaitra_kn_conversation", label: "ಚೈತ್ರಾ (ಸಹಜ)" },
  { id: "chetan_kn_conversation", label: "ಚೇತನ್ (ಸಹಜ)" },
  { id: "sahana_kn_customer", label: "ಸಹನಾ (ಸಹಾಯಕ)" },
  { id: "manjunath_kn_ivr", label: "ಮಂಜುನಾಥ್ (ಸ್ಪಷ್ಟ)" },
] as const;

const HINDI_VOICES = [
  { id: "shreya_hi_conversational", label: "श्रेया (सहज)" },
  { id: "aditya_hi_conversational", label: "आदित्य (सहज)" },
  { id: "anand_hi_news", label: "आनंद (स्पष्ट)" },
  { id: "kavya_hi_conversational", label: "काव्या (सहायक)" },
] as const;

const QUICK_PROMPTS = [
  {
    knLabel: "🌾 ರೈತ ಯೋಜನೆಗಳು (PM-KISAN + ರಾಜ್ಯ)",
    hiLabel: "🌾 किसान योजनाएं (PM-KISAN + राज्य)",
    enLabel: "🌾 Farmer schemes (PM-KISAN + State)",
    prompts: {
      kn: "ನಾನು ರೈತ. ನನಗೆ ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಸರ್ಕಾರದಿಂದ ಯಾವ ಯೋಜನೆಗಳು ಸಿಗುತ್ತವೆ?",
      hi: "मैं एक किसान हूँ। मुझे केंद्र और राज्य सरकार की कौन-सी योजनाएं मिल सकती हैं?",
      en: "I am a farmer. Which Central and Karnataka schemes can I qualify for?",
    },
  },
  {
    knLabel: "🏥 ಆಯುಷ್ಮಾನ್ ಭಾರತ್ (PM-JAY)",
    hiLabel: "🏥 आयुष्मान भारत (PM-JAY)",
    enLabel: "🏥 Ayushman Bharat (PM-JAY)",
    prompts: {
      kn: "ನಮಗೆ ₹5 ಲಕ್ಷದ ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಆರೋಗ್ಯ ವಿಮೆ ಸಿಗುತ್ತದೆಯೇ?",
      hi: "क्या हमें ₹5 लाख का आयुष्मान भारत स्वास्थ्य बीमा मिल सकता है?",
      en: "Can my family or senior parents get the ₹5 lakh Ayushman Bharat PM-JAY cover?",
    },
  },
  {
    knLabel: "👩 ಗೃಹ ಲಕ್ಷ್ಮಿ & ಉಜ್ವಲ",
    hiLabel: "👩 उज्ज्वला & महिला योजनाएं",
    enLabel: "👩 Gruha Lakshmi & Ujjwala",
    prompts: {
      kn: "ನಾನು ಮಹಿಳೆ, BPL ಪಡಿತರ ಚೀಟಿ ಇದೆ. ಗೃಹ ಲಕ್ಷ್ಮಿ ಮತ್ತು ಉಜ್ವಲ ಯೋಜನೆ ಸಿಗುತ್ತದೆಯೇ?",
      hi: "मैं महिला हूँ और मेरे पास BPL राशन कार्ड है। क्या मुझे उज्ज्वला और महिला योजना मिल सकती है?",
      en: "I am a woman with a BPL ration card. Can I get Ujjwala or Gruha Lakshmi?",
    },
  },
  {
    knLabel: "🎓 ಯುವ ನಿಧಿ & ಪಿಂಚಣಿ",
    hiLabel: "🎓 अटल पेंशन & युवा निधि",
    enLabel: "🎓 Yuva Nidhi & Atal Pension",
    prompts: {
      kn: "ನನಗೆ 25 ವರ್ಷ, ಪದವಿ ಮುಗಿಸಿದ್ದೇನೆ. ಯುವ ನಿಧಿ ಅಥವಾ ಅಟಲ್ ಪಿಂಚಣಿ ಸಿಗುತ್ತದೆಯೇ?",
      hi: "मेरी उम्र 25 वर्ष है। क्या मैं अटल पेंशन योजना (APY) के लिए पात्र हूँ?",
      en: "I am 25 years old and not paying income tax. Am I eligible for Atal Pension or Yuva Nidhi?",
    },
  },
] as const;

export default function VoiceAssistantPanel({
  lang,
  jurisdiction,
  profile,
  onResultsUpdate,
}: VoiceAssistantPanelProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [knSpeaker, setKnSpeaker] = useState<string>("chaitra_kn_conversation");
  const [hiSpeaker, setHiSpeaker] = useState<string>("shreya_hi_conversational");
  const [busyStage, setBusyStage] = useState<
    null | "transcribing" | "thinking" | "speaking"
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  const langCode = lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN";

  useEffect(() => {
    try {
      const cached = localStorage.getItem(CONVO_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as ChatTurn[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setTurns(parsed);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    const token = getSessionToken();
    fetch(`/api/v1/conversations?sessionToken=${encodeURIComponent(token)}`)
      .then((res) => res.json())
      .then((data: { messages?: Array<{ role: "user" | "assistant"; content: string; timestamp?: string }> }) => {
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          const restored: ChatTurn[] = data.messages.map((m, idx) => ({
            id: `restored-${idx}`,
            role: m.role,
            content: m.content,
          }));
          setTurns(restored);
        }
      })
      .catch(() => {
        // Ignore network errors on initial restore
      });
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [turns]);

  const handleSpeak = async (turn: ChatTurn) => {
    setErrorMsg(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingId(turn.id);
    setBusyStage("speaking");

    try {
      const selectedSpeaker =
        lang === "kn" ? knSpeaker : lang === "hi" ? hiSpeaker : undefined;

      const res = await fetch("/api/v1/voice/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: turn.content,
          language_code: langCode,
          speaker: selectedSpeaker,
        }),
      });
      const data = (await res.json()) as {
        audio_base64?: string;
        mime_type?: string;
        error?: string;
      };

      if (!res.ok || !data.audio_base64) {
        setErrorMsg(data.error ?? "Speech synthesis failed.");
        setPlayingId(null);
        return;
      }

      const audio = new Audio(
        `data:${data.mime_type ?? "audio/wav"};base64,${data.audio_base64}`
      );
      audioRef.current = audio;
      audio.onended = () => setPlayingId(null);
      await audio.play();
    } catch {
      setErrorMsg(
        lang === "kn"
          ? "ಧ್ವನಿ ಪ್ಲೇ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
          : lang === "hi"
            ? "ऑडियो चलाया नहीं जा सका।"
            : "Could not play synthesized audio."
      );
      setPlayingId(null);
    } finally {
      setBusyStage(null);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingId(null);
  };

  const sendMessageToAssistant = async (
    text: string,
    shouldAutoSpeak = autoSpeak
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setErrorMsg(null);
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextTurns = [...turns, userTurn];
    setTurns(nextTurns);
    setInput("");
    setBusyStage("thinking");

    try {
      const res = await fetch("/api/v1/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          language: lang,
          jurisdiction,
          profile,
          history: turns.map((t) => ({ role: t.role, content: t.content })),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        matched_schemes?: SeedScheme[];
        evaluations?: Record<string, EligibilityEvaluationResult>;
        prism_triage?: PrismTriage | null;
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error ?? "Assistant request failed.");
        return;
      }

      const assistantTurn: ChatTurn = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply || "",
        triage: data.prism_triage ?? null,
      };
      const updatedTurns = [...nextTurns, assistantTurn];
      setTurns(updatedTurns);

      try {
        localStorage.setItem(CONVO_STORAGE_KEY, JSON.stringify(updatedTurns));
      } catch {
        // Ignore storage errors
      }
      fetch("/api/v1/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_token: getSessionToken(),
          language: langCode,
          jurisdiction,
          messages: updatedTurns.map((t) => ({
            role: t.role,
            content: t.content,
            timestamp: new Date().toISOString(),
          })),
        }),
      }).catch(() => {
        // Non-blocking persistence
      });

      if (
        onResultsUpdate &&
        (data.matched_schemes?.length ||
          (data.evaluations && Object.keys(data.evaluations).length > 0))
      ) {
        onResultsUpdate(data.matched_schemes ?? [], data.evaluations ?? {});
      }

      if (shouldAutoSpeak && assistantTurn.content) {
        await handleSpeak(assistantTurn);
      }
    } catch {
      setErrorMsg(
        lang === "kn"
          ? "ಸಹಾಯಕ ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
          : lang === "hi"
            ? "सहायक सर्वर से संपर्क नहीं हो सका।"
            : "Could not reach the assistant API."
      );
    } finally {
      setBusyStage(null);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const startRecording = async () => {
    setErrorMsg(null);
    stopAudio();
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        lang === "kn"
          ? "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ರೋಫೋನ್ ರೆಕಾರ್ಡಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ."
          : lang === "hi"
            ? "इस ब्राउज़र में माइक्रोफ़ोन रिकॉर्डिंग उपलब्ध नहीं है।"
            : "Microphone recording is not supported in this browser."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const baseMime = (recorder.mimeType || "audio/webm").split(";")[0].trim();
        const blob = new Blob(chunksRef.current, {
          type: baseMime || "audio/webm",
        });
        if (blob.size === 0) return;

        setBusyStage("transcribing");
        try {
          const form = new FormData();
          form.append("audio", blob, "voice-query.webm");
          form.append("language_code", langCode);

          const res = await fetch("/api/v1/voice/transcribe", {
            method: "POST",
            body: form,
          });
          const data = (await res.json()) as {
            transcript?: string;
            error?: string;
          };

          if (!res.ok) {
            setErrorMsg(data.error ?? "Transcription failed.");
            setBusyStage(null);
            return;
          }

          if (data.transcript?.trim()) {
            await sendMessageToAssistant(data.transcript.trim(), autoSpeak);
          } else {
            setErrorMsg(
              lang === "kn"
                ? "ಧ್ವನಿ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
                : lang === "hi"
                  ? "आवाज़ स्पष्ट नहीं सुनाई दी। कृपया पुनः प्रयास करें।"
                  : "Could not detect speech. Please try again."
            );
            setBusyStage(null);
          }
        } catch {
          setErrorMsg(
            lang === "kn"
              ? "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ವಿಫಲವಾಗಿದೆ."
              : lang === "hi"
                ? "वॉइस ट्रांसक्रिप्शन विफल रहा।"
                : "Voice transcription failed."
          );
          setBusyStage(null);
        }
      };

      recorder.start();
      setRecording(true);
      setSeconds(0);

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev >= 29) {
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setErrorMsg(
        lang === "kn"
          ? "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ."
          : lang === "hi"
            ? "माइक्रोफ़ोन की अनुमति अस्वीकार की गई।"
            : "Microphone permission was denied."
      );
    }
  };

  const statusHeadline = recording
    ? lang === "kn"
      ? `ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ... (${seconds}s / 30s)`
      : lang === "hi"
        ? `सुन रहा है... (${seconds}s / 30s)`
        : `Listening... (${seconds}s / 30s)`
    : busyStage === "transcribing"
      ? lang === "kn"
        ? "ಧ್ವನಿಯನ್ನು ಪಠ್ಯಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ..."
        : lang === "hi"
          ? "आवाज़ को टेक्स्ट में बदला जा रहा है..."
          : "Transcribing speech..."
      : busyStage === "thinking"
        ? lang === "kn"
          ? "ಸೂಕ್ತ ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ..."
          : lang === "hi"
            ? "सत्यापित योजनाओं की जांच की जा रही है..."
            : "Checking verified schemes..."
        : busyStage === "speaking"
          ? lang === "kn"
            ? "ಧ್ವನಿ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ..."
            : lang === "hi"
              ? "ऑडियो तैयार किया जा रहा है..."
              : "Generating voice..."
          : lang === "kn"
            ? "ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ"
            : lang === "hi"
              ? "हिंदी में बोलें या नीचे लिखें"
              : "Speak in Kannada, Hindi, or English, or type below";

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              disabled={busyStage === "transcribing" || busyStage === "thinking"}
              aria-label={recording ? "Stop recording" : "Speak"}
              className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-all active:scale-95 disabled:opacity-60 ${
                recording
                  ? "bg-red-600 ring-4 ring-red-500/30 hover:bg-red-700"
                  : "bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              }`}
            >
            {recording ? (
              <span className="h-4 w-4 rounded-xs bg-white" />
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
                />
              </svg>
            )}
          </button>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {statusHeadline}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Saaras v4 · Sarvam Prism · Sarvam-105B · Bulbul v4 Flash ({langCode})
            </p>
          </div>
        </div>

        {/* Auto-speak + Voice Persona */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={(e) => setAutoSpeak(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-700"
            />
            <span>
              {lang === "kn"
                ? "ಸ್ವಯಂ ಧ್ವನಿ"
                : lang === "hi"
                  ? "ऑटो-स्पीक"
                  : "Auto-speak"}
            </span>
          </label>

          {lang === "kn" && (
            <select
              aria-label="Kannada voice"
              value={knSpeaker}
              onChange={(e) => setKnSpeaker(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {KANNADA_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          )}

          {lang === "hi" && (
            <select
              aria-label="Hindi voice"
              value={hiSpeaker}
              onChange={(e) => setHiSpeaker(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {HINDI_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          )}

          {turns.length > 0 && (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setTurns([]);
                try {
                  localStorage.removeItem(CONVO_STORAGE_KEY);
                } catch {
                  // Ignore
                }
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {lang === "kn"
                ? "ಹೊಸ ಸಂವಾದ"
                : lang === "hi"
                  ? "नई बातचीत"
                  : "New Chat"}
            </button>
          )}
        </div>
      </div>

      {/* One-Click Example Prompts */}
      {turns.length === 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp.enLabel}
              type="button"
              disabled={busyStage !== null || recording}
              onClick={() => sendMessageToAssistant(qp.prompts[lang])}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-500 hover:text-emerald-800 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-emerald-500 dark:hover:text-emerald-300"
            >
              {lang === "kn"
                ? qp.knLabel
                : lang === "hi"
                  ? qp.hiLabel
                  : qp.enLabel}
            </button>
          ))}
        </div>
      )}

      {/* Conversation Thread */}
      {turns.length > 0 && (
        <div
          ref={chatContainerRef}
          className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1"
        >
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`flex ${
                turn.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                  turn.role === "user"
                    ? "bg-emerald-700 text-white dark:bg-emerald-600"
                    : "border border-slate-200 bg-slate-50 text-slate-800 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-100"
                }`}
              >
                <p className="whitespace-pre-wrap">{turn.content}</p>
                {turn.role === "assistant" && turn.triage && (
                  <p className="mt-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    ⚡ Sarvam Prism: {turn.triage.category} (
                    {Math.round(turn.triage.category_confidence * 100)}%) ·{" "}
                    {turn.triage.intent}
                  </p>
                )}
                {turn.role === "assistant" && turn.content && (
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        playingId === turn.id ? stopAudio() : handleSpeak(turn)
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300"
                    >
                      <span>
                        {playingId === turn.id
                          ? lang === "kn"
                            ? "⏹ ನಿಲ್ಲಿಸಿ"
                            : lang === "hi"
                              ? "⏹ रोकें"
                              : "⏹ Stop"
                          : lang === "kn"
                            ? "🔊 ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ"
                            : lang === "hi"
                              ? "🔊 हिंदी में सुनें"
                              : "🔊 Listen"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Text Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessageToAssistant(input);
        }}
        className="mt-4 flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === "kn"
              ? "ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಯನ್ನು ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ..."
              : lang === "hi"
                ? "अपनी स्थिति हिंदी में पूछें..."
                : "Ask JanSahayak in Kannada, Hindi, or English..."
          }
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:text-sm"
        />
        <button
          type="submit"
          disabled={busyStage === "thinking" || busyStage === "transcribing"}
          className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600 sm:text-sm"
        >
          {lang === "kn" ? "ಕಳುಹಿಸಿ" : lang === "hi" ? "भेजें" : "Ask"}
        </button>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200"
        >
          {errorMsg}
        </div>
      )}
      </div>
    </div>
  );
}
