const { test, expect } = require("@playwright/test");

async function chooseDictionaryOption(page,id,label){
  const trigger=page.locator(`[data-control-for="${id}"] .sd-language-trigger`);
  await expect(trigger).toBeVisible();
  await trigger.click();
  const listbox=page.locator(`#${id}Options`);
  await expect(listbox).toBeVisible();
  const dropdownGeometry=await listbox.evaluate(node=>{const r=node.getBoundingClientRect();return {position:getComputedStyle(node).position,zIndex:Number(getComputedStyle(node).zIndex),top:r.top,bottom:r.bottom,left:r.left,right:r.right,viewportWidth:innerWidth,viewportHeight:innerHeight};});
  expect(dropdownGeometry.position).toBe("fixed");
  expect(dropdownGeometry.zIndex).toBeGreaterThan(1200);
  expect(dropdownGeometry.top).toBeGreaterThanOrEqual(0);
  expect(dropdownGeometry.bottom).toBeLessThanOrEqual(dropdownGeometry.viewportHeight);
  expect(dropdownGeometry.left).toBeGreaterThanOrEqual(0);
  expect(dropdownGeometry.right).toBeLessThanOrEqual(dropdownGeometry.viewportWidth);
  await listbox.getByRole("option",{name:label,exact:true}).click();
  const expected=await page.locator(`#${id}`).evaluate(select=>select.value==="all"&&select.dataset.placeholder?select.dataset.placeholder:select.selectedOptions[0]?.textContent?.trim());
  await expect(trigger.locator(".sd-language-value")).toHaveText(expected);
}

