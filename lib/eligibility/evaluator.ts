import type {
  CitizenProfile,
  EligibilityCondition,
  EligibilityGroup,
  EligibilityOutcome,
  EligibilityRule,
  EligibilityRuleNode,
} from "@/types/database";

export interface ConditionEvaluationDetail {
  field: string;
  label_kn: string;
  label_en: string;
  status: "passed" | "failed" | "missing";
}

export interface EligibilityEvaluationResult {
  outcome: EligibilityOutcome;
  is_rule_verified: boolean;
  passed: ConditionEvaluationDetail[];
  failed: ConditionEvaluationDetail[];
  missing_fields: string[];
  summary_kn: string;
  summary_en: string;
}

export type CitizenContext = Partial<
  Pick<
    CitizenProfile,
    | "jurisdiction"
    | "district"
    | "occupation"
    | "age"
    | "gender"
    | "annual_income_inr"
    | "landholding_acres"
    | "category_tag"
  >
> & {
  attributes?: Record<string, string | number | boolean | null | undefined>;
};

function isGroup(node: EligibilityRuleNode): node is EligibilityGroup {
  return "conditions" in node && Array.isArray(node.conditions);
}

function getFieldValue(
  ctx: CitizenContext,
  field: string
): string | number | boolean | null | undefined {
  if (field === "state" || field === "jurisdiction") {
    return ctx.jurisdiction ?? ctx.attributes?.state ?? ctx.attributes?.jurisdiction;
  }
  if (field in ctx) {
    const val = ctx[field as keyof CitizenContext];
    if (val !== undefined && val !== null && typeof val !== "object") {
      return val;
    }
  }
  return ctx.attributes?.[field];
}

function compareCondition(
  actual: string | number | boolean | null | undefined,
  condition: EligibilityCondition
): "passed" | "failed" | "missing" {
  if (condition.operator === "exists") {
    return actual !== undefined && actual !== null && actual !== ""
      ? "passed"
      : "missing";
  }

  if (actual === undefined || actual === null || actual === "") {
    return "missing";
  }

  const expected = condition.value;

  switch (condition.operator) {
    case "equals": {
      if (typeof actual === "string" && typeof expected === "string") {
        return actual.trim().toLowerCase() === expected.trim().toLowerCase()
          ? "passed"
          : "failed";
      }
      return actual === expected ? "passed" : "failed";
    }
    case "not_equals": {
      if (typeof actual === "string" && typeof expected === "string") {
        return actual.trim().toLowerCase() !== expected.trim().toLowerCase()
          ? "passed"
          : "failed";
      }
      return actual !== expected ? "passed" : "failed";
    }
    case "in": {
      if (!Array.isArray(expected)) return "failed";
      const normalizedActual =
        typeof actual === "string" ? actual.trim().toLowerCase() : actual;
      return expected.some((item) =>
        typeof item === "string" && typeof normalizedActual === "string"
          ? item.trim().toLowerCase() === normalizedActual
          : item === normalizedActual
      )
        ? "passed"
        : "failed";
    }
    case "not_in": {
      if (!Array.isArray(expected)) return "failed";
      const normalizedActual =
        typeof actual === "string" ? actual.trim().toLowerCase() : actual;
      return expected.some((item) =>
        typeof item === "string" && typeof normalizedActual === "string"
          ? item.trim().toLowerCase() === normalizedActual
          : item === normalizedActual
      )
        ? "failed"
        : "passed";
    }
    case "greater_than":
      return typeof actual === "number" &&
        typeof expected === "number" &&
        actual > expected
        ? "passed"
        : "failed";
    case "greater_than_or_equal":
      return typeof actual === "number" &&
        typeof expected === "number" &&
        actual >= expected
        ? "passed"
        : "failed";
    case "less_than":
      return typeof actual === "number" &&
        typeof expected === "number" &&
        actual < expected
        ? "passed"
        : "failed";
    case "less_than_or_equal":
      return typeof actual === "number" &&
        typeof expected === "number" &&
        actual <= expected
        ? "passed"
        : "failed";
    default:
      return "missing";
  }
}

interface NodeResult {
  outcome: EligibilityOutcome;
  passed: ConditionEvaluationDetail[];
  failed: ConditionEvaluationDetail[];
  missingFields: Set<string>;
}

