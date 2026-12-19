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
      observer.observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:["hidden"] });
      dismissReleaseNotes();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once:true });
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,
    contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url:"", anonKey:"" };'
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
});

test("Japanese IME composition commits exactly once across Chromium input event order", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("en");
  const search = page.locator("#search");
  await expect(search).toBeEnabled({ timeout:30000 });
  await expect(page.locator("#count")).toBeVisible();
  const japaneseFoundation = await page.evaluate(() => {
    const adapter = window.SWIFT_LANGUAGE_ADAPTERS?.get("ja");
    return {
      source:adapter?.normaliseSource("ｶﾞ"),
      search:adapter?.normaliseSearch("ｶﾞ"),
      tokens:adapter?.tokenize("私 は 日本語を勉強します。")
    };
  });
  expect(japaneseFoundation.source).toBe("ｶﾞ");
  expect(japaneseFoundation.search).toBe("ガ");
  expect(japaneseFoundation.tokens.map(token => token.segment)).toContain("日本語");
  await page.waitForFunction(() => {
    const batches = Array.from({ length:17 }, (_,index) => window["SWIFT_ENGLISH_U36_BATCH_" + String(index + 1).padStart(2,"0")]);
    return Array.isArray(window.SWIFT_ENGLISH_BASE_DICTIONARY) &&
      window.SWIFT_ENGLISH_BASE_DICTIONARY.length > 0 &&
      Array.isArray(window.SWIFT_ENGLISH_EXPANSION) &&
      window.SWIFT_ENGLISH_EXPANSION.length > 0 &&
      batches.every(batch => Array.isArray(batch) && batch.length > 0);
  }, { timeout:60000 });

  const initialCount = await page.locator("#count").textContent();
  await page.evaluate(() => {
    const grid = document.querySelector("#wordGrid");
    window.__swiftImeMutationCount = 0;
    window.__swiftImeObserver = new MutationObserver(records => {
      if (records.length) window.__swiftImeMutationCount += 1;
    });
    window.__swiftImeObserver.observe(grid, { childList:true, subtree:true, characterData:true });
  });

  // First event order: compositionend, followed by the browser's final input event.
  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles:true }));
    input.value = "に";
    input.dispatchEvent(new InputEvent("input", {
      bubbles:true, inputType:"insertCompositionText", data:"に", isComposing:true
    }));
  });
  await expect(page.locator("#count")).toHaveText(initialCount);
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBe(0);

  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.value = "日本語";
    input.dispatchEvent(new CompositionEvent("compositionend", { bubbles:true, data:"日本語" }));
  });
  await expect(page.locator("#count")).toHaveText("0 words");
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBeGreaterThan(0);
  const committedMutationCount = await page.evaluate(() => window.__swiftImeMutationCount);

  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new InputEvent("input", {
      bubbles:true, inputType:"insertText", data:"日本語", isComposing:false
    }));
  });
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBe(committedMutationCount);

  // Reset to the full Dictionary before checking the reverse browser event order.
  await search.fill("");
  await expect(page.locator("#count")).toHaveText(initialCount);
  const resetMutationCount = await page.evaluate(() => window.__swiftImeMutationCount);

  // Second event order: a final input event arrives before compositionend.
  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles:true }));
    input.value = "日本語辞書";
    input.dispatchEvent(new InputEvent("input", {
      bubbles:true, inputType:"insertText", data:"日本語辞書", isComposing:false
    }));
  });
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBe(resetMutationCount);
  await expect(page.locator("#count")).toHaveText(initialCount);

  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new CompositionEvent("compositionend", { bubbles:true, data:"日本語辞書" }));
  });
  await expect(page.locator("#count")).toHaveText("0 words");
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBeGreaterThan(resetMutationCount);
  const finalMutationCount = await page.evaluate(() => window.__swiftImeMutationCount);

  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new InputEvent("input", {
      bubbles:true, inputType:"insertText", data:"日本語辞書", isComposing:false
    }));
  });
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBe(finalMutationCount);
  await page.evaluate(() => window.__swiftImeObserver?.disconnect());
});

