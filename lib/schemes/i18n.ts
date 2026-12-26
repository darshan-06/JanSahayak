import type { AppLanguage, SeedScheme, SeedSchemeDocument } from "@/data/schemes/types";

export function getLocalizedSchemeText(scheme: SeedScheme, lang: AppLanguage) {
  if (lang === "kn") {
    return {
      name: scheme.name_kn,
      secondaryName: scheme.name_en,
      department: scheme.department_kn,
      benefit: scheme.benefit_summary_kn,
      eligibility: scheme.eligibility_summary_kn,
      exclusions: scheme.exclusions_kn,
      procedure: scheme.application_procedure_kn,
    };
  }
  if (lang === "hi") {
    return {
      name: scheme.name_hi ?? scheme.name_en,
      secondaryName: scheme.name_en,
      department: scheme.department_hi ?? scheme.department_en,
      benefit: scheme.benefit_summary_hi ?? scheme.benefit_summary_en,
      eligibility: scheme.eligibility_summary_hi ?? scheme.eligibility_summary_en,
      exclusions: scheme.exclusions_hi ?? scheme.exclusions_en,
      procedure: scheme.application_procedure_hi ?? scheme.application_procedure_en,
    };
  }
  return {
    name: scheme.name_en,
    secondaryName: scheme.name_kn,
    department: scheme.department_en,
    benefit: scheme.benefit_summary_en,
    eligibility: scheme.eligibility_summary_en,
    exclusions: scheme.exclusions_en,
    procedure: scheme.application_procedure_en,
  };
}

export function getLocalizedDocumentName(
  doc: SeedSchemeDocument,
  lang: AppLanguage
): string {
  if (lang === "kn") return doc.name_kn;
  if (lang === "hi") return doc.name_hi ?? doc.name_en;
  return doc.name_en;
}
