const { test, expect } = require("@playwright/test");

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
});

test("Dictionary filter pills stay in one horizontal row on desktop and mobile",async({page})=>{
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:15000});
  await page.locator("#openDictionaryFilters").click();
  const column=page.locator("#dictionaryFilterColumn");
  await expect(column).toBeVisible();
  const assertRow=async expected=>{
    const layout=await column.evaluate(node=>{
      const visible=[...node.children].filter(child=>!child.hidden);
      return {display:getComputedStyle(node).display,flexWrap:getComputedStyle(node).flexWrap,rects:visible.map(child=>{const r=child.getBoundingClientRect();return {top:r.top,left:r.left,width:r.width};}),scrollWidth:node.scrollWidth,clientWidth:node.clientWidth};
    });
    expect(layout.display).toBe("flex");
    expect(layout.flexWrap).toBe("nowrap");
    expect(layout.rects).toHaveLength(expected);
    expect(layout.scrollWidth).toBeGreaterThanOrEqual(layout.clientWidth);
    for(const rect of layout.rects)expect(Math.abs(rect.top-layout.rects[0].top)).toBeLessThan(2);
    for(let index=1;index<layout.rects.length;index++)expect(layout.rects[index].left).toBeGreaterThan(layout.rects[index-1].left);
  };
  await assertRow(4);
  await expect(column.locator('[data-control-for="dictionaryTopicSelect"] .sd-language-value')).toHaveText("Topic");
  await expect(column.locator('[data-control-for="dictionaryCategorySelect"] .sd-language-value')).toHaveText("All Categories");
  await expect(column.locator('[data-control-for="dictionaryAlphabetSelect"] .sd-language-value')).toHaveText("Alphabet");
  await expect(column.locator("#savedFilter")).toHaveText("Saved Words");
  await page.setViewportSize({width:390,height:844});
  await assertRow(4);
  await page.setViewportSize({width:1280,height:800});
  await page.locator('[data-control-for="courseSelect"] .sd-language-trigger').click();
  await page.locator("#courseSelectOptions [data-value='ms']").click();
  await expect(page.locator("#dictionaryTopicSelectLabel")).toHaveText("Topik");
  await expect(column.locator('[data-control-for="dictionaryTopicSelect"] .sd-language-value')).toHaveText("Topik");
  await expect(column.locator('[data-control-for="dictionaryCategorySelect"] .sd-language-value')).toHaveText("Semua kategori");
  await assertRow(4);
  await page.locator('[data-control-for="courseSelect"] .sd-language-trigger').click();
  await page.locator("#courseSelectOptions [data-value='zh']").click();
  await expect(page.locator("#dictionaryTopicSelectWrap")).toBeHidden();
  await expect(page.locator("#dictionaryCategorySelectLabel")).toHaveText("Character category");
  await expect(column.locator('[data-control-for="dictionaryCategorySelect"] .sd-language-value')).toHaveText("All Categories");
  await assertRow(3);
});

test("mobile dictionary filters open as an accessible sheet and apply without clipping", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });

  const trigger = page.locator("#openDictionaryFilters");
  const panel = page.locator("#dictionaryFiltersPanel");
  const scrim = page.locator("#dictionaryFiltersScrim");
  await trigger.click();
  await expect(panel).toBeVisible();
  await expect(scrim).toBeVisible();
  await expect(panel).toHaveAttribute("role", "dialog");
  await expect(panel).toHaveAttribute("aria-modal", "true");
  await expect(page.locator("#closeDictionaryFilters")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator("#applyDictionaryFilters")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#closeDictionaryFilters")).toBeFocused();

  const geometry = await panel.evaluate(node => {
    const rect = node.getBoundingClientRect();
    return { position: getComputedStyle(node).position, left: rect.left, right: rect.right, width: node.clientWidth, scrollWidth: node.scrollWidth };
  });
  expect(geometry.position).toBe("fixed");
  expect(geometry.left).toBeGreaterThanOrEqual(0);
  expect(geometry.right).toBeLessThanOrEqual(390);
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width + 2);

  await chooseDictionaryOption(page,"dictionaryCategorySelect","Nouns");
  await expect(page.locator("#dictionaryFilterSummary")).toContainText("1 filter applied");
  await page.locator("#applyDictionaryFilters").click();
  await expect(panel).toBeHidden();
  await expect(scrim).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
  await expect(trigger).toContainText("1");

  await trigger.click();
  await page.locator("#clearDictionaryFilters").click();
  await expect(page.locator("#dictionaryFilterSummary")).toHaveText("No filters applied");
  await expect(page.locator("#categoryRow [data-category='all']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#categoryRow [data-category='noun']")).toHaveAttribute("aria-pressed", "false");
  await page.locator("#applyDictionaryFilters").click();
  await expect(trigger).not.toContainText("·");
});

test("clear all resets search, alphabet, saved-word and category filters together", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#openDictionaryFilters").click();
  await page.locator("#search").fill("ab");
  await chooseDictionaryOption(page,"dictionaryCategorySelect","Verbs");
  await chooseDictionaryOption(page,"dictionaryAlphabetSelect","A");
  await page.locator("#savedFilter").click();
  await expect(page.locator("#dictionaryFilterSummary")).toContainText("4 filters applied");

  await page.locator("#clearDictionaryFilters").click();
  await expect(page.locator("#search")).toHaveValue("");
  await expect(page.locator("#categoryRow [data-category='all']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#alphabet .letter").first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#savedFilter")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#dictionaryFilterSummary")).toHaveText("No filters applied");
});

