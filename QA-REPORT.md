# SETU frontend — QA report

**Date:** 2026-08-23
**Scope:** the SETU frontend in this repository (landing `/`, student `/learn`,
teacher `/class`, the shared component/contract/mock layers, and the Playwright
E2E suite).
**Method:** static quality assurance — syntax/parse checks, import-graph
resolution, and a rule-based audit of SETU's product invariants, accessibility,
and security. See the important limitation in §1.

## Verdict

**PASS (static).** No defects found across everything statically checkable:
58 source files, a fully resolved import graph, all product invariants upheld,
no accessibility regressions in the audited status components, and no leaked
secrets or implementation terms. One category of validation — full type/JSX
compilation of the 39 `.tsx` files — cannot run in this sandbox and is handed off
to the local checklist in §6. Running that checklist is required before calling
the build production-ready.

---

## 1. Environment limitation (why some checks are deferred)

This repo was authored in a sandbox where the **npm registry is blocked**, so
`node_modules` was never installed and there is **no TypeScript / esbuild / swc /
babel** available. Node's built-in `--experimental-strip-types --check` validates
plain `.ts` syntax but **rejects `.tsx`** (it does not understand JSX). Net
effect:

- `.ts` files → fully syntax-checked here (§2).
- `.tsx` files → parse/type-checked **only** by your local `npm run typecheck`
  (§6). Their imports, invariants, and structure were audited by the
  parser-independent checks below.

This is a tooling constraint, not a finding about the code.

## 2. Static integrity

| Check | Result |
| --- | --- |
| Syntax check, 19 `.ts` files (`node --check`, incl. `lib/mock/api.ts`) | ✅ 19/19 pass |
| Syntax check, 39 `.tsx` files | ⏸️ deferred to local `tsc` (no JSX parser here) |
| `@/…` import resolution — every specifier maps to a real file | ✅ 34/34 resolve, 0 unresolved |
| Type barrel `lib/types/index.ts` — duplicate export names | ✅ none; all 4 layers (`domain`/`api`/`realtime`/`views`) present |
| Brace/paren/bracket balance + export presence | ✅ clean (only benign flags: E2E spec files intentionally export nothing) |

## 3. SETU product invariants

| Invariant | Result |
| --- | --- |
| **Exactly 3 practice questions** — single source `PRACTICE_QUESTION_COUNT = 3` (`lib/types/api.ts`) | ✅ enforced in the content getter (throws) **and** `PracticeDrill` (renders "unavailable" if ≠ 3); no hard-coded count drift |
| **Never fabricate analytics** — mastery/score/confidence/class-share | ✅ all rendered verbatim from backend/mock; the only `Math.round`/`Date` uses are display formatting (percent labels, progress bar, relative timestamps, footer year) |
| **Confidence dropped when absent** (FRONTEND BLOCKER #2) | ✅ `DiagnosisCard` returns `null` and hides the chip when confidence isn't a finite number — never faked |
| **Never leak implementation terms** in product UI (LLM/RAG/embedding/prompt/model/token/vendor) | ✅ no leaks; matches are design-**token** comments or the `prompt` *data field* (renders question text, not the word) |
| **Graceful degradation over raw ids** | ✅ e.g. `OutbreakCard` falls back to a generic headline when a concept label is missing |
| **Backend owns decisions** | ✅ suggested-action button renders only when the backend supplied an action *and* a handler is wired |
| **Feature completeness** — Hindi, citations, practice, mastery, realtime, misconception viz, outbreak UI, exit ticket, demo mode | ✅ all present |

## 4. Accessibility

| Check | Result |
| --- | --- |
| **Status never colour-only** (colour + icon + text) | ✅ `MasteryBadge` (icon shape + label + token colour, `aria-label` when icon-only) and `OutbreakCard` severity (distinct icon + severity word + count) both comply |
| **Bilingual EN/हिंदी coverage** | ✅ 23 files carry Devanagari — every surface + all 15 domain components + mock content |
| **`prefers-reduced-motion` honoured** | ✅ global CSS rule + JS gates in `LearnFlow`/`LiveActivityFeed`/`Skeleton` + the demo realtime source (delivers at once, no entrance animation) |
| **Roles/labels** (from component design + E2E assertions) | ✅ progress nav, dialogs/sheets, `role="log"` feed, `role="group"` questions, `sr-only` labels, focus management |

The E2E suite itself asserts through accessible roles and visible text, which
doubles as an ongoing accessibility guard.

## 5. Security

| Check | Result |
| --- | --- |
| Committed secrets (service_role / provider keys / JWT / PEM) | ✅ none — every `service_role` hit is a *protective comment* warning against client-side use |
| `NEXT_PUBLIC_*` naming a secret/service/private value | ✅ none |
| Client-side authorisation assumptions | ✅ none — auth-sensitive actions are previewed only; the backend owns/enforces them |
| `dangerouslySetInnerHTML` / HTML injection | ✅ not used anywhere |
| `.env.example` hygiene | ✅ demo-mode default, anon key only, explicit "service_role must never appear here" note; `.env.local` git-ignored |

## 6. Required manual checklist (run locally)

The sandbox can't install packages or run the app, so these must be run on a
machine with network access before shipping. Expected result is noted for each.

```bash
# 1. Install (brings in node_modules — enables everything below)
npm install

# 2. Full type + JSX compile — validates the 39 .tsx files this report could not
npm run typecheck            # expect: no errors

# 3. Lint
npm run lint                 # expect: no errors

# 4. Boot the app and smoke-test the three surfaces
npm run dev                  # http://localhost:3000
#   /        landing renders; both CTAs route to /learn and /class
#   /learn   ask a doubt → diagnosis → explanation (open a citation) →
#            quick check → 3 practice questions → exit ticket → reset
#   /class   overview stats, an outbreak card, insights, the heat map
#            (click a student → drawer), a suggested action → ack banner,
#            live activity feed streaming
#   Toggle English ⇄ हिंदी on both product screens — chrome re-localizes

# 5. End-to-end suite (deterministic, offline demo mode)
npm run e2e:install          # first time only — downloads browsers
npm test                     # expect: 14 passing (landing 7, learn 3, class 4)
```

If `typecheck`, `lint`, and `test` all pass, the frontend is verified end to end.

## 7. Before wiring the real backend

Turning off demo mode (`NEXT_PUBLIC_DEMO_MODE=false`) requires confirming the 8
open **FRONTEND BLOCKER** questions documented in `README.md` (error wire shape,
confidence range, exit-ticket flow, realtime channel/table/event contract,
`/api/events` pagination, dashboard snapshot endpoint, suggested-action vocab,
practice-submit path). The mock encodes the frontend's *proposed* contracts; the
swap is designed to be a configuration change, not a rewrite.

---

*Static QA complete. No blocking issues. Proceed with the §6 local checklist to
confirm compilation and runtime behaviour.*