function evaluateNode(
  node: EligibilityRuleNode,
  ctx: CitizenContext
): NodeResult {
  if (!isGroup(node)) {
    const actual = getFieldValue(ctx, node.field);
    const status = compareCondition(actual, node);
    const detail: ConditionEvaluationDetail = {
      field: node.field,
      label_kn: node.label_kn ?? node.field,
      label_en: node.label_en ?? node.field,
      status,
    };

    return {
      outcome:
        status === "passed"
          ? "eligible"
          : status === "failed"
            ? "not_eligible"
            : "needs_information",
      passed: status === "passed" ? [detail] : [],
      failed: status === "failed" ? [detail] : [],
      missingFields:
        status === "missing" ? new Set([node.field]) : new Set<string>(),
    };
  }

  const childResults = node.conditions.map((child) => evaluateNode(child, ctx));
  const passed = childResults.flatMap((r) => r.passed);
  const failed = childResults.flatMap((r) => r.failed);
  const missingFields = new Set<string>();
  for (const r of childResults) {
    for (const f of r.missingFields) missingFields.add(f);
  }

  if (node.operator === "AND") {
    if (childResults.some((r) => r.outcome === "not_eligible")) {
      return { outcome: "not_eligible", passed, failed, missingFields };
    }
    if (childResults.some((r) => r.outcome === "needs_information")) {
      return { outcome: "needs_information", passed, failed, missingFields };
    }
    return { outcome: "eligible", passed, failed, missingFields };
  }

  // OR group
  if (childResults.some((r) => r.outcome === "eligible")) {
    return { outcome: "eligible", passed, failed, missingFields };
  }
  if (childResults.some((r) => r.outcome === "needs_information")) {
    return { outcome: "needs_information", passed, failed, missingFields };
  }
  return { outcome: "not_eligible", passed, failed, missingFields };
}

/**
 * Deterministically evaluates a citizen's profile against a scheme's JSONB rule tree.
 * Never delegates eligibility decisions to an LLM.
 */
export function evaluateEligibilityRule(
  rule: Pick<EligibilityRule, "rule_tree" | "is_verified">,
  ctx: CitizenContext
): EligibilityEvaluationResult {
  const result = evaluateNode(rule.rule_tree, ctx);
  const missing_fields = Array.from(result.missingFields);

  let outcome: EligibilityOutcome = result.outcome;
  if (!rule.is_verified && outcome === "eligible") {
    outcome = "needs_information";
  }

  let summary_kn = "";
  let summary_en = "";

  if (outcome === "eligible") {
    summary_kn = "ಲಭ್ಯವಿರುವ ಮಾಹಿತಿಯ ಪ್ರಕಾರ ನೀವು ಈ ಯೋಜನೆಗೆ ಅರ್ಹರಾಗಿರುವಿರಿ.";
    summary_en =
      "Based on the details provided, you satisfy the verified eligibility criteria.";
  } else if (outcome === "not_eligible") {
    summary_kn =
      "ಒಂದು ಅಥವಾ ಹೆಚ್ಚಿನ ಕಡ್ಡಾಯ ಅರ್ಹತಾ ನಿಯಮಗಳು ಹೊಂದಿಕೆಯಾಗದ ಕಾರಣ ನೀವು ಈ ಯೋಜನೆಗೆ ಅರ್ಹರಾಗಿಲ್ಲ.";
    summary_en =
      "One or more mandatory eligibility conditions are not met for this scheme.";
  } else if (!rule.is_verified) {
    summary_kn =
      "ಈ ಯೋಜನೆಯ ಕೆಲವು ನಿಯಮಗಳಿಗೆ ಅಧಿಕೃತ ದೃಢೀಕರಣ ಅಗತ್ಯವಿದೆ. ದಯವಿಟ್ಟು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.";
    summary_en =
      "Some conditions for this scheme require official verification before confirming eligibility.";
  } else {
    summary_kn =
      "ಅರ್ಹತೆಯನ್ನು ಖಚಿತಪಡಿಸಲು ಇನ್ನೂ ಕೆಲವು ಮಾಹಿತಿ ಅಗತ್ಯವಿದೆ.";
    summary_en =
      "Additional information is required to confirm your eligibility.";
  }

  return {
    outcome,
    is_rule_verified: rule.is_verified,
    passed: result.passed,
    failed: result.failed,
    missing_fields,
    summary_kn,
    summary_en,
  };
}
