import { CENTRAL_SCHEMES } from "@/data/schemes/central";
import { KARNATAKA_SCHEMES } from "@/data/schemes/karnataka";
import type { GovernmentScope, SeedScheme } from "@/data/schemes/types";
import { getSupabaseClient } from "@/lib/supabase";
import type { SchemeCategory } from "@/types/database";

export interface SchemeSearchParams {
  q?: string;
  category?: SchemeCategory | string;
  jurisdiction?: GovernmentScope | string;
}

const ALL_LOCAL_SCHEMES: SeedScheme[] = [
  ...KARNATAKA_SCHEMES,
  ...CENTRAL_SCHEMES,
];

function matchesQuery(scheme: SeedScheme, q?: string): boolean {
  if (!q || !q.trim()) return true;
  const needle = q.trim().toLowerCase();
  const haystack = [
    scheme.slug,
    scheme.jurisdiction,
    scheme.name_kn,
    scheme.name_hi ?? "",
    scheme.name_en,
    scheme.department_kn,
    scheme.department_hi ?? "",
    scheme.department_en,
    scheme.benefit_summary_kn,
    scheme.benefit_summary_hi ?? "",
    scheme.benefit_summary_en,
    scheme.eligibility_summary_kn,
    scheme.eligibility_summary_hi ?? "",
    scheme.eligibility_summary_en,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(needle);
}

/**
 * Searches schemes from Supabase when configured and populated; otherwise
 * falls back to the verified in-repo Karnataka + Central datasets.
 */
export async function searchSchemes(
  params: SchemeSearchParams = {}
): Promise<{ schemes: SeedScheme[]; source: "supabase" | "local" }> {
  const jurisdiction = (params.jurisdiction ?? "all").toLowerCase();
  const supabase = getSupabaseClient();

  if (supabase) {
    let query = supabase
      .from("schemes")
      .select(
        `
        *,
        eligibility_rules (*),
        scheme_documents (*),
        scheme_sources (*)
      `
      )
      .eq("is_active", true);

    if (jurisdiction !== "all") {
      query = query.eq("jurisdiction", jurisdiction);
    }

    if (params.category) {
      query = query.eq("category", params.category);
    }

    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      const mapped: SeedScheme[] = data.map((row) => {
        const firstRule = Array.isArray(row.eligibility_rules)
          ? row.eligibility_rules[0]
          : null;
        return {
          id: row.id,
          slug: row.slug,
          jurisdiction: row.jurisdiction,
          category: row.category,
          name_kn: row.name_kn,
          name_hi: row.translations?.hi?.name,
          name_en: row.name_en,
          department_kn: row.department_kn,
          department_hi: row.translations?.hi?.department,
          department_en: row.department_en,
          benefit_summary_kn: row.benefit_summary_kn,
          benefit_summary_hi: row.translations?.hi?.benefit_summary,
          benefit_summary_en: row.benefit_summary_en,
          eligibility_summary_kn: row.eligibility_summary_kn,
          eligibility_summary_hi: row.translations?.hi?.eligibility_summary,
          eligibility_summary_en: row.eligibility_summary_en,
          exclusions_kn: row.exclusions_kn ?? "",
          exclusions_hi: row.translations?.hi?.exclusions,
          exclusions_en: row.exclusions_en ?? "",
          application_procedure_kn: row.application_procedure_kn,
          application_procedure_hi: row.translations?.hi?.application_procedure,
          application_procedure_en: row.application_procedure_en,
          official_application_url: row.official_application_url,
          last_verified_at: row.last_verified_at,
          rule: firstRule
            ? {
                rule_version: firstRule.rule_version,
                is_verified: firstRule.is_verified,
                verification_notes: firstRule.verification_notes,
                required_fields: firstRule.required_fields ?? [],
                rule_tree: firstRule.rule_tree,
              }
            : {
                rule_version: 1,
                is_verified: false,
                verification_notes: "No structured rule found.",
                required_fields: [],
                rule_tree: { operator: "AND", conditions: [] },
              },
          documents: Array.isArray(row.scheme_documents)
            ? row.scheme_documents
            : [],
          sources: Array.isArray(row.scheme_sources) ? row.scheme_sources : [],
        };
      });

      return {
        schemes: mapped.filter((s) => matchesQuery(s, params.q)),
        source: "supabase",
      };
    }
  }

  const filtered = ALL_LOCAL_SCHEMES.filter((scheme) => {
    if (
      jurisdiction !== "all" &&
      scheme.jurisdiction.toLowerCase() !== jurisdiction
    ) {
      return false;
    }
    if (params.category && scheme.category !== params.category) return false;
    return matchesQuery(scheme, params.q);
  });

  return { schemes: filtered, source: "local" };
}

/**
 * Fetches a single scheme by UUID or slug across all jurisdictions.
 */
export async function getSchemeByIdOrSlug(
  idOrSlug: string
): Promise<{ scheme: SeedScheme | null; source: "supabase" | "local" }> {
  const { schemes, source } = await searchSchemes({ jurisdiction: "all" });
  const match =
    schemes.find((s) => s.id === idOrSlug || s.slug === idOrSlug) ?? null;
  return { scheme: match, source };
}
