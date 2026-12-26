import type { EligibilityRuleNode, SchemeCategory } from "@/types/database";

export type AppLanguage = "kn" | "hi" | "en";
export type GovernmentScope = "all" | "karnataka" | "central";

export interface SeedSchemeDocument {
  document_key: string;
  name_kn: string;
  name_hi?: string;
  name_en: string;
  description_kn?: string;
  description_en?: string;
  is_mandatory: boolean;
}

export interface SeedSchemeSource {
  title: string;
  source_url: string;
  source_type: string;
  verified_at: string;
}

export interface SeedScheme {
  id: string;
  slug: string;
  jurisdiction: "karnataka" | "central";
  category: SchemeCategory;
  name_kn: string;
  name_hi?: string;
  name_en: string;
  department_kn: string;
  department_hi?: string;
  department_en: string;
  benefit_summary_kn: string;
  benefit_summary_hi?: string;
  benefit_summary_en: string;
  eligibility_summary_kn: string;
  eligibility_summary_hi?: string;
  eligibility_summary_en: string;
  exclusions_kn: string;
  exclusions_hi?: string;
  exclusions_en: string;
  application_procedure_kn: string;
  application_procedure_hi?: string;
  application_procedure_en: string;
  official_application_url: string;
  last_verified_at: string;
  rule: {
    rule_version: number;
    is_verified: boolean;
    verification_notes: string | null;
    required_fields: string[];
    rule_tree: EligibilityRuleNode;
  };
  documents: SeedSchemeDocument[];
  sources: SeedSchemeSource[];
}
