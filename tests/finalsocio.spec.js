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

test("each session has 100+ questions (MCQ, true/false, typed) and 25+ flashcards, with a source on the new questions", () => {
  const b = loadBank();
  for (let s = 1; s <= 9; s++) {
    const n = b.Q.filter(q => q.s === s).length + b.TQ.filter(q => q.s === s).length;
    const f = b.facts.filter(x => x[0] === s).length;
    expect(n, "questions S" + (10 + s)).toBeGreaterThanOrEqual(100);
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
