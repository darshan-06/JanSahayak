"use client";

import { useEffect, useRef, useState } from "react";
import type { SeedScheme } from "@/data/schemes/karnataka";
import type {
  CitizenContext,
  EligibilityEvaluationResult,
} from "@/lib/eligibility/evaluator";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface VoiceAssistantPanelProps {
  lang: "kn" | "en";
  profile: CitizenContext;
  onResultsUpdate?: (
    schemes: SeedScheme[],
    evaluations: Record<string, EligibilityEvaluationResult>
  ) => void;
}

const KANNADA_VOICES = [
  { id: "chaitra_kn_conversation", kn: "ಚೈತ್ರಾ (ಸಹಜ)", en: "Chaitra (Conversational)" },
  { id: "chetan_kn_conversation", kn: "ಚೇತನ್ (ಸಹಜ)", en: "Chetan (Conversational)" },
  { id: "sahana_kn_customer", kn: "ಸಹನಾ (ಸಹಾಯಕ)", en: "Sahana (Helpful)" },
  { id: "manjunath_kn_ivr", kn: "ಮಂಜುನಾಥ್ (ಸ್ಪಷ್ಟ)", en: "Manjunath (Clear)" },
] as const;

const QUICK_PROMPTS = [
  {
    knLabel: "🌾 ರೈತ ಯೋಜನೆಗಳು",
    enLabel: "🌾 Farmer schemes",
    prompt: "ನಾನು ರೈತ. ನನಗೆ ಸರ್ಕಾರದಿಂದ ಯಾವ ಯೋಜನೆಗಳು ಸಿಗುತ್ತವೆ?",
  },
  {
    knLabel: "👩 ಗೃಹ ಲಕ್ಷ್ಮಿ ಅರ್ಹತೆ",
    enLabel: "👩 Gruha Lakshmi",
    prompt:
      "ನಾನು ಕರ್ನಾಟಕದ ಮಹಿಳೆ, ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ಕುಟುಂಬದ ಯಜಮಾನಿ. ನನಗೆ ಯಾವ ಯೋಜನೆಗಳು ಸಿಗುತ್ತವೆ?",
  },
  {
    knLabel: "🎓 ಯುವ ನಿಧಿ",
    enLabel: "🎓 Yuva Nidhi",
    prompt:
      "ನಾನು ಪದವಿ ಮುಗಿಸಿ 8 ತಿಂಗಳಿಂದ ಕೆಲಸವಿಲ್ಲದೆ ಇದ್ದೇನೆ. ನನಗೆ ಯುವ ನಿಧಿ ಸಿಗುತ್ತದೆಯೇ?",
  },
  {
    knLabel: "👴 ಹಿರಿಯ ನಾಗರಿಕರ ಪಿಂಚಣಿ",
    enLabel: "👴 Senior pension",
    prompt:
      "ನನಗೆ 68 ವರ್ಷ ವಯಸ್ಸು, ವಾರ್ಷಿಕ ಆದಾಯ 90,000 ರೂಪಾಯಿ. ನನಗೆ ಯಾವ ಪಿಂಚಣಿ ಯೋಜನೆ ಸಿಗುತ್ತದೆ?",
  },
] as const;

