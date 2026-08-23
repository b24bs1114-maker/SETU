import { test, expect } from "@playwright/test";
import { ROUTES, expectDemoBadge, switchLanguage, answerFirstOption } from "./helpers";

/**
 * Student surface (/learn) — the five-moment learning loop, driven end-to-end in
 * demo mode: ask a doubt → see the diagnosis → read the grounded explanation and
 * clear the quick-check gate → complete the three-question practice → finish with
 * an exit ticket → reset for another doubt.
 *
 * The suite asserts on what a student actually sees (headings, buttons, visible
 * copy, ARIA roles), never on internal props. It also guards SETU's hard rules:
 *   • practice is EXACTLY three questions (PRACTICE_QUESTION_COUNT),
 *   • explanations are grounded in a real, backend-provided citation (never
 *     fabricated), and
 *   • the demo badge proves we're on the mock backend.
 *
 * Copy occasionally uses a straight apostrophe ("Let's", "What's"); text matches
 * use tolerant substrings/regex so an apostrophe-style change doesn't break them.
 *
 * The mock router (lib/mock/api.ts → classify) maps a doubt mentioning
 * soil/food/eat to the photosynthesis concept, so typing that doubt makes the
 * whole loop deterministic.
 */

const STAR_DOUBT = "Do plants eat food from the soil?";

test.describe("Student learning loop (/learn)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ROUTES.learn);
  });

  test("opens on the ask step with the demo badge and progress spine", async ({ page }) => {
    // Demo mode is on → the mock backend + scripted content drive the loop.
    await expectDemoBadge(page);

    // The composer: a single textbox the student types their doubt into.
    await expect(page.getByRole("textbox")).toBeVisible();
    await expect(page.getByRole("button", { name: "Ask SETU" })).toBeVisible();

    // The demo offers one-tap starter doubts.
    await expect(page.getByRole("button", { name: STAR_DOUBT })).toBeVisible();

    // Signature bridge spine: a labelled progress nav, starting on "Ask".
    const spine = page.getByRole("navigation", { name: /progress/i });
    await expect(spine).toBeVisible();
    await expect(spine.locator('[aria-current="step"]')).toContainText("Ask");
  });

  test("re-localizes the page chrome when the language is toggled", async ({ page }) => {
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText("Ask your doubt");

    // Toggle to Hindi — helper confirms aria-pressed + <html lang="hi">.
    await switchLanguage(page, "hi");
    await expect(heading).toContainText("उलझन");
    await expect(page.getByRole("button", { name: "SETU से पूछें" })).toBeVisible();

    // And back to English.
    await switchLanguage(page, "en");
    await expect(heading).toContainText("Ask your doubt");
  });

  test("walks the full loop: ask → diagnosis → explanation → practice → exit", async ({ page }) => {
    /* ---------------------------- 1) Ask a doubt --------------------------- */
    await page.getByRole("textbox").fill(STAR_DOUBT);
    await page.getByRole("button", { name: "Ask SETU" }).click();

    /* ---------------------------- 2) Diagnosis ----------------------------- */
    // The doubt is recapped, then SETU shows what it noticed.
    await expect(page.getByText("You asked")).toBeVisible();
    await expect(page.getByText(STAR_DOUBT).last()).toBeVisible();
    await expect(page.getByText("What we noticed")).toBeVisible();
    // This demo doubt carries a real misconception → the mix-up box appears
    // (never a fabricated one; when absent the UI shows a different, softer path).
    await expect(page.getByText("Where the mix-up might be")).toBeVisible();
    await page.getByRole("button", { name: /clear it up/ }).click();

    /* --------------------------- 3) Explanation ---------------------------- */
    const explain = page.locator('section[aria-labelledby="explain-heading"]');
    await expect(explain.getByRole("heading", { name: /understand it/ })).toBeVisible();

    // Grounding: a real, backend-provided citation chip — never invented.
    const citation = explain.getByRole("button", { name: /NCERT Science/ });
    await expect(citation.first()).toBeVisible();
    // Opening it reveals the full grounded source (title + textbook page).
    await citation.first().click();
    const source = page.getByRole("dialog");
    await expect(source).toBeVisible();
    await expect(source).toContainText("Grounded source");
    await expect(source).toContainText("Page 3");
    await page.keyboard.press("Escape");
    await expect(source).toBeHidden();

    // The quick-check gate must be cleared before practice unlocks.
    await expect(explain.getByText("Quick check")).toBeVisible();
    await answerFirstOption(explain.getByRole("group"));
    await explain.getByRole("button", { name: "Check answer" }).click();
    // Practice only unlocks after the gate is attempted.
    await page.getByRole("button", { name: "Practice this idea" }).click();

    /* ---------------------------- 4) Practice ------------------------------ */
    const practice = page.locator('section[aria-labelledby="practice-heading"]');
    await expect(practice.getByRole("heading", { name: /practice/i })).toBeVisible();

    // SETU rule: EXACTLY three practice questions (PRACTICE_QUESTION_COUNT = 3).
    const questions = practice.getByRole("group");
    await expect(questions).toHaveCount(3);
    await expect(practice.getByText("Question 1 / 3")).toBeVisible();
    await expect(practice.getByText("Question 3 / 3")).toBeVisible();
    await expect(practice.getByText(/Question 4/)).toHaveCount(0);

    // Answer all three, confirm the progress read-out, then check answers.
    for (let i = 0; i < 3; i++) {
      await answerFirstOption(questions.nth(i));
    }
    await expect(practice.getByText("3 of 3 answered")).toBeVisible();
    await practice.getByRole("button", { name: "Check my answers" }).click();

    // Backend-authoritative score + mastery are shown (never computed in the UI).
    await expect(practice.getByText(/You got \d of 3 right/)).toBeVisible();
    await expect(practice.getByText("Mastery now")).toBeVisible();
    await page.getByRole("button", { name: "Finish with an exit ticket" }).click();

    /* --------------------------- 5) Exit ticket ---------------------------- */
    const exit = page.locator('section[aria-labelledby="exit-heading"]');
    await expect(exit.getByRole("heading", { name: /wrap up/i })).toBeVisible();
    await expect(exit.getByText("Exit ticket", { exact: true })).toBeVisible();

    // The exit ticket is a short, targeted set (two questions in the demo).
    const exitQuestions = exit.getByRole("group");
    await expect(exitQuestions).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await answerFirstOption(exitQuestions.nth(i));
    }
    await exit.getByRole("button", { name: "Submit exit ticket" }).click();
    await expect(exit.getByText(/completed the exit ticket/)).toBeVisible();

    // The spine has carried the student all the way to "Wrap up".
    await expect(
      page.getByRole("navigation", { name: /progress/i }).locator('[aria-current="step"]'),
    ).toContainText("Wrap up");

    /* ------------------------------ 6) Reset ------------------------------- */
    await page.getByRole("button", { name: "Ask another doubt" }).click();
    // Back to a blank composer, ready for the next doubt.
    await expect(page.getByRole("textbox")).toBeVisible();
    await expect(page.getByRole("textbox")).toHaveValue("");
    await expect(page.getByRole("button", { name: "Ask SETU" })).toBeVisible();
  });
});
