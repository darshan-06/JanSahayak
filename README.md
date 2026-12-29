# JanSahayak — ಜನಸಹಾಯಕ — जनसहायक

A multilingual (Kannada, Hindi, English) AI government scheme discovery and application-preparation assistant covering **Central Government** and **Karnataka State** schemes.

> **ನಿಮ್ಮ ಸರ್ಕಾರಿ ಸೌಲಭ್ಯಗಳನ್ನು ತಿಳಿಯಿರಿ, ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ, ಅರ್ಜಿಗೆ ಸಿದ್ಧರಾಗಿ.**  
> **अपनी सरकारी योजनाओं को जानें, पात्रता जांचें, आवेदन के लिए तैयार हों।**  
> *Understand your government benefits. Check eligibility. Get application-ready.*

## What Is Built

- **Multilingual Responsive UI:** Supports **Kannada (`kn-IN`)**, **Hindi (`hi-IN`)**, and **English (`en-IN`)** in a clean 2-column civic workspace with **Light / Dark** theme support.
- **Multi-Government Scope:** Filter and evaluate schemes across **All Governments**, **Central Government**, or **Karnataka State**.
- **Sarvam AI Full-Stack Integration:**
  - **Speech-to-Text (`saaras:v4` & `dictate-v1`):** Records voice input (up to 30s) in Kannada, Hindi, or English for chat, plus one-tap search-bar dictation with custom scheme vocabulary.
  - **Fast Intent Triage (`sarvam-prism`):** Classifies citizen queries via `/v2/systemone` into category and intent before `sarvam-105b` responds.
  - **Conversational Agent (`sarvam-105b`):** Uses backend tool calling (`search_schemes`, `evaluate_eligibility`) to guide citizens in their chosen language without direct database access.
  - **Text-to-Speech (`bulbul:v4-flash`):** Speaks responses with selectable Kannada and Hindi voice personas and an auto-speak toggle.
  - **Document AI (`Sarvam Vision`):** Parses uploaded Ration Cards, Income/Caste Certificates, or Government Notices (PDF/Image) via `/doc-ai/v1/job/parse`, auto-populates citizen eligibility fields, and automatically checks off matching documents on scheme checklists.
  - **Translation (`mayura:v1`):** Live translation of scheme details and scanned document summaries across 11 Indian languages.
  - **Voice Agents (`Samvaad`):** Real-time two-way live helpline call via `@sarvam/voice-agents-embed` (`VoiceAgentCallModal` & floating widget) backed by [samvaad-schemes-knowledge-base.txt](./docs/samvaad-schemes-knowledge-base.txt).
- **Deterministic Eligibility Engine:** Evaluates structured JSONB rule trees in TypeScript (`eligible`, `not_eligible`, `needs_information`) instead of relying on LLM guesses.
- **17 Verified Schemes (12 Karnataka + 5 Central):**
  - **Central Government:** PM-KISAN Samman Nidhi, Ayushman Bharat (PM-JAY), PM Ujjwala Yojana 2.0, Sukanya Samriddhi Yojana, and Atal Pension Yojana.
  - **Karnataka State:** Gruha Lakshmi, Gruha Jyothi, Anna Bhagya, Shakti, Yuva Nidhi, Vidyasiri, Raitha Vidya Nidhi, Krishi Bhagya, Sandhya Suraksha, Yeshasvini, Udyogini, and Bhagyalakshmi.
- **Application-Ready Prep Sheet & Document Gap Finder:** Printable/PDF and WhatsApp-copyable summary sheet showing matching schemes, checked/pending documents, and direct portal guidance for missing certificates (Nadakacheri, RaithaMitra/RSK, Ahara).
- **Supabase Persistence & Seeding:** 8-table PostgreSQL schema in [001_initial_schema.sql](./supabase/migrations/001_initial_schema.sql), `npm run seed:supabase` for upserting all 17 schemes, `/api/v1/applications` for checklist progress, and `/api/v1/conversations` for chat history (with automatic browser `localStorage` fallback).
- **Automated Eligibility Tests:** Deterministic rule tests in [evaluator.test.ts](./lib/eligibility/evaluator.test.ts) (`npm test`).

## Tech Stack

- **Frontend & API:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Database:** Supabase (PostgreSQL)
- **AI, Speech & Vision:** Sarvam AI (`saaras:v4`, `dictate-v1`, `sarvam-prism`, `sarvam-105b`, `bulbul:v4-flash`, `doc-ai/v1`, `mayura:v1`, `Voice Agents / Samvaad`)