export default function VoiceAssistantPanel({
  lang,
  profile,
  onResultsUpdate,
}: VoiceAssistantPanelProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speaker, setSpeaker] = useState<string>("chaitra_kn_conversation");
  const [busyStage, setBusyStage] = useState<
    null | "transcribing" | "thinking" | "speaking"
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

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
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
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
      const res = await fetch("/api/v1/voice/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: turn.content,
          language_code: lang === "kn" ? "kn-IN" : "en-IN",
          speaker: lang === "kn" ? speaker : undefined,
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
          profile,
          history: turns.map((t) => ({ role: t.role, content: t.content })),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        matched_schemes?: SeedScheme[];
        evaluations?: Record<string, EligibilityEvaluationResult>;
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
      };
      setTurns([...nextTurns, assistantTurn]);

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
          form.append("audio", blob, "kannada-query.webm");
          form.append("language_code", "kn-IN");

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
                : "Could not detect speech. Please try again."
            );
            setBusyStage(null);
          }
        } catch {
          setErrorMsg(
            lang === "kn"
              ? "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ವಿಫಲವಾಗಿದೆ."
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
          : "Microphone permission was denied."
      );
    }
  };

  return (
    <div className="mt-5 rounded-xl border border-emerald-900/10 bg-slate-50/70 p-4 dark:border-emerald-500/15 dark:bg-slate-900/50">
      {/* Top Voice Controls Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={recording ? stopRecording : startRecording}
            disabled={busyStage === "transcribing" || busyStage === "thinking"}
            aria-label={
              recording
                ? lang === "kn"
                  ? "ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ"
                  : "Stop recording"
                : lang === "kn"
                  ? "ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ"
                  : "Speak in Kannada"
            }
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition active:scale-95 disabled:opacity-60 ${
              recording
                ? "animate-pulse bg-red-600 hover:bg-red-700"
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
              {recording
                ? lang === "kn"
                  ? `ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ... (${seconds}s / 30s)`
                  : `Listening... (${seconds}s / 30s)`
                : busyStage === "transcribing"
                  ? lang === "kn"
                    ? "ಕನ್ನಡ ಧ್ವನಿಯನ್ನು ಪಠ್ಯಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ..."
                    : "Transcribing Kannada speech..."
                  : busyStage === "thinking"
                    ? lang === "kn"
                      ? "ಸೂಕ್ತ ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ..."
                      : "Checking verified schemes..."
                    : busyStage === "speaking"
                      ? lang === "kn"
                        ? "ಕನ್ನಡ ಧ್ವನಿ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ..."
                        : "Generating Kannada voice..."
                      : lang === "kn"
                        ? "ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ"
                        : "Speak in Kannada or type below"}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Sarvam Saaras v4 · Sarvam-105B · Bulbul v4 Flash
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
            <span>{lang === "kn" ? "ಸ್ವಯಂ ಧ್ವನಿ" : "Auto-speak"}</span>
          </label>

          {lang === "kn" && (
            <select
              aria-label="Kannada voice"
              value={speaker}
              onChange={(e) => setSpeaker(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {KANNADA_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.kn}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* One-Click Example Prompts (shown before conversation starts) */}
      {turns.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp.prompt}
              type="button"
              disabled={busyStage !== null || recording}
              onClick={() => sendMessageToAssistant(qp.prompt)}
              className="rounded-full border border-emerald-700/20 bg-white px-3 py-1 text-xs font-medium text-emerald-800 transition hover:border-emerald-600 hover:bg-emerald-50 disabled:opacity-50 dark:border-emerald-700/40 dark:bg-[#111b16] dark:text-emerald-300 dark:hover:bg-emerald-950/60"
            >
              {lang === "kn" ? qp.knLabel : qp.enLabel}
            </button>
          ))}
        </div>
      )}

      {/* Conversation Thread */}
      {turns.length > 0 && (
        <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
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
                    : "border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-[#111b16] dark:text-slate-200"
                }`}
              >
                <p className="whitespace-pre-wrap">{turn.content}</p>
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
                            : "⏹ Stop"
                          : lang === "kn"
                            ? "🔊 ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ"
                            : "🔊 Listen"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={threadEndRef} />
        </div>
      )}

      {/* Text Input to Assistant */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessageToAssistant(input);
        }}
        className="mt-3 flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === "kn"
              ? "ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿಯನ್ನು ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ..."
              : "Ask JanSahayak in Kannada or English..."
          }
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:text-sm"
        />
        <button
          type="submit"
          disabled={busyStage === "thinking" || busyStage === "transcribing"}
          className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600 sm:text-sm"
        >
          {lang === "kn" ? "ಕಳುಹಿಸಿ" : "Ask"}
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
  );
}
