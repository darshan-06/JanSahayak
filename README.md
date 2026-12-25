# JanSahayak — ಜನಸಹಾಯಕ

A Kannada-first AI government scheme discovery and application-preparation assistant for Karnataka citizens.

> **ನಿಮ್ಮ ಸರ್ಕಾರಿ ಸೌಲಭ್ಯಗಳನ್ನು ತಿಳಿಯಿರಿ, ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ, ಅರ್ಜಿಗೆ ಸಿದ್ಧರಾಗಿ.**  
> *Understand your government benefits. Check eligibility. Get application-ready.*

## What Is Built

- **Kannada-First Responsive UI:** Defaults to Kannada (`kn-IN`) with an instant **ಕನ್ನಡ / English** toggle and **Light / Dark** theme support.
- **Sarvam AI Voice & Conversation Pipeline:**
  - **Speech-to-Text (`saaras:v4`):** Records Kannada voice input (up to 30s) in the browser and transcribes it server-side.
  - **Conversational Agent (`sarvam-105b`):** Uses backend tool calling (`search_schemes`, `evaluate_eligibility`) to guide citizens in Kannada without direct database access.
  - **Text-to-Speech (`bulbul:v4-flash`):** Speaks Kannada responses with selectable Kannada voices and an auto-speak toggle.
- **Deterministic Eligibility Engine:** Evaluates structured JSONB rule trees in TypeScript (`eligible`, `not_eligible`, `needs_information`) instead of relying on LLM guesses.
- **12 Verified Karnataka Schemes:** Covers Farmers, Women, Students & Youth, Families, and Senior Citizens (including Gruha Lakshmi, Gruha Jyothi, Anna Bhagya, Shakti, Yuva Nidhi, Vidyasiri, Raitha Vidya Nidhi, Krishi Bhagya, Sandhya Suraksha, Yeshasvini, Udyogini, and Bhagyalakshmi) with official source links and last-verified dates.
- **Document Checklists & Official Portals:** Interactive document checklists saved in browser storage, plus direct links to Seva One, Seva Sindhu Guarantees, Nadakacheri, RaithaMitra, and SSP.
- **Supabase PostgreSQL Schema:** 8-table schema in [001_initial_schema.sql](./supabase/migrations/001_initial_schema.sql) with automatic fallback to the local verified dataset when Supabase environment variables are not configured.

## Tech Stack

- **Frontend & API:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Database:** Supabase (PostgreSQL)
- **AI & Speech:** Sarvam AI (`saaras:v4`, `sarvam-105b`, `bulbul:v4-flash`)

## API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service health check |
| `GET` | `/api/v1/schemes` | Search schemes by `q`, `category`, `jurisdiction` |
| `GET` | `/api/v1/schemes/[id]` | Get scheme details, documents, and sources by ID or slug |
| `POST` | `/api/v1/eligibility/evaluate` | Deterministic eligibility evaluation against citizen profile |
| `POST` | `/api/v1/voice/transcribe` | Kannada speech-to-text via Sarvam `saaras:v4` |
| `POST` | `/api/v1/chat/message` | Tool-calling conversation via `sarvam-105b` |
| `POST` | `/api/v1/voice/speak` | Kannada text-to-speech via Sarvam `bulbul:v4-flash` |

## Local Development

```bash
cd jansahayak
cp .env.example .env.local
# Add SARVAM_API_KEY in .env.local for voice and chat features
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Health Check

```bash
curl http://localhost:3000/api/v1/health
```

```json
{
  "status": "ok",
  "application": "jansahayak",
  "version": "0.1.0"
}
```

## Database Setup (Supabase)

1. Create a Supabase project and add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.
2. Run [001_initial_schema.sql](./supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor to create the 8 core tables (`schemes`, `eligibility_rules`, `scheme_documents`, `scheme_sources`, `citizen_profiles`, `conversations`, `applications`, and `application_checklist_items`).

## Project Structure

```text
jansahayak/
├── app/
│   ├── api/v1/
│   │   ├── chat/message/
│   │   ├── eligibility/evaluate/
│   │   ├── health/
│   │   ├── schemes/
│   │   └── voice/
│   │       ├── speak/
│   │       └── transcribe/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── HomeClient.tsx
│   ├── SchemeDetailModal.tsx
│   └── VoiceAssistantPanel.tsx
├── data/
│   └── schemes/karnataka.ts
├── lib/
│   ├── eligibility/evaluator.ts
│   ├── sarvam/client.ts
│   ├── schemes/repository.ts
│   └── supabase.ts
├── supabase/
│   └── migrations/001_initial_schema.sql
├── types/
│   └── database.ts
├── .env.example
└── README.md
```
