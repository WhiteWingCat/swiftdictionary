const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
  const dismissReleaseNotes = () => {
    const backdrop = document.getElementById("swiftReleaseBackdrop");
    if (backdrop && !backdrop.hidden) {
      backdrop.querySelector(".swift-release-done, .swift-release-close")?.click();
    }
  };
  const observer = new MutationObserver(dismissReleaseNotes);
  const start = () => {
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    dismissReleaseNotes();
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
});
async function chooseDictionaryOption(page,id,label){
  const trigger=page.locator(`[data-control-for="${id}"] .sd-language-trigger`);
  await expect(trigger).toBeVisible();
  await trigger.click();
  const listbox=page.locator(`#${id}Options`);
  await expect(listbox).toBeVisible();
  await listbox.getByRole("option",{name:label,exact:true}).click();
  const expected=await page.locator(`#${id}`).evaluate(select=>select.value==="all"&&select.dataset.placeholder?select.dataset.placeholder:select.selectedOptions[0]?.textContent?.trim());
  await expect(trigger.locator(".sd-language-value")).toHaveText(expected);
}

async function resetChineseGridToFirstPage(page) {
  const previous = page.locator("#previousPage");
  const words = page.locator("#wordGrid .word-card .word-name");
  for (let i = 0; i < 100 && await previous.isEnabled(); i++) {
    const before = await words.allTextContents();
    await previous.click();
    await expect.poll(() => words.allTextContents()).not.toEqual(before);
  }
}

async function expectChineseCharacterInFilteredGrid(page, character) {
  // Course switching loads the Chinese package asynchronously. The filter
  // controls can become interactive before the first grid render is ready.
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false");
  await resetChineseGridToFirstPage(page);
  await expect(page.locator("#pageStatus")).toHaveText(/^Page 1 of \d+$/);
  const words = page.locator("#wordGrid .word-card .word-name");
  const next = page.locator("#nextPage");
  for (let i = 0; i < 100; i++) {
    const current = await words.allTextContents();
    if (current.some(value => value.trim() === character)) return;
    if (!(await next.isEnabled())) break;
    await next.click();
    await expect.poll(() => words.allTextContents()).not.toEqual(current);
  }
  expect((await words.allTextContents()).some(value => value.trim() === character)).toBe(true);
}

test("Chinese grid contains 1,710 unique single-character cards across all pages after U3.5 expansion", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:15000});

  const next = page.locator("#nextPage");
  const words = page.locator("#wordGrid .word-card .word-name");
  const seen = new Set();
  for (let pageIndex = 0; pageIndex < 20; pageIndex++) {
    const current = await words.allTextContents();
    expect(current.length).toBeGreaterThan(0);
    for (const raw of current) {
      const character = raw.trim();
      expect([...character].length).toBe(1);
      expect(seen.has(character)).toBe(false);
      seen.add(character);
    }
    if (!(await next.isEnabled())) break;
    await next.click();
  }
  expect(seen.size).toBe(1710);
});


test("Chinese dictionary filters by pinyin initial and keeps cards character-only", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");

  await expect(page.locator("#dictionaryAlphabetSelectLabel")).toHaveText("Pinyin initial");
  await expect(page.locator('[data-control-for="dictionaryAlphabetSelect"] .sd-language-trigger')).toBeVisible();
  await expect(page.locator("#dictionaryAlphabetSelect option[value='B']")).toBeEnabled();
  await expect(page.locator("#dictionaryCategorySelectLabel")).toHaveText("Character category");

  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","B");
  const filteredCount = await page.locator("#wordGrid .word-card").count();
  expect(filteredCount).toBeGreaterThan(0);
  await expect(page.locator("#wordGrid .word-card .pinyin-line")).toHaveCount(0);

  await page.locator("#search").fill("bu");
  const pinyinMatches = page.locator("#wordGrid .word-card .word-name");
  expect(await pinyinMatches.count()).toBeGreaterThanOrEqual(2);
  await expect(pinyinMatches.filter({ hasText: "不" })).toHaveCount(1);
  await expect(pinyinMatches.filter({ hasText: "部" })).toHaveCount(1);
  await expect(page.locator("#wordGrid .word-card .pinyin-line")).toHaveCount(0);
});

test("switching back to English restores the English alphabet and part-of-speech filters", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","B");
  await page.locator("#courseSelect").selectOption("en");

  await expect(page.locator("#dictionaryAlphabetSelectLabel")).toHaveText("Alphabet");
  await expect(page.locator("#dictionaryCategorySelectLabel")).toHaveText("Part of speech");
  await expect(page.locator("#dictionaryAlphabetSelect option[value='H']")).toBeEnabled();
  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","H");
  const visibleWords = await page.locator("#wordGrid .word-card .word-name").allTextContents();
  expect(visibleWords.length).toBeGreaterThan(0);
  expect(visibleWords.every(word => word.toUpperCase().startsWith("H"))).toBeTruthy();
});

test("polyphonic characters are discoverable under each pinyin initial", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");

  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","H");
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: "会" })).toHaveCount(1);

  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","K");
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: "会" })).toHaveCount(1);

  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","C");
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: "朝" })).toHaveCount(1);
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: "曾" })).toHaveCount(1);

  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","Z");
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: "朝" })).toHaveCount(1);
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: "曾" })).toHaveCount(1);
});

test("Chinese category and pinyin filters combine", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");

  await chooseDictionaryOption(page,"dictionaryCategorySelect","Actions");
  await expect(page.locator("#dictionaryCategorySelect")).toHaveValue("actions");
  await expect(page.locator('#chineseCategoryRow [data-chinese-category="actions"]')).toHaveAttribute("aria-pressed","true");
  await expectChineseCharacterInFilteredGrid(page, "打");

  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","B");
  await expectChineseCharacterInFilteredGrid(page, "帮");
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: "打" })).toHaveCount(0);
});
test("legacy Chinese dictionary entries are included in category filters", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await chooseDictionaryOption(page,"dictionaryCategorySelect","Actions");

  await expectChineseCharacterInFilteredGrid(page, "买");
  await expectChineseCharacterInFilteredGrid(page, "卖");
  await expectChineseCharacterInFilteredGrid(page, "吃");
  await expect(page.locator("#wordGrid .word-card .pinyin-line")).toHaveCount(0);
});
