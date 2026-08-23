# SETU — सेतु

**The bridge between a student's confusion and a teacher's insight.**

SETU is an AI-powered, NCERT-aligned classroom learning system for Indian
schools. A student asks a doubt in their own words; SETU diagnoses the
misconception underneath it, explains the idea simply and **grounded in the
textbook**, checks understanding, and gives a short set of practice. Every one of
those moments becomes a signal on the teacher's dashboard — so a private
confusion becomes, in real time, a class-level insight the teacher can act on.

This repository is the **frontend** of SETU: the landing page and the two
product surfaces, built to run a complete, believable demo with zero backend, and
to swap onto the real backend without a rewrite.

---

## The learning loop

```
student doubt
   → diagnosis of the misconception
   → simple, textbook-grounded explanation (+ citation)
   → quick check
   → 3 practice questions
   → mastery update
                        ↓  (each step emits a learning event)
        teacher dashboard updates live
   → class misconception patterns
   → outbreak detection
   → suggested intervention / exit ticket
```

## The three surfaces

| Route | Who | What it does |
| --- | --- | --- |
| `/` | everyone | Landing page — the "bridge" thesis and the two entry points. |
| `/learn` | students | The five-moment loop: ask → diagnosis → grounded explanation + quick check → three practice questions → exit ticket. |
| `/class` | teachers | Live dashboard: class overview, misconception **outbreaks**, prioritised insights, a mastery **heat map**, per-student drawers, and a live activity feed. |

Both product surfaces are fully bilingual (English / हिंदी) and ship with a
**demo mode** that drives the whole experience from deterministic mock data.

---

## Tech stack

- **Next.js 14** (App Router) · **React 18** · **TypeScript 5** (strict)
- **Tailwind CSS v3** with a centralised design-token layer
- **shadcn/ui**-style primitives on **Radix UI**, variants via **CVA**
- **lucide-react** icons · **Zustand** for light client state
- **Supabase JS** — used **only** for realtime consumption on `/class`
- **Playwright** for end-to-end tests

Requires **Node ≥ 18.18**.

---

## Getting started

```bash
# 1. install dependencies
npm install

# 2. set up your environment
cp .env.example .env.local        # defaults to demo mode — works with no backend

# 3. run the app
npm run dev                       # http://localhost:3000
```

Because `.env.example` sets `NEXT_PUBLIC_DEMO_MODE=true`, the app runs the full
demo out of the box — no backend, no API keys, no network.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server. |
| `npm run build` | Production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | ESLint (`next lint`). |
| `npm run typecheck` | `tsc --noEmit` — strict type check, emits nothing. |
| `npm test` | Run the Playwright E2E suite (headless). |
| `npm run test:ui` | Playwright's interactive UI runner. |
| `npm run test:headed` | Run the suite in a visible browser. |
| `npm run e2e:install` | Download Playwright's browser binaries (first run only). |

Before pushing, the useful gate is: `npm run typecheck && npm run lint && npm test`.

---

## Demo mode & environment

SETU is built so the entire product works **without a live backend**. The
`lib/config.ts` `isDemoMode()` flag routes every data call to the mock backend
(`lib/mock`) and a scripted realtime stream.

All configuration lives in `.env.local` (copy from `.env.example`):

