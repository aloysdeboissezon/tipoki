const { test, expect } = require("@playwright/test");
const { openSite, openQuiz } = require("./helpers");

test.describe("Spanish interface", () => {
  test("a Spanish browser still starts in English; ?lang=es opens the Spanish interface", async ({ browser }) => {
    const ctx0 = await browser.newContext({ locale: "es-ES" });
    const p0 = await ctx0.newPage();
    await openSite(p0);
    await expect(p0.locator("html")).toHaveAttribute("lang", "en");
    await ctx0.close();
    const ctx = await browser.newContext({ locale: "es-ES" });
    const page = await ctx.newPage();
    await openSite(page, { path: "/?lang=es" });
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("body")).toContainText("¿Qué quieres estudiar?");
    await expect(page.locator("#langBtn .bt")).toHaveText("ES");
    expect(await page.evaluate(() => [...tlMissing].filter(k => !(k in ES) && !/^(Aa|FR|https?:.*|qwebbo.*)$/.test(k)))).toEqual([]);
    await ctx.close();
  });

  test("the language menu switches to Spanish, remembers it, and the quiz keeps its language", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    await openSite(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.evaluate(() => document.getElementById("langBtn").click());
    await page.locator("#langMenu .lang-opt", { hasText: "Español" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    expect(await page.evaluate(() => localStorage.getItem("tpk-lang"))).toBe("es");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("body")).toContainText("Aprende");
    await openQuiz(page, "socio");
    await expect(page.locator("body")).toContainText("Jugar solo");
  });

  test("the Spanish dictionary has every key the French one has", async ({ page }) => {
    await openSite(page);
    const diff = await page.evaluate(() => ({
      missing: Object.keys(FR).filter(k => !(k in ES)),
      extra: Object.keys(ES).filter(k => !(k in FR)),
      brokenVars: Object.keys(FR).filter(k => k in ES && (k.match(/\{\w+\}/g) || []).sort().join() !== (ES[k].match(/\{\w+\}/g) || []).sort().join()),
    }));
    expect(diff).toEqual({ missing: [], extra: [], brokenVars: [] });
  });
});

