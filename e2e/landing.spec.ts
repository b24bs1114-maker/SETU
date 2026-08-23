import { test, expect } from "@playwright/test";
import { ROUTES, expectDemoBadge } from "./helpers";

/**
 * Landing page (/) — the marketing surface and the two entry points into the
 * product. These tests assert the thesis copy, the signature "bridge span", and
 * that the dual CTAs route to /learn and /class. Copy uses a curly apostrophe
 * (’, from &rsquo;), so text assertions match apostrophe-free substrings or use a
 * tolerant regex rather than a straight-quote literal.
 */
test.describe("Landing page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ROUTES.home);
  });

  test("has the SETU title and the confusion→insight thesis", async ({ page }) => {
    await expect(page).toHaveTitle(/SETU/);
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible();
    // The thesis: "From a student’s confusion to a teacher’s insight."
    await expect(h1).toContainText("confusion");
    await expect(h1).toContainText("insight");
    // Hero eyebrow carries the सेतु / "the bridge" motif.
    await expect(page.getByText("the bridge", { exact: false }).first()).toBeVisible();
  });

  test("offers dual entry points that route to the two product surfaces", async ({ page }) => {
    const studentCta = page.getByRole("link", { name: /I.?m a student/ });
    const teacherCta = page.getByRole("link", { name: /I.?m a teacher/ });
    await expect(studentCta).toBeVisible();
    await expect(teacherCta).toBeVisible();
    await expect(studentCta).toHaveAttribute("href", ROUTES.learn);
    await expect(teacherCta).toHaveAttribute("href", ROUTES.class);
  });

  test("renders the signature bridge span with both banks labelled", async ({ page }) => {
    // Left bank: one student's doubt. Right bank: the whole class.
    await expect(page.getByText(/One student.{0,3}s doubt/)).toBeVisible();
    await expect(page.getByText("The whole class", { exact: true })).toBeVisible();
  });

  test("explains the loop from both sides and lists why-SETU capabilities", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "One loop, seen from both sides." }),
    ).toBeVisible();
    // The student and teacher loop sub-headings.
    await expect(page.getByRole("heading", { name: "For students" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "For teachers" })).toBeVisible();
    // A couple of representative, never-fabricated capability lines.
    await expect(page.getByText("Grounded in the textbook")).toBeVisible();
    await expect(page.getByText("Catches outbreaks early")).toBeVisible();
  });

  test("closing CTA cards link to each surface", async ({ page }) => {
    const startLearning = page.getByRole("link", { name: "Start learning" });
    const openDashboard = page.getByRole("link", { name: "Open the dashboard" });
    await expect(startLearning).toHaveAttribute("href", ROUTES.learn);
    await expect(openDashboard).toHaveAttribute("href", ROUTES.class);
  });

  test("the student entry point navigates into the /learn demo", async ({ page }) => {
    await page.getByRole("link", { name: /I.?m a student/ }).click();
    await expect(page).toHaveURL(/\/learn$/);
    await expectDemoBadge(page);
  });

  test("the teacher entry point navigates into the /class dashboard", async ({ page }) => {
    await page.getByRole("link", { name: /I.?m a teacher/ }).click();
    await expect(page).toHaveURL(/\/class$/);
    await expectDemoBadge(page);
  });
});
