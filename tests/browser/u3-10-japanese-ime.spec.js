const { test, expect } = require("@playwright/test");

async function logDictionaryState(page,label){
  const state=await page.evaluate(()=>{
    const section=document.querySelector("#dictionaryPage"),grid=document.querySelector("#wordGrid");
    return {
      activePage:window.SWIFT_ACTIVE_PAGE||window.activePage||null,
      course:window.SWIFT_ACTIVE_COURSE||null,
      translation:window.SWIFT_ACTIVE_TRANSLATION||null,
      sectionHidden:section?.hidden,
      sectionClass:section?.className,
      sectionDisplay:section?getComputedStyle(section).display:null,
      gridHidden:grid?.hidden,
      gridClass:grid?.className,
      gridDisplay:grid?getComputedStyle(grid).display:null,
      count:document.querySelector("#count")?.textContent||null,
      search:document.querySelector("#search")?.value||null,
      cards:[...(grid?.querySelectorAll(".word-card")||[])].slice(0,8).map(card=>({text:card.innerText,hidden:card.hidden,display:getComputedStyle(card).display,aria:card.getAttribute("aria-label")}))
    };
  });
  console.log(label,JSON.stringify(state));
}

async function holdPublishedTranslationRequests(page){
  await page.waitForFunction(() => Boolean(window.SWIFT_TRANSLATION_CATALOGUE_CLIENT), { timeout:15000 });
  await page.evaluate(() => {
    Object.defineProperty(window,"SWIFT_TRANSLATION_CATALOGUE_CLIENT",{
      configurable:true,
      value:{
        applyDictionary:()=>new Promise(()=>{}),
        applyLessons:()=>new Promise(()=>{}),
        applyDailyLearning:()=>new Promise(()=>{}),
        applyFlashcards:()=>new Promise(()=>{})
      }
    });
  });
}

async function chooseLanguageValue(page,id,value){
  const trigger=page.locator(`[data-control-for="${id}"] .sd-language-trigger`);
  await expect(trigger).toBeVisible();
  await trigger.click();
  const listbox=page.locator(`#${id}Options`);
  await expect(listbox).toBeVisible();
  await listbox.locator(`[data-value="${value}"]`).click();
}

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
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await expect(page.locator("#wordGrid")).not.toHaveClass(/dictionary-grid-pending/,{timeout:30000});
  await holdPublishedTranslationRequests(page);
  await chooseLanguageValue(page,"translationSelect","ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await expect(page.locator("#wordGrid")).not.toHaveClass(/dictionary-grid-pending/,{timeout:30000});
  await logDictionaryState(page,"after Japanese selection before grid ready");

  await page.waitForFunction(() => !!window.SWIFT_DICTIONARY_JA_TRANSLATIONS?.languages?.en?.ability, { timeout:30000 });

  await page.locator("#search").fill("ability");
  await logDictionaryState(page,"EN dictionary after search");
  await expect(page.locator("#count")).toContainText("word");
  const card = page.locator("#wordGrid .word-card").first();
  await expect(card).toBeVisible();
  await card.click();
  await expect(page.locator("#modalWord")).toHaveText("ability");
  await expect(page.locator("#modalWordTranslation")).toHaveText("能力");
  await expect(page.locator("#modalDefinition")).toContainText("技能や力");
});

test("Japanese target translation is visible in the Chinese Dictionary detail", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await expect(page.locator("#wordGrid")).not.toHaveClass(/dictionary-grid-pending/,{timeout:30000});
  await chooseLanguageValue(page,"courseSelect","zh");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE)).toBe("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await expect(page.locator("#wordGrid")).not.toHaveClass(/dictionary-grid-pending/,{timeout:30000});
  await holdPublishedTranslationRequests(page);
  await chooseLanguageValue(page,"translationSelect","ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await expect(page.locator("#wordGrid")).not.toHaveClass(/dictionary-grid-pending/,{timeout:30000});
  await logDictionaryState(page,"after Japanese selection before grid ready");
  await page.waitForFunction(() => !!window.SWIFT_DICTIONARY_JA_TRANSLATIONS?.languages?.zh?.["上"], { timeout:30000 });

  await page.locator("#search").fill("上");
  await logDictionaryState(page,"ZH dictionary after search");
  const card = page.locator("#wordGrid .word-card").first();
  await expect(card).toBeVisible();
  await card.click();
  await expect(page.locator("#modalWord")).toHaveText("上");
  await expect(page.locator("#modalWordTranslation")).toHaveText("上（うえ・じょう）");
  await expect(page.locator("#modalDefinition")).toContainText("位置が高い");
});

test("Japanese target translation is visible in the Malaysian Standard Malay Dictionary detail", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await expect(page.locator("#wordGrid")).not.toHaveClass(/dictionary-grid-pending/,{timeout:30000});
  await chooseLanguageValue(page,"courseSelect","ms");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE)).toBe("ms");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await expect(page.locator("#wordGrid")).not.toHaveClass(/dictionary-grid-pending/,{timeout:30000});
  await holdPublishedTranslationRequests(page);
  await chooseLanguageValue(page,"translationSelect","ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:30000});
  await expect(page.locator("#wordGrid")).not.toHaveClass(/dictionary-grid-pending/,{timeout:30000});
  await logDictionaryState(page,"after Japanese selection before grid ready");
  await page.waitForFunction(() => !!window.SWIFT_DICTIONARY_JA_TRANSLATIONS?.languages?.ms?.baik, { timeout:30000 });

  await page.locator("#search").fill("baik");
  await logDictionaryState(page,"MS dictionary after search");
  const card = page.locator("#wordGrid .word-card").first();
  await expect(card).toBeVisible();
  await card.click();
  await expect(page.locator("#modalWord")).toHaveText("baik");
  await expect(page.locator("#modalWordTranslation")).toHaveText("良い・親切な");
  await expect(page.locator("#modalDefinition")).toContainText("品質が良く、状態が満足できること");
});

test("Japanese interface copy is applied when selected as the translation language", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#search")).toBeEnabled({ timeout:30000 });
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("ja");
  await expect(page.locator('[data-i18n="nav.dictionary"]')).toHaveText("辞書");
});
