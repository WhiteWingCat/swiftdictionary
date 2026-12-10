const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: 'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
  await page.route("https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/**", route => route.abort());
  await page.route("https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/**", route => route.abort());
});

test("initial loading cover appears immediately while the first dictionary package is pending", async ({ page }) => {
  let releaseAsset;
  const assetGate = new Promise(resolve => { releaseAsset = resolve; });
  await page.route("**/data/languages/english-dictionary.js**", async route => {
    await assetGate;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  try {
    // The test fixture disables Supabase, so the account overlay exits quickly.
    // The first-page cover must already be present rather than waiting for the
    // ordinary 120ms navigation debounce while dictionary data is still pending.
    await expect(page.locator("#swiftAuthLoading")).toBeHidden({ timeout: 3000 });
    await expect(page.locator("#swiftPageLoading")).toBeVisible({ timeout: 100 });
  } finally {
    releaseAsset();
  }
  await expect(page.locator("#swiftPageLoading")).toBeHidden({ timeout: 15000 });
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false");
});

test("Chinese Dictionary shows translated Common Contexts and Related Words and refreshes on translation change", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("冰");
  await page.locator('#wordGrid .word-card[aria-label="Learn 冰"]').click();

  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalWord")).toHaveText("冰");
  await expect(page.locator("#chineseContextsSection")).toBeVisible();
  await expect(page.locator("#modalChineseContexts")).toContainText("ice water");
  await expect(page.locator("#modalRelated")).toContainText("ice cube");
  await expect(page.locator("#pinyinFamilySection")).toBeVisible();

  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#modalChineseContexts")).toContainText("Air berais.");
  await expect(page.locator("#chineseContextsSection h3")).toHaveText("Konteks Lazim");
  await expect(page.locator("#modalRelated")).toContainText("Ketulan ais.");

  await page.locator("#translationSelect").selectOption("zh");
  await expect(page.locator("#modalChineseContexts")).toContainText("冰镇或含有冰块的水。");
  await expect(page.locator("#chineseContextsSection h3")).toHaveText("常见搭配");
  await expect(page.locator("#modalRelated")).toContainText("一块冰。");
});

test("Pinyin Family groups ma readings by tone and opens only catalogue characters", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("吗");
  await page.locator('#wordGrid .word-card[aria-label="Learn 吗"]').click();

  const family = page.locator("#pinyinFamilySection");
  await expect(family).toBeVisible();
  await expect(family).toContainText("Pinyin family: ma");
  await expect(family).toContainText("1st tone");
  await expect(family).toContainText("2nd tone");
  await expect(family).toContainText("3rd tone");
  await expect(family).toContainText("Neutral tone");
  await expect(family).toContainText("4th tone");
  await expect(family).toContainText("骂");
  for (const character of ["妈", "麻", "马", "吗"]) {
    await expect(family.locator(".pinyin-family-member").filter({ hasText: new RegExp("^" + character) })).toHaveCount(1);
  }

  await family.locator(".pinyin-family-member").filter({ hasText: /^妈/ }).click();
  await expect(page.locator("#modalWord")).toHaveText("妈");
});

test("Chinese detail enrichment and Pinyin Family remain inside a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("强");
  await page.locator('#wordGrid .word-card[aria-label="Learn 强"]').click();
  await expect(page.locator("#chineseContextsSection")).toBeVisible();
  await expect(page.locator("#pinyinFamilySection")).toBeVisible();
  const bounds = await page.locator("#pinyinFamilySection").evaluate(node => {
    const rect = node.getBoundingClientRect();
    return { left: rect.left, right: rect.right, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth };
  });
  expect(bounds.left).toBeGreaterThanOrEqual(0);
  expect(bounds.right).toBeLessThanOrEqual(390);
  expect(bounds.scrollWidth).toBeLessThanOrEqual(bounds.clientWidth + 2);
});


test("polyphonic Pinyin Family members show reading-specific meanings", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("将");
  await page.locator('#wordGrid .word-card[aria-label="Learn 将"]').click();
  const family = page.locator("#pinyinFamilySection");
  await expect(family).toBeVisible();
  const readings = family.locator(".pinyin-family-member").filter({ hasText: /^将/ });
  await expect(readings).toHaveCount(2);
  await expect(readings.nth(0).locator("small")).toHaveText("will; shall; to take or lead");
  await expect(readings.nth(1).locator("small")).toHaveText("general; commander");
});


