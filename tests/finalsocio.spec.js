// Final Socio (S11–S19): size of every chapter, and every chapter + "All" really launches in Quiz, Flashcards and Exam.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { openSite, openQuiz } = require("./helpers");

function loadBank() {
  const sandbox = { window: {} };
  new Function("window", fs.readFileSync(path.join(__dirname, "..", "api", "_esade", "banks", "finalsocio.js"), "utf8"))(sandbox.window);
  return sandbox.window.BANK_FINALSOCIO;
}

test("each session has 60+ general questions (MCQ, true/false, typed) and 25+ flashcards; true/false is never mostly true", () => {
  const b = loadBank();
  for (let s = 1; s <= 9; s++) {
    const n = b.Q.filter(q => q.s === s).length + b.TQ.filter(q => q.s === s).length;
    const f = b.facts.filter(x => x[0] === s).length;
    expect(n, "questions S" + (10 + s)).toBeGreaterThanOrEqual(60);
    const tf = b.Q.filter(q => q.s === s && q.tf), tr = tf.filter(q => q.o[0] === "True").length;
    expect(tr, "true statements S" + (10 + s)).toBeLessThanOrEqual(tf.length / 2 + 1);
    expect(tf.length - tr, "false statements S" + (10 + s)).toBeGreaterThanOrEqual(8);
    expect(f, "flashcards S" + (10 + s)).toBeGreaterThanOrEqual(25);
  }
  for (const q of b.Q.filter(q => !q.tf)) {
    expect(q.o.length, q.q).toBe(4);
    expect(new Set(q.o).size, q.q).toBe(4);
  }
});

// choose the session on the quiz page: tiles of the showcase ("All" keeps everything selected)
async function pick(page, label) {
  if (label === "All") return;
  await page.locator("#scAll").click();
  await page.locator("#scGrid .sctile", { hasText: label + " ·" }).click();
}

const LABELS = ["All", "S11", "S12", "S13", "S14", "S15", "S16", "S17", "S18", "S19"];

for (const label of LABELS) {
  test(`Final Socio ${label}: Quiz, Flashcards and Exam start`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    await openSite(page);
    await openQuiz(page, "finalsocio");

    // Quiz
    await page.locator("#playTab").click();
    await pick(page, label);
    await page.locator("#fmtChips button", { hasText: /Multiple choice/i }).click();
    await page.locator("#lenChips button", { hasText: /^5$/ }).click();
    await page.locator("#soloBtn").click();
    await expect(page.locator("#question")).toBeVisible();
    await page.locator("#qTiles .tile").first().waitFor();
    expect([2, 4]).toContain(await page.locator("#qTiles .tile:not([hidden])").count());   // true/false or 4 options

    // Flashcards
    await page.goto("/");
    await openQuiz(page, "finalsocio");
    await page.locator("#cardsJump").click();
    await pick(page, label);
    await page.locator("#fcGo").click();
    await expect(page.locator("#fcPlay")).toBeVisible();
    await expect(page.locator("#fcCard")).toBeVisible();

    // Exam
    await page.goto("/");
    await openQuiz(page, "finalsocio");
    await page.locator("#examJump").click();
    await pick(page, label);
    await page.locator("#exPaceChips button", { hasText: "No time limit" }).click();
    await page.locator("#exGo").click();
    await expect(page.locator("#exPlay")).toBeVisible();
    expect(await page.evaluate(() => EX.deck.length)).toBeGreaterThan(5);
    expect(errors).toEqual([]);
  });
}

test("typed answers: a close answer is accepted, a wrong one is not", async ({ page }) => {
  await openSite(page);
  const r = await page.evaluate(() => [
    checkTyped("mutual coercion agreed", ["mutual coercion mutually agreed upon"], null),
    checkTyped("mutal coersion mutualy agreed upon", ["mutual coercion mutually agreed upon"], null),
    checkTyped("free market", ["mutual coercion mutually agreed upon"], null),
    checkTyped("Scholz", ["Scholz", "Trebor Scholz"], null),
  ]);
  expect(r).toEqual([true, true, false, true]);
});
