"use client";

import { useCallback, useEffect, useState } from "react";
import type { SeedScheme } from "@/data/schemes/karnataka";
import type { EligibilityEvaluationResult } from "@/lib/eligibility/evaluator";
import SchemeDetailModal from "@/components/SchemeDetailModal";
import VoiceAssistantPanel from "@/components/VoiceAssistantPanel";

type Language = "kn" | "en";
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

const COPY = {
  kn: {
    brand: "ಜನಸಹಾಯಕ",
    brandSub: "JanSahayak",
    regionBadge: "ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಸೇವೆಗಳು",
    tagline:
      "ನಿಮ್ಮ ಸರ್ಕಾರಿ ಸೌಲಭ್ಯಗಳನ್ನು ತಿಳಿಯಿರಿ, ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ, ಅರ್ಜಿಗೆ ಸಿದ್ಧರಾಗಿ.",
    greeting: "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಯಾವ ಸರ್ಕಾರಿ ಸೌಲಭ್ಯ ಬೇಕು?",
    intro:
      "ನಿಮ್ಮ ಅಗತ್ಯವನ್ನು ಹುಡುಕಿ ಅಥವಾ ನಿಮ್ಮ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ — ಪರಿಶೀಲಿಸಿದ ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಅರ್ಹತೆ ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿಯನ್ನು ತಕ್ಷಣ ಪಡೆಯಿರಿ.",
    micTitle: "ಮಾತನಾಡಲು ಒತ್ತಿರಿ",
    micSub: "ಕನ್ನಡ ಧ್ವನಿ ಸಹಾಯಕ (Saaras v4 ಮುಂದಿನ ಹಂತದಲ್ಲಿ)",
    micNotice:
      "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ (Saaras v4) ಮುಂದಿನ ಹಂತದಲ್ಲಿ ಸೇರ್ಪಡೆಯಾಗಲಿದೆ. ಸದ್ಯಕ್ಕೆ ಕೆಳಗೆ ಹುಡುಕಿ ಅಥವಾ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ.",
    searchPlaceholder: "ಯೋಜನೆ ಅಥವಾ ಸೌಲಭ್ಯವನ್ನು ಹುಡುಕಿ (ಉದಾ: ರೈತ, ವಿದ್ಯಾರ್ಥಿ, ಗೃಹ ಲಕ್ಷ್ಮಿ)...",
    searchButton: "ಹುಡುಕಿ",
    checkEligibilityBtn: "ತ್ವರಿತ ಅರ್ಹತೆ ಪರಿಶೀಲನೆ",
    hideEligibilityBtn: "ಫಾರ್ಮ್ ಮುಚ್ಚಿ",
    evaluateBtn: "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ",
    clearProfileBtn: "ರೀಸೆಟ್",
    schemesHeading: "ಪರಿಶೀಲಿಸಿದ ಕರ್ನಾಟಕ ಯೋಜನೆಗಳು",
    viewDetails: "ವಿವರಗಳು ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿ →",
    portalsHeading: "ಅಧಿಕೃತ ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳು",
    statusOnline: "ಸೇವೆ ಸಿದ್ಧವಾಗಿದೆ",
    statusChecking: "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    statusOffline: "ಸರ್ವರ್ ಸಂಪರ್ಕವಿಲ್ಲ",
    noSchemes: "ಈ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    footerNote:
      "ಜನಸಹಾಯಕ ಮಾಹಿತಿ ಮತ್ತು ಅರ್ಜಿ ಸಿದ್ಧತೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ; ಅರ್ಜಿಗಳನ್ನು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳ ಮೂಲಕವೇ ಸಲ್ಲಿಸಬೇಕು.",
  },
  en: {
    brand: "JanSahayak",
    brandSub: "ಜನಸಹಾಯಕ",
    regionBadge: "Karnataka Government Services",
    tagline:
      "Understand your government benefits. Check eligibility. Get application-ready.",
    greeting: "Namaskara! Which government benefit do you need?",
    intro:
      "Search schemes or enter your basic details to see verified Karnataka government benefits, deterministic eligibility checks, and document checklists.",
    micTitle: "Tap to speak in Kannada",
    micSub: "Kannada voice assistant (Saaras v4 coming next)",
    micNotice:
      "Kannada speech recognition (Saaras v4) will be connected in the next milestone. Meanwhile, search schemes or run an eligibility check below.",
    searchPlaceholder:
      "Search schemes or benefits (e.g., farmer, scholarship, Gruha Lakshmi)...",
    searchButton: "Search",
    checkEligibilityBtn: "Quick Eligibility Check",
    hideEligibilityBtn: "Hide Form",
    evaluateBtn: "Check Eligibility",
    clearProfileBtn: "Reset",
    schemesHeading: "Verified Karnataka Schemes",
    viewDetails: "Details & Document Checklist →",
    portalsHeading: "Official Karnataka Citizen Portals",
    statusOnline: "API Connected",
    statusChecking: "Checking API...",
    statusOffline: "API Unavailable",
    noSchemes: "No schemes matched your search.",
    footerNote:
      "JanSahayak helps you discover schemes and prepare documents; final applications are submitted on official government portals.",
  },
} as const;

