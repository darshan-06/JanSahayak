-- JanSahayak Initial PostgreSQL / Supabase Schema
-- Covers the 8 core MVP entities with future-ready jurisdiction & language fields.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. schemes
CREATE TABLE IF NOT EXISTS schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  jurisdiction TEXT NOT NULL DEFAULT 'karnataka',
  category TEXT NOT NULL CHECK (category IN ('farmers', 'women', 'students_youth', 'families', 'senior_citizens')),
  name_kn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  department_kn TEXT NOT NULL,
  department_en TEXT NOT NULL,
  benefit_summary_kn TEXT NOT NULL,
  benefit_summary_en TEXT NOT NULL,
  eligibility_summary_kn TEXT NOT NULL,
  eligibility_summary_en TEXT NOT NULL,
  exclusions_kn TEXT,
  exclusions_en TEXT,
  application_procedure_kn TEXT NOT NULL,
  application_procedure_en TEXT NOT NULL,
  official_application_url TEXT NOT NULL,
  translations JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_verified_at DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_schemes_jurisdiction_category
  ON schemes (jurisdiction, category, is_active);

CREATE TRIGGER trg_schemes_updated_at
  BEFORE UPDATE ON schemes
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 2. eligibility_rules (structured JSONB evaluated deterministically in code)
CREATE TABLE IF NOT EXISTS eligibility_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id UUID NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  rule_version INTEGER NOT NULL DEFAULT 1,
  rule_tree JSONB NOT NULL,
  required_fields TEXT[] NOT NULL DEFAULT '{}',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eligibility_rules_scheme_id
  ON eligibility_rules (scheme_id);

CREATE TRIGGER trg_eligibility_rules_updated_at
  BEFORE UPDATE ON eligibility_rules
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 3. scheme_documents
CREATE TABLE IF NOT EXISTS scheme_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id UUID NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  document_key TEXT NOT NULL,
  name_kn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_kn TEXT,
  description_en TEXT,
  is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scheme_documents_scheme_id
  ON scheme_documents (scheme_id, sort_order);

-- 4. scheme_sources
CREATE TABLE IF NOT EXISTS scheme_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id UUID NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'official_portal',
  verified_at DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scheme_sources_scheme_id
  ON scheme_sources (scheme_id);

-- 5. citizen_profiles
CREATE TABLE IF NOT EXISTS citizen_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token TEXT NOT NULL UNIQUE,
  preferred_language TEXT NOT NULL DEFAULT 'kn-IN',
  jurisdiction TEXT NOT NULL DEFAULT 'karnataka',
  district TEXT,
  occupation TEXT,
  age INTEGER,
  gender TEXT,
  annual_income_inr INTEGER,
  landholding_acres NUMERIC(10, 2),
  category_tag TEXT,
  attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_citizen_profiles_updated_at
  BEFORE UPDATE ON citizen_profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 6. conversations
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  citizen_profile_id UUID REFERENCES citizen_profiles(id) ON DELETE SET NULL,
  language TEXT NOT NULL DEFAULT 'kn-IN',
  jurisdiction TEXT NOT NULL DEFAULT 'karnataka',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_profile_id
  ON conversations (citizen_profile_id);

CREATE TRIGGER trg_conversations_updated_at
  BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 7. applications
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  citizen_profile_id UUID NOT NULL REFERENCES citizen_profiles(id) ON DELETE CASCADE,
  scheme_id UUID NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  eligibility_status TEXT NOT NULL CHECK (eligibility_status IN ('eligible', 'not_eligible', 'needs_information')),
  eligibility_reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
  preparation_status TEXT NOT NULL DEFAULT 'in_progress' CHECK (preparation_status IN ('in_progress', 'ready_to_apply', 'archived')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (citizen_profile_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS idx_applications_profile_id
  ON applications (citizen_profile_id);

CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 8. application_checklist_items
CREATE TABLE IF NOT EXISTS application_checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  scheme_document_id UUID REFERENCES scheme_documents(id) ON DELETE SET NULL,
  label_kn TEXT NOT NULL,
  label_en TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_checklist_items_application_id
  ON application_checklist_items (application_id, sort_order);

CREATE TRIGGER trg_checklist_items_updated_at
  BEFORE UPDATE ON application_checklist_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
