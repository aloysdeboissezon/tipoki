const { test, expect } = require("@playwright/test");
const fs = require("fs");
const { openSite, openQuiz } = require("./helpers");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

// WCAG A/AA checks (axe-core) on the screens a student uses. Colour contrast is checked in light and dark themes.
async function violations(page) {
  await page.evaluate(AXE);
  return page.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } })).violations
    .map(v => ({ id: v.id, n: v.nodes.length, sample: v.nodes.slice(0, 3).map(x => x.target.join(" ")) })));
}

test.describe("accessibility (axe-core)", () => {
  for (const theme of ["light", "dark"]) {
    test(`home and course screens have no WCAG A/AA violations (${theme})`, async ({ page }) => {
      await openSite(page, { storage: { "tpk-theme": theme } });
      await page.evaluate(t => document.documentElement.setAttribute("data-theme", t), theme);
      await page.waitForTimeout(800);   // colour transitions
      expect(await violations(page), "home").toEqual([]);
      await openQuiz(page, "socio");
      await page.waitForTimeout(800);
      expect(await violations(page), "course").toEqual([]);
    });
  }
  test("the page can be used from the keyboard: a skip link jumps to the content", async ({ page }) => {
    await openSite(page);
    await page.keyboard.press("Tab");
    const skip = page.locator("a.skip-link").first();
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
  });
});