test("Japanese is selectable as a translation target without enabling a Japanese learning course", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#search")).toBeEnabled({ timeout:30000 });
  await expect(page.locator("#courseSelect option[value='ja']")).toHaveCount(0);
  await expect(page.locator("#preferenceLearning option[value='ja']")).toHaveCount(0);
  await expect(page.locator("#translationSelect option[value='ja']")).toHaveCount(1);
  await expect(page.locator("#preferenceTranslation option[value='ja']")).toHaveCount(1);

  await page.locator('[data-control-for="translationSelect"] .sd-language-trigger').click();
  await page.locator("#translationSelectOptions").getByRole("option", { name:"日本語" }).click();

  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await expect(page.locator("#courseSelect")).toHaveValue("en");
  await expect(page.locator("#preferenceLearning")).toHaveValue("en");
  await expect(page.locator("#preferenceTranslation")).toHaveValue("ja");
  await expect.poll(() => page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem("swiftdictionary-course-preferences") || "{}").translation_language; }
    catch { return null; }
  })).toBe("ja");
  await page.waitForFunction(() => {
    const translations=window.SWIFT_DICTIONARY_JA_TRANSLATIONS?.languages?.en;
    return translations && Object.keys(translations).length>0;
  }, { timeout:30000 });
});

test("Japanese target translation is visible in an English Dictionary word detail", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#search")).toBeEnabled({ timeout:30000 });
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");

  await page.waitForFunction(() => !!window.SWIFT_DICTIONARY_JA_TRANSLATIONS?.languages?.en?.ability, { timeout:30000 });
  await page.waitForFunction(() => {
    const entry = window.SWIFT_CONTENT_PACKAGES?.get("en")?.dictionary?.entries?.find(item => item.headword === "ability")?.legacySource;
    return entry?.headwordJa === "能力" && entry?.definitionJa?.includes("技能や力");
  }, { timeout:30000 });

  await page.locator("#search").fill("ability");
  const card = page.locator('#wordGrid .word-card[aria-label="Learn ability"]');
  await expect(card).toHaveCount(1);
  await card.click();
  await expect(page.locator("#modalWordTranslation")).toHaveText("能力");
  await expect(page.locator("#modalDefinition")).toContainText("技能や力");
});

test("Japanese target translation is visible in the Chinese Dictionary detail", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#search")).toBeEnabled({ timeout:30000 });
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await page.locator("#courseSelect").selectOption("zh");
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE)).toBe("zh");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await page.waitForFunction(() => {
    const entry = window.SWIFT_CONTENT_PACKAGES?.get("zh")?.dictionary?.entries?.find(item => item.headword === "上")?.legacySource;
    return entry?.headwordJa === "上（うえ・じょう）" && entry?.definitionJa?.includes("位置が高い");
  }, { timeout:30000 });

  await page.locator("#search").fill("上");
  const card = page.locator('#wordGrid .word-card[aria-label="Learn 上"]');
  await expect(card).toBeVisible();
  await card.click();
  await expect(page.locator("#modalWordTranslation")).toHaveText("上（うえ・じょう）");
  await expect(page.locator("#modalDefinition")).toContainText("位置が高い");
});

test("Japanese target translation is visible in the Malaysian Standard Malay Dictionary detail", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#search")).toBeEnabled({ timeout:30000 });
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await page.locator("#courseSelect").selectOption("ms");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE)).toBe("ms");
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await page.waitForFunction(() => !!window.SWIFT_DICTIONARY_JA_TRANSLATIONS?.languages?.ms?.baik, { timeout:30000 });
  await page.waitForFunction(() => {
    const entry = window.SWIFT_CONTENT_PACKAGES?.get("ms")?.dictionary?.entries?.find(item => item.headword === "baik")?.legacySource;
    return entry?.headwordJa === "良い・親切な" && entry?.definitionJa?.includes("品質や状態が良く");
  }, { timeout:30000 });

  await page.locator("#search").fill("baik");
  const card = page.locator('#wordGrid .word-card[aria-label="Learn baik"]');
  await expect(card).toHaveCount(1);
  await card.click();
  await expect(page.locator("#modalWordTranslation")).toHaveText("良い・親切な");
  await expect(page.locator("#modalDefinition")).toContainText("品質や状態が良く");
});

test("Japanese interface copy is applied when selected as the translation language", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#search")).toBeEnabled({ timeout:30000 });
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("ja");
  await expect(page.locator('[data-i18n="nav.dictionary"]')).toHaveText("辞書");
});
