"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import type {
  AppLanguage,
  GovernmentScope,
  SeedScheme,
} from "@/data/schemes/types";
import type { EligibilityEvaluationResult } from "@/lib/eligibility/evaluator";
import { getLocalizedSchemeText } from "@/lib/schemes/i18n";
import SchemeDetailModal from "@/components/SchemeDetailModal";
import VoiceAssistantPanel from "@/components/VoiceAssistantPanel";
import DocumentUploadPanel, {
  type ExtractedProfileFields,
} from "@/components/DocumentUploadPanel";
import ApplicationPrepSheet from "@/components/ApplicationPrepSheet";
import VoiceAgentCallModal from "@/components/VoiceAgentCallModal";
import { CENTRAL_SCHEMES } from "@/data/schemes/central";
import { KARNATAKA_SCHEMES } from "@/data/schemes/karnataka";

type Theme = "light" | "dark";

interface HealthResponse {
  status: string;
  application: string;
  version: string;
}

interface EvaluationItem {
  scheme_id: string;
  slug: string;
  evaluation: EligibilityEvaluationResult;
}

const COPY: Record<
  AppLanguage,
  {
    brand: string;
    brandSub: string;
    regionBadge: string;
    tagline: string;
    greeting: string;
    intro: string;
    searchPlaceholder: string;
    searchButton: string;
    checkEligibilityBtn: string;
    hideEligibilityBtn: string;
    evaluateBtn: string;
    clearProfileBtn: string;
    viewDetails: string;
    portalsHeading: string;
    statusOnline: string;
    statusChecking: string;
    statusOffline: string;
    noSchemes: string;
    footerNote: string;
  }
> = {
  kn: {
    brand: "ಜನಸಹಾಯಕ",
    brandSub: "JanSahayak",
    regionBadge: "ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಸೇವೆಗಳು",
    tagline:
      "ನಿಮ್ಮ ಸರ್ಕಾರಿ ಸೌಲಭ್ಯಗಳನ್ನು ತಿಳಿಯಿರಿ, ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ, ಅರ್ಜಿಗೆ ಸಿದ್ಧರಾಗಿ.",
    greeting: "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಯಾವ ಸರ್ಕಾರಿ ಸೌಲಭ್ಯ ಬೇಕು?",
    intro:
      "ಕೇಂದ್ರ ಸರ್ಕಾರ ಮತ್ತು ಕರ್ನಾಟಕ ರಾಜ್ಯದ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ, ಧ್ವನಿ/ದಾಖಲೆ ಮೂಲಕ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿಯನ್ನು ಪಡೆಯಿರಿ.",
    searchPlaceholder:
      "ಯೋಜನೆ ಹುಡುಕಿ (ಉದಾ: PM-KISAN, ಆಯುಷ್ಮಾನ್, ಗೃಹ ಲಕ್ಷ್ಮಿ, ರೈತ)...",
    searchButton: "ಹುಡುಕಿ",
    checkEligibilityBtn: "ತ್ವರಿತ ಅರ್ಹತೆ ಪರಿಶೀಲನೆ",
    hideEligibilityBtn: "ಫಾರ್ಮ್ ಮುಚ್ಚಿ",
    evaluateBtn: "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ",
    clearProfileBtn: "ರೀಸೆಟ್",
    viewDetails: "ವಿವರಗಳು ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿ →",
    portalsHeading: "ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳು",
    statusOnline: "ಸೇವೆ ಸಿದ್ಧವಾಗಿದೆ",
    statusChecking: "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    statusOffline: "ಸರ್ವರ್ ಸಂಪರ್ಕವಿಲ್ಲ",
    noSchemes: "ಈ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    footerNote:
      "ಜನಸಹಾಯಕ ಮಾಹಿತಿ ಮತ್ತು ಅರ್ಜಿ ಸಿದ್ಧತೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ; ಅರ್ಜಿಗಳನ್ನು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳ ಮೂಲಕವೇ ಸಲ್ಲಿಸಬೇಕು.",
  },
  hi: {
    brand: "जनसहायक",
    brandSub: "JanSahayak",
    regionBadge: "केंद्र और कर्नाटक सरकारी सेवाएं",
    tagline:
      "अपनी सरकारी योजनाओं को जानें, पात्रता जांचें, आवेदन के लिए तैयार हों।",
    greeting: "नमस्कार! आपको कौन-सी सरकारी योजना चाहिए?",
    intro:
      "केंद्र और राज्य सरकार की योजनाएं खोजें, आवाज़ या दस्तावेज़ से पात्रता जांचें और आवश्यक दस्तावेज़ों की सूची पाएं।",
    searchPlaceholder:
      "योजना खोजें (जैसे: PM-KISAN, आयुष्मान, उज्ज्वला, किसान, पेंशन)...",
    searchButton: "खोजें",
    checkEligibilityBtn: "त्वरित पात्रता जांच",
    hideEligibilityBtn: "फ़ॉर्म बंद करें",
    evaluateBtn: "पात्रता जांचें",
    clearProfileBtn: "रीसेट",
    viewDetails: "विवरण और दस्तावेज़ सूची →",
    portalsHeading: "आधिकारिक सरकारी पोर्टल",
    statusOnline: "API सक्रिय",
    statusChecking: "जांच हो रही है...",
    statusOffline: "API अनुपलब्ध",
    noSchemes: "आपकी खोज से कोई योजना नहीं मिली।",
    footerNote:
      "जनसहायक योजना खोजने और दस्तावेज़ तैयार करने में मदद करता है; आवेदन आधिकारिक सरकारी पोर्टल पर ही जमा किए जाते हैं।",
  },
  en: {
    brand: "JanSahayak",
    brandSub: "ಜನಸಹಾಯಕ",
    regionBadge: "Central & Karnataka Government Services",
    tagline:
      "Understand your government benefits. Check eligibility. Get application-ready.",
    greeting: "Namaskara! Which government benefit do you need?",
    intro:
      "Search Central & State schemes, check eligibility via voice or document scan, and prepare your required document checklist.",
    searchPlaceholder:
      "Search schemes (e.g., PM-KISAN, Ayushman, Gruha Lakshmi, pension)...",
    searchButton: "Search",
    checkEligibilityBtn: "Quick Eligibility Check",
    hideEligibilityBtn: "Hide Form",
    evaluateBtn: "Check Eligibility",
    clearProfileBtn: "Reset",
    viewDetails: "Details & Document Checklist →",
    portalsHeading: "Official Government Citizen Portals",
    statusOnline: "API Connected",
    statusChecking: "Checking API...",
    statusOffline: "API Unavailable",
    noSchemes: "No schemes matched your search.",
    footerNote:
      "JanSahayak helps you discover schemes and prepare documents; final applications are submitted on official government portals.",
  },
};