test("additional polyphonic readings are separated and English navigation resets Chinese headings", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("散");
  await page.locator('#wordGrid .word-card[aria-label="Learn 散"]').click();
  const family = page.locator("#pinyinFamilySection");
  await expect(family).toBeVisible();
  const readings = family.locator(".pinyin-family-member").filter({ hasText: /^散/ });
  await expect(readings).toHaveCount(2);
  await expect(readings.nth(0)).toContainText("loose; scattered; informal prose");
  await expect(readings.nth(1)).toContainText("to scatter; disperse; break up");

  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#relatedSection h3")).toHaveText("Perkataan Berkaitan");
  await page.keyboard.press("Escape");
  await expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/);
  await page.locator("#courseSelect").selectOption("en");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("book");
  await page.locator('#wordGrid .word-card[aria-label="Learn book"]').click();
  await expect(page.locator("#relatedSection h3")).toHaveText("Related Words");
  await expect(page.locator("#chineseContextsSection")).toBeHidden();
  await expect(page.locator("#pinyinFamilySection")).toBeHidden();
});


test("sixth Chinese tranche renders translated contexts and related words", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("暗");
  await page.locator('#wordGrid .word-card[aria-label="Learn 暗"]').click();
  await expect(page.locator("#chineseContextsSection")).toBeVisible();
  await expect(page.locator("#modalChineseContexts")).toContainText("a dark place");
  await expect(page.locator("#modalRelated")).toContainText("darkness");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#modalChineseContexts")).toContainText("tempat yang gelap");
  await expect(page.locator("#modalRelated")).toContainText("kegelapan");
});


test("Chinese expansion and detail assets remain lazy until the Chinese Dictionary is opened", async ({ page }) => {
  const requested = [];
  page.on("request", request => {
    const url = request.url();
    if (/chinese-dictionary-u3-5|chinese-dictionary-detail/.test(url)) requested.push(url);
  });
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  expect(requested).toEqual([]);

  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(() => requested.some(url => url.includes("data/chinese-dictionary-u3-5.js"))).toBe(true);
  await expect.poll(() => requested.some(url => url.includes("data/chinese-dictionary-u3-5-tranche6.js"))).toBe(true);
  await expect.poll(() => requested.some(url => url.includes("data/chinese-dictionary-u3-5-reading-overrides.js"))).toBe(true);
  await expect.poll(() => requested.some(url => url.includes("js/languages/chinese-dictionary-detail.js"))).toBe(true);
  expect(requested.some(url => url.includes("chinese-dictionary-u3-5.css"))).toBe(false);
  expect(requested.some(url => url.includes("chinese-dictionary-u3-5-details.js"))).toBe(false);
  expect(requested.some(url => url.includes("chinese-dictionary-u3-5-related-lexicon.js"))).toBe(false);

  await page.locator("#search").fill("暗");
  await page.locator('#wordGrid .word-card[aria-label="Learn 暗"]').click();
  await expect(page.locator("#chineseContextsSection")).toBeVisible();
  await expect.poll(() => requested.some(url => url.includes("chinese-dictionary-u3-5-details.js"))).toBe(true);
  await expect.poll(() => requested.some(url => url.includes("chinese-dictionary-u3-5-related-lexicon.js"))).toBe(true);
  await expect.poll(() => requested.some(url => url.includes("chinese-dictionary-u3-5.css"))).toBe(true);
  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#modalChineseContexts")).toContainText("tempat yang gelap");
  expect(requested.filter(url => url.includes("chinese-dictionary-u3-5-details.js"))).toHaveLength(1);
  expect(requested.filter(url => url.includes("chinese-dictionary-u3-5.css"))).toHaveLength(1);
});


test("new U3.5 Chinese character tranche is searchable and opens its dictionary entry", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("橘");
  await page.locator('#wordGrid .word-card[aria-label="Learn 橘"]').click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalWord")).toHaveText("橘");
  await expect(page.locator("#modalRelated")).toContainText("橘子");
  await expect(page.locator("#modalRelated")).toContainText("jú zi");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#relatedSection h3")).toHaveText("Perkataan Berkaitan");
});


test("seventh Chinese character tranche is loaded and searchable", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("镜");
  await page.locator('#wordGrid .word-card[aria-label="Learn 镜"]').click();
  await expect(page.locator("#modalWord")).toHaveText("镜");
  await expect(page.locator("#modalRelated")).toContainText("镜子");
});


test("eighth Chinese character tranche is searchable and opens its dictionary entry", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("码");
  await page.locator('#wordGrid .word-card[aria-label="Learn 码"]').click();
  await expect(page.locator("#modalWord")).toHaveText("码");
  await expect(page.locator("#modalRelated")).toContainText("码头");
});


test("tenth Chinese character additions are searchable and their structured details translate", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("迟");
  await page.locator('#wordGrid .word-card[aria-label="Learn 迟"]').click();
  await expect(page.locator("#modalWord")).toHaveText("迟");
  await expect(page.locator("#modalRelated")).toContainText("迟早");
  await expect(page.locator("#modalChineseContexts")).toContainText("迟到");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#relatedSection h3")).toHaveText("Perkataan Berkaitan");
  await expect(page.locator("#modalRelated")).toContainText("cepat atau lambat");
});


