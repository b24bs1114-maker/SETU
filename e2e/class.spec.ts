import { test, expect } from "@playwright/test";
import { ROUTES, expectDemoBadge, switchLanguage } from "./helpers";

/**
 * Teacher surface (/class) — the class dashboard. It hydrates once from the demo
 * snapshot and then layers a live activity stream on top. These tests prove the
 * teacher-facing signals render from the (mock) backend and that the teacher's
 * two core interactions work:
 *   • open a student's detail drawer from the mastery heat map, and
 *   • act on a backend-suggested next step (which is only *acknowledged* in the
 *     demo — performing it is an auth-sensitive backend operation).
 *
 * Everything asserted here is backend-authored fixture data (lib/mock/data.ts):
 * 8 students, 6 concepts, 1 outbreak on Photosynthesis (5 of 8 students), and a
 * handful of insights — so the numbers below are exact and deterministic.
 *
 * Under the config's `reducedMotion: "reduce"`, the demo realtime source flushes
 * its whole scripted stream at once (instead of trickling on a 2.6s timer), so
 * the live feed can be asserted without racing a wall-clock.
 */

test.describe("Teacher dashboard (/class)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ROUTES.class);
  });

  test("hydrates the dashboard from the snapshot and streams live activity", async ({ page }) => {
    // Demo mode → the mock backend + scripted stream drive the page.
    await expectDemoBadge(page);

    // Class identity comes from the snapshot (classroom.name).
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Class 7");
    await expect(page.getByText(/Science.*8 students/)).toBeVisible();

    // Overview tiles reflect the fixture exactly: 8 students, 6 concepts, 1 outbreak.
    const overview = page.getByRole("region", { name: "Class overview" });
    await expect(overview.getByText("Students", { exact: true })).toBeVisible();
    await expect(overview.getByText("Concepts tracked")).toBeVisible();
    await expect(overview.getByText("Active outbreaks")).toBeVisible();
    await expect(overview.getByText("8", { exact: true })).toBeVisible();
    await expect(overview.getByText("6", { exact: true })).toBeVisible();
    await expect(overview.getByText("1", { exact: true })).toBeVisible();

    // Signature signal: the misconception outbreak, rendered verbatim from the backend.
    await expect(
      page.getByRole("heading", { name: "Misconception outbreaks" }),
    ).toBeVisible();
    await expect(page.getByText("Shared mix-up on Photosynthesis")).toBeVisible();
    await expect(page.getByText("5 students affected")).toBeVisible();

    // Teacher insights, most-urgent first.
    await expect(
      page.getByRole("heading", { name: "What needs your attention" }),
    ).toBeVisible();
    await expect(
      page.getByText("5 of 8 students think plants get food ready-made from the soil"),
    ).toBeVisible();

    // The mastery heat map, with a clickable student name.
    await expect(
      page.getByRole("heading", { name: "Mastery across the class" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Aarav Sharma", exact: true })).toBeVisible();

    // Live activity: the feed is an aria-live log, and the scripted stream has
    // flushed several events on top of the seed events (reducedMotion path).
    await expect(page.getByRole("heading", { name: "Class activity" })).toBeVisible();
    const feed = page.getByRole("log", { name: /activity/i });
    await expect(feed).toBeVisible();
    await expect
      .poll(() => feed.locator("li").count(), { timeout: 15_000 })
      .toBeGreaterThanOrEqual(5);
  });

  test("opens and closes a student's detail drawer from the heat map", async ({ page }) => {
    // Click a student's name in the heat map's row header.
    await page.getByRole("button", { name: "Aarav Sharma", exact: true }).click();

    // Their detail drawer slides in with mastery-by-concept.
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText("Aarav Sharma");
    await expect(drawer).toContainText("Roll 1");
    await expect(drawer.getByRole("heading", { name: "Mastery by concept" })).toBeVisible();
    // The concept column names appear as mastery rows in the drawer.
    await expect(drawer.getByText("Photosynthesis")).toBeVisible();

    // Esc closes the (focus-trapped) drawer.
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });

  test("acknowledges a suggested action, then dismisses the note", async ({ page }) => {
    // Act on the outbreak's backend-suggested next step.
    const actionLabel = "Send a 2-question exit ticket on how plants make food";
    await page.getByRole("button", { name: actionLabel }).click();

    // The dashboard acknowledges the choice honestly — it previews the step, it
    // does NOT claim to have sent anything (that's a backend operation).
    const note = page.getByText(/Selected:/);
    await expect(note).toBeVisible();
    await expect(note).toContainText(actionLabel);

    // Dismiss clears the acknowledgement.
    await page.getByRole("button", { name: "Dismiss" }).click();
    await expect(page.getByText(/Selected:/)).toHaveCount(0);
  });

  test("re-localizes the dashboard when the language is toggled", async ({ page }) => {
    // The dashboard is a live monitor: a language switch re-localizes the whole
    // view (unlike /learn, which keeps already-produced content in its language).
    await expect(
      page.getByRole("heading", { name: "Mastery across the class" }),
    ).toBeVisible();

    await switchLanguage(page, "hi");
    await expect(
      page.getByRole("heading", { name: "कक्षा भर में महारत" }),
    ).toBeVisible();

    await switchLanguage(page, "en");
    await expect(
      page.getByRole("heading", { name: "Mastery across the class" }),
    ).toBeVisible();
  });
});