const OFFICIAL_PORTALS = [
  {
    scope: "central" as const,
    name: "PM-KISAN",
    knDesc: "ರೈತ ಸಮ್ಮಾನ್ ನಿಧಿ (₹6,000/ವರ್ಷ)",
    hiDesc: "किसान सम्मान निधि (₹6,000/वर्ष)",
    enDesc: "Farmer income support (₹6,000/yr)",
    url: "https://pmkisan.gov.in/",
  },
  {
    scope: "central" as const,
    name: "Ayushman Bharat (PM-JAY)",
    knDesc: "₹5 ಲಕ್ಷ ಆರೋಗ್ಯ ವಿಮೆ",
    hiDesc: "₹5 लाख स्वास्थ्य बीमा",
    enDesc: "₹5 lakh health cover",
    url: "https://beneficiary.nha.gov.in/",
  },
  {
    scope: "central" as const,
    name: "PM Ujjwala Yojana",
    knDesc: "ಉಚಿತ LPG ಸಂಪರ್ಕ",
    hiDesc: "मुफ्त LPG गैस कनेक्शन",
    enDesc: "Free LPG connection",
    url: "https://www.pmuy.gov.in/",
  },
  {
    scope: "central" as const,
    name: "JanSuraksha (APY)",
    knDesc: "ಅಟಲ್ ಪಿಂಚಣಿ ಮತ್ತು ಸುರಕ್ಷಾ",
    hiDesc: "अटल पेंशन एवं सुरक्षा योजनाएं",
    enDesc: "Atal Pension & social security",
    url: "https://jansuraksha.gov.in/",
  },
  {
    scope: "karnataka" as const,
    name: "Seva One (Namma Seve)",
    knDesc: "1,086+ ಸಂಯೋಜಿತ ಸೇವೆಗಳು",
    hiDesc: "1,086+ एकीकृत सेवाएं",
    enDesc: "1,086+ integrated citizen services",
    url: "https://sevaone.karnataka.gov.in/",
  },
  {
    scope: "karnataka" as const,
    name: "Seva Sindhu Guarantees",
    knDesc: "ಗೃಹ ಲಕ್ಷ್ಮಿ, ಗೃಹ ಜ್ಯೋತಿ, ಯುವ ನಿಧಿ",
    hiDesc: "गृह लक्ष्मी, गृह ज्योति, युवा निधि",
    enDesc: "Gruha Lakshmi, Gruha Jyothi, Yuva Nidhi",
    url: "https://sevasindhugs.karnataka.gov.in/",
  },
  {
    scope: "karnataka" as const,
    name: "Nadakacheri",
    knDesc: "ಜಾತಿ, ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ",
    hiDesc: "जाति एवं आय प्रमाण पत्र",
    enDesc: "Caste & Income Certificates",
    url: "https://nadakacheri.karnataka.gov.in/",
  },
  {
    scope: "karnataka" as const,
    name: "State Scholarship Portal (SSP)",
    knDesc: "ವಿದ್ಯಾಸಿರಿ ಮತ್ತು ರೈತ ವಿದ್ಯಾನಿಧಿ",
    hiDesc: "विद्यासिरी और रैता विद्या निधि",
    enDesc: "Vidyasiri & Raitha Vidya Nidhi",
    url: "https://ssp.postmatric.karnataka.gov.in/",
  },
];

