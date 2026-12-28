import { NextRequest, NextResponse } from "next/server";
import {
  evaluateEligibilityRule,
  type CitizenContext,
  type EligibilityEvaluationResult,
} from "@/lib/eligibility/evaluator";
import {
  chatWithSarvam,
  classifyWithPrism,
  SarvamApiError,
  SarvamConfigError,
  type SarvamChatMessage,
  type SarvamToolDefinition,
} from "@/lib/sarvam/client";
import {
  getSchemeByIdOrSlug,
  searchSchemes,
} from "@/lib/schemes/repository";
import type {
  AppLanguage,
  GovernmentScope,
  SeedScheme,
} from "@/data/schemes/types";

interface ChatRequestBody {
  message?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  language?: AppLanguage;
  jurisdiction?: GovernmentScope;
  profile?: CitizenContext;
}

const TOOLS: SarvamToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "search_schemes",
      description:
        "Search verified Karnataka government schemes by keyword or category (farmers, women, students_youth, families, senior_citizens).",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Search keywords in English or Kannada",
          },
          category: {
            type: "string",
            enum: [
              "farmers",
              "women",
              "students_youth",
              "families",
              "senior_citizens",
            ],
          },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "evaluate_eligibility",
      description:
        "Deterministically evaluate a citizen's profile against verified Karnataka scheme rules. Always use this tool before stating eligibility.",
      parameters: {
        type: "object",
        properties: {
          scheme_slug: {
            type: "string",
            description:
              "Optional specific scheme slug (e.g. gruha-lakshmi, yuva-nidhi). Omit to evaluate all schemes.",
          },
          profile: {
            type: "object",
            properties: {
              occupation: { type: "string" },
              gender: { type: "string" },
              age: { type: "number" },
              annual_income_inr: { type: "number" },
              landholding_acres: { type: "number" },
              category_tag: { type: "string" },
              attributes: { type: "object" },
            },
          },
        },
        required: ["profile"],
      },
    },
  },
];