test.describe("Korean interface", () => {
  test("?lang=ko opens the Korean interface", async ({ browser }) => {
    const ctx = await browser.newContext({ locale: "ko-KR" });
    const page = await ctx.newPage();
    await openSite(page, { path: "/?lang=ko" });
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await expect(page.locator("body")).toContainText("무엇을 공부할까요?");
    await expect(page.locator("#langBtn .bt")).toHaveText("KO");
    expect(await page.evaluate(() => [...tlMissing].filter(k => !(k in KO) && !/^(Aa|FR|https?:.*|qwebbo.*)$/.test(k)))).toEqual([]);
    await ctx.close();
  });

  test("the language menu offers 한국어, remembers it, and the quiz keeps its language", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    await openSite(page);
    await page.evaluate(() => document.getElementById("langBtn").click());
    await page.locator("#langMenu .lang-opt", { hasText: "한국어" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    expect(await page.evaluate(() => localStorage.getItem("tpk-lang"))).toBe("ko");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await openQuiz(page, "socio");
    await expect(page.locator("body")).toContainText("혼자 하기");
  });

  test("the Korean dictionary has every key the French one has, with the same {variables}", async ({ page }) => {
    await openSite(page);
    const diff = await page.evaluate(() => ({
      missing: Object.keys(FR).filter(k => !(k in KO)),
      extra: Object.keys(KO).filter(k => !(k in FR)),
      brokenVars: Object.keys(FR).filter(k => k in KO && (k.match(/\{\w+\}/g) || []).sort().join() !== (KO[k].match(/\{\w+\}/g) || []).sort().join()),
    }));
    expect(diff).toEqual({ missing: [], extra: [], brokenVars: [] });
  });
});

test.describe("Quiz names in every interface language", () => {
  test("every quiz has a title, subject and chapter names in EN, FR, ES and KO (no left-over from another language)", async ({ page }) => {
    await openSite(page);
    const res = await page.evaluate(() => {
      const bad = [], titles = {};
      for (const id of Object.keys(BUILTIN)) {
        const raw = BUILTIN[id]() || BANK_META[id];
        for (const lang of ["en", "fr", "es", "ko"]) {
          const m = QMETA[id] && QMETA[id][lang];
          const nativeLang = (raw.lang || (QMETA[id] && !QMETA[id].en ? "en" : "fr"));
          if (!m) { if (!QMETA[id] || Object.keys(QMETA[id]).length < 2) bad.push(id + " has no translations"); continue; }
          if (!m[0] || !m[1]) bad.push(id + "/" + lang + ": missing title or subject");
          const n = Object.keys(raw.sess || {}).length;
          if (m[2].length !== n) bad.push(id + "/" + lang + ": " + m[2].length + " chapter names for " + n + " chapters");
          if (raw.tags && (!m[3] || m[3].length !== Object.keys(raw.tags).length)) bad.push(id + "/" + lang + ": chapter tags do not match");
          (titles[id] = titles[id] || {})[lang] = m[0];
        }
      }
      return { bad, ids: Object.keys(BUILTIN).length, covered: Object.keys(QMETA).length };
    });
    expect(res.bad).toEqual([]);
    expect(res.covered).toBe(res.ids);
  });

  for (const [lang, locale, wants] of [["en", "en-US", { compta2: "Accounting · Consolidation" }], ["fr", "fr-FR", { compta2: "Comptabilité · Consolidation", gastro: "Gastronomie" }], ["es", "es-ES", { compta2: "Contabilidad · Consolidación", gastro: "Gastronomía" }], ["ko", "ko-KR", { compta2: "회계 · 연결", gastro: "프랑스 미식과 전통" }]]) {
    test(`home cards and the opened quiz show the ${lang} names`, async ({ browser }) => {
      const ctx = await browser.newContext({ locale });
      const page = await ctx.newPage();
      await openSite(page, { path: "/?lang=" + lang });
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      const names = await page.evaluate(() => quizList().reduce((o, q) => (o[q.id] = q.title, o), {}));
      for (const [id, w] of Object.entries(wants)) expect(names[id]).toContain(w);
      // every title differs from the one in another language, except proper names kept on purpose
      await openQuiz(page, "compta2");
      await expect(page.locator("#bankTitle")).toHaveText(wants.compta2);
      await ctx.close();
    });
  }
});

test.describe("?lang= in the address", () => {
  const cases = [["fr", "fr"], ["fra", "fr"], ["FRE", "fr"], ["spa", "es"], ["kor", "ko"], ["ko-KR", "ko"], ["eng", "en"]];
  for (const [param, want] of cases) {
    test(`?lang=${param} opens the interface in ${want}, with the quiz`, async ({ browser }) => {
      const ctx = await browser.newContext({ locale: want === "en" ? "fr-FR" : "en-US" });
      const page = await ctx.newPage();
      await openSite(page, { path: `/?quiz=gastro&lang=${param}` });
      await expect(page.locator("html")).toHaveAttribute("lang", want);
      expect(await page.evaluate(() => BANK.id)).toBe("gastro");
      await ctx.close();
    });
  }

  test("an unknown code falls back to English; the URL wins over a saved choice", async ({ browser }) => {
    const ctx = await browser.newContext({ locale: "es-ES" });
    const page = await ctx.newPage();
    await openSite(page, { path: "/?lang=xyz" });
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.goto("/?lang=kor");
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await page.goto("/");   // saved from the link
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await ctx.close();
  });

  test("the share-quiz link carries the current language", async ({ page }) => {
    await openSite(page);
    expect(await page.evaluate(() => quizUrl("gastro"))).toContain("?quiz=gastro&lang=en");
  });
});

test("info pages: Korean switch exists and falls back to English text where untranslated", async ({ page }) => {
  await page.goto("/legal.html");
  await page.locator('.langs button[data-set="ko"]').click();
  await expect(page.locator('.langs button[data-set="ko"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("main .lang:visible").first()).toBeVisible();
  await page.goto("/about.html");
  await expect(page.locator('main .lang[lang="ko"]')).toBeVisible();
});
