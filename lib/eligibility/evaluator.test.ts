import assert from "node:assert/strict";
import test from "node:test";
import { CENTRAL_SCHEMES } from "../../data/schemes/central.ts";
import { KARNATAKA_SCHEMES } from "../../data/schemes/karnataka.ts";
import { evaluateEligibilityRule } from "./evaluator.ts";

function findScheme(slug: string) {
  const found = [...KARNATAKA_SCHEMES, ...CENTRAL_SCHEMES].find(
    (s) => s.slug === slug
  );
  assert.ok(found, `Expected scheme ${slug} to exist`);
  return found;
}

test("Gruha Lakshmi returns eligible when all mandatory conditions pass", () => {
  const scheme = findScheme("gruha-lakshmi");
  const res = evaluateEligibilityRule(scheme.rule, {
    jurisdiction: "karnataka",
    gender: "female",
    attributes: {
      is_ration_card_head: true,
      is_tax_or_gst_payer: false,
    },
  });
  assert.equal(res.outcome, "eligible");
  assert.equal(res.failed.length, 0);
  assert.equal(res.missing_fields.length, 0);
});

test("Gruha Lakshmi returns not_eligible for tax payer", () => {
  const scheme = findScheme("gruha-lakshmi");
  const res = evaluateEligibilityRule(scheme.rule, {
    jurisdiction: "karnataka",
    gender: "female",
    attributes: {
      is_ration_card_head: true,
      is_tax_or_gst_payer: true,
    },
  });
  assert.equal(res.outcome, "not_eligible");
  assert.ok(res.failed.some((f) => f.field === "is_tax_or_gst_payer"));
});

test("Krishi Bhagya returns needs_information when rule is unverified", () => {
  const scheme = findScheme("krishi-bhagya");
  const res = evaluateEligibilityRule(scheme.rule, {
    jurisdiction: "karnataka",
    occupation: "farmer",
    landholding_acres: 3,
  });
  assert.equal(res.outcome, "needs_information");
  assert.equal(res.is_rule_verified, false);
});

test("Ayushman Bharat PM-JAY OR rule passes for universal 70+ senior citizen", () => {
  const scheme = findScheme("ayushman-bharat-pmjay");
  const res = evaluateEligibilityRule(scheme.rule, {
    age: 72,
  });
  assert.equal(res.outcome, "eligible");
});

test("PM-KISAN returns needs_information when tax/govt status is missing", () => {
  const scheme = findScheme("pm-kisan");
  const res = evaluateEligibilityRule(scheme.rule, {
    occupation: "farmer",
    landholding_acres: 2.5,
  });
  assert.equal(res.outcome, "needs_information");
  assert.ok(res.missing_fields.includes("is_tax_or_gst_payer"));
});

test("Atal Pension Yojana rejects age above 40", () => {
  const scheme = findScheme("atal-pension-yojana");
  const res = evaluateEligibilityRule(scheme.rule, {
    age: 45,
    attributes: {
      is_tax_or_gst_payer: false,
    },
  });
  assert.equal(res.outcome, "not_eligible");
});