export async function POST(request: NextRequest) {
  let body: ChatRequestBody;
  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const userMessage = body.message?.trim();
  if (!userMessage) {
    return NextResponse.json(
      { error: "Field 'message' is required." },
      { status: 400 }
    );
  }

  const lang: AppLanguage =
    body.language === "en" ? "en" : body.language === "hi" ? "hi" : "kn";
  const scope: GovernmentScope = body.jurisdiction ?? "all";

  const systemPrompt =
    lang === "kn"
      ? "ನೀವು ಜನಸಹಾಯಕ (JanSahayak) — ಕರ್ನಾಟಕ ಮತ್ತು ಕೇಂದ್ರ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಸಹಾಯಕ. ಸರಳ ಮತ್ತು ಸ್ಪಷ್ಟ ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ. ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು search_schemes ಮತ್ತು ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಲು evaluate_eligibility ಟೂಲ್‌ಗಳನ್ನು ಬಳಸಿ. ಅರ್ಹತೆಯನ್ನು ನೀವೇ ಊಹಿಸಬೇಡಿ; ಯಾವಾಗಲೂ evaluate_eligibility ಫಲಿತಾಂಶವನ್ನು ಆಧರಿಸಿ. ಮಾಹಿತಿ ಕೊರತೆಯಿದ್ದರೆ 1–2 ಸ್ಪಷ್ಟ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ."
      : lang === "hi"
        ? "आप जनसहायक (JanSahayak) हैं — भारत की केंद्र सरकार और कर्नाटक राज्य की सरकारी योजनाओं के सहायक। सरल और स्पष्ट हिंदी में उत्तर दें। योजनाओं को खोजने के लिए search_schemes और पात्रता जांचने के लिए evaluate_eligibility टूल का उपयोग करें। कभी भी पात्रता का अनुमान न लगाएं; हमेशा evaluate_eligibility के परिणाम के आधार पर ही बताएं। जानकारी कम होने पर 1–2 स्पष्ट प्रश्न पूछें।"
        : "You are JanSahayak, a helpful assistant for Central Government of India and Karnataka State welfare schemes. Respond clearly and concisely. Always use search_schemes to find schemes and evaluate_eligibility to check eligibility deterministically—never invent eligibility decisions. If details are missing, ask 1–2 clear follow-up questions.";

  const messages: SarvamChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...(body.history ?? []).slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user", content: userMessage },
  ];

  const matchedSchemesMap = new Map<string, SeedScheme>();
  const evaluations: Record<string, EligibilityEvaluationResult> = {};

  try {
    const prismTriage = await classifyWithPrism(userMessage);
    if (prismTriage) {
      messages.splice(1, 0, {
        role: "system",
        content: `Sarvam Prism fast triage: category=${prismTriage.category} (${Math.round(prismTriage.category_confidence * 100)}%), intent=${prismTriage.intent}.`,
      });
    }

    let response = await chatWithSarvam(messages, TOOLS);
    let assistantMsg = response.choices[0]?.message;

    // Execute up to 3 tool-calling rounds
    let rounds = 0;
    while (assistantMsg?.tool_calls && assistantMsg.tool_calls.length > 0 && rounds < 3) {
      rounds += 1;
      messages.push({
        role: "assistant",
        content: assistantMsg.content,
        tool_calls: assistantMsg.tool_calls,
      });

      for (const call of assistantMsg.tool_calls) {
        let args: Record<string, unknown> = {};
        try {
          args = JSON.parse(call.function.arguments || "{}") as Record<
            string,
            unknown
          >;
        } catch {
          args = {};
        }

        if (call.function.name === "search_schemes") {
          const { schemes } = await searchSchemes({
            q: typeof args.query === "string" ? args.query : undefined,
            category:
              typeof args.category === "string" ? args.category : undefined,
            jurisdiction: scope,
          });
          for (const s of schemes) matchedSchemesMap.set(s.id, s);

          messages.push({
            role: "tool",
            tool_call_id: call.id,
            content: JSON.stringify(
              schemes.map((s) => ({
                slug: s.slug,
                jurisdiction: s.jurisdiction,
                name_kn: s.name_kn,
                name_hi: s.name_hi,
                name_en: s.name_en,
                category: s.category,
                benefit_summary_kn: s.benefit_summary_kn,
                benefit_summary_hi: s.benefit_summary_hi,
                benefit_summary_en: s.benefit_summary_en,
                official_application_url: s.official_application_url,
                required_documents: s.documents.map((d) => d.name_en),
              }))
            ),
          });
        } else if (call.function.name === "evaluate_eligibility") {
          const profileArg = (args.profile ?? {}) as CitizenContext;
          const mergedProfile: CitizenContext = {
            jurisdiction: "karnataka",
            ...(body.profile ?? {}),
            ...profileArg,
            attributes: {
              ...(body.profile?.attributes ?? {}),
              ...(profileArg.attributes ?? {}),
            },
          };

          const slug =
            typeof args.scheme_slug === "string" ? args.scheme_slug : undefined;

          if (slug) {
            const { scheme } = await getSchemeByIdOrSlug(slug);
            if (scheme) {
              matchedSchemesMap.set(scheme.id, scheme);
              const ev = evaluateEligibilityRule(scheme.rule, mergedProfile);
              evaluations[scheme.id] = ev;
              messages.push({
                role: "tool",
                tool_call_id: call.id,
                content: JSON.stringify({
                  slug: scheme.slug,
                  name_kn: scheme.name_kn,
                  name_en: scheme.name_en,
                  evaluation: ev,
                }),
              });
            } else {
              messages.push({
                role: "tool",
                tool_call_id: call.id,
                content: JSON.stringify({ error: "Scheme not found" }),
              });
            }
          } else {
            const { schemes } = await searchSchemes({
              jurisdiction: scope,
            });
            const summary = schemes.map((scheme) => {
              const ev = evaluateEligibilityRule(scheme.rule, mergedProfile);
              if (ev.outcome !== "not_eligible") {
                matchedSchemesMap.set(scheme.id, scheme);
              }
              evaluations[scheme.id] = ev;
              return {
                slug: scheme.slug,
                name_kn: scheme.name_kn,
                name_en: scheme.name_en,
                outcome: ev.outcome,
                missing_fields: ev.missing_fields,
              };
            });
            messages.push({
              role: "tool",
              tool_call_id: call.id,
              content: JSON.stringify(summary),
            });
          }
        }
      }

      response = await chatWithSarvam(messages, TOOLS);
      assistantMsg = response.choices[0]?.message;
    }

    return NextResponse.json({
      reply: assistantMsg?.content ?? "",
      matched_schemes: Array.from(matchedSchemesMap.values()),
      evaluations,
      prism_triage: prismTriage,
    });
  } catch (err) {
    if (err instanceof SarvamConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (err instanceof SarvamApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unexpected error during Sarvam conversation." },
      { status: 500 }
    );
  }
}