const OFFICIAL_PORTALS = [
  {
    name: "Seva One (Namma Seve)",
    knDesc: "1,086+ ಸಂಯೋಜಿತ ಸೇವೆಗಳು",
    enDesc: "1,086+ integrated citizen services",
    url: "https://sevaone.karnataka.gov.in/",
  },
  {
    name: "Seva Sindhu Guarantees",
    knDesc: "ಗೃಹ ಲಕ್ಷ್ಮಿ, ಗೃಹ ಜ್ಯೋತಿ, ಯುವ ನಿಧಿ",
    enDesc: "Gruha Lakshmi, Gruha Jyothi, Yuva Nidhi",
    url: "https://sevasindhugs.karnataka.gov.in/",
  },
  {
    name: "Nadakacheri",
    knDesc: "ಜಾತಿ, ಆದಾಯ ಮತ್ತು ವಾಸಸ್ಥಳ ಪ್ರಮಾಣಪತ್ರ",
    enDesc: "Caste, Income & Residence Certificates",
    url: "https://nadakacheri.karnataka.gov.in/",
  },
  {
    name: "RaithaMitra",
    knDesc: "ಕೃಷಿ ಇಲಾಖೆ ಮತ್ತು ರೈತ ಯೋಜನೆಗಳು",
    enDesc: "Agriculture Dept & farmer benefits",
    url: "https://raitamitra.karnataka.gov.in/",
  },
  {
    name: "State Scholarship Portal (SSP)",
    knDesc: "ವಿದ್ಯಾಸಿರಿ ಮತ್ತು ರೈತ ವಿದ್ಯಾನಿಧಿ",
    enDesc: "Vidyasiri & Raitha Vidya Nidhi",
    url: "https://ssp.postmatric.karnataka.gov.in/",
  },
];

