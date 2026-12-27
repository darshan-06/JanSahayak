import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment / .env.local."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Load compiled or raw TS scheme modules via dynamic import with tsx/node or JSON
async function main() {
  const { KARNATAKA_SCHEMES } = await import("../data/schemes/karnataka.ts");
  const { CENTRAL_SCHEMES } = await import("../data/schemes/central.ts");
  const allSchemes = [...KARNATAKA_SCHEMES, ...CENTRAL_SCHEMES];

  console.log(`Seeding ${allSchemes.length} verified schemes into Supabase...`);

  for (const scheme of allSchemes) {
    const translations = scheme.name_hi
      ? {
          hi: {
            name: scheme.name_hi,
            department: scheme.department_hi,
            benefit_summary: scheme.benefit_summary_hi,
            eligibility_summary: scheme.eligibility_summary_hi,
            exclusions: scheme.exclusions_hi,
            application_procedure: scheme.application_procedure_hi,
          },
        }
      : {};

    const { error: schemeErr } = await supabase.from("schemes").upsert(
      {
        id: scheme.id,
        slug: scheme.slug,
        jurisdiction: scheme.jurisdiction,
        category: scheme.category,
        name_kn: scheme.name_kn,
        name_en: scheme.name_en,
        department_kn: scheme.department_kn,
        department_en: scheme.department_en,
        benefit_summary_kn: scheme.benefit_summary_kn,
        benefit_summary_en: scheme.benefit_summary_en,
        eligibility_summary_kn: scheme.eligibility_summary_kn,
        eligibility_summary_en: scheme.eligibility_summary_en,
        exclusions_kn: scheme.exclusions_kn,
        exclusions_en: scheme.exclusions_en,
        application_procedure_kn: scheme.application_procedure_kn,
        application_procedure_en: scheme.application_procedure_en,
        official_application_url: scheme.official_application_url,
        translations,
        is_active: true,
        last_verified_at: scheme.last_verified_at,
      },
      { onConflict: "slug" }
    );

    if (schemeErr) {
      throw new Error(`Scheme ${scheme.slug} upsert failed: ${schemeErr.message}`);
    }

    // Replace rules, documents, and sources cleanly for idempotent re-seeding
    await supabase.from("eligibility_rules").delete().eq("scheme_id", scheme.id);
    const { error: ruleErr } = await supabase.from("eligibility_rules").insert({
      scheme_id: scheme.id,
      rule_version: scheme.rule.rule_version,
      rule_tree: scheme.rule.rule_tree,
      required_fields: scheme.rule.required_fields,
      is_verified: scheme.rule.is_verified,
      verification_notes: scheme.rule.verification_notes,
    });
    if (ruleErr) {
      throw new Error(`Rule for ${scheme.slug} failed: ${ruleErr.message}`);
    }

    await supabase.from("scheme_documents").delete().eq("scheme_id", scheme.id);
    if (scheme.documents.length > 0) {
      const { error: docErr } = await supabase.from("scheme_documents").insert(
        scheme.documents.map((d, idx) => ({
          scheme_id: scheme.id,
          document_key: d.document_key,
          name_kn: d.name_kn,
          name_en: d.name_en,
          description_kn: d.description_kn ?? null,
          description_en: d.description_en ?? null,
          is_mandatory: d.is_mandatory,
          sort_order: idx,
        }))
      );
      if (docErr) {
        throw new Error(`Docs for ${scheme.slug} failed: ${docErr.message}`);
      }
    }

    await supabase.from("scheme_sources").delete().eq("scheme_id", scheme.id);
    if (scheme.sources.length > 0) {
      const { error: srcErr } = await supabase.from("scheme_sources").insert(
        scheme.sources.map((s) => ({
          scheme_id: scheme.id,
          title: s.title,
          source_url: s.source_url,
          source_type: s.source_type,
          verified_at: s.verified_at,
        }))
      );
      if (srcErr) {
        throw new Error(`Sources for ${scheme.slug} failed: ${srcErr.message}`);
      }
    }
  }

  console.log("Seeded all schemes, rules, documents, and sources successfully.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