test.beforeEach(async ({ page }) => {
  page.on("pageerror",error=>console.log("[BROWSER PAGEERROR]",error.message,error.stack||""));
  page.on("console",message=>{if(message.type()==="error")console.log("[BROWSER CONSOLE ERROR]",message.text());});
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

test("Dictionary filters stay inline on desktop and fit inside the mobile filter sheet",async({page})=>{
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:15000});
  const panel=page.locator("#dictionaryFiltersPanel"),trigger=page.locator("#openDictionaryFilters"),column=page.locator("#dictionaryFilterColumn");
  await expect(panel).toBeVisible();
  await expect(trigger).toBeHidden();
  await expect(column).toBeVisible();
  const layout=async expected=>{
    const result=await column.evaluate(node=>{
      const visible=[...node.children].filter(child=>!child.hidden);
      return {display:getComputedStyle(node).display,wrap:getComputedStyle(node).flexWrap,rects:visible.map(child=>{const r=child.getBoundingClientRect();return {top:r.top,left:r.left,right:r.right,width:r.width};}),scrollWidth:node.scrollWidth,clientWidth:node.clientWidth,left:node.getBoundingClientRect().left,right:node.getBoundingClientRect().right};
    });
    expect(result.display).toBe("flex");
    expect(result.rects).toHaveLength(expected);
    expect(result.scrollWidth).toBeLessThanOrEqual(result.clientWidth+1);
    for(const rect of result.rects){expect(rect.left).toBeGreaterThanOrEqual(result.left-1);expect(rect.right).toBeLessThanOrEqual(result.right+1);}
    return result;
  };
  const desktop=await layout(4);
  expect(desktop.wrap).toBe("nowrap");
  for(const rect of desktop.rects)expect(Math.abs(rect.top-desktop.rects[0].top)).toBeLessThan(2);
  await expect(column.locator('[data-control-for="dictionaryTopicSelect"] .sd-language-value')).toHaveText("Topic");
  await expect(column.locator('[data-control-for="dictionaryCategorySelect"] .sd-language-value')).toHaveText("All Categories");
  await expect(column.locator('[data-control-for="dictionaryAlphabetSelect"] .sd-language-value')).toHaveText("Alphabet");
  await expect(column.locator("#savedFilter")).toHaveText("Saved Words");

  await page.setViewportSize({width:390,height:844});
  await expect(panel).toBeHidden();
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(panel).toBeVisible();
  const mobile=await layout(4);
  expect(mobile.wrap).toBe("wrap");
  expect(new Set(mobile.rects.map(rect=>Math.round(rect.top))).size).toBeGreaterThan(1);

  await page.setViewportSize({width:1280,height:800});
  await expect(panel).toBeVisible();
  await expect(trigger).toBeHidden();
  await page.locator('[data-control-for="courseSelect"] .sd-language-trigger').click();
  await page.locator("#courseSelectOptions [data-value='ms']").click();
  await expect(page.locator("#dictionaryTopicSelectLabel")).toHaveText("Topik");
  await expect(column.locator('[data-control-for="dictionaryTopicSelect"] .sd-language-value')).toHaveText("Topik");
  await expect(column.locator('[data-control-for="dictionaryCategorySelect"] .sd-language-value')).toHaveText("Semua kategori");
  const malay=await layout(4);
  expect(malay.wrap).toBe("nowrap");
  await page.locator('[data-control-for="courseSelect"] .sd-language-trigger').click();
  await page.locator("#courseSelectOptions [data-value='zh']").click();
  await expect(page.locator("#dictionaryTopicSelectWrap")).toBeHidden();
  await expect(page.locator("#dictionaryCategorySelectLabel")).toHaveText("Character category");
  await expect(column.locator('[data-control-for="dictionaryCategorySelect"] .sd-language-value')).toHaveText("All Categories");
  const chinese=await layout(3);
  expect(chinese.wrap).toBe("nowrap");
  for(const rect of chinese.rects)expect(Math.abs(rect.top-chinese.rects[0].top)).toBeLessThan(2);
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
  const initialStatus = await page.locator("#modalNavigationStatus").textContent();
  const totalResults = Number(initialStatus.match(/of (\d+) in the current results/)?.[1]);
  expect(totalResults).toBeGreaterThanOrEqual(3);
  await expect(page.locator("#modalNavigationStatus")).toHaveText(`Word 1 of ${totalResults} in the current results`);
  await expect(page.locator("#previousButton")).toBeDisabled();
  await expect(page.locator("#nextButton")).toBeEnabled();

  await test.step("move from first to second filtered result", async () => {
    await page.locator("#nextButton").click({ timeout: 5000 });
    await expect(page.locator("#modalNavigationStatus")).toHaveText(`Word 2 of ${totalResults} in the current results`);
  });
  await expect(page.locator("#previousButton")).toBeEnabled();
  await expect(page.locator("#nextButton")).toBeEnabled();

  await test.step("move through the remaining filtered results to the last result", async () => {
    for (let index = 3; index <= totalResults; index++) {
      await page.locator("#nextButton").click({ timeout: 5000 });
      await expect(page.locator("#modalNavigationStatus")).toHaveText(`Word ${index} of ${totalResults} in the current results`);
    }
  });
  await expect(page.locator("#nextButton")).toBeDisabled();

  await test.step("move backward to the first result", async () => {
    for (let index = totalResults - 1; index >= 1; index--) {
      await page.locator("#previousButton").click({ timeout: 5000 });
      await expect(page.locator("#modalNavigationStatus")).toHaveText(`Word ${index} of ${totalResults} in the current results`);
    }
  });
  await expect(page.locator("#previousButton")).toBeDisabled();
});


test("applied dictionary filters remain intact when opening and closing word details", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("ability");
  await chooseDictionaryOption(page,"dictionaryCategorySelect","Nouns");
  await expect(page.locator("#dictionaryFiltersPanel")).toBeVisible();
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
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:10000});
  await page.locator("#courseSelect").selectOption("ms");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE === "ms" && Boolean(window.SWIFT_CONTENT_PACKAGES?.get("ms")?.dictionary?.entries?.length)),{timeout:15000}).toBe(true);
  await page.locator("#translationSelect").selectOption("en");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
  await page.locator("#search").fill("air");
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^air$/ })).toHaveCount(1);
  await page.locator('#wordGrid .word-card[aria-label="Learn air"]').click();
  await expect(page.locator("#modalDefinition")).toContainText("Water");
  await page.locator("#translationSelect").selectOption("zh");
  await expect(page.locator("#modalDefinition")).toContainText("水");
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await page.keyboard.press("Escape");
  await expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/);
  await page.locator("#search").fill("ajar");
  await expect(page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^ajar$/ })).toHaveCount(1);
  await page.locator('#wordGrid .word-card[aria-label="Learn ajar"]').click();
  await expect(page.locator(".english-word-family-group")).toBeVisible();
  await expect(page.locator(".english-word-family-group")).toContainText("pengajar");
  await expect(page.locator(".english-word-family-group")).toContainText("pengajaran");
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