test("word detail navigation follows the filtered results and stops at both boundaries", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("ability");
  await expect(page.locator("#count")).toContainText("word");
  await page.locator("#wordGrid .word-card").first().click();

  await expect(page.locator("#modalWord")).toHaveText("ability");
  await expect(page.locator("#modalNavigationStatus")).toHaveText("Word 1 of 3 in the current results");
  await expect(page.locator("#previousButton")).toBeDisabled();
  await expect(page.locator("#nextButton")).toBeEnabled();

  await test.step("move from first to second filtered result", async () => {
    await page.locator("#nextButton").click({ timeout: 5000 });
    await expect(page.locator("#modalNavigationStatus")).toHaveText("Word 2 of 3 in the current results");
  });
  await expect(page.locator("#previousButton")).toBeEnabled();
  await expect(page.locator("#nextButton")).toBeEnabled();

  await test.step("move from second to last filtered result", async () => {
    await page.locator("#nextButton").click({ timeout: 5000 });
    await expect(page.locator("#modalNavigationStatus")).toHaveText("Word 3 of 3 in the current results");
  });
  await expect(page.locator("#nextButton")).toBeDisabled();

  await test.step("move backward to the first result", async () => {
    await page.locator("#previousButton").click({ timeout: 5000 });
    await expect(page.locator("#modalNavigationStatus")).toHaveText("Word 2 of 3 in the current results");
    await page.locator("#previousButton").click({ timeout: 5000 });
    await expect(page.locator("#modalNavigationStatus")).toHaveText("Word 1 of 3 in the current results");
  });
  await expect(page.locator("#previousButton")).toBeDisabled();
});


test("applied dictionary filters remain intact when opening and closing word details", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#openDictionaryFilters").click();
  await page.locator("#search").fill("ability");
  await chooseDictionaryOption(page,"dictionaryCategorySelect","Nouns");
  await page.locator("#applyDictionaryFilters").click();
  const countBefore = await page.locator("#count").textContent();
  await page.locator("#wordGrid .word-card").first().click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await page.locator("#closeButton").click();
  await expect(page.locator("#search")).toHaveValue("ability");
  await expect(page.locator("#categoryRow [data-category='noun']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#count")).toHaveText(countBefore);
});

test("Malay dictionary entries remain searchable and detail translations refresh", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("ms");
  await page.locator("#translationSelect").selectOption("en");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("air");
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^air$/ })).toHaveCount(1);
  await page.locator('#wordGrid .word-card[aria-label="Learn air"]').click();
  await expect(page.locator("#modalDefinition")).toContainText("Water");
  await page.locator("#translationSelect").selectOption("zh");
  await expect(page.locator("#modalDefinition")).toContainText("水");
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
});


test("dictionary search remains free and returns the complete paginated result set", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("a");
  const total = Number((await page.locator("#count").textContent()).match(/^[\d,]+/)[0].replace(/,/g, ""));
  expect(total).toBeGreaterThan(100);
  await expect(page.locator("#wordGrid .word-card")).toHaveCount(100);
  await expect(page.locator("#nextPage")).toBeEnabled();
  await expect(page.locator("#premiumPlanDialog")).toBeHidden();
  await page.locator("#nextPage").click();
  await expect(page.locator("#pageStatus")).toHaveText(/Page 2 of/);
  await expect(page.locator("#count")).toContainText(String(total));
  await expect(page.locator("#premiumPlanDialog")).toBeHidden();
});

test("word detail Previous and Next cross dictionary pagination in both directions", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("a");
  const total = Number((await page.locator("#count").textContent()).match(/^[\d,]+/)[0].replace(/,/g, ""));
  expect(total).toBeGreaterThan(100);
  await page.locator("#wordGrid .word-card").first().click();

  await page.evaluate(() => {
    const next = document.getElementById("nextButton");
    for (let index = 0; index < 99; index++) {
      if (next.disabled) break;
      next.click();
    }
  });
  await expect(page.locator("#modalNavigationStatus")).toHaveText(`Word 100 of ${total} in the current results`);
  await page.locator("#nextButton").click();
  await expect(page.locator("#modalNavigationStatus")).toHaveText(`Word 101 of ${total} in the current results`);
  await expect(page.locator("#pageStatus")).toHaveText(/Page 2 of/);

  await page.locator("#previousButton").click();
  await expect(page.locator("#modalNavigationStatus")).toHaveText(`Word 100 of ${total} in the current results`);
  await expect(page.locator("#pageStatus")).toHaveText(/Page 1 of/);
});


test("Chinese detail styling preserves pinyin and the stroke-order section on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/**", route => route.abort());
  await page.route("https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/**", route => route.abort());
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator('#search').fill("你");
  await page.locator('#wordGrid .word-card[aria-label="Learn 你"]').click();

  await expect(page.locator("#modalWord")).toHaveText("你");
  await expect(page.locator("#modalPhonetic")).toContainText("nǐ");
  await expect(page.locator("#structureSection")).toBeVisible();
  await expect(page.locator("#strokeCanvas")).toBeVisible();
  await expect(page.locator("#strokeStatus")).toContainText("Stroke animation is unavailable");
  await expect.poll(() => page.locator("#structureSection").evaluate(node => node.getBoundingClientRect().left)).toBeGreaterThanOrEqual(0);
  const bounds = await page.locator("#structureSection").evaluate(node => {
    const rect = node.getBoundingClientRect();
    return { left: rect.left, right: rect.right, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth };
  });
  expect(bounds.left).toBeGreaterThanOrEqual(0);
  expect(bounds.right).toBeLessThanOrEqual(390);
  expect(bounds.scrollWidth).toBeLessThanOrEqual(bounds.clientWidth + 2);
});