test("eleventh Chinese character tranche is searchable and its contexts translate", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("矮");
  await page.locator('#wordGrid .word-card[aria-label="Learn 矮"]').click();
  await expect(page.locator("#modalWord")).toHaveText("矮");
  await expect(page.locator("#modalRelated")).toContainText("矮小");
  await expect(page.locator("#modalChineseContexts")).toContainText("矮个子");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#relatedSection h3")).toHaveText("Perkataan Berkaitan");
  await expect(page.locator("#modalRelated")).toContainText("bertubuh kecil");
});


test("twelfth Chinese character tranche is searchable and opens its dictionary entry", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("未");
  await page.locator('#wordGrid .word-card[aria-label="Learn 未"]').click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalWord")).toHaveText("未");
  await expect(page.locator("#modalRelated")).toContainText("未来");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#relatedSection h3")).toHaveText("Perkataan Berkaitan");
});


test("final Chinese character tranche is searchable and opens structured context details", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("探");
  await page.locator('#wordGrid .word-card[aria-label="Learn 探"]').click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalWord")).toHaveText("探");
  await expect(page.locator("#modalChineseContexts")).toContainText("探索世界");
  await expect(page.locator("#modalRelated")).toContainText("探险");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(page.locator("#relatedSection h3")).toHaveText("Perkataan Berkaitan");
  await expect(page.locator("#modalRelated")).toContainText("menjelajah");
});

test("legacy Related Words recover pinyin and translations from the approved Chinese detail lexicon", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("到");
  await page.locator('#wordGrid .word-card[aria-label="Learn 到"]').click();

  const related = page.locator("#modalRelated");
  await expect(related).toContainText("迟到");
  await expect(related).toContainText("chí dào");
  await expect(related).toContainText("to be late");

  await page.locator("#translationSelect").selectOption("ms");
  await expect(related).toContainText("lewat");
  await page.locator("#translationSelect").selectOption("zh");
  await expect(related).toContainText("到达时间晚于约定时间。");
});


test("legacy Related Words are enriched with tone-marked pinyin and refresh en/zh/ms meanings", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("八");
  await page.locator('#wordGrid .word-card[aria-label="Learn 八"]').click();
  const row = page.locator("#modalRelated .chinese-enrichment-row").filter({ hasText: "八月" });
  await expect(row).toHaveCount(1);
  await expect(row.locator(".chinese-enrichment-pinyin")).toHaveText("bā yuè");
  await expect(row.locator(".chinese-enrichment-translation")).toContainText("August");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(row.locator(".chinese-enrichment-translation")).not.toBeEmpty();
  await expect(row.locator(".chinese-enrichment-pinyin")).toHaveText("bā yuè");
  await page.locator("#translationSelect").selectOption("zh");
  await expect(row.locator(".chinese-enrichment-translation")).not.toBeEmpty();
  await expect(row.locator(".chinese-enrichment-pinyin")).toHaveText("bā yuè");
  await expect(row).not.toContainText(/[♪♫♬]/u);
  await expect(row).not.toContainText(/\bFiji\b|DENGAN\s*=|BAHASA[- ]atas|bergerake|mengangkatangan/i);
  const relatedLexiconScript = await page.locator('script[src*="chinese-dictionary-u3-5-related-lexicon.js"]').getAttribute("src");
  expect(relatedLexiconScript).toContain("v=3.5.0-r2");
});


test("all Chinese dictionary examples have complete pinyin coverage", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#search")).toBeVisible();
  await page.waitForFunction(() => typeof window.SwiftDictionaryPinyin?.forText === "function");
  const dataScripts = [
    "/data/languages/chinese-dictionary.js",
    "/data/chinese-characters.js",
    "/data/chinese-dictionary-u3-5.js",
    ...Array.from({ length: 8 }, (_, index) => "/data/chinese-dictionary-u3-5-tranche" + (index + 6) + ".js")
  ];
  for (const url of dataScripts) await page.addScriptTag({ url });
  const audit = await page.evaluate(() => {
    const entries = [
      ...(window.SWIFT_CHINESE_WORDS || []),
      ...(window.SWIFT_CHINESE_BASE_DICTIONARY || [])
    ];
    const examples = entries.flatMap(entry => [
      ...(entry.examples || []),
      ...(entry.senses || []).flatMap(sense => sense.examples || [])
    ]).filter(sentence => /[\\u3400-\\u9fff]/u.test(sentence));
    return {
      total: examples.length,
      missing: examples.filter(sentence => !window.SwiftDictionaryPinyin.forText(sentence)).slice(0, 30)
    };
  });
  expect(audit.total).toBeGreaterThan(0);
  expect(audit.missing).toEqual([]);
});
