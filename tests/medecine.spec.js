const { test, expect } = require("@playwright/test");

const LABS = ["coeur", "tension", "neurone", "muscle", "poumon", "rein", "cellule", "digestif", "embryo", "immun"];

function watch(page) {
  const errs = [];
  page.on("pageerror", e => errs.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  return errs;
}

test.describe("Médecine", () => {
  test("the hub lists every lab", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/medecine.html");
    await expect(page.locator(".lcard")).toHaveCount(LABS.length);
    expect(errs).toEqual([]);
  });

  for (const id of LABS) {
    test(`lab ${id} opens, animates and has a question`, async ({ page }) => {
      const errs = watch(page);
      await page.goto(`/medecine.html#/lab/${id}`);
      await expect(page.locator(".stage svg").first()).toBeVisible();
      await expect(page.locator(".predict").first()).toBeVisible();
      await page.waitForTimeout(600);
      const box = await page.locator(".stage svg").first().boundingBox();
      expect(box.width).toBeGreaterThan(200);
      expect(errs).toEqual([]);
    });
  }

  test("tools page shows six calculators", async ({ page }) => {
    const errs = watch(page);
    await page.goto("/medecine.html#/outils");
    await expect(page.locator(".tool")).toHaveCount(6);
    await expect(page.locator(".tool").first().locator(".plot svg")).toBeVisible();
    expect(errs).toEqual([]);
  });

  test("mock exam: start, answer, finish, see the correction", async ({ page }) => {
    const errs = watch(page);
    page.on("dialog", d => d.accept());
    await page.goto("/medecine.html#/concours");
    await page.getByRole("button", { name: "Lancer le concours blanc" }).click();
    await expect(page.locator(".clock")).toBeVisible();
    await page.locator(".prop").first().click();
    await expect(page.locator(".prop").first()).toHaveAttribute("aria-checked", "true");
    for (let i = 0; i < 10; i++) await page.locator("button.btn", { hasText: /Suivante|Terminer/ }).click();
    await expect(page.locator(".score")).toBeVisible();
    await expect(page.locator(".prop.right, .prop.wrong").first()).toBeVisible();
    expect(errs).toEqual([]);
  });
});
