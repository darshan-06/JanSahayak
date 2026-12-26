import { NextRequest, NextResponse } from "next/server";
import {
  evaluateEligibilityRule,
  type CitizenContext,
} from "@/lib/eligibility/evaluator";
import {
  getSchemeByIdOrSlug,
  searchSchemes,
} from "@/lib/schemes/repository";

interface EvaluateRequestBody {
  profile?: CitizenContext;
  schemeId?: string;
  category?: string;
  jurisdiction?: string;
}

export async function POST(request: NextRequest) {
  let body: EvaluateRequestBody;
  try {
    body = (await request.json()) as EvaluateRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  const scope = body.jurisdiction ?? "all";
  const profile: CitizenContext = {
    jurisdiction: "karnataka",
    ...(body.profile ?? {}),
  };

  if (body.schemeId) {
    const { scheme, source } = await getSchemeByIdOrSlug(body.schemeId);
    if (!scheme) {
      return NextResponse.json(
        { error: "Scheme not found", schemeId: body.schemeId },
        { status: 404 }
      );
    }

    const evaluation = evaluateEligibilityRule(scheme.rule, profile);
    return NextResponse.json({
      source,
      results: [
        {
          scheme_id: scheme.id,
          slug: scheme.slug,
          jurisdiction: scheme.jurisdiction,
          name_kn: scheme.name_kn,
          name_hi: scheme.name_hi,
          name_en: scheme.name_en,
          category: scheme.category,
          official_application_url: scheme.official_application_url,
          evaluation,
        },
      ],
    });
  }

  const { schemes, source } = await searchSchemes({
    category: body.category,
    jurisdiction: scope,
  });

  const results = schemes.map((scheme) => ({
    scheme_id: scheme.id,
    slug: scheme.slug,
    jurisdiction: scheme.jurisdiction,
    name_kn: scheme.name_kn,
    name_hi: scheme.name_hi,
    name_en: scheme.name_en,
    category: scheme.category,
    official_application_url: scheme.official_application_url,
    evaluation: evaluateEligibilityRule(scheme.rule, profile),
  }));

  return NextResponse.json({
    source,
    count: results.length,
    results,
  });
}
