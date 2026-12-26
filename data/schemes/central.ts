import type { SeedScheme } from "@/data/schemes/types";

export const CENTRAL_SCHEMES: SeedScheme[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    slug: "pm-kisan",
    jurisdiction: "central",
    category: "farmers",
    name_kn: "ಪಿಎಂ-ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ",
    name_hi: "पीएम-किसान सम्मान निधि",
    name_en: "PM-KISAN Samman Nidhi",
    department_kn: "ಕೃಷಿ ಮತ್ತು ರೈತ ಕಲ್ಯಾಣ ಸಚಿವಾಲಯ, ಭಾರತ ಸರ್ಕಾರ",
    department_hi: "कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार",
    department_en: "Ministry of Agriculture & Farmers Welfare, Govt. of India",
    benefit_summary_kn:
      "ಭೂಮಿ ಹೊಂದಿರುವ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವಾರ್ಷಿಕ ₹6,000 (₹2,000 ರಂತೆ 3 ಕಂತುಗಳಲ್ಲಿ) ನೇರ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ (DBT).",
    benefit_summary_hi:
      "भूमिधारक किसान परिवारों को सालाना ₹6,000 (₹2,000 की 3 किस्तों में) सीधे बैंक खाते (DBT) में।",
    benefit_summary_en:
      "₹6,000 per year in three equal ₹2,000 installments via DBT to landholding farmer families.",
    eligibility_summary_kn:
      "ತಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ ಹೊಂದಿರುವ ಭಾರತದ ರೈತ ಕುಟುಂಬಗಳು ಅರ್ಹರು.",
    eligibility_summary_hi:
      "भारत के वे सभी किसान परिवार जिनके नाम पर खेती योग्य भूमि है, पात्र हैं।",
    eligibility_summary_en:
      "All landholding farmer families with cultivable land in their names.",
    exclusions_kn:
      "ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರು, ಸರ್ಕಾರಿ ನೌಕರರು, ₹10,000+ ಪಿಂಚಣಿದಾರರು ಮತ್ತು ವೃತ್ತಿಪರರು (ವೈದ್ಯರು, ಎಂಜಿನಿಯರ್‌ಗಳು, ವಕೀಲರು) ಅರ್ಹರಲ್ಲ.",
    exclusions_hi:
      "आयकर दाता, सरकारी कर्मचारी, ₹10,000+ मासिक पेंशनभोगी और पंजीकृत पेशेवर (डॉक्टर, इंजीनियर, वकील) पात्र नहीं हैं।",
    exclusions_en:
      "Income tax payers, serving/retired govt officers, pensioners drawing ₹10,000+/month, and practicing professionals are excluded.",
    application_procedure_kn:
      "pmkisan.gov.in ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಹೊಸ ರೈತ ನೋಂದಣಿ ಮಾಡಿ ಮತ್ತು e-KYC ಪೂರ್ಣಗೊಳಿಸಿ.",
    application_procedure_hi:
      "pmkisan.gov.in पोर्टल पर 'New Farmer Registration' करें और e-KYC पूरा करें।",
    application_procedure_en:
      "Register on pmkisan.gov.in under New Farmer Registration and complete Aadhaar e-KYC.",
    official_application_url: "https://pmkisan.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Ministry of Agriculture PM-KISAN guidelines.",
      required_fields: [
        "occupation",
        "landholding_acres",
        "is_tax_or_gst_payer",
        "is_govt_employee",
      ],
      rule_tree: {
        operator: "AND",
        conditions: [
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
            label_kn: "ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವವರು",
            label_en: "Holds cultivable agricultural land",
          },
          {
            field: "is_tax_or_gst_payer",
            operator: "equals",
            value: false,
            label_kn: "ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರಲ್ಲ",
            label_en: "Not an income tax payer",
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
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್ (e-KYC ಗಾಗಿ)",
        name_hi: "आधार कार्ड (e-KYC के लिए)",
        name_en: "Aadhaar Card (for e-KYC)",
        is_mandatory: true,
      },
      {
        document_key: "land_record",
        name_kn: "ಭೂ ದಾಖಲೆ (RTC / ಖಸ್ರಾ-ಖತೌನಿ)",
        name_hi: "भूमि अभिलेख (खसरा / खतौनी / RTC)",
        name_en: "Land Ownership Record (RTC / Khasra-Khatauni)",
        is_mandatory: true,
      },
      {
        document_key: "bank_account",
        name_kn: "ಆಧಾರ್ ಲಿಂಕ್ ಬ್ಯಾಂಕ್ ಖಾತೆ",
        name_hi: "आधार से जुड़ा बैंक खाता",
        name_en: "Aadhaar-seeded Bank Account",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "PM-KISAN Official Portal",
        source_url: "https://pmkisan.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    slug: "ayushman-bharat-pmjay",
    jurisdiction: "central",
    category: "families",
    name_kn: "ಆಯುಷ್ಮಾನ್ ಭಾರತ್ — ಪಿಎಂ-ಜಯ್ (PM-JAY)",
    name_hi: "आयुष्मान भारत — प्रधानमंत्री जन आरोग्य योजना (PM-JAY)",
    name_en: "Ayushman Bharat — PM-JAY",
    department_kn: "ರಾಷ್ಟ್ರೀಯ ಆರೋಗ್ಯ ಪ್ರಾಧಿಕಾರ (NHA), ಭಾರತ ಸರ್ಕಾರ",
    department_hi: "राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA), भारत सरकार",
    department_en: "National Health Authority (NHA), Govt. of India",
    benefit_summary_kn:
      "ಅರ್ಹ ಕುಟುಂಬಗಳು ಮತ್ತು 70+ ವರ್ಷದ ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ಪ್ರತಿ ಕುಟುಂಬಕ್ಕೆ ವಾರ್ಷಿಕ ₹5 ಲಕ್ಷದವರೆಗೆ ಉಚಿತ ಆಸ್ಪತ್ರೆ ಚಿಕಿತ್ಸೆ.",
    benefit_summary_hi:
      "पात्र परिवारों और 70+ वर्ष के वरिष्ठ नागरिकों को प्रति परिवार सालाना ₹5 लाख तक का मुफ्त अस्पताल इलाज।",
    benefit_summary_en:
      "Cashless secondary & tertiary hospitalization cover up to ₹5 lakh per family per year.",
    eligibility_summary_kn:
      "70 ವರ್ಷ ಮೇಲ್ಪಟ್ಟ ಎಲ್ಲಾ ಹಿರಿಯ ನಾಗರಿಕರು (ಆದಾಯ ಮಿತಿ ಇಲ್ಲದೆ) ಅಥವಾ SECC/BPL/ಅಂತ್ಯೋದಯ ಅರ್ಹ ಕುಟುಂಬಗಳು.",
    eligibility_summary_hi:
      "70 वर्ष या उससे अधिक आयु के सभी वरिष्ठ नागरिक (बिना किसी आय सीमा के) या SECC/BPL/अंत्योदय पात्र परिवार।",
    eligibility_summary_en:
      "All senior citizens aged 70+ (regardless of income) or SECC 2011 / BPL / AAY eligible families.",
    exclusions_kn:
      "70 ವರ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ ವಯಸ್ಸಿನ ಮತ್ತು SECC/ರಾಜ್ಯ ಅರ್ಹತಾ ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲದ ಕುಟುಂಬಗಳಿಗೆ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೃಢೀಕರಣ ಅಗತ್ಯ.",
    exclusions_hi:
      "70 वर्ष से कम आयु के वे परिवार जो SECC/राज्य सूची में नहीं हैं, उन्हें पोर्टल पर पात्रता जांचनी होगी।",
    exclusions_en:
      "Households under 70 must verify inclusion in SECC / state beneficiary database.",
    application_procedure_kn:
      "beneficiary.nha.gov.in ನಲ್ಲಿ ಮೊಬೈಲ್/ಆಧಾರ್ ಮೂಲಕ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ ಆಯುಷ್ಮಾನ್ ಕಾರ್ಡ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
    application_procedure_hi:
      "beneficiary.nha.gov.in पर मोबाइल/आधार से पात्रता जांचें और आयुष्मान कार्ड डाउनलोड करें।",
    application_procedure_en:
      "Check eligibility and generate your Ayushman Card at beneficiary.nha.gov.in.",
    official_application_url: "https://beneficiary.nha.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against NHA PM-JAY & universal 70+ senior citizen guidelines.",
      required_fields: ["age", "ration_card_type"],
      rule_tree: {
        operator: "OR",
        conditions: [
          {
            field: "age",
            operator: "greater_than_or_equal",
            value: 70,
            label_kn: "ವಯಸ್ಸು 70 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು (ಸಾರ್ವತ್ರಿಕ ಹಿರಿಯ ನಾಗರಿಕ ಕವರೇಜ್)",
            label_en: "Age 70+ (universal senior citizen coverage)",
          },
          {
            field: "ration_card_type",
            operator: "in",
            value: ["BPL", "AAY"],
            label_kn: "BPL ಅಥವಾ AAY ಕುಟುಂಬ",
            label_en: "BPL or AAY eligible household",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್",
        name_hi: "आधार कार्ड",
        name_en: "Aadhaar Card",
        is_mandatory: true,
      },
      {
        document_key: "ration_card",
        name_kn: "ಪಡಿತರ ಚೀಟಿ / ಕುಟುಂಬ ಗುರುತಿನ ಚೀಟಿ",
        name_hi: "राशन कार्ड / परिवार पहचान पत्र",
        name_en: "Ration Card / Family ID",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "NHA PM-JAY Beneficiary Portal",
        source_url: "https://beneficiary.nha.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    slug: "pm-ujjwala-yojana",
    jurisdiction: "central",
    category: "women",
    name_kn: "ಪ್ರಧಾನಮಂತ್ರಿ ಉಜ್ವಲ ಯೋಜನೆ (PMUY 2.0)",
    name_hi: "प्रधानमंत्री उज्ज्वला योजना (PMUY 2.0)",
    name_en: "Pradhan Mantri Ujjwala Yojana (PMUY 2.0)",
    department_kn: "ಪೆಟ್ರೋಲಿಯಂ ಮತ್ತು ನೈಸರ್ಗಿಕ ಅನಿಲ ಸಚಿವಾಲಯ, ಭಾರತ ಸರ್ಕಾರ",
    department_hi: "पेट्रोलियम और प्राकृतिक गैस मंत्रालय, भारत सरकार",
    department_en: "Ministry of Petroleum & Natural Gas, Govt. of India",
    benefit_summary_kn:
      "ಬಡ ಕುಟುಂಬಗಳ ವಯಸ್ಕ ಮಹಿಳೆಯರಿಗೆ ಠೇವಣಿ ರಹಿತ ಉಚಿತ LPG ಗ್ಯಾಸ್ ಸಂಪರ್ಕ, ಮೊದಲ ಸಿಲಿಂಡರ್ ಮತ್ತು ಸ್ಟವ್ ನೆರವು.",
    benefit_summary_hi:
      "गरीब परिवारों की वयस्क महिलाओं को बिना जमानत मुफ्त LPG गैस कनेक्शन, पहला रिफिल और चूल्हा सहायता।",
    benefit_summary_en:
      "Deposit-free LPG connection with free first refill and hotplate support for adult women from low-income households.",
    eligibility_summary_kn:
      "18+ ವರ್ಷದ ಮಹಿಳೆ, BPL/AAY/SECC/SC-ST/PMAY ಕುಟುಂಬಕ್ಕೆ ಸೇರಿರಬೇಕು ಮತ್ತು ಮನೆಯಲ್ಲಿ ಈಗಾಗಲೇ LPG ಸಂಪರ್ಕ ಇರಬಾರದು.",
    eligibility_summary_hi:
      "18+ वर्ष की महिला, BPL/AAY/SECC/SC-ST/PMAY परिवार से हों और घर में पहले से कोई LPG कनेक्शन न हो।",
    eligibility_summary_en:
      "Adult woman (18+) from BPL/AAY/SECC/SC-ST/PMAY household with no existing LPG connection.",
    exclusions_kn:
      "ಕುಟುಂಬದಲ್ಲಿ ಈಗಾಗಲೇ ಯಾವುದೇ OMC ಕಂಪನಿಯ LPG ಸಂಪರ್ಕ ಇದ್ದರೆ ಅರ್ಹರಲ್ಲ.",
    exclusions_hi:
      "यदि परिवार में पहले से किसी कंपनी का LPG कनेक्शन है, तो पात्र नहीं हैं।",
    exclusions_en:
      "Excluded if any member of the household already holds an LPG connection.",
    application_procedure_kn:
      "pmuy.gov.in ಮೂಲಕ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಅಥವಾ ಹತ್ತಿರದ LPG ವಿತರಕರಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
    application_procedure_hi:
      "pmuy.gov.in के माध्यम से ऑनलाइन या नजदीकी LPG वितरक के पास आवेदन करें।",
    application_procedure_en:
      "Apply online via pmuy.gov.in or at your nearest LPG distributor.",
    official_application_url: "https://www.pmuy.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes: "Verified against pmuy.gov.in Ujjwala 2.0 guidelines.",
      required_fields: [
        "gender",
        "age",
        "ration_card_type",
        "has_existing_lpg",
      ],
      rule_tree: {
        operator: "AND",
        conditions: [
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
            label_kn: "ವಯಸ್ಸು 18 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು",
            label_en: "Age 18 years or older",
          },
          {
            field: "ration_card_type",
            operator: "in",
            value: ["BPL", "AAY"],
            label_kn: "BPL / AAY ಕುಟುಂಬ",
            label_en: "BPL / AAY household",
          },
          {
            field: "has_existing_lpg",
            operator: "equals",
            value: false,
            label_kn: "ಮನೆಯಲ್ಲಿ 기존 LPG ಸಂಪರ್ಕ ಇಲ್ಲ",
            label_en: "No existing LPG connection in household",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್ (e-KYC)",
        name_hi: "आधार कार्ड (e-KYC)",
        name_en: "Aadhaar Card (for e-KYC)",
        is_mandatory: true,
      },
      {
        document_key: "ration_card",
        name_kn: "ಪಡಿತರ ಚೀಟಿ (BPL / AAY)",
        name_hi: "राशन कार्ड (BPL / AAY)",
        name_en: "Ration Card (BPL / AAY)",
        is_mandatory: true,
      },
      {
        document_key: "bank_account",
        name_kn: "ಬ್ಯಾಂಕ್ ಖಾತೆ ಮತ್ತು IFSC",
        name_hi: "बैंक खाता और IFSC विवरण",
        name_en: "Bank Account & IFSC Details",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "PM Ujjwala Yojana Official Portal",
        source_url: "https://www.pmuy.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    slug: "sukanya-samriddhi-yojana",
    jurisdiction: "central",
    category: "families",
    name_kn: "ಸುಕನ್ಯಾ ಸಮೃದ್ಧಿ ಯೋಜನೆ (SSY)",
    name_hi: "सुकन्या समृद्धि योजना (SSY)",
    name_en: "Sukanya Samriddhi Yojana (SSY)",
    department_kn: "ಹಣಕಾಸು ಸಚಿವಾಲಯ ಮತ್ತು ಭಾರತೀಯ ಅಂಚೆ, ಭಾರತ ಸರ್ಕಾರ",
    department_hi: "वित्त मंत्रालय एवं भारतीय डाक, भारत सरकार",
    department_en: "Ministry of Finance & India Post, Govt. of India",
    benefit_summary_kn:
      "ಹೆಣ್ಣು ಮಗುವಿನ ಶಿಕ್ಷಣ ಮತ್ತು ಭವಿಷ್ಯಕ್ಕಾಗಿ ಹೆಚ್ಚಿನ ಬಡ್ಡಿದರ ಮತ್ತು ತೆರಿಗೆ-ಮುಕ್ತ ಉಳಿತಾಯ ಖಾತೆ (ಕನಿಷ್ಠ ₹250/ವರ್ಷ).",
    benefit_summary_hi:
      "बेटी की शिक्षा और भविष्य के लिए उच्च ब्याज दर और कर-मुक्त बचत खाता (न्यूनतम ₹250/वर्ष)।",
    benefit_summary_en:
      "High-interest, tax-exempt government-backed savings account for a girl child's education and future.",
    eligibility_summary_kn:
      "10 ವರ್ಷದೊಳಗಿನ ಹೆಣ್ಣು ಮಗುವಿನ ಹೆಸರಿನಲ್ಲಿ ಭಾರತೀಯ ನಿವಾಸಿ ಪೋಷಕರು ಗರಿಷ್ಠ 2 ಖಾತೆಗಳನ್ನು ತೆರೆಯಬಹುದು.",
    eligibility_summary_hi:
      "10 वर्ष से कम आयु की बालिका के नाम पर निवासी माता-पिता अधिकतम 2 खाते खोल सकते हैं।",
    eligibility_summary_en:
      "Resident Indian parents/guardians can open an account for a girl child below age 10 (max 2 per family).",
    exclusions_kn:
      "NRI ಗಳು ಮತ್ತು 10 ವರ್ಷ ಮೇಲ್ಪಟ್ಟ ಹೆಣ್ಣು ಮಕ್ಕಳಿಗೆ ಹೊಸ ಖಾತೆ ತೆರೆಯಲು ಅವಕಾಶವಿಲ್ಲ.",
    exclusions_hi:
      "NRI और 10 वर्ष से अधिक आयु की बालिकाओं के लिए नया खाता नहीं खोला जा सकता।",
    exclusions_en:
      "NRIs and girl children aged 10 or above cannot open a new account.",
    application_procedure_kn:
      "ಹತ್ತಿರದ ಅಂಚೆ ಕಚೇರಿ (India Post) ಅಥವಾ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಶಾಖೆಯಲ್ಲಿ SSY ಖಾತೆ ತೆರೆಯಿರಿ.",
    application_procedure_hi:
      "नजदीकी डाकघर (India Post) या अधिकृत बैंक शाखा में SSY खाता खोलें।",
    application_procedure_en:
      "Open an SSY account at any India Post office or authorized public/private bank branch.",
    official_application_url: "https://www.indiapost.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against Ministry of Finance / India Post SSY rules.",
      required_fields: ["has_girl_child", "girl_child_age"],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "has_girl_child",
            operator: "equals",
            value: true,
            label_kn: "ಕುಟುಂಬದಲ್ಲಿ ಹೆಣ್ಣು ಮಗು ಇದೆ",
            label_en: "Family has a girl child",
          },
          {
            field: "girl_child_age",
            operator: "less_than",
            value: 10,
            label_kn: "ಹೆಣ್ಣು ಮಗುವಿನ ವಯಸ್ಸು 10 ವರ್ಷಕ್ಕಿಂತ ಕಡಿಮೆ",
            label_en: "Girl child age is under 10 years",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "birth_certificate",
        name_kn: "ಹೆಣ್ಣು ಮಗುವಿನ ಜನನ ಪ್ರಮಾಣಪತ್ರ",
        name_hi: "बालिका का जन्म प्रमाण पत्र",
        name_en: "Girl Child Birth Certificate",
        is_mandatory: true,
      },
      {
        document_key: "parent_kyc",
        name_kn: "ಪೋಷಕರ ಆಧಾರ್ ಮತ್ತು ಪ್ಯಾನ್ ಕಾರ್ಡ್",
        name_hi: "माता-पिता का आधार और पैन कार्ड",
        name_en: "Parent/Guardian Aadhaar & PAN Card",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "India Post Official Portal",
        source_url: "https://www.indiapost.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    slug: "atal-pension-yojana",
    jurisdiction: "central",
    category: "senior_citizens",
    name_kn: "ಅಟಲ್ ಪಿಂಚಣಿ ಯೋಜನೆ (APY)",
    name_hi: "अटल पेंशन योजना (APY)",
    name_en: "Atal Pension Yojana (APY)",
    department_kn: "PFRDA / ಹಣಕಾಸು ಸೇವೆಗಳ ಇಲಾಖೆ, ಭಾರತ ಸರ್ಕಾರ",
    department_hi: "PFRDA / वित्तीय सेवा विभाग, भारत सरकार",
    department_en: "PFRDA / Dept. of Financial Services, Govt. of India",
    benefit_summary_kn:
      "60 ವರ್ಷದ ನಂತರ ತಿಂಗಳಿಗೆ ₹1,000 ದಿಂದ ₹5,000 ವರೆಗೆ ಖಚಿತ ಸರ್ಕಾರಿ ಪಿಂಚಣಿ.",
    benefit_summary_hi:
      "60 वर्ष की आयु के बाद ₹1,000 से ₹5,000 प्रति माह तक की गारंटीड पेंशन।",
    benefit_summary_en:
      "Guaranteed monthly pension of ₹1,000 to ₹5,000 after age 60.",
    eligibility_summary_kn:
      "18 ರಿಂದ 40 ವರ್ಷದೊಳಗಿನ ಭಾರತೀಯ ನಾಗರಿಕರು, ಉಳಿತಾಯ ಬ್ಯಾಂಕ್ ಖಾತೆ ಹೊಂದಿರಬೇಕು ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರಾಗಿರಬಾರದು.",
    eligibility_summary_hi:
      "18 से 40 वर्ष के भारतीय नागरिक, जिनके पास बचत बैंक खाता हो और जो आयकर दाता न हों।",
    eligibility_summary_en:
      "Indian citizens aged 18–40 with a savings bank account who are not income tax payers.",
    exclusions_kn:
      "ಅಕ್ಟೋಬರ್ 1, 2022 ರ ನಂತರ ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರು APY ಸೇರಲು ಅರ್ಹರಲ್ಲ.",
    exclusions_hi:
      "1 अक्टूबर 2022 से कोई भी आयकर दाता APY में शामिल होने के लिए पात्र नहीं है।",
    exclusions_en:
      "Income tax payers are ineligible to join APY (effective Oct 1, 2022).",
    application_procedure_kn:
      "ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆ, ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್ ಅಥವಾ eNPS ಪೋರ್ಟಲ್ ಮೂಲಕ ನೋಂದಾಯಿಸಿ.",
    application_procedure_hi:
      "अपनी बैंक शाखा, नेट बैंकिंग या eNPS पोर्टल के माध्यम से पंजीकरण करें।",
    application_procedure_en:
      "Enroll via your bank branch, net banking, or the eNPS portal.",
    official_application_url: "https://jansuraksha.gov.in/",
    last_verified_at: "2026-12-25",
    rule: {
      rule_version: 1,
      is_verified: true,
      verification_notes:
        "Verified against JanSuraksha / PFRDA Atal Pension Yojana rules.",
      required_fields: ["age", "is_tax_or_gst_payer"],
      rule_tree: {
        operator: "AND",
        conditions: [
          {
            field: "age",
            operator: "greater_than_or_equal",
            value: 18,
            label_kn: "ಕನಿಷ್ಠ ವಯಸ್ಸು 18 ವರ್ಷ",
            label_en: "Age 18 or above",
          },
          {
            field: "age",
            operator: "less_than_or_equal",
            value: 40,
            label_kn: "ಗರಿಷ್ಠ ವಯಸ್ಸು 40 ವರ್ಷ",
            label_en: "Age 40 or below",
          },
          {
            field: "is_tax_or_gst_payer",
            operator: "equals",
            value: false,
            label_kn: "ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರಲ್ಲ",
            label_en: "Not an income tax payer",
          },
        ],
      },
    },
    documents: [
      {
        document_key: "aadhaar",
        name_kn: "ಆಧಾರ್ ಕಾರ್ಡ್",
        name_hi: "आधार कार्ड",
        name_en: "Aadhaar Card",
        is_mandatory: true,
      },
      {
        document_key: "savings_bank",
        name_kn: "ಉಳಿತಾಯ ಬ್ಯಾಂಕ್ ಖಾತೆ (ಆಧಾರ್ ಲಿಂಕ್)",
        name_hi: "आधार से जुड़ा बचत बैंक खाता",
        name_en: "Aadhaar-linked Savings Bank Account",
        is_mandatory: true,
      },
    ],
    sources: [
      {
        title: "JanSuraksha Portal",
        source_url: "https://jansuraksha.gov.in/",
        source_type: "official_portal",
        verified_at: "2026-12-25",
      },
    ],
  },
];
