import type {
  EligibilityRuleNode,
  SchemeCategory,
} from "@/types/database";

export interface SeedSchemeDocument {
  document_key: string;
  name_kn: string;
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
  jurisdiction: "karnataka";
  category: SchemeCategory;
  name_kn: string;
  name_en: string;
  department_kn: string;
  department_en: string;
  benefit_summary_kn: string;
  benefit_summary_en: string;
  eligibility_summary_kn: string;
  eligibility_summary_en: string;
  exclusions_kn: string;
  exclusions_en: string;
  application_procedure_kn: string;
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

export const KARNATAKA_SCHEMES: SeedScheme[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    slug: "gruha-lakshmi",
    jurisdiction: "karnataka",
    category: "women",
    name_kn: "ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆ",
    name_en: "Gruha Lakshmi Scheme",
    department_kn: "ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಅಭಿವೃದ್ಧಿ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    department_en: "Department of Women and Child Development, Govt. of Karnataka",
    benefit_summary_kn:
      "ಕುಟುಂಬದ ಯಜಮಾನಿ ಮಹಿಳೆಗೆ ಪ್ರತಿ ತಿಂಗಳು ₹2,000 ನೇರ ನಗದು ವರ್ಗಾವಣೆ (DBT).",
    benefit_summary_en:
      "₹2,000 per month via Direct Benefit Transfer (DBT) to the woman head of the household.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದ ನಿವಾಸಿಯಾಗಿರಬೇಕು ಮತ್ತು ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ (BPL/APL/AAY) ಕುಟುಂಬದ ಯಜಮಾನಿಯಾಗಿರಬೇಕು. ಕುಟುಂಬದಲ್ಲಿ ಒಬ್ಬ ಮಹಿಳೆಗೆ ಮಾತ್ರ ಅನ್ವಯ.",
    eligibility_summary_en:
      "Must be a Karnataka resident and listed as the woman head of family on an official ration card (BPL/APL/AAY). One woman per family.",
    exclusions_kn:
      "ಕುಟುಂಬದ ಯಜಮಾನಿ ಅಥವಾ ಪತಿ ಆದಾಯ ತೆರಿಗೆ (Income Tax) ಅಥವಾ GST ಪಾವತಿದಾರರಾಗಿದ್ದರೆ ಅರ್ಹರಲ್ಲ.",
    exclusions_en:
      "Not eligible if the applicant or her husband is an Income Tax or GST payer.",
    application_procedure_kn:
      "ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್ ಅಥವಾ ಗ್ರಾಮ ಒನ್ / ಕರ್ನಾಟಕ ಒನ್ / ಬೆಂಗಳೂರು ಒನ್ ಕೇಂದ್ರಗಳ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    application_procedure_en:
      "Apply online via Seva Sindhu Guarantee Portal or visit Grama One / Karnataka One / Bangalore One centers.",
    official_application_url: "https://sevasindhugs.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Karnataka Seva Sindhu Guarantee Scheme guidelines.",
      required_fields: [
        "jurisdiction",
        "gender",
        "is_ration_card_head",
        "is_tax_or_gst_payer",
      ],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "gender",
            operator: "equals",
            value: "female",
            label_kn: "ಮಹಿಳಾ ಅರ್ಜಿದಾರರು",
            label_en: "Female applicant",
          },
          {
            field: "is_ration_card_head",
            operator: "equals",
            value: true,
            label_kn: "ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ಕುಟುಂಬದ ಯಜಮಾನಿ",
            label_en: "Woman head of family on ration card",
          },
          {
            field: "is_tax_or_gst_payer",
            operator: "equals",
            value: false,
            label_kn: "ಆದಾಯ ತೆರಿಗೆ / GST ಪಾವತಿದಾರರಲ್ಲ",
            label_en: "Not an Income Tax or GST payer",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "ration_card",
        name_kn: "ಪಡಿತರ ಚೀಟಿ (BPL / APL / ಅಂತ್ಯೋದಯ)",
        name_en: "Ration Card (BPL / APL / Antyodaya)",
        is_mandatory: true,
      },
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್ (ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಲಿಂಕ್ ಆಗಿರಬೇಕು)",
        name_en: "Aadhaar Card (linked with mobile number)",
        is_mandatory: true,
      },
      {
        document_key: "bank_passbook",
        name_kn: "ಆಧಾರ್ ಲಿಂಕ್ ಆಗಿರುವ ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರ",
        name_en: "Aadhaar-seeded Bank Account Details",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Seva Sindhu Guarantee Schemes Portal",
        source_url: "https://sevasindhugs.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    slug: "gruha-jyothi",
    jurisdiction: "karnataka",
    category: "families",
    name_kn: "ಗೃಹ ಜ್ಯೋತಿ ಯೋಜನೆ",
    name_en: "Gruha Jyothi Scheme",
    department_kn: "ಇಂಧನ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    department_en: "Energy Department, Govt. of Karnataka",
    benefit_summary_kn:
      "ಕರ್ನಾಟಕದ ಗೃಹ ಬಳಕೆದಾರರಿಗೆ ತಿಂಗಳಿಗೆ ಗರಿಷ್ಠ 200 ಯೂನಿಟ್‌ಗಳವರೆಗೆ ಉಚಿತ ವಿದ್ಯುತ್.",
    benefit_summary_en:
      "Free electricity up to 200 units per month for domestic residential connections in Karnataka.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದಲ್ಲಿ ಗೃಹ ವಿದ್ಯುತ್ ಸಂಪರ್ಕ (Domestic Meter) ಹೊಂದಿರುವ ಮನೆ ಮಾಲೀಕರು ಮತ್ತು ಬಾಡಿಗೆದಾರರು ಅರ್ಹರು.",
    eligibility_summary_en:
      "Open to domestic electricity connection holders in Karnataka, including both homeowners and tenants with a valid meter.",
    exclusions_kn:
      "ವಾಣಿಜ್ಯ (Commercial) ಅಥವಾ ಕೈಗಾರಿಕಾ ವಿದ್ಯುತ್ ಸಂಪರ್ಕಗಳಿಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ.",
    exclusions_en:
      "Commercial, industrial, and non-domestic electricity connections are excluded.",
    application_procedure_kn:
      "ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನಿಮ್ಮ ESCOM ಖಾತೆ ಸಂಖ್ಯೆ (Account ID) ಮತ್ತು ಆಧಾರ್ ಬಳಸಿ ನೋಂದಾಯಿಸಿ.",
    application_procedure_en:
      "Register on the Seva Sindhu Guarantee Portal using your ESCOM Account ID and Aadhaar.",
    official_application_url: "https://sevasindhugs.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Karnataka Energy Dept Gruha Jyothi guidelines.",
      required_fields: ["jurisdiction", "has_domestic_electricity_meter"],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "has_domestic_electricity_meter",
            operator: "equals",
            value: true,
            label_kn: "ಗೃಹ ವಿದ್ಯುತ್ ಸಂಪರ್ಕ (Domestic Meter)",
            label_en: "Domestic electricity connection in Karnataka",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "electricity_bill",
        name_kn: "ವಿದ್ಯುತ್ ಬಿಲ್ (Account ID / Consumer Number)",
        name_en: "Electricity Bill (Account ID / Consumer Number)",
        is_mandatory: true,
      },
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್",
        name_en: "Aadhaar Card",
        is_mandatory: true,
      },
      {
        document_key: "rental_agreement",
        name_kn: "ಬಾಡಿಗೆ ಕರಾರು ಪತ್ರ (ಬಾಡಿಗೆದಾರರಾಗಿದ್ದರೆ)",
        name_en: "Rental Agreement (if tenant)",
        is_mandatory: false,
      },
    ],
    sources: [
      {
        title: "Seva Sindhu Guarantee Schemes Portal",
        source_url: "https://sevasindhugs.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    slug: "anna-bhagya",
    jurisdiction: "karnataka",
    category: "families",
    name_kn: "ಅನ್ನ ಭಾಗ್ಯ ಯೋಜನೆ",
    name_en: "Anna Bhagya Scheme",
    department_kn: "ಆಹಾರ, ನಾಗರಿಕ ಸರಬರಾಜು ಮತ್ತು ಗ್ರಾಹಕರ ವ್ಯವಹಾರಗಳ ಇಲಾಖೆ",
    department_en:
      "Department of Food, Civil Supplies & Consumer Affairs, Govt. of Karnataka",
    benefit_summary_kn:
      "ಅರ್ಹ BPL ಮತ್ತು ಅಂತ್ಯೋದಯ (AAY) ಪಡಿತರ ಚೀಟಿದಾರರಿಗೆ ಪ್ರತಿ ಸದಸ್ಯರಿಗೆ ತಿಂಗಳಿಗೆ 10 ಕೆಜಿ ಆಹಾರ ಧಾನ್ಯ ನೆರವು.",
    benefit_summary_en:
      "10 kg of food grains per family member per month for eligible BPL and Antyodaya (AAY) ration card holders.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದ ನಿವಾಸಿಯಾಗಿರಬೇಕು ಮತ್ತು ಮಾನ್ಯ BPL (PHH) ಅಥವಾ ಅಂತ್ಯೋದಯ (AAY) ಪಡಿತರ ಚೀಟಿ ಹೊಂದಿರಬೇಕು.",
    eligibility_summary_en:
      "Must be a Karnataka resident holding a valid BPL (Priority Household) or Antyodaya Anna Yojana (AAY) ration card.",
    exclusions_kn: "APL ಪಡಿತರ ಚೀಟಿದಾರರಿಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ.",
    exclusions_en: "APL ration card holders are not eligible.",
    application_procedure_kn:
      "ಪ್ರತ್ಯೇಕ ಅರ್ಜಿ ಅಗತ್ಯವಿಲ್ಲ; ನಿಮ್ಮ BPL/AAY ಪಡಿತರ ಚೀಟಿಯ e-KYC ಪೂರ್ಣಗೊಂಡಿದ್ದರೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಲಭ್ಯವಾಗುತ್ತದೆ.",
    application_procedure_en:
      "No separate application required; mapped via valid BPL/AAY ration card with completed e-KYC.",
    official_application_url: "https://ahara.kar.nic.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Karnataka Food & Civil Supplies Dept guidelines.",
      required_fields: ["jurisdiction", "ration_card_type"],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "ration_card_type",
            operator: "in",
            value: ["BPL", "AAY"],
            label_kn: "BPL ಅಥವಾ AAY ಪಡಿತರ ಚೀಟಿ",
            label_en: "Valid BPL or AAY Ration Card",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "bpl_aay_ration_card",
        name_kn: "BPL ಅಥವಾ AAY ಪಡಿತರ ಚೀಟಿ",
        name_en: "BPL or AAY Ration Card",
        is_mandatory: true,
      },
      {
        document_key: "aadhaar_ekyc",
        name_kn: "ಪಡಿತರ ಚೀಟಿ ಸದಸ್ಯರ ಆಧಾರ್ e-KYC",
        name_en: "Aadhaar e-KYC for Ration Card Members",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Karnataka Ahara Portal",
        source_url: "https://ahara.kar.nic.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    slug: "shakti-scheme",
    jurisdiction: "karnataka",
    category: "women",
    name_kn: "ಶಕ್ತಿ ಯೋಜನೆ",
    name_en: "Shakti Scheme",
    department_kn: "ಸಾರಿಗೆ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    department_en: "Transport Department, Govt. of Karnataka",
    benefit_summary_kn:
      "ಕರ್ನಾಟಕದ ಮಹಿಳೆಯರಿಗೆ KSRTC, BMTC, NWKRTC ಮತ್ತು KKRTC ಸಾಮಾನ್ಯ ಬಸ್‌ಗಳಲ್ಲಿ ಉಚಿತ ಪ್ರಯಾಣ.",
    benefit_summary_en:
      "Free bus travel for women domiciled in Karnataka on non-luxury KSRTC, BMTC, NWKRTC, and KKRTC buses.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದ ನಿವಾಸಿಯಾಗಿರುವ ಮಹಿಳೆಯರು, ವಿದ್ಯಾರ್ಥಿನಿಯರು ಮತ್ತು ಲಿಂಗತ್ವ ಅಲ್ಪಸಂಖ್ಯಾತರು ಅರ್ಹರು.",
    eligibility_summary_en:
      "Women, girl students, and transgender persons domiciled in Karnataka.",
    exclusions_kn:
      "AC, ವೋಲ್ವೋ, ರಾಜಹಂಸ, ಐರಾವತ ಮತ್ತು ಅಂತರರಾಜ್ಯ ಬಸ್‌ಗಳಿಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ.",
    exclusions_en:
      "Not valid on AC, luxury (Rajahamsa, Airavata, Volvo), or interstate routes outside Karnataka.",
    application_procedure_kn:
      "ಪ್ರಯಾಣದ ವೇಳೆ ಕರ್ನಾಟಕದ ವಿಳಾಸವಿರುವ ಸರ್ಕಾರಿ ಗುರುತಿನ ಚೀಟಿ (ಉದಾ: ಆಧಾರ್) ತೋರಿಸಿ ಶೂನ್ಯ ದರದ ಟಿಕೆಟ್ ಪಡೆಯಿರಿ.",
    application_procedure_en:
      "Show any government-issued photo ID with Karnataka address (such as Aadhaar) to receive a zero-fare ticket.",
    official_application_url: "https://sevasindhugs.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes: "Verified against Karnataka Transport Dept Shakti GO.",
      required_fields: ["jurisdiction", "gender"],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka domicile",
          },
          {
            field: "gender",
            operator: "in",
            value: ["female", "transgender"],
            label_kn: "ಮಹಿಳೆ ಅಥವಾ ಲಿಂಗತ್ವ ಅಲ್ಪಸಂಖ್ಯಾತರು",
            label_en: "Female or transgender applicant",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "karnataka_id",
        name_kn: "ಕರ್ನಾಟಕ ವಿಳಾಸವಿರುವ ಗುರುತಿನ ಚೀಟಿ (ಆಧಾರ್ / ಮತದಾರರ ಚೀಟಿ)",
        name_en: "Government Photo ID with Karnataka Address (Aadhaar / Voter ID)",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Seva Sindhu Guarantee Schemes Portal",
        source_url: "https://sevasindhugs.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    slug: "yuva-nidhi",
    jurisdiction: "karnataka",
    category: "students_youth",
    name_kn: "ಯುವ ನಿಧಿ ಯೋಜನೆ",
    name_en: "Yuva Nidhi Scheme",
    department_kn: "ಕೌಶಲ್ಯಾಭಿವೃದ್ಧಿ, ಉದ್ಯಮಶೀಲತೆ ಮತ್ತು ಜೀವನೋಪಾಯ ಇಲಾಖೆ",
    department_en:
      "Department of Skill Development, Entrepreneurship & Livelihood",
    benefit_summary_kn:
      "ನಿರುದ್ಯೋಗಿ ಪದವೀಧರರಿಗೆ ತಿಂಗಳಿಗೆ ₹3,000 ಮತ್ತು ಡಿಪ್ಲೊಮಾ ಹೊಂದಿದವರಿಗೆ ತಿಂಗಳಿಗೆ ₹1,500 ನಿರುದ್ಯೋಗ ಭತ್ಯೆ.",
    benefit_summary_en:
      "₹3,000/month for unemployed graduates and ₹1,500/month for unemployed diploma holders.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದ ನಿವಾಸಿಯಾಗಿರಬೇಕು, ಪದವಿ ಅಥವಾ ಡಿಪ್ಲೊಮಾ ಪೂರ್ಣಗೊಳಿಸಿ ಕನಿಷ್ಠ 180 ದಿನಗಳು (6 ತಿಂಗಳು) ನಿರುದ್ಯೋಗಿಯಾಗಿರಬೇಕು.",
    eligibility_summary_en:
      "Must be a Karnataka domicile who passed degree/diploma in eligible academic years and remained unemployed for at least 180 days.",
    exclusions_kn:
      "ಉನ್ನತ ಶಿಕ್ಷಣ ಪಡೆಯುತ್ತಿರುವವರು, ಅಪ್ರೆಂಟಿಸ್‌ಶಿಪ್ ಅಥವಾ ಸರ್ಕಾರಿ/ಖಾಸಗಿ ಉದ್ಯೋಗದಲ್ಲಿರುವವರು ಅರ್ಹರಲ್ಲ.",
    exclusions_en:
      "Excluded if pursuing higher education, employed in govt/private sector, self-employed, or in apprenticeship.",
    application_procedure_kn:
      "ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ ಮತ್ತು ಪ್ರತಿ ತಿಂಗಳು ಸ್ವಯಂ ಘೋಷಣೆ (Self-declaration) ಸಲ್ಲಿಸಿ.",
    application_procedure_en:
      "Register on Seva Sindhu Guarantee Portal and submit periodic unemployment self-declaration.",
    official_application_url: "https://sevasindhugs.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Karnataka Skill Development Dept Yuva Nidhi guidelines.",
      required_fields: [
        "jurisdiction",
        "education_level",
        "is_employed",
        "unemployed_days",
      ],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka domicile",
          },
          {
            field: "education_level",
            operator: "in",
            value: ["graduate", "postgraduate", "diploma"],
            label_kn: "ಪದವಿ ಅಥವಾ ಡಿಪ್ಲೊಮಾ ಉತ್ತೀರ್ಣ",
            label_en: "Passed Degree or Diploma",
          },
          {
            field: "is_employed",
            operator: "equals",
            value: false,
            label_kn: "ಪ್ರಸ್ತುತ ಉದ್ಯೋಗದಲ್ಲಿಲ್ಲ",
            label_en: "Currently unemployed",
          },
          {
            field: "unemployed_days",
            operator: "greater_than_or_equal",
            value: 180,
            label_kn: "ಕನಿಷ್ಠ 180 ದಿನಗಳ ನಿರುದ್ಯೋಗ",
            label_en: "Unemployed for at least 180 days",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್",
        name_en: "Aadhaar Card",
        is_mandatory: true,
      },
      {
        document_key: "degree_diploma_cert",
        name_kn: "ಪದವಿ / ಡಿಪ್ಲೊಮಾ ಅಂಕಪಟ್ಟಿ ಅಥವಾ ಪ್ರಮಾಣಪತ್ರ",
        name_en: "Degree / Diploma Marks Card or Certificate",
        is_mandatory: true,
      },
      {
        document_key: "domicile_proof",
        name_kn: "ಕರ್ನಾಟಕ ವಾಸಸ್ಥಳ ದೃಢೀಕರಣ (ರೇಷನ್ ಕಾರ್ಡ್ / ವ್ಯಾಸಂಗ ಪ್ರಮಾಣಪತ್ರ)",
        name_en: "Karnataka Domicile Proof (Ration Card / Study Certificate)",
        is_mandatory: true,
      },
      {
        document_key: "bank_passbook",
        name_kn: "ಆಧಾರ್ ಲಿಂಕ್ ಆಗಿರುವ ಬ್ಯಾಂಕ್ ಖಾತೆ",
        name_en: "Aadhaar-seeded Bank Account",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Seva Sindhu Guarantee Schemes Portal",
        source_url: "https://sevasindhugs.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    slug: "vidyasiri-scholarship",
    jurisdiction: "karnataka",
    category: "students_youth",
    name_kn: "ವಿದ್ಯಾಸಿರಿ ವಿದ್ಯಾರ್ಥಿವೇತನ ಯೋಜನೆ",
    name_en: "Vidyasiri Food & Accommodation Scheme",
    department_kn: "ಹಿಂದುಳಿದ ವರ್ಗಗಳ ಕಲ್ಯಾಣ ಇಲಾಖೆ (BCWD)",
    department_en: "Backward Classes Welfare Department (BCWD), Govt. of Karnataka",
    benefit_summary_kn:
      "ಸರ್ಕಾರಿ ಹಾಸ್ಟೆಲ್ ಸಿಗದ ಹಿಂದುಳಿದ ವರ್ಗಗಳ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ 10 ತಿಂಗಳು ಪ್ರತಿ ತಿಂಗಳು ₹1,500 (ವಾರ್ಷಿಕ ₹15,000).",
    benefit_summary_en:
      "₹1,500/month for 10 months (₹15,000/year) for food & accommodation for eligible post-matric students without a govt hostel seat.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕ ನಿವಾಸಿ, ಪ್ರವರ್ಗ-1, 2A, 3A ಅಥವಾ 3B ವಿದ್ಯಾರ್ಥಿಗಳು, ಪೋಸ್ಟ್-ಮೆಟ್ರಿಕ್ ಕೋರ್ಸ್‌ನಲ್ಲಿ ಓದುತ್ತಿರಬೇಕು ಮತ್ತು ಸರ್ಕಾರಿ ಹಾಸ್ಟೆಲ್ ಸೀಟು ಪಡೆದಿರಬಾರದು.",
    eligibility_summary_en:
      "Karnataka domicile student in Category 1, 2A, 3A, or 3B enrolled in a post-matric course without a government hostel seat.",
    exclusions_kn:
      "ಸರ್ಕಾರಿ/ಅನುದಾನಿತ ಹಾಸ್ಟೆಲ್‌ನಲ್ಲಿ ವಾಸಿಸುವ ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ನಿಗದಿತ ಆದಾಯ ಮಿತಿಗಿಂತ ಹೆಚ್ಚಿನವರು ಅರ್ಹರಲ್ಲ.",
    exclusions_en:
      "Students staying in government/aided hostels or exceeding income limits (₹2.5L for Cat-1; ₹1L for 2A/3A/3B) are excluded.",
    application_procedure_kn:
      "ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ (SSP) ನಲ್ಲಿ ಖಾತೆ ತೆರೆದು ಆನ್‌ಲೈನ್ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    application_procedure_en:
      "Create an account and apply online on the Karnataka State Scholarship Portal (SSP).",
    official_application_url: "https://ssp.postmatric.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against BCWD Vidyasiri & SSP Post-Matric guidelines.",
      required_fields: [
        "jurisdiction",
        "occupation",
        "category_tag",
        "has_govt_hostel_seat",
        "annual_income_inr",
      ],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "occupation",
            operator: "equals",
            value: "student",
            label_kn: "ವಿದ್ಯಾರ್ಥಿ",
            label_en: "Enrolled student",
          },
          {
            field: "category_tag",
            operator: "in",
            value: ["Cat-1", "2A", "3A", "3B"],
            label_kn: "ಹಿಂದುಳಿದ ವರ್ಗ (Cat-1, 2A, 3A, 3B)",
            label_en: "Backward Class Category (1, 2A, 3A, 3B)",
          },
          {
            field: "has_govt_hostel_seat",
            operator: "equals",
            value: false,
            label_kn: "ಸರ್ಕಾರಿ ಹಾಸ್ಟೆಲ್ ಸೀಟು ಸಿಕ್ಕಿಲ್ಲ",
            label_en: "No government hostel seat allotted",
          },
          {
            field: "annual_income_inr",
            operator: "less_than_or_equal",
            value: 250000,
            label_kn: "ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ ಮಿತಿಯೊಳಗಿದೆ",
            label_en: "Annual family income within prescribed limit",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್",
        name_en: "Aadhaar Card",
        is_mandatory: true,
      },
      {
        document_key: "caste_income_rd",
        name_kn: "ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ (RD ಸಂಖ್ಯೆ)",
        name_en: "Caste & Income Certificate (with RD Number)",
        is_mandatory: true,
      },
      {
        document_key: "college_admission",
        name_kn: "ಕಾಲೇಜು ಪ್ರವೇಶ ರಶೀದಿ ಮತ್ತು ಅಂಕಪಟ್ಟಿ",
        name_en: "College Admission Proof & Previous Marks Card",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Karnataka State Scholarship Portal (SSP)",
        source_url: "https://ssp.postmatric.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    slug: "raitha-vidya-nidhi",
    jurisdiction: "karnataka",
    category: "farmers",
    name_kn: "ಮುಖ್ಯಮಂತ್ರಿ ರೈತ ವಿದ್ಯಾನಿಧಿ ಯೋಜನೆ",
    name_en: "Mukhyamantri Raitha Vidya Nidhi",
    department_kn: "ಕೃಷಿ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    department_en: "Department of Agriculture, Govt. of Karnataka",
    benefit_summary_kn:
      "ರೈತರು ಮತ್ತು ಕೃಷಿ ಕಾರ್ಮಿಕರ ಮಕ್ಕಳಿಗೆ ವಾರ್ಷಿಕ ₹2,000 ದಿಂದ ₹11,000 ವರೆಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನ (DBT).",
    benefit_summary_en:
      "Annual scholarship from ₹2,000 to ₹11,000 via DBT for children of registered farmers and agricultural labourers.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದ FRUITS ID ಹೊಂದಿರುವ ರೈತರ ಅಥವಾ ಕೃಷಿ ಕಾರ್ಮಿಕರ ಮಕ್ಕಳಾಗಿರಬೇಕು. ಬಾಲಕಿಯರಿಗೆ 8ನೇ ತರಗತಿಯಿಂದ ಮತ್ತು ಬಾಲಕರಿಗೆ SSLC ನಂತರದ ಕೋರ್ಸ್‌ಗಳಿಗೆ ಲಭ್ಯ.",
    eligibility_summary_en:
      "Child of a Karnataka farmer (with FRUITS ID) or agricultural labourer; girls from Class 8+ and boys post-SSLC.",
    exclusions_kn:
      "ರೈತ ಕುಟುಂಬದ FRUITS ID ಅಥವಾ ಅಧಿಕೃತ ಕೃಷಿ ಕಾರ್ಮಿಕ ದಾಖಲೆ ಇಲ್ಲದವರು ಅರ್ಹರಲ್ಲ.",
    exclusions_en:
      "Requires valid parent FRUITS ID or verified agricultural labourer status.",
    application_procedure_kn:
      "SSP ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪೋಷಕರ FRUITS ID ಬಳಸಿ ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    application_procedure_en:
      "Apply on the State Scholarship Portal (SSP) linked with parent's FRUITS ID.",
    official_application_url: "https://ssp.postmatric.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Karnataka Dept of Agriculture Raitha Vidya Nidhi guidelines.",
      required_fields: ["jurisdiction", "is_farmer_family", "occupation"],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "is_farmer_family",
            operator: "equals",
            value: true,
            label_kn: "ರೈತ ಅಥವಾ ಕೃಷಿ ಕಾರ್ಮಿಕ ಕುಟುಂಬ",
            label_en: "Farmer or agricultural labourer family",
          },
          {
            field: "occupation",
            operator: "equals",
            value: "student",
            label_kn: "ವಿದ್ಯಾರ್ಥಿ",
            label_en: "Student",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "fruits_id",
        name_kn: "ಪೋಷಕರ FRUITS ID (ರೈತ ನೋಂದಣಿ ಸಂಖ್ಯೆ)",
        name_en: "Parent's FRUITS ID (Farmer Registration ID)",
        is_mandatory: true,
      },
      {
        document_key: "aadhaar",
        name_kn: "ವಿದ್ಯಾರ್ಥಿಯ ಆಧಾರ್ ಕಾರ್ಡ್",
        name_en: "Student's Aadhaar Card",
        is_mandatory: true,
      },
      {
        document_key: "bank_passbook",
        name_kn: "ಆಧಾರ್ ಲಿಂಕ್ ಬ್ಯಾಂಕ್ ಖಾತೆ",
        name_en: "Aadhaar-seeded Bank Account",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Karnataka State Scholarship Portal (SSP)",
        source_url: "https://ssp.postmatric.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
      {
        title: "Karnataka RaithaMitra Portal",
        source_url: "https://raitamitra.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    slug: "krishi-bhagya",
    jurisdiction: "karnataka",
    category: "farmers",
    name_kn: "ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ",
    name_en: "Krishi Bhagya Scheme",
    department_kn: "ಕೃಷಿ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    department_en: "Department of Agriculture, Govt. of Karnataka",
    benefit_summary_kn:
      "ಮಳೆಯಾಶ್ರಿತ ರೈತರಿಗೆ ಕೃಷಿ ಹೊಂಡ, ಪಾಲಿಥೀನ್ ಹೊದಿಕೆ, ಡೀಸೆಲ್ ಪಂಪ್‌ಸೆಟ್ ಮತ್ತು ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ಸಬ್ಸಿಡಿ.",
    benefit_summary_en:
      "Subsidy support for farm ponds (Krishi Honda), polythene lining, diesel pump sets, and micro-irrigation for rainfed farmers.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದ ಮಳೆಯಾಶ್ರಿತ ವಲಯಗಳ ರೈತರಾಗಿರಬೇಕು ಮತ್ತು FRUITS ID ಹಾಗೂ ಭೂ ದಾಖಲೆ (RTC/ಪಹಣಿ) ಹೊಂದಿರಬೇಕು.",
    eligibility_summary_en:
      "Farmers in notified rainfed taluks of Karnataka holding valid FRUITS ID and land records (RTC/Pahani).",
    exclusions_kn:
      "ನೋಟಿಫೈಡ್ ಅಲ್ಲದ ತಾಲೂಕುಗಳು ಮತ್ತು ಸಬ್ಸಿಡಿ ಮಿತಿಗಳು ಜಿಲ್ಲಾವಾರು ಬದಲಾಗಬಹುದು — ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ದೃಢೀಕರಿಸಿ.",
    exclusions_en:
      "Eligible taluk list and category-wise subsidy percentages vary by notification and require local RSK verification.",
    application_procedure_kn:
      "ಸಮೀಪದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK) ಅಥವಾ ರೈತಮಿತ್ರ ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    application_procedure_en:
      "Apply at your nearest Raitha Samparka Kendra (RSK) or check updates via RaithaMitra portal.",
    official_application_url: "https://raitamitra.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: false,
      verification_notes:
        "Taluk-level rainfed zone eligibility and category subsidy slabs require confirmation at the local Raitha Samparka Kendra.",
      required_fields: ["jurisdiction", "occupation", "landholding_acres"],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "occupation",
            operator: "equals",
            value: "farmer",
            label_kn: "ರೈತರು",
            label_en: "Farmer",
          },
          {
            field: "landholding_acres",
            operator: "greater_than",
            value: 0,
            label_kn: "ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರಬೇಕು",
            label_en: "Owns/cultivates agricultural land",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "fruits_id",
        name_kn: "FRUITS ID (ರೈತ ನೋಂದಣಿ)",
        name_en: "FRUITS ID",
        is_mandatory: true,
      },
      {
        document_key: "rtc_pahani",
        name_kn: "ಭೂ ದಾಖಲೆ (RTC / ಪಹಣಿ)",
        name_en: "Land Record (RTC / Pahani)",
        is_mandatory: true,
      },
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್",
        name_en: "Aadhaar Card",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Karnataka RaithaMitra Portal",
        source_url: "https://raitamitra.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    slug: "sandhya-suraksha",
    jurisdiction: "karnataka",
    category: "senior_citizens",
    name_kn: "ಸಂಧ್ಯಾ ಸುರಕ್ಷಾ ಯೋಜನೆ",
    name_en: "Sandhya Suraksha Yojana",
    department_kn: "ಸಾಮಾಜಿಕ ಭದ್ರತೆ ಮತ್ತು ಪಿಂಚಣಿ ನಿರ್ದೇಶನಾಲಯ",
    department_en:
      "Directorate of Social Security & Pensions, Govt. of Karnataka",
    benefit_summary_kn:
      "ಆರ್ಥಿಕವಾಗಿ ಹಿಂದುಳಿದ 65 ವರ್ಷ ಮೇಲ್ಪಟ್ಟ ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ಮಾಸಿಕ ಪಿಂಚಣಿ (₹1,200/ತಿಂಗಳು).",
    benefit_summary_en:
      "Monthly social security pension (₹1,200/month) for economically vulnerable senior citizens aged 65+.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದ ನಿವಾಸಿಯಾಗಿರಬೇಕು, ವಯಸ್ಸು 65 ವರ್ಷ ಅಥವಾ ಅದಕ್ಕಿಂತ ಹೆಚ್ಚು ಇರಬೇಕು ಮತ್ತು ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ ₹1,20,000 ಒಳಗಿರಬೇಕು.",
    eligibility_summary_en:
      "Karnataka resident aged 65 years or above with combined annual income within ₹1,20,000.",
    exclusions_kn:
      "ಬೇರೆ ಯಾವುದೇ ಸರ್ಕಾರಿ ಅಥವಾ ಖಾಸಗಿ ಪಿಂಚಣಿ ಪಡೆಯುತ್ತಿರುವವರು ಅರ್ಹರಲ್ಲ.",
    exclusions_en:
      "Individuals already receiving any other government or private pension are excluded.",
    application_procedure_kn:
      "ನಾದಕಛೇರಿ (ಅಟಲ್‌ಜಿ ಜನಸ್ನೇಹಿ ಕೇಂದ್ರ) ಅಥವಾ ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    application_procedure_en:
      "Apply via Seva Sindhu Services Portal or local Nadakacheri / Grama One center.",
    official_application_url: "https://sevasindhuservices.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Karnataka Social Security & Pensions guidelines.",
      required_fields: [
        "jurisdiction",
        "age",
        "annual_income_inr",
        "receives_other_pension",
      ],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "age",
            operator: "greater_than_or_equal",
            value: 65,
            label_kn: "ವಯಸ್ಸು 65 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು",
            label_en: "Age 65 years or older",
          },
          {
            field: "annual_income_inr",
            operator: "less_than_or_equal",
            value: 120000,
            label_kn: "ವಾರ್ಷಿಕ ಆದಾಯ ₹1,20,000 ಒಳಗೆ",
            label_en: "Annual income up to ₹1,20,000",
          },
          {
            field: "receives_other_pension",
            operator: "equals",
            value: false,
            label_kn: "ಬೇರೆ ಪಿಂಚಣಿ ಪಡೆಯುತ್ತಿಲ್ಲ",
            label_en: "Not receiving any other pension",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "age_proof",
        name_kn: "ವಯಸ್ಸಿನ ದೃಢೀಕರಣ (ಆಧಾರ್ / ಮತದಾರರ ಚೀಟಿ)",
        name_en: "Age Proof (Aadhaar / Voter ID)",
        is_mandatory: true,
      },
      {
        document_key: "income_certificate",
        name_kn: "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ (ನಾದಕಛೇರಿಯಿಂದ)",
        name_en: "Income Certificate (from Nadakacheri)",
        is_mandatory: true,
      },
      {
        document_key: "bank_passbook",
        name_kn: "ಆಧಾರ್ ಲಿಂಕ್ ಬ್ಯಾಂಕ್ ಖಾತೆ",
        name_en: "Aadhaar-seeded Bank Account",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Seva Sindhu Services Portal",
        source_url: "https://sevasindhuservices.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
      {
        title: "Nadakacheri Portal",
        source_url: "https://nadakacheri.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    slug: "yeshasvini-health",
    jurisdiction: "karnataka",
    category: "farmers",
    name_kn: "ಯಶಸ್ವಿನಿ ಆರೋಗ್ಯ ವಿಮಾ ಯೋಜನೆ",
    name_en: "Yeshasvini Health Insurance Scheme",
    department_kn: "ಸಹಕಾರ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    department_en: "Department of Co-operation, Govt. of Karnataka",
    benefit_summary_kn:
      "ರೈತರು ಮತ್ತು ಸಹಕಾರಿ ಸಂಘಗಳ ಸದಸ್ಯರಿಗೆ ಕುಟುಂಬವೊಂದಕ್ಕೆ ವಾರ್ಷಿಕ ₹5 ಲಕ್ಷದವರೆಗೆ ನಗದು ರಹಿತ ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ ಮತ್ತು ಆಸ್ಪತ್ರೆ ಚಿಕಿತ್ಸೆ.",
    benefit_summary_en:
      "Cashless medical and surgical coverage up to ₹5 lakh per family per year across empaneled hospitals.",
    eligibility_summary_kn:
      "ಕರ್ನಾಟಕದ ಮಾನ್ಯ ಗ್ರಾಮೀಣ ಅಥವಾ ನಗರ ಸಹಕಾರಿ ಸಂಘ, ಸ್ವಸಹಾಯ ಗುಂಪು (SHG), ಮೀನುಗಾರರ ಅಥವಾ ನೇಕಾರರ ಸಹಕಾರಿ ಸಂಘದ ಸದಸ್ಯರಾಗಿರಬೇಕು.",
    eligibility_summary_en:
      "Must be a member of a recognized cooperative society, SHG, weavers' or fishermen's cooperative in Karnataka.",
    exclusions_kn:
      "ಸರ್ಕಾರಿ ನೌಕರರು ಮತ್ತು ತಿಂಗಳಿಗೆ ₹30,000 ಕ್ಕಿಂತ ಹೆಚ್ಚು ವೇತನ ಪಡೆಯುವ ಖಾಸಗಿ ನೌಕರರು ಅರ್ಹರಲ್ಲ.",
    exclusions_en:
      "Government employees and private-sector employees earning above ₹30,000/month are excluded.",
    application_procedure_kn:
      "ನೀವು ಸದಸ್ಯರಾಗಿರುವ ಸ್ಥಳೀಯ ಸಹಕಾರಿ ಸಂಘದ (Co-operative Society) ಮೂಲಕ ನೋಂದಣಿ ಮತ್ತು ನವೀಕರಣ ಮಾಡಿಸಿ.",
    application_procedure_en:
      "Enroll or renew through your local cooperative society where you hold membership.",
    official_application_url: "https://yeshasvini.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Yeshasvini Co-operative Members Health Care Trust guidelines.",
      required_fields: [
        "jurisdiction",
        "is_cooperative_member",
        "is_govt_employee",
      ],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "is_cooperative_member",
            operator: "equals",
            value: true,
            label_kn: "ಸಹಕಾರಿ ಸಂಘ / SHG ಸದಸ್ಯರು",
            label_en: "Member of a recognized cooperative society or SHG",
          },
          {
            field: "is_govt_employee",
            operator: "equals",
            value: false,
            label_kn: "ಸರ್ಕಾರಿ ನೌಕರರಲ್ಲ",
            label_en: "Not a government employee",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "coop_membership",
        name_kn: "ಸಹಕಾರಿ ಸಂಘದ ಸದಸ್ಯತ್ವ ದೃಢೀಕರಣ",
        name_en: "Cooperative Society Membership Proof",
        is_mandatory: true,
      },
      {
        document_key: "aadhaar",
        name_kn: "ಕುಟುಂಬ ಸದಸ್ಯರ ಆಧಾರ್ ಕಾರ್ಡ್",
        name_en: "Aadhaar Cards of Family Members",
        is_mandatory: true,
      },
      {
        document_key: "ration_card",
        name_kn: "ಪಡಿತರ ಚೀಟಿ",
        name_en: "Ration Card",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Yeshasvini Health Scheme Official Portal",
        source_url: "https://yeshasvini.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "udyogini-scheme",
    jurisdiction: "karnataka",
    category: "women",
    name_kn: "ಉದ್ಯೋಗಿನಿ ಯೋಜನೆ",
    name_en: "Udyogini Women Entrepreneurship Scheme",
    department_kn: "ಕರ್ನಾಟಕ ರಾಜ್ಯ ಮಹಿಳಾ ಅಭಿವೃದ್ಧಿ ನಿಗಮ (KSWDC)",
    department_en:
      "Karnataka State Women's Development Corporation (KSWDC)",
    benefit_summary_kn:
      "ಮಹಿಳಾ ಸ್ವ-ಉದ್ಯೋಗಕ್ಕಾಗಿ ₹3 ಲಕ್ಷದವರೆಗೆ ಬ್ಯಾಂಕ್ ಸಾಲ ಮತ್ತು 30% ರಿಂದ 50%–75% ವರೆಗೆ ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿ.",
    benefit_summary_en:
      "Collateral-free business loans up to ₹3 lakh with 30% subsidy (general) or 50%–75% subsidy (SC/ST) plus EDP training.",
    eligibility_summary_kn:
      "18 ರಿಂದ 55 ವರ್ಷ ವಯಸ್ಸಿನ ಕರ್ನಾಟಕದ ಮಹಿಳೆಯರು; ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ ₹1.5 ಲಕ್ಷ (ಸಾಮಾನ್ಯ) ಅಥವಾ ₹2 ಲಕ್ಷ (SC/ST) ಒಳಗಿರಬೇಕು.",
    eligibility_summary_en:
      "Karnataka women aged 18–55 with annual family income up to ₹1.5L (General) or ₹2L (SC/ST); relaxed for widows/disabled.",
    exclusions_kn:
      "ನಿಗದಿತ ಆದಾಯ ಮಿತಿಗಿಂತ ಹೆಚ್ಚಿನವರು ಮತ್ತು ಬ್ಯಾಂಕ್ ಸಾಲ ಬಾಕಿ ಇರುವವರು ಅರ್ಹರಲ್ಲ.",
    exclusions_en:
      "Applicants exceeding income limits or with bank loan defaults are excluded.",
    application_procedure_kn:
      "KSWDC ಜಿಲ್ಲಾ ಕಚೇರಿ ಅಥವಾ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮೂಲಕ ಉದ್ಯಮ ಯೋಜನೆಯೊಂದಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    application_procedure_en:
      "Apply via KSWDC district office or official KSWDC portal with your micro-enterprise plan.",
    official_application_url: "https://kswdc.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against KSWDC Udyogini guidelines.",
      required_fields: [
        "jurisdiction",
        "gender",
        "age",
        "annual_income_inr",
      ],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "gender",
            operator: "equals",
            value: "female",
            label_kn: "ಮಹಿಳಾ ಅರ್ಜಿದಾರರು",
            label_en: "Female applicant",
          },
          {
            field: "age",
            operator: "greater_than_or_equal",
            value: 18,
            label_kn: "ಕನಿಷ್ಠ ವಯಸ್ಸು 18 ವರ್ಷ",
            label_en: "Age at least 18",
          },
          {
            field: "age",
            operator: "less_than_or_equal",
            value: 55,
            label_kn: "ಗರಿಷ್ಠ ವಯಸ್ಸು 55 ವರ್ಷ",
            label_en: "Age 55 or below",
          },
          {
            field: "annual_income_inr",
            operator: "less_than_or_equal",
            value: 200000,
            label_kn: "ವಾರ್ಷಿಕ ಆದಾಯ ₹2,00,000 ಒಳಗೆ",
            label_en: "Annual family income within ₹2,00,000",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್ ಮತ್ತು ವಯಸ್ಸಿನ ದಾಖಲೆ",
        name_en: "Aadhaar Card & Age Proof",
        is_mandatory: true,
      },
      {
        document_key: "income_caste_cert",
        name_kn: "ಆದಾಯ ಮತ್ತು ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ",
        name_en: "Income & Caste Certificate",
        is_mandatory: true,
      },
      {
        document_key: "project_report",
        name_kn: "ವ್ಯಾಪಾರ/ಉದ್ಯಮ ಯೋಜನಾ ವರದಿ (Project Report)",
        name_en: "Business Project Report & Bank Passbook",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Karnataka State Women's Development Corporation (KSWDC)",
        source_url: "https://kswdc.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    slug: "bhagyalakshmi-scheme",
    jurisdiction: "karnataka",
    category: "families",
    name_kn: "ಭಾಗ್ಯಲಕ್ಷ್ಮಿ ಯೋಜನೆ",
    name_en: "Bhagyalakshmi Scheme",
    department_kn: "ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಅಭಿವೃದ್ಧಿ ಇಲಾಖೆ (DWCD)",
    department_en:
      "Department of Women & Child Development (DWCD), Govt. of Karnataka",
    benefit_summary_kn:
      "BPL ಕುಟುಂಬಗಳ ಹೆಣ್ಣು ಮಕ್ಕಳ ಶಿಕ್ಷಣ ಮತ್ತು ಭವಿಷ್ಯಕ್ಕಾಗಿ ಸರ್ಕಾರಿ ಬಾಂಡ್ ಮತ್ತು 18 ವರ್ಷ ತುಂಬಿದ ನಂತರ ಪ್ರಬುದ್ಧತಾ ಮೊತ್ತ.",
    benefit_summary_en:
      "Financial bond & maturity support for girl children of BPL families upon completing Class 8 and turning 18 unmarried.",
    eligibility_summary_kn:
      "BPL ಪಡಿತರ ಚೀಟಿ ಹೊಂದಿರುವ ಕುಟುಂಬದ ಗರಿಷ್ಠ ಇಬ್ಬರು ಹೆಣ್ಣು ಮಕ್ಕಳಿಗೆ ಜನನದ 1 ವರ್ಷದೊಳಗೆ ನೋಂದಣಿ.",
    eligibility_summary_en:
      "Maximum two girl children per BPL family, registered within 1 year of birth.",
    exclusions_kn:
      "APL ಕುಟುಂಬಗಳು, ಬಾಲಕಾರ್ಮಿಕ ಪದ್ಧತಿ ಅಥವಾ 18 ವರ್ಷಕ್ಕಿಂತ ಮೊದಲು ವಿವಾಹವಾದರೆ ಪ್ರಯೋಜನ ರದ್ದಾಗುತ್ತದೆ.",
    exclusions_en:
      "APL families excluded; benefits forfeited if child labour or marriage before age 18 occurs.",
    application_procedure_kn:
      "ಹತ್ತಿರದ ಅಂಗನವಾಡಿ ಕೇಂದ್ರ ಅಥವಾ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    application_procedure_en:
      "Submit the application with birth & BPL documents at your nearest Anganwadi Centre or DDWCD office.",
    official_application_url: "https://dwcd.karnataka.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against DWCD Karnataka Bhagyalakshmi guidelines.",
      required_fields: ["jurisdiction", "ration_card_type", "has_girl_child"],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "jurisdiction",
            operator: "equals",
            value: "karnataka",
            label_kn: "ಕರ್ನಾಟಕ ನಿವಾಸಿ",
            label_en: "Karnataka resident",
          },
          {
            field: "ration_card_type",
            operator: "in",
            value: ["BPL", "AAY"],
            label_kn: "BPL ಪಡಿತರ ಚೀಟಿ ಕುಟುಂಬ",
            label_en: "BPL / AAY family",
          },
          {
            field: "has_girl_child",
            operator: "equals",
            value: true,
            label_kn: "ಕುಟುಂಬದಲ್ಲಿ ಹೆಣ್ಣು ಮಗು ಇದೆ",
            label_en: "Family has an eligible girl child",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "birth_certificate",
        name_kn: "ಹೆಣ್ಣು ಮಗುವಿನ ಜನನ ಪ್ರಮಾಣಪತ್ರ",
        name_en: "Girl Child Birth Certificate",
        is_mandatory: true,
      },
      {
        document_key: "bpl_card",
        name_kn: "ಪೋಷಕರ BPL ಪಡಿತರ ಚೀಟಿ ಮತ್ತು ಆಧಾರ್",
        name_en: "Parents' BPL Ration Card & Aadhaar",
        is_mandatory: true,
      },
      {
        document_key: "immunization_card",
        name_kn: "ಲಸಿಕೆ (Immunization) ಕಾರ್ಡ್",
        name_en: "Child Immunization Card",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "Department of Women & Child Development, Karnataka",
        source_url: "https://dwcd.karnataka.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
];
