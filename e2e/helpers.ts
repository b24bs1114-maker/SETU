import { expect, type Locator, type Page } from "@playwright/test";

/**
 * SETU E2E — shared helpers.
 *
 * Intentionally tiny and decoupled from app source: the specs assert on real
 * roles and visible text (what a user actually sees), never on internal props or
 * imported constants. That keeps the suite honest — if the UI copy regresses, the
 * test notices — and avoids wiring the `@/*` path alias into the Playwright
 * runner.
 */

export const ROUTES = {
  home: "/",
  learn: "/learn",
  class: "/class",
} as const;

/** The two segmented buttons in <LanguageToggle> (endonyms, by design). */
export const LANG_LABEL = {
  en: "English",
  hi: "हिंदी",
} as const;

export type Lang = keyof typeof LANG_LABEL;

/**
 * Switch the UI language via the visible toggle and confirm it took effect.
 * Asserts through `aria-pressed` (the accessible state), not styling — colour is
 * never load-bearing in SETU.
 */
export async function switchLanguage(page: Page, lang: Lang): Promise<void> {
  const button = page.getByRole("button", { name: LANG_LABEL[lang], exact: true }).first();
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  // <html lang> is mirrored by the toggle's effect — a good cross-check.
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
}

/**
 * Both product screens (/learn, /class) show a "Demo" badge in demo mode. Use
 * this to prove the suite is exercising the mock backend, not a real one.
 */
export async function expectDemoBadge(page: Page): Promise<void> {
  await expect(page.getByText("Demo", { exact: true }).first()).toBeVisible();
}

/**
 * Answer one <ChoiceQuestion> by clicking the first option's visible <label>.
 *
 * The radios themselves are `sr-only` (visually hidden but keyboard-operable), so
 * a student actually clicks the styled label — that's the real, clickable surface
 * and the reliable thing to drive in a test. Any option advances the flow: the
 * frontend never scores answers, so which option we pick is irrelevant here —
 * correctness always comes back from the (mock) backend.
 *
 * `group` should be the question's `role="group"` (its <fieldset>).
 */
export async function answerFirstOption(group: Locator): Promise<void> {
  await group.locator("label").first().click();
}