export default function HomeClient() {
  const [lang, setLang] = useState<Language>("kn");
  const [health, setHealth] = useState<"checking" | "ok" | "error">("checking");
  const [query, setQuery] = useState("");
  const [schemes, setSchemes] = useState<SeedScheme[]>([]);
  const [hasResultsView, setHasResultsView] = useState(false);
  const [loadingSchemes, setLoadingSchemes] = useState(false);
  const [activeScheme, setActiveScheme] = useState<SeedScheme | null>(null);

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

  const fetchSchemes = useCallback(async (qText: string) => {
    setLoadingSchemes(true);
    setHasResultsView(true);
    try {
      const params = new URLSearchParams({ jurisdiction: "karnataka" });
      if (qText.trim()) params.set("q", qText.trim());
      const res = await fetch(`/api/v1/schemes?${params.toString()}`);
      const data = (await res.json()) as { schemes?: SeedScheme[] };
      setSchemes(data.schemes ?? []);
    } catch {
      setSchemes([]);
    } finally {
      setLoadingSchemes(false);
    }
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    fetchSchemes(query);
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    setEvaluating(true);
    try {
      const parsedAge = age ? Number(age) : undefined;
      const parsedIncome = annualIncome ? Number(annualIncome) : undefined;

      const res = await fetch("/api/v1/eligibility/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jurisdiction: "karnataka",
          profile: {
            occupation: occupation || undefined,
            gender: gender || undefined,
            age: Number.isFinite(parsedAge) ? parsedAge : undefined,
            annual_income_inr: Number.isFinite(parsedIncome)
              ? parsedIncome
              : undefined,
            attributes: {
              ration_card_type: rationCardType || undefined,
              is_farmer_family: occupation === "farmer" ? true : undefined,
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
        await fetchSchemes("");
      } else {
        setHasResultsView(true);
      }
    } finally {
      setEvaluating(false);
    }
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

  return (
    <div className="min-h-screen flex flex-col bg-[#f7faf8] dark:bg-[#0a100d] transition-colors">
      {/* Top Civic Header */}
      <header className="sticky top-0 z-20 border-b border-emerald-900/10 bg-white/95 backdrop-blur dark:border-emerald-500/15 dark:bg-[#0f1814]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white font-bold text-lg shadow-sm dark:bg-emerald-600">
              ಜ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                  {t.brand}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.brandSub}
                </span>
              </div>
              <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                {t.regionBadge}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
              title="Backend health status"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  health === "ok"
                    ? "bg-emerald-600 dark:bg-emerald-400"
                    : health === "checking"
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
              />
              <span>
                {health === "ok"
                  ? t.statusOnline
                  : health === "checking"
                    ? t.statusChecking
                    : t.statusOffline}
              </span>
            </div>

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
              <button
                type="button"
                onClick={() => setLang("kn")}
                className={`rounded-md px-2.5 py-1.5 transition-colors ${
                  lang === "kn"
                    ? "bg-white text-emerald-800 shadow-xs dark:bg-slate-900 dark:text-emerald-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                ಕನ್ನಡ
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-md px-2.5 py-1.5 transition-colors ${
                  lang === "en"
                    ? "bg-white text-emerald-800 shadow-xs dark:bg-slate-900 dark:text-emerald-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Tagline Banner */}
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-center dark:border-emerald-800/60 dark:bg-emerald-950/50">
          <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 sm:text-base">
            {t.tagline}
          </p>
        </div>

        {/* Hero: Live Search + Quick Eligibility + Sarvam Voice Assistant */}
        <section
          aria-labelledby="hero-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111b16] sm:p-7"
        >
          <div>
            <h1
              id="hero-heading"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
            >
              {t.greeting}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.intro}
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="mt-4">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                />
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
              </div>
            </form>
          </div>

          <VoiceAssistantPanel
            lang={lang}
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
                    {lang === "kn" ? "ವೃತ್ತಿ (ಐಚ್ಛಿಕ)" : "Occupation"}
                  </option>
                  <option value="farmer">
                    {lang === "kn" ? "ರೈತರು" : "Farmer"}
                  </option>
                  <option value="student">
                    {lang === "kn" ? "ವಿದ್ಯಾರ್ಥಿ" : "Student"}
                  </option>
                  <option value="unemployed">
                    {lang === "kn" ? "ನಿರುದ್ಯೋಗಿ" : "Unemployed"}
                  </option>
                  <option value="homemaker">
                    {lang === "kn" ? "ಗೃಹಿಣಿ" : "Homemaker"}
                  </option>
                </select>

                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">
                    {lang === "kn" ? "ಲಿಂಗ" : "Gender"}
                  </option>
                  <option value="female">
                    {lang === "kn" ? "ಮಹಿಳೆ" : "Female"}
                  </option>
                  <option value="male">
                    {lang === "kn" ? "ಪುರುಷ" : "Male"}
                  </option>
                  <option value="transgender">
                    {lang === "kn" ? "ಲಿಂಗತ್ವ ಅಲ್ಪಸಂಖ್ಯಾತರು" : "Transgender"}
                  </option>
                </select>

                <input
                  type="number"
                  min={0}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder={lang === "kn" ? "ವಯಸ್ಸು (ಉದಾ: 66)" : "Age (e.g. 66)"}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />

                <select
                  value={rationCardType}
                  onChange={(e) => setRationCardType(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">
                    {lang === "kn" ? "ಪಡಿತರ ಚೀಟಿ" : "Ration Card"}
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
                    lang === "kn" ? "ವಾರ್ಷಿಕ ಆದಾಯ (₹)" : "Annual Income (₹)"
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

        {/* Matched / Searched Schemes (shown only after search, eligibility check, or voice match) */}
        {hasResultsView && (
          <section aria-labelledby="schemes-heading" className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="schemes-heading"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                {lang === "kn" ? "ಸೂಕ್ತ ಯೋಜನೆಗಳು" : "Matching Schemes"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setHasResultsView(false);
                  setSchemes([]);
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                {lang === "kn" ? "ತೆರವುಗೊಳಿಸಿ" : "Clear"}
              </button>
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
                return (
                  <article
                    key={scheme.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-emerald-400 dark:border-slate-800 dark:bg-[#111b16] dark:hover:border-emerald-700"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {scheme.category.replace("_", " ")}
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
                                : "Eligible"
                              : evalResult.outcome === "not_eligible"
                                ? lang === "kn"
                                  ? "ಅರ್ಹರಲ್ಲ"
                                  : "Not Eligible"
                                : lang === "kn"
                                  ? "ಮಾಹಿತಿ ಬೇಕು"
                                  : "Needs Info"}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                        {lang === "kn" ? scheme.name_kn : scheme.name_en}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {lang === "kn" ? scheme.name_en : scheme.name_kn}
                      </p>

                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                        {lang === "kn"
                          ? scheme.benefit_summary_kn
                          : scheme.benefit_summary_en}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <span className="text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                        {scheme.documents.length}{" "}
                        {lang === "kn" ? "ದಾಖಲೆಗಳು" : "docs"}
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

        {/* Official Karnataka Portals Strip */}
        <section aria-labelledby="portals-heading" className="mt-10">
          <h2
            id="portals-heading"
            className="mb-3 text-sm font-bold text-slate-800 dark:text-slate-200"
          >
            {t.portalsHeading}
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {OFFICIAL_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-slate-200 bg-white p-3 transition hover:border-emerald-500 dark:border-slate-800 dark:bg-[#111b16] dark:hover:border-emerald-600"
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
                  {lang === "kn" ? portal.knDesc : portal.enDesc}
                </p>
              </a>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 dark:border-slate-800 dark:bg-[#0f1814]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 sm:text-left">
          <p>{t.footerNote}</p>
          <span className="shrink-0 font-medium text-slate-400 dark:text-slate-500">
            v0.1.0 · {health === "ok" ? "API OK" : "API"}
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
    </div>
  );
}
