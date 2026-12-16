import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Automated WCAG 2.2 AA checks. Automated tools catch a subset of issues —
 * keep testing with a keyboard and a screen reader too.
 */
const pages = ["/", "/ru", "/work/project-blueprint", "/ru/work/project-blueprint", "/work/orbit-analytics"];

for (const path of pages) {
  test(`no serious accessibility violations on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForTimeout(800);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    const summary = serious.map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length}) → ${violation.nodes[0]?.target.join(" ")}`);
    expect(summary).toEqual([]);
  });
}

test("no serious accessibility violations in the finished brief", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("project-blueprint:v1"));
  await page.reload();
  const blueprint = page.locator("#blueprint");
  await blueprint.scrollIntoViewIfNeeded();
  await blueprint.locator("label", { hasText: "Website" }).first().click();
  await blueprint.getByRole("button", { name: "Continue" }).click();
  await blueprint.locator("textarea").fill("A site for a small architecture practice with a project archive.");
  await blueprint.getByRole("button", { name: "Continue" }).click();
  await blueprint.locator("label", { hasText: "Editable content" }).click();
  await blueprint.getByRole("button", { name: "Continue" }).click();
  await blueprint.locator("label", { hasText: "Flexible" }).click();
  await blueprint.getByRole("button", { name: "Create the brief" }).click();
  await expect(blueprint.locator("article")).toBeVisible();
  const results = await new AxeBuilder({ page }).include("#blueprint").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  const serious = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
  expect(serious.map((violation) => `${violation.id} → ${violation.nodes[0]?.target.join(" ")}`)).toEqual([]);
});
