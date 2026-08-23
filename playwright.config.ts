import { defineConfig, devices } from "@playwright/test";

/**
 * SETU — Playwright E2E configuration
 * ------------------------------------------------------------------------
 * These tests exercise the real UI end-to-end in DEMO MODE, so they run fully
 * offline against the mock backend (lib/mock) and the scripted realtime stream —
 * no real API, Supabase, or secrets are involved. That makes the suite
 * deterministic and safe to run in CI.
 *
 * Two deliberate choices keep it stable:
 *   • NEXT_PUBLIC_DEMO_MODE=true is forced on the web server so `isDemoMode()`
 *     (lib/config.ts) always routes to the mock backend, regardless of any local
 *     .env the developer has.
 *   • reducedMotion: "reduce" is emulated for every test. The demo realtime
 *     source (lib/mock/demo.ts) reads `prefers-reduced-motion` and, when set,
 *     delivers the whole activity stream at once instead of trickling it on a
 *     2.6s timer — so /class tests can assert on live events without racing a
 *     wall-clock. It also disables the feed's entrance animation.
 *
 * The web server runs `next dev` on a dedicated port (not 3000) so the suite
 * never collides with a dev server you already have open. Next dev compiles each
 * route lazily on first hit, which can take a few seconds cold — hence the
 * generous expect/navigation timeouts below.
 */

const PORT = Number(process.env.SETU_E2E_PORT ?? 3100);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  /* Each spec file is independent; run them in parallel locally. */
  fullyParallel: true,
  /* Fail the build on CI if a test.only was committed by accident. */
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],

  /* First cold compile of a route in `next dev` can be slow; be patient. */
  timeout: 60_000,
  expect: { timeout: 15_000 },

  use: {
    baseURL: BASE_URL,
    /* Deterministic + fast: flush the demo stream at once, no entrance anim. */
    reducedMotion: "reduce",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    actionTimeout: 15_000,
    navigationTimeout: 60_000,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    /*
     * Cross-browser coverage is one line away — uncomment after
     * `npx playwright install firefox webkit`:
     * { name: "firefox", use: { ...devices["Desktop Firefox"] } },
     * { name: "webkit",  use: { ...devices["Desktop Safari"] } },
     */
  ],

  webServer: {
    /* `next dev` avoids requiring a production build to run the suite. */
    command: `npm run dev -- --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !isCI,
    timeout: 120_000,
    /* Force demo mode so the mock backend + scripted stream drive every test. */
    env: { NEXT_PUBLIC_DEMO_MODE: "true" },
  },
});
