# SETU end-to-end tests

Playwright specs that drive the real UI in **demo mode**, end to end, entirely
offline. They exist to protect SETU's promises — grounded explanations, exactly
three practice questions, honest teacher actions, bilingual chrome — from silent
regressions as the frontend evolves.

## What's covered

| Spec | Surface | Tests |
| --- | --- | --- |
| `landing.spec.ts` | `/` — marketing + entry points | thesis copy, the bridge span, dual CTAs → `/learn` & `/class`, both loops, capability lines |
| `learn.spec.ts` | `/learn` — student learning loop | opens on Ask with demo badge + progress spine; language re-localizes the chrome; the **full loop** ask → diagnosis → grounded explanation (opens a real citation) → quick-check gate → **exactly 3** practice questions → 2-question exit ticket → reset |
| `class.spec.ts` | `/class` — teacher dashboard | hydrates the snapshot (8 students, 6 concepts, 1 outbreak) + streams live activity; opens/closes a student drawer from the heat map; acknowledges then dismisses a suggested action; language re-localizes the whole view |

`helpers.ts` holds the shared bits: `ROUTES`, a `switchLanguage()` that verifies
the toggle through `aria-pressed` + `<html lang>`, an `expectDemoBadge()`, and
`answerFirstOption()` for clicking a choice question's visible label.

## Running them

```bash
npm install            # first time only — brings in @playwright/test
npm run e2e:install    # first time only — downloads the browser binaries
npm test               # run the whole suite (headless)
```

Handy variants:

```bash
npm run test:headed              # watch it drive a real browser
npm run test:ui                  # Playwright's interactive UI runner
npm test -- learn.spec.ts        # a single spec
npm test -- -g "full loop"       # tests matching a title
npx playwright show-report       # open the HTML report after a run
```

You don't need a dev server running — the config starts one for you (see below).

## How it stays deterministic

`playwright.config.ts` makes two deliberate choices so the suite is stable and
CI-safe:

- **`NEXT_PUBLIC_DEMO_MODE=true`** is forced on the managed web server, so
  `isDemoMode()` always routes to the mock backend (`lib/mock`) and the scripted
  realtime stream. No real API, Supabase, or secrets are ever touched — nothing
  here can leak a credential or hit a network.
- **`reducedMotion: "reduce"`** is emulated for every test. The demo realtime
  source reads `prefers-reduced-motion` and, when set, delivers the entire
  activity stream at once instead of trickling it on a ~2.6s timer — so the
  `/class` feed can be asserted without racing a wall-clock — and entrance
  animations are disabled.

The web server runs `next dev` on port **3100** (override with `SETU_E2E_PORT`),
not 3000, so the suite won't collide with a dev server you already have open.
`next dev` compiles each route lazily on first hit, so timeouts are generous for
a cold start.

## Conventions worth knowing

These are load-bearing — follow them when adding tests:

- **Assert what a user sees.** Query by role and visible text, never by internal
  props or imported app constants. If the UI copy regresses, the test should
  notice. (This is also why the specs don't import from `@/*`.)
- **Choice questions:** the radios are `sr-only`; click the visible `<label>`
  (via `answerFirstOption`), not the clipped input. Which option you pick never
  matters — the frontend doesn't score answers, correctness comes from the
  backend.
- **The live feed is a `role="log"`**, which strips the implicit `listitem` role
  from its `<li>` children. Assert via `getByRole("log")` and its buttons/text
  (or `.locator("li")`), not `getByRole("listitem")`.
- **Scope to a section** (`section[aria-labelledby="…"]` / `getByRole("region",
  …)`) when the same word appears in more than one place — Playwright's strict
  mode fails a `.toBeVisible()` that resolves to multiple elements.
- **Copy uses smart/straight apostrophes inconsistently** (`’` vs `'`). Match
  with tolerant substrings or regex, not exact literals containing an apostrophe.

## Adding cross-browser coverage

Chromium runs by default. Firefox and WebKit are one uncomment away in
`playwright.config.ts` after `npx playwright install firefox webkit`.
