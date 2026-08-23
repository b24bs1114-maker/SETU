# SETU Backend

This backend implements the SETU MVP contracts: APIs, deterministic demo AI, misconception taxonomy, textbook retrieval, mastery logic, Supabase schema/seeding, and Realtime-ready persistence.

## Install

```bash
npm install @supabase/supabase-js zod
```

The project assumes the frontend already uses the `@/*` TypeScript path alias.

## Environment

Copy `.env.example` to `.env.local`.

For the safest hackathon demo:

```env
AI_PROVIDER=demo
NEXT_PUBLIC_DEMO_MODE=true
```

Supabase is optional for local deterministic development. If Supabase credentials are absent, event/mastery writes use in-memory state for the running process.

## Supabase

Run:

```text
supabase/migrations/001_setu_schema.sql
```

Then configure:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

## Seed

Development only:

```env
ALLOW_SEED=true
```

Then POST to:

```text
/api/seed
```

The seed creates Class 8-B, 30 synthetic students and mastery data with a `plants_eat_soil` outbreak.

## API contract

### POST /api/diagnose

```json
{
  "question": "Do plants get food from soil?",
  "studentId": "student-01",
  "classId": "class-8b",
  "chapter": "Photosynthesis"
}
```

### POST /api/tutor

Pass the `DiagnosisResponse` returned by `/api/diagnose`.

### POST /api/practice

Pass the diagnosis and language. Exactly three questions are returned.

### POST /api/events

Send a learning event. The backend persists the event and updates mastery.

### POST /api/exit-ticket

Send class/concept/misconception identifiers to generate three exit-ticket questions.

## Citation safety

The demo textbook chunks intentionally identify their source metadata as needing verification. Before the public demo, replace these with verified source excerpts, page numbers and official source URLs. Never invent textbook citations.

## Live AI

`lib/ai/provider.ts` is the provider boundary. The current implementation intentionally defaults to deterministic demo behavior. Gemini/Groq/Ollama adapters should be added there without changing the frontend API contracts.

## Integration rule

Frontend must consume the shared types in `lib/types/index.ts`. Do not create duplicate diagnosis, tutor, practice, event or mastery interfaces in the frontend.