| Variable | Exposed to browser? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_DEMO_MODE` | yes | `"true"` runs the deterministic demo + mock API. Set `"false"` once real endpoints are wired. |
| `NEXT_PUBLIC_API_BASE_URL` | yes | Base URL for the backend API. Empty ⇒ same-origin `/api/*`. |
| `SETU_API_PROXY_TARGET` | **no** (server only) | If set, `next.config.mjs` rewrites `/api/*` to this origin for integration. |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL (realtime on `/class`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase **anon** key — safe for the browser. |

### 🔒 Security — non-negotiable

- **Only `NEXT_PUBLIC_*` variables reach the browser.** Everything else stays
  server-side.
- **Never** put a Supabase `service_role` key, an AI/model key, or any backend
  secret in a `NEXT_PUBLIC_*` variable, in client code, or in `.env.example`.
  Those live on the backend only.
- The frontend **never** trusts itself for authorisation. Any auth-sensitive
  operation (sending an exit ticket, mutating student data) is owned and
  enforced by the backend; the UI only *previews* such actions in demo mode.
- `.env.local` is git-ignored. Keep it that way.

---

## Project structure

```
app/                     # Next.js App Router
  page.tsx               #   /        landing
  learn/                 #   /learn   student loop  (page.tsx → LearnFlow client orchestrator)
  class/                 #   /class   teacher dash  (page.tsx → ClassDashboard client orchestrator)
  layout.tsx, globals.css

components/
  layout/                # Container, Section, SiteHeader, SiteFooter
  ui/                    # 14 shadcn/Radix primitives (button, card, dialog, sheet, …)
  setu/                  # 15 domain components (DiagnosisCard, PracticeDrill, HeatMap,
                         #   OutbreakCard, LiveActivityFeed, CitationChip/Drawer, …)

lib/
  types/                 # shared TS contracts — the frontend/backend boundary
                         #   domain.ts · api.ts · realtime.ts · views.ts · index.ts (barrel)
  mock/                  # demo backend: data.ts · content.ts · api.ts · demo.ts
  api/                   # client.ts (setuApi — the single UI data surface) · realtime.ts
  hooks/                 # useLanguage.ts
  config.ts · fonts.ts · utils.ts

styles/tokens.css        # design tokens (colour, type, spacing)
e2e/                     # Playwright suite (see e2e/README.md); config at repo root
```

Route pattern: each `app/<route>/page.tsx` is a server component that delegates
to a `"use client"` **orchestrator** (`LearnFlow`, `ClassDashboard`). The
`components/setu` layer stays presentational and controlled.

---

## Architecture: designed for a clean backend swap

This is a two-developer project with a **strict split**: this repo owns the
frontend (UI/UX, design system, the three surfaces, client state, realtime UI,
accessibility, tests). The backend owns everything else — database, API routes,
diagnosis, grounded explanations, practice/mastery/insight/outbreak/exit-ticket
generation, and the realtime backend.

The seam between them is a set of **typed contracts** in `lib/types`:

- `domain.ts` — nouns & enums (Language, MasteryState, Subject, Citation,
  Concept, Misconception, Student, Classroom …).
- `api.ts` — the student-loop endpoints (diagnose / tutor / practice /
  exit-ticket) and the `ApiResult<T>` normalisation envelope.
  `PRACTICE_QUESTION_COUNT = 3`.
- `realtime.ts` — the `LearningEvent` union and analytics aggregates
  (mastery, insights, outbreaks + suggested actions).
- `views.ts` — **frontend-only** view-models composed from backend data.

The **mock backend** (`lib/mock`) satisfies these exact interfaces, so moving
from demo to real is a *swap, not a rewrite*: `setuApi` (`lib/api/client.ts`) is
the single data surface the UI calls, and `isDemoMode()` decides whether it hits
the mock or a real `fetch`. The realtime source has the same swap seam
(`lib/api/realtime.ts`); in real mode it stays **inert** until the Supabase
channel contract is confirmed, rather than fabricating one.

Expected backend endpoints: `/api/diagnose`, `/api/tutor`, `/api/practice`,
`/api/events`, `/api/exit-ticket`.

---

## Design, accessibility & i18n

- **"The Bridge"** visual language: a blackboard-green primary (teacher),
  marigold accent (student), terracotta for outbreaks. Colour is **never**
  load-bearing — status is always colour **+** icon **+** label **+** text.
- Targets **WCAG AA**; honours `prefers-reduced-motion`; keyboard- and
  screen-reader-friendly (focus management, ARIA roles, `sr-only` labels).
- Fully bilingual **English / हिंदी**. Generated content arrives already
  localised from the backend; the frontend never machine-translates. Static UI
  labels carry optional Hindi companion fields.

---

## Testing

End-to-end tests run the real UI in demo mode, fully offline and deterministic.
See **[`e2e/README.md`](e2e/README.md)** for details and conventions.

```bash
npm install && npm run e2e:install   # first time only
npm test
```

---

## Hard rules (why the UI behaves the way it does)

These are product invariants, not style preferences:

- **Never fabricate.** Citations, page numbers, textbook sources, mastery
  values, confidence values, and student analytics only ever come from the
  backend. If a contract lacks a field, the UI degrades honestly (e.g. drops the
  confidence indicator) — it never invents data.
- **Never leak implementation.** Product UI never exposes AI/impl terms (model,
  prompt, token, embedding, "API", etc.). Failures read as human-friendly copy.
- **Exactly three** practice questions (`PRACTICE_QUESTION_COUNT = 3`).
- **Every SETU feature is load-bearing** and stays: Hindi support, citations,
  practice, mastery, realtime, misconception visualisation, outbreak UI, exit
  ticket, demo mode.
- **Frontend owns no backend logic** and invents no response shapes. Gaps are
  raised as *FRONTEND BLOCKER* questions (below), not papered over.

---

## Open FRONTEND BLOCKERs (confirm with backend before real wiring)

The mock encodes the frontend's *proposed* contracts. Confirm these before
turning off demo mode:

1. **Error wire shape** → currently mapped into `ApiError { code, message }`.
2. **`DiagnosisResponse.confidence`** assumed `0..1`; if unavailable the UI drops
   the confidence indicator (never fakes it).
3. **Exit-ticket flow** — teacher-pushed vs student-pulled, and how responses are
   collected/aggregated back to the teacher.
4. **Realtime wiring** — exact Supabase channel/table name, event `type` strings,
   and each event's payload. Real-mode realtime is inert until confirmed.
5. **`GET /api/events`** — pagination (cursor vs since-timestamp) and whether it
   matches the live-channel shape.
6. **Dashboard snapshot** — assumed `POST /api/class/dashboard` (not in the
   original endpoint list); confirm path/method, or whether the dashboard
   composes from separate calls.
7. **`SUGGESTED_ACTION_KINDS`** vocab (exit_ticket / reteach / group_practice /
   review_concept).
8. **Practice submission** — assumed `POST /api/practice/submit`; confirm sub-path
   vs body variant vs event post.

---

*SETU — building the bridge from one student's confusion to the whole class's
understanding.*


## SETU Combined Project

Frontend and backend files are combined in this Next.js project. The original frontend types remain intact; backend contracts are preserved in `lib/types/backend.ts` to avoid destructive overwrites. Backend API, AI, DB, data, mastery, validation and Supabase migrations are included.