export default function HomeClient() {
  const [lang, setLang] = useState<AppLanguage>("kn");
  const [jurisdiction, setJurisdiction] = useState<GovernmentScope>("all");
  const [health, setHealth] = useState<"checking" | "ok" | "error">("checking");
  const [query, setQuery] = useState("");
  const [schemes, setSchemes] = useState<SeedScheme[]>([]);
  const [hasResultsView, setHasResultsView] = useState(false);
  const [loadingSchemes, setLoadingSchemes] = useState(false);
  const [activeScheme, setActiveScheme] = useState<SeedScheme | null>(null);
  const [showPrepSheet, setShowPrepSheet] = useState(false);
  const [showSamvaadModal, setShowSamvaadModal] = useState(false);
  const [prepCompleted, setPrepCompleted] = useState(false);

  const samvaadApiKey = process.env.NEXT_PUBLIC_SARVAM_WIDGET_API_KEY?.trim();
  const samvaadAgentId = process.env.NEXT_PUBLIC_SARVAM_AGENT_ID?.trim();
  const samvaadOrgId = process.env.NEXT_PUBLIC_SARVAM_ORG_ID?.trim();
  const samvaadWorkspaceId = process.env.NEXT_PUBLIC_SARVAM_WORKSPACE_ID?.trim();
  const isSamvaadConfigured = Boolean(
    samvaadApiKey && samvaadAgentId && samvaadOrgId && samvaadWorkspaceId
  );

  const handleOpenLiveCall = () => {
    if (!isSamvaadConfigured) {
      setShowSamvaadModal(true);
      return;
    }
    const widget = document.querySelector("sarvam-widget");
    const shadowBtn = widget?.shadowRoot?.querySelector("button");
    if (shadowBtn) {
      shadowBtn.click();
    } else {
      setShowSamvaadModal(true);
    }
  };

  // Quick Citizen Eligibility Profile State
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [occupation, setOccupation] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [rationCardType, setRationCardType] = useState("");
  const [annualIncome, setAnnualIncome] = useState("");
  const [isCoopMember, setIsCoopMember] = useState(false);
  const [evaluations, setEvaluations] = useState<
    Record<string, EligibilityEvaluationResult>
  >({});
  const [evaluating, setEvaluating] = useState(false);

  // Search-bar Dictate (Sarvam Dictate API) state
  const [dictating, setDictating] = useState(false);
  const [dictateBusy, setDictateBusy] = useState(false);
  const [dictateError, setDictateError] = useState<string | null>(null);
  const dictateRecorderRef = useRef<MediaRecorder | null>(null);
  const dictateChunksRef = useRef<Blob[]>([]);

  const t = COPY[lang];

  useEffect(() => {
    const saved = localStorage.getItem("jansahayak-theme") as Theme | null;
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const initial: Theme = saved ?? (prefersDark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("jansahayak-theme", isDark ? "dark" : "light");
  };

  useEffect(() => {
    let active = true;
    fetch("/api/v1/health")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("HTTP"))))
      .then((data: HealthResponse) => {
        if (active && data.status === "ok") setHealth("ok");
        else if (active) setHealth("error");
      })
      .catch(() => {
        if (active) setHealth("error");
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchSchemes = useCallback(
    async (qText: string, scope: GovernmentScope = jurisdiction) => {
      setLoadingSchemes(true);
      setHasResultsView(true);
      try {
        const params = new URLSearchParams({ jurisdiction: scope });
        if (qText.trim()) params.set("q", qText.trim());
        const res = await fetch(`/api/v1/schemes?${params.toString()}`);
        const data = (await res.json()) as { schemes?: SeedScheme[] };
        setSchemes(data.schemes ?? []);
      } catch {
        setSchemes([]);
      } finally {
        setLoadingSchemes(false);
      }
    },
    [jurisdiction]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    fetchSchemes(query, jurisdiction);
  };

  const handleToggleDictate = async () => {
    setDictateError(null);
    if (dictating) {
      if (
        dictateRecorderRef.current &&
        dictateRecorderRef.current.state !== "inactive"
      ) {
        dictateRecorderRef.current.stop();
      }
      setDictating(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setDictateError(
        lang === "kn"
          ? "ಮೈಕ್ರೋಫೋನ್ ಲಭ್ಯವಿಲ್ಲ."
          : lang === "hi"
            ? "माइक्रोफ़ोन उपलब्ध नहीं है।"
            : "Microphone not supported."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      dictateChunksRef.current = [];
      dictateRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) dictateChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const baseMime = (recorder.mimeType || "audio/webm").split(";")[0].trim();
        const blob = new Blob(dictateChunksRef.current, {
          type: baseMime || "audio/webm",
        });
        if (blob.size === 0) return;

        setDictateBusy(true);
        try {
          const form = new FormData();
          form.append("audio", blob, "dictate.webm");
          form.append(
            "language_code",
            lang === "kn" ? "kn-IN" : lang === "hi" ? "hi-IN" : "en-IN"
          );

          const res = await fetch("/api/v1/voice/dictate", {
            method: "POST",
            body: form,
          });
          const data = (await res.json()) as {
            text?: string;
            error?: string;
          };

          if (!res.ok) {
            setDictateError(data.error ?? "Dictate failed.");
            return;
          }

          if (data.text?.trim()) {
            const cleanText = data.text.trim();
            setQuery(cleanText);
            await fetchSchemes(cleanText, jurisdiction);
          }
        } catch {
          setDictateError("Dictate request failed.");
        } finally {
          setDictateBusy(false);
        }
      };

      recorder.start();
      setDictating(true);
    } catch {
      setDictateError(
        lang === "kn"
          ? "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ."
          : lang === "hi"
            ? "माइक्रोफ़ोन की अनुमति अस्वीकार की गई।"
            : "Microphone permission denied."
      );
    }
  };

  const evaluateProfile = async (
    overrides?: Partial<{
      occupation: string;
      gender: string;
      age: string;
      rationCardType: string;
      annualIncome: string;
      categoryTag?: string;
      district?: string;
    }>
  ) => {
    const occ = overrides?.occupation ?? occupation;
    const gen = overrides?.gender ?? gender;
    const ageVal = overrides?.age ?? age;
    const ration = overrides?.rationCardType ?? rationCardType;
    const inc = overrides?.annualIncome ?? annualIncome;

    setEvaluating(true);
    try {
      const parsedAge = ageVal ? Number(ageVal) : undefined;
      const parsedIncome = inc ? Number(inc) : undefined;

      const res = await fetch("/api/v1/eligibility/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jurisdiction,
          profile: {
            occupation: occ || undefined,
            gender: gen || undefined,
            age: Number.isFinite(parsedAge) ? parsedAge : undefined,
            annual_income_inr: Number.isFinite(parsedIncome)
              ? parsedIncome
              : undefined,
            category_tag: overrides?.categoryTag,
            district: overrides?.district,
            attributes: {
              ration_card_type: ration || undefined,
              is_farmer_family: occ === "farmer" ? true : undefined,
              is_cooperative_member: isCoopMember ? true : undefined,
              is_govt_employee: false,
            },
          },
        }),
      });
      const data = (await res.json()) as { results?: EvaluationItem[] };
      const map: Record<string, EligibilityEvaluationResult> = {};
      for (const item of data.results ?? []) {
        map[item.scheme_id] = item.evaluation;
      }
      setEvaluations(map);
      if (schemes.length === 0) {
        await fetchSchemes("", jurisdiction);
      } else {
        setHasResultsView(true);
      }
    } finally {
      setEvaluating(false);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    await evaluateProfile();
  };

  const handleApplyExtractedFields = async (
    fields: ExtractedProfileFields,
    matchedDocKeys?: string[]
  ) => {
    // Auto-tick matching documents on localStorage checklists across all schemes
    if (matchedDocKeys && matchedDocKeys.length > 0) {
      const keySet = new Set(matchedDocKeys);
      const allKnownSchemes = [...KARNATAKA_SCHEMES, ...CENTRAL_SCHEMES];
      for (const s of allKnownSchemes) {
        const matchingDocs = s.documents.filter((d) =>
          keySet.has(d.document_key)
        );
        if (matchingDocs.length > 0) {
          try {
            const storageKey = `jansahayak-checklist-${s.slug}`;
            const raw = localStorage.getItem(storageKey);
            const current = raw
              ? (JSON.parse(raw) as Record<string, boolean>)
              : {};
            for (const d of matchingDocs) {
              current[d.document_key] = true;
            }
            localStorage.setItem(storageKey, JSON.stringify(current));
          } catch {
            // Ignore storage errors
          }
        }
      }
    }

    const nextOccupation = fields.occupation ?? occupation;
    const nextGender = fields.gender ?? gender;
    const nextAge = fields.age !== undefined ? String(fields.age) : age;
    const nextRation = fields.ration_card_type ?? rationCardType;
    const nextIncome =
      fields.annual_income_inr !== undefined
        ? String(fields.annual_income_inr)
        : annualIncome;

    setOccupation(nextOccupation);
    setGender(nextGender);
    setAge(nextAge);
    setRationCardType(nextRation);
    setAnnualIncome(nextIncome);
    setShowProfileForm(true);

    await evaluateProfile({
      occupation: nextOccupation,
      gender: nextGender,
      age: nextAge,
      rationCardType: nextRation,
      annualIncome: nextIncome,
      categoryTag: fields.category_tag,
      district: fields.district,
    });
  };

  const handleResetProfile = () => {
    setOccupation("");
    setGender("");
    setAge("");
    setRationCardType("");
    setAnnualIncome("");
    setIsCoopMember(false);
    setEvaluations({});
  };

  const visiblePortals = OFFICIAL_PORTALS.filter(
    (p) => jurisdiction === "all" || p.scope === jurisdiction
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#090b0f] transition-colors">
      {/* Top Civic Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-[#090b0f]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white font-bold text-lg shadow-sm dark:bg-emerald-600">
              {lang === "hi" ? "ज" : lang === "en" ? "J" : "ಜ"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                  {t.brand}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.brandSub}
                </span>
              </div>
              <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                {t.regionBadge}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenLiveCall}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <svg
                className="h-3.5 w-3.5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z"
                />
              </svg>
              <span>
                {lang === "kn"
                  ? "ಲೈವ್ ಕರೆ"
                  : lang === "hi"
                    ? "लाइव कॉल"
                    : "Live Call"}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              title="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <svg
                className="hidden h-4 w-4 dark:block"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
                />
              </svg>
              <svg
                className="block h-4 w-4 dark:hidden"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
                />
              </svg>
            </button>

            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              {(
                [
                  { code: "kn", label: "ಕನ್ನಡ" },
                  { code: "hi", label: "हिंदी" },
                  { code: "en", label: "English" },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`rounded-md px-2 py-1.5 transition-colors sm:px-2.5 ${
                    lang === item.code
                      ? "bg-white text-emerald-800 shadow-xs dark:bg-slate-900 dark:text-emerald-400"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Clean Editorial Search & Scope Bar */}
        <section
          aria-labelledby="hero-heading"
          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90 sm:p-7"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {t.tagline}
              </p>
              <h1
                id="hero-heading"
                className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl"
              >
                {t.greeting}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.intro}
              </p>
            </div>

            {/* Government Scope Selector */}
            <div
              role="group"
              aria-label="Government scope"
              className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              {(
                [
                  {
                    id: "all",
                    kn: "ಎಲ್ಲಾ",
                    hi: "सभी",
                    en: "All Govts",
                  },
                  {
                    id: "central",
                    kn: "ಕೇಂದ್ರ",
                    hi: "केंद्र",
                    en: "Central",
                  },
                  {
                    id: "karnataka",
                    kn: "ಕರ್ನಾಟಕ",
                    hi: "कर्नाटक",
                    en: "Karnataka",
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setJurisdiction(item.id);
                    if (hasResultsView) {
                      fetchSchemes(query, item.id);
                    }
                  }}
                  className={`rounded-md px-2.5 py-1.5 transition-colors ${
                    jurisdiction === item.id
                      ? "bg-white text-emerald-800 shadow-xs dark:bg-slate-900 dark:text-emerald-400"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  }`}
                >
                  {lang === "kn" ? item.kn : lang === "hi" ? item.hi : item.en}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar + Sarvam Dictate */}
          <form onSubmit={handleSearchSubmit} className="mt-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex flex-1 items-center gap-1.5 rounded-xl border border-slate-300 bg-white pr-2 focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="flex-1 bg-transparent px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={handleToggleDictate}
                  disabled={dictateBusy}
                  title="Sarvam Dictate (Voice Search)"
                  aria-label="Dictate search query"
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    dictating
                      ? "animate-pulse bg-red-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {dictating
                    ? "⏹"
                    : dictateBusy
                      ? "..."
                      : "🎙️ Dictate"}
                </button>
              </div>
              <button
                type="submit"
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {t.searchButton}
              </button>
              <button
                type="button"
                onClick={() => setShowProfileForm((v) => !v)}
                className="rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
              >
                {showProfileForm
                  ? t.hideEligibilityBtn
                  : t.checkEligibilityBtn}
              </button>
              <button
                type="button"
                onClick={() => fetchSchemes("", jurisdiction)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {lang === "kn"
                  ? "ಎಲ್ಲಾ ಯೋಜನೆಗಳು"
                  : lang === "hi"
                    ? "सभी योजनाएं"
                    : "Browse All"}
              </button>
            </div>
          </form>

          {dictateError && (
            <p className="mt-2 text-xs font-medium text-amber-800 dark:text-amber-300">
              {dictateError}
            </p>
          )}

          {/* Quick Citizen Eligibility Form */}
          {showProfileForm && (
            <form
              onSubmit={handleEvaluate}
              className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-5">
                <select
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">
                    {lang === "kn"
                      ? "ವೃತ್ತಿ (ಐಚ್ಛಿಕ)"
                      : lang === "hi"
                        ? "व्यवसाय (वैकल्पिक)"
                        : "Occupation"}
                  </option>
                  <option value="farmer">
                    {lang === "kn" ? "ರೈತರು" : lang === "hi" ? "किसान" : "Farmer"}
                  </option>
                  <option value="student">
                    {lang === "kn"
                      ? "ವಿದ್ಯಾರ್ಥಿ"
                      : lang === "hi"
                        ? "छात्र"
                        : "Student"}
                  </option>
                  <option value="unemployed">
                    {lang === "kn"
                      ? "ನಿರುದ್ಯೋಗಿ"
                      : lang === "hi"
                        ? "बेरोज़गार"
                        : "Unemployed"}
                  </option>
                  <option value="homemaker">
                    {lang === "kn"
                      ? "ಗೃಹಿಣಿ"
                      : lang === "hi"
                        ? "गृहिणी"
                        : "Homemaker"}
                  </option>
                </select>

                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">
                    {lang === "kn" ? "ಲಿಂಗ" : lang === "hi" ? "लिंग" : "Gender"}
                  </option>
                  <option value="female">
                    {lang === "kn" ? "ಮಹಿಳೆ" : lang === "hi" ? "महिला" : "Female"}
                  </option>
                  <option value="male">
                    {lang === "kn" ? "ಪುರುಷ" : lang === "hi" ? "पुरुष" : "Male"}
                  </option>
                  <option value="transgender">
                    {lang === "kn"
                      ? "ಲಿಂಗತ್ವ ಅಲ್ಪಸಂಖ್ಯಾತರು"
                      : lang === "hi"
                        ? "ट्रांसजेंडर"
                        : "Transgender"}
                  </option>
                </select>

                <input
                  type="number"
                  min={0}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder={
                    lang === "kn"
                      ? "ವಯಸ್ಸು (ಉದಾ: 66)"
                      : lang === "hi"
                        ? "आयु (उदा. 66)"
                        : "Age (e.g. 66)"
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />

                <select
                  value={rationCardType}
                  onChange={(e) => setRationCardType(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">
                    {lang === "kn"
                      ? "ಪಡಿತರ ಚೀಟಿ"
                      : lang === "hi"
                        ? "राशन कार्ड"
                        : "Ration Card"}
                  </option>
                  <option value="BPL">BPL</option>
                  <option value="AAY">AAY (Antyodaya)</option>
                  <option value="APL">APL</option>
                </select>

                <input
                  type="number"
                  min={0}
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(e.target.value)}
                  placeholder={
                    lang === "kn"
                      ? "ವಾರ್ಷಿಕ ಆದಾಯ (₹)"
                      : lang === "hi"
                        ? "वार्षिक आय (₹)"
                        : "Annual Income (₹)"
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isCoopMember}
                    onChange={(e) => setIsCoopMember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
                  />
                  <span>
                    {lang === "kn"
                      ? "ಸಹಕಾರಿ ಸಂಘ / SHG ಸದಸ್ಯರು"
                      : lang === "hi"
                        ? "सहकारी समिति / SHG सदस्य"
                        : "Cooperative Society / SHG Member"}
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetProfile}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {t.clearProfileBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={evaluating}
                    className="rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600"
                  >
                    {evaluating ? "..." : t.evaluateBtn}
                  </button>
                </div>
              </div>
            </form>
          )}

          </section>

        {/* 2-Column Interactive Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <VoiceAssistantPanel
              lang={lang}
              jurisdiction={jurisdiction}
              profile={{
                jurisdiction: "karnataka",
                occupation: occupation || undefined,
                gender: gender || undefined,
                age: age ? Number(age) : undefined,
                annual_income_inr: annualIncome
                  ? Number(annualIncome)
                  : undefined,
                attributes: {
                  ration_card_type: rationCardType || undefined,
                  is_farmer_family: occupation === "farmer" ? true : undefined,
                  is_cooperative_member: isCoopMember ? true : undefined,
                  is_govt_employee: false,
                },
              }}
              onResultsUpdate={(matched, evals) => {
                if (Object.keys(evals).length > 0) {
                  setEvaluations((prev) => ({ ...prev, ...evals }));
                }
                if (matched.length > 0) {
                  setSchemes(matched);
                  setHasResultsView(true);
                }
              }}
            />
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <DocumentUploadPanel
              lang={lang}
              onApplyExtractedFields={handleApplyExtractedFields}
            />

            {/* Compact 3-Step Readiness Card */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {lang === "kn"
                    ? "ಅರ್ಜಿ ಸಿದ್ಧತಾ ಹಂತಗಳು"
                    : lang === "hi"
                      ? "आवेदन तैयारी प्रगति"
                      : "Application Readiness"}
                </h2>
                {schemes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPrepCompleted(true);
                      setShowPrepSheet(true);
                    }}
                    className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    {lang === "kn"
                      ? "ಪಟ್ಟಿ ತೆರೆಯಿರಿ →"
                      : lang === "hi"
                        ? "पत्रक खोलें →"
                        : "Open Prep Sheet →"}
                  </button>
                )}
              </div>

              <div className="mt-3.5 space-y-2.5">
                {[
                  {
                    step: "1",
                    done: true,
                    kn: "ಮಾತನಾಡಿ ಅಥವಾ ದಾಖಲೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
                    hi: "बोलें या दस्तावेज़ स्कैन करें",
                    en: "Speak or Scan Document",
                  },
                  {
                    step: "2",
                    done:
                      hasResultsView || Object.keys(evaluations).length > 0,
                    kn: "ನಿಯಮಗಳ ಪ್ರಕಾರ ಅರ್ಹತೆ ಪರಿಶೀಲನೆ",
                    hi: "नियमों के अनुसार पात्रता जांच",
                    en: "Deterministic Eligibility Check",
                  },
                  {
                    step: "3",
                    done: prepCompleted,
                    kn: "ದಾಖಲೆ ಪಟ್ಟಿ ಮತ್ತು ಅಧಿಕೃತ ಕೊಂಡಿ ಪಡೆಯಿರಿ",
                    hi: "दस्तावेज़ सूची और पोर्टल लिंक पाएं",
                    en: "Download / Share Prep Sheet",
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        item.done
                          ? "bg-emerald-700 text-white dark:bg-emerald-600"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {item.done ? "✓" : item.step}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        item.done
                          ? "text-slate-900 dark:text-slate-100"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {lang === "kn"
                        ? item.kn
                        : lang === "hi"
                          ? item.hi
                          : item.en}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Matched / Searched Schemes */}
        {hasResultsView && (
          <section aria-labelledby="schemes-heading" className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="schemes-heading"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                {lang === "kn"
                  ? "ಸೂಕ್ತ ಯೋಜನೆಗಳು"
                  : lang === "hi"
                    ? "उपयुक्त योजनाएं"
                    : "Matching Schemes"}
              </h2>
              <div className="flex items-center gap-3">
                {schemes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPrepCompleted(true);
                      setShowPrepSheet(true);
                    }}
                    className="rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  >
                    {lang === "kn"
                      ? "📋 ಅರ್ಜಿ ಸಿದ್ಧತಾ ಪಟ್ಟಿ"
                      : lang === "hi"
                        ? "📋 आवेदन तैयारी पत्रक"
                        : "📋 Application-Ready Sheet"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setHasResultsView(false);
                    setSchemes([]);
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {lang === "kn"
                    ? "ತೆರವುಗೊಳಿಸಿ"
                    : lang === "hi"
                      ? "साफ़ करें"
                      : "Clear"}
                </button>
              </div>
            </div>

            {loadingSchemes ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111b16]"
                  />
                ))}
              </div>
            ) : schemes.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#111b16] dark:text-slate-400">
                {t.noSchemes}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {schemes.map((scheme) => {
                  const evalResult = evaluations[scheme.id];
                  const st = getLocalizedSchemeText(scheme, lang);
                  const govLabel =
                    scheme.jurisdiction === "central"
                      ? lang === "kn"
                        ? "ಕೇಂದ್ರ ಸರ್ಕಾರ"
                        : lang === "hi"
                          ? "केंद्र सरकार"
                          : "Central Govt"
                      : lang === "kn"
                        ? "ಕರ್ನಾಟಕ"
                        : lang === "hi"
                          ? "कर्नाटक"
                          : "Karnataka";

                  return (
                    <article
                      key={scheme.id}
                      className={`flex flex-col justify-between rounded-2xl border border-l-4 bg-white p-4.5 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md dark:bg-zinc-900/90 ${
                        evalResult?.outcome === "eligible"
                          ? "border-slate-200 border-l-emerald-600 dark:border-zinc-800 dark:border-l-emerald-500"
                          : evalResult?.outcome === "not_eligible"
                            ? "border-slate-200 border-l-red-500 dark:border-zinc-800 dark:border-l-red-500"
                            : evalResult?.outcome === "needs_information"
                              ? "border-slate-200 border-l-amber-500 dark:border-zinc-800 dark:border-l-amber-500"
                              : "border-slate-200 border-l-slate-300 hover:border-emerald-400 dark:border-zinc-800 dark:border-l-zinc-700 dark:hover:border-emerald-600"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {govLabel}
                          </span>
                          {evalResult && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                evalResult.outcome === "eligible"
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300"
                                  : evalResult.outcome === "not_eligible"
                                    ? "bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300"
                                    : "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                              }`}
                            >
                              {evalResult.outcome === "eligible"
                                ? lang === "kn"
                                  ? "ಅರ್ಹರು"
                                  : lang === "hi"
                                    ? "पात्र"
                                    : "Eligible"
                                : evalResult.outcome === "not_eligible"
                                  ? lang === "kn"
                                    ? "ಅರ್ಹರಲ್ಲ"
                                    : lang === "hi"
                                      ? "अपात्र"
                                      : "Not Eligible"
                                  : lang === "kn"
                                    ? "ಮಾಹಿತಿ ಬೇಕು"
                                    : lang === "hi"
                                      ? "जानकारी चाहिए"
                                      : "Needs Info"}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                          {st.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {st.secondaryName}
                        </p>

                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                          {st.benefit}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                        <span className="text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                          {scheme.documents.length}{" "}
                          {lang === "kn"
                            ? "ದಾಖಲೆಗಳು"
                            : lang === "hi"
                              ? "दस्तावेज़"
                              : "docs"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveScheme(scheme)}
                          className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300"
                        >
                          {t.viewDetails}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Official Portals Strip */}
        <section aria-labelledby="portals-heading" className="mt-10">
          <h2
            id="portals-heading"
            className="mb-3 text-sm font-bold text-slate-800 dark:text-slate-200"
          >
            {t.portalsHeading}
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {visiblePortals.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-slate-200 bg-white p-3 transition hover:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900/90 dark:hover:border-emerald-600"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {portal.name}
                  </span>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400">
                    ↗
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === "kn"
                    ? portal.knDesc
                    : lang === "hi"
                      ? portal.hiDesc
                      : portal.enDesc}
                </p>
              </a>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 dark:border-zinc-800 dark:bg-[#090b0f]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 sm:text-left">
          <p>{t.footerNote}</p>
          <span className="shrink-0 font-medium text-slate-400 dark:text-slate-500">
            v0.2.0 · {health === "ok" ? "API OK" : "API"}
          </span>
        </div>
      </footer>

      {/* Scheme Details + Interactive Document Checklist Modal */}
      {activeScheme && (
        <SchemeDetailModal
          scheme={activeScheme}
          evaluation={evaluations[activeScheme.id]}
          lang={lang}
          onClose={() => setActiveScheme(null)}
        />
      )}

      {/* Printable / Shareable Application-Ready Prep Sheet */}
      {showPrepSheet && (
        <ApplicationPrepSheet
          schemes={schemes}
          evaluations={evaluations}
          lang={lang}
          onClose={() => setShowPrepSheet(false)}
        />
      )}

      {/* Sarvam Voice Agents (Samvaad) Live Call Modal (fallback / setup guide) */}
      {showSamvaadModal && (
        <VoiceAgentCallModal
          lang={lang}
          onClose={() => setShowSamvaadModal(false)}
        />
      )}

      {/* Global Samvaad Voice Agent Floating Widget */}
      {isSamvaadConfigured && (
        <>
          <Script
            src="https://cdn.jsdelivr.net/npm/@sarvam/voice-agents-embed@1.0.0"
            strategy="afterInteractive"
          />
          {/* @ts-expect-error Custom web component provided by @sarvam/voice-agents-embed */}
          <sarvam-widget
            api-key={samvaadApiKey}
            app-id={samvaadAgentId}
            org-id={samvaadOrgId}
            workspace-id={samvaadWorkspaceId}
            user-id="jansahayak-citizen"
            button-text={
              lang === "kn"
                ? "ಲೈವ್ ಕರೆ"
                : lang === "hi"
                  ? "लाइव कॉल"
                  : "Begin call"
            }
            interaction-type="call"
          />
        </>
      )}
    </div>
  );
}