## API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service health check |
| `GET` | `/api/v1/schemes` | Search schemes by `q`, `category`, `jurisdiction` (`all`, `central`, `karnataka`) |
| `GET` | `/api/v1/schemes/[id]` | Get scheme details, documents, and sources by ID or slug |
| `POST` | `/api/v1/eligibility/evaluate` | Deterministic eligibility evaluation against citizen profile |
| `POST` | `/api/v1/voice/transcribe` | Speech-to-text via Sarvam `saaras:v4` |
| `POST` | `/api/v1/voice/dictate` | Clean search dictation with scheme keyterms via Sarvam `dictate-v1` |
| `POST` | `/api/v1/chat/message` | Tool-calling conversation via `sarvam-105b` + `sarvam-prism` triage |
| `GET` / `POST` | `/api/v1/conversations` | Load and persist active citizen conversations |
| `POST` | `/api/v1/voice/speak` | Text-to-speech via Sarvam `bulbul:v4-flash` |
| `POST` / `GET` | `/api/v1/documents/parse` | Document parsing and profile extraction via Sarvam Document AI |
| `POST` | `/api/v1/translate` | Translate scheme details & document summaries via Sarvam `mayura:v1` |
| `GET` / `POST` | `/api/v1/applications` | Load and persist citizen application checklist progress |

## Local Development

```bash
cd jansahayak
cp .env.example .env.local
# Add SARVAM_API_KEY (and optional Samvaad / Supabase keys) in .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `SARVAM_API_KEY` | Yes (for AI) | Server-side key for Saaras, Dictate, Prism, Sarvam-105B, Bulbul, Document AI, and Mayura |
| `NEXT_PUBLIC_SARVAM_WIDGET_API_KEY` | Optional | Samvaad Voice Agent embed widget key |
| `NEXT_PUBLIC_SARVAM_AGENT_ID` | Optional | Samvaad Voice Agent ID (`app-id`) |
| `NEXT_PUBLIC_SARVAM_ORG_ID` | Optional | Samvaad organization ID (`org-id`) |
| `NEXT_PUBLIC_SARVAM_WORKSPACE_ID` | Optional | Samvaad workspace ID (`workspace-id`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Server-side key for seeding & persisting profiles/checklists |

### Testing & Build

```bash
npm test       # Runs deterministic eligibility unit tests (6 tests)
npm run lint   # Runs ESLint
npm run build  # Production build + TypeScript check
```

## Database Setup (Supabase)

1. Create a Supabase project and add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.
2. Run [001_initial_schema.sql](./supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor to create the 8 core tables (`schemes`, `eligibility_rules`, `scheme_documents`, `scheme_sources`, `citizen_profiles`, `conversations`, `applications`, and `application_checklist_items`).
3. Seed all 17 verified schemes into Supabase:
   ```bash
   npm run seed:supabase
   ```

## Project Structure

```text
jansahayak/
├── app/
│   ├── api/v1/
│   │   ├── applications/
│   │   ├── chat/message/
│   │   ├── conversations/
│   │   ├── documents/parse/
│   │   ├── eligibility/evaluate/
│   │   ├── health/
│   │   ├── schemes/
│   │   ├── translate/
│   │   └── voice/
│   │       ├── dictate/
│   │       ├── speak/
│   │       └── transcribe/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ApplicationPrepSheet.tsx
│   ├── DocumentUploadPanel.tsx
│   ├── HomeClient.tsx
│   ├── SchemeDetailModal.tsx
│   ├── TranslateWidget.tsx
│   ├── VoiceAgentCallModal.tsx
│   └── VoiceAssistantPanel.tsx
├── data/
│   └── schemes/
│       ├── central.ts
│       ├── karnataka.ts
│       └── types.ts
├── docs/
│   └── samvaad-schemes-knowledge-base.txt
├── lib/
│   ├── eligibility/
│   │   ├── evaluator.test.ts
│   │   └── evaluator.ts
│   ├── sarvam/client.ts
│   ├── schemes/
│   │   ├── i18n.ts
│   │   └── repository.ts
│   └── supabase.ts
├── scripts/
│   └── seed-supabase.mjs
├── supabase/
│   └── migrations/001_initial_schema.sql
├── types/
│   └── database.ts
├── .env.example
└── README.md
```
