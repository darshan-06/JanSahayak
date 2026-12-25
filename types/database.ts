export type SchemeCategory =
  | "farmers"
  | "women"
  | "students_youth"
  | "families"
  | "senior_citizens";

export type EligibilityOutcome =
  | "eligible"
  | "not_eligible"
  | "needs_information";

export type ComparisonOperator =
  | "equals"
  | "not_equals"
  | "in"
  | "not_in"
  | "greater_than"
  | "greater_than_or_equal"
  | "less_than"
  | "less_than_or_equal"
  | "exists";

export interface EligibilityCondition {
  field: string;
  operator: ComparisonOperator;
  value?: string | number | boolean | Array<string | number>;
  label_kn?: string;
  label_en?: string;
}

export interface EligibilityGroup {
  operator: "AND" | "OR";
  conditions: EligibilityRuleNode[];
}

export type EligibilityRuleNode = EligibilityGroup | EligibilityCondition;

export interface Scheme {
  id: string;
  slug: string;
  jurisdiction: string;
  category: SchemeCategory;
  name_kn: string;
  name_en: string;
  department_kn: string;
  department_en: string;
  benefit_summary_kn: string;
  benefit_summary_en: string;
  eligibility_summary_kn: string;
  eligibility_summary_en: string;
  exclusions_kn: string | null;
  exclusions_en: string | null;
  application_procedure_kn: string;
  application_procedure_en: string;
  official_application_url: string;
  translations: Record<string, Record<string, string>>;
  is_active: boolean;
  last_verified_at: string;
  created_at: string;
  updated_at: string;
}

export interface EligibilityRule {
  id: string;
  scheme_id: string;
  rule_version: number;
  rule_tree: EligibilityRuleNode;
  required_fields: string[];
  is_verified: boolean;
  verification_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SchemeDocument {
  id: string;
  scheme_id: string;
  document_key: string;
  name_kn: string;
  name_en: string;
  description_kn: string | null;
  description_en: string | null;
  is_mandatory: boolean;
  sort_order: number;
  created_at: string;
}

export interface SchemeSource {
  id: string;
  scheme_id: string;
  title: string;
  source_url: string;
  source_type: string;
  verified_at: string;
  created_at: string;
}

export interface CitizenProfile {
  id: string;
  session_token: string;
  preferred_language: string;
  jurisdiction: string;
  district: string | null;
  occupation: string | null;
  age: number | null;
  gender: string | null;
  annual_income_inr: number | null;
  landholding_acres: number | null;
  category_tag: string | null;
  attributes: Record<string, string | number | boolean | null>;
  created_at: string;
  updated_at: string;
}

export interface ConversationMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  citizen_profile_id: string | null;
  language: string;
  jurisdiction: string;
  messages: ConversationMessage[];
  status: "active" | "completed" | "archived";
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  citizen_profile_id: string;
  scheme_id: string;
  eligibility_status: EligibilityOutcome;
  eligibility_reasons: string[];
  preparation_status: "in_progress" | "ready_to_apply" | "archived";
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationChecklistItem {
  id: string;
  application_id: string;
  scheme_document_id: string | null;
  label_kn: string;
  label_en: string;
  is_completed: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}
