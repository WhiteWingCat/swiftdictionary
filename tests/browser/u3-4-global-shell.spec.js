const { test, expect } = require("@playwright/test");

async function preparePublicShell(page) {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about = document.getElementById("swiftAboutBackdrop");
      if (about && !about.hidden) document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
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
    body: 'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: "window.supabase = { createClient: function(){ return { auth: { getSession: async function(){ return { data: { session: null }, error: null }; }, onAuthStateChange: function(){ return { data: { subscription: { unsubscribe: function(){} } } }; }, signOut: async function(){ return { error: null }; } } }; } };"
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible({ timeout: 10000 });
  await expect.poll(() => page.evaluate(() => window.__swiftDictionaryMock?.getAboutAcknowledgement?.() ?? true), { timeout: 10000 }).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.locator("#swiftMockPanel").evaluate(panel => { panel.style.pointerEvents = "none"; });
}

test("Global course and translation selectors are custom, keyboard accessible and preserve same-language pairs", async ({ page }) => {
  await preparePublicShell(page);

  const courseTrigger = page.locator('[data-control-for="courseSelect"] .sd-language-trigger');
  const translationTrigger = page.locator('[data-control-for="translationSelect"] .sd-language-trigger');
  await expect(courseTrigger).toContainText("English");
  const initialTranslationLabel = await page.locator("#translationSelect").evaluate(select => select.selectedOptions[0]?.textContent.trim());
  await expect(translationTrigger).toContainText(initialTranslationLabel);
  await expect(page.locator("#courseSelect")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#translationSelect")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#courseSelect")).toHaveCSS("clip-path", "inset(50%)");
  await expect(page.locator("#translationSelect")).toHaveCSS("clip-path", "inset(50%)");

  await courseTrigger.click();
  await expect(page.locator("#courseSelectOptions")).toBeVisible();
  await page.locator('#courseSelectOptions [role="option"][data-value="zh"]').click();
  await expect(courseTrigger).toContainText("简体中文");
  await expect(page.locator("#courseSelect")).toHaveValue("zh");

  await translationTrigger.click();
  await page.locator('#translationSelectOptions [role="option"][data-value="zh"]').click();
  await expect(translationTrigger).toContainText("简体中文");
  await expect(page.locator("#translationSelect")).toHaveValue("zh");

  await courseTrigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#courseSelectOptions")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('#courseSelectOptions [role="option"]:focus')).toHaveAttribute("data-value", "ms");
  await page.keyboard.press("Escape");
  await expect(page.locator("#courseSelectOptions")).toBeHidden();
  await expect(courseTrigger).toBeFocused();

  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#courseSelectOptions")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator("#courseSelectOptions")).toBeHidden();
  await expect(translationTrigger).toBeFocused();
});

test("Malay course supports Malay as its own translation in the custom selector", async ({ page }) => {
  await preparePublicShell(page);
  const courseTrigger = page.locator('[data-control-for="courseSelect"] .sd-language-trigger');
  const translationTrigger = page.locator('[data-control-for="translationSelect"] .sd-language-trigger');
  await translationTrigger.click();
  await page.locator('#translationSelectOptions [role="option"][data-value="en"]').click();
  await courseTrigger.click();
  await page.locator('#courseSelectOptions [role="option"][data-value="ms"]').click();
  await expect(page.locator("#courseSelect")).toHaveValue("ms");
  await translationTrigger.click();
  const malayOption=page.locator('#translationSelectOptions [role="option"][data-value="ms"]');
  await expect(malayOption).toBeEnabled();
  await malayOption.click();
  await expect(page.locator("#translationSelect")).toHaveValue("ms");
  await expect(translationTrigger).toContainText("Bahasa Melayu");
  await expect(page.locator("#courseSelect")).toHaveValue("ms");
});

test("Responsive shared shell keeps selectors, Premium and account actions reachable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await preparePublicShell(page);
  const controls = page.locator("#globalCourseControls");
  await expect(controls).toBeVisible();
  await expect(controls.locator(".sd-language-trigger")).toHaveCount(2);
  await expect(page.locator("#premiumPlanOpen")).toBeHidden();
  await expect(page.locator("#accountButton")).toBeVisible();
  await page.locator("#accountButton").click();
  await expect(page.locator("#accountMenu")).toBeVisible();
  await expect(page.locator("#menuPremiumPlanOpen")).toBeVisible();
  await page.locator("#accountButton").click();
  const translationTrigger = controls.locator('[data-control-for="translationSelect"] .sd-language-trigger');
  await translationTrigger.click();
  const translationList = page.locator("#translationSelectOptions");
  await expect(translationList).toBeVisible();
  const dropdownBounds = await translationList.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return { right: rect.right, width: rect.width, viewport: innerWidth, documentWidth: document.documentElement.scrollWidth };
  });
  expect(dropdownBounds.right).toBeLessThanOrEqual(dropdownBounds.viewport - 6);
  expect(dropdownBounds.documentWidth).toBeLessThanOrEqual(dropdownBounds.viewport);
  await page.keyboard.press("Escape");
  await expect(translationList).toBeHidden();
  const metrics = await page.evaluate(() => {
    const header = document.querySelector("header").getBoundingClientRect();
    const actions = document.querySelector(".top-actions").getBoundingClientRect();
    const nav = document.querySelector(".primary-nav").getBoundingClientRect();
    return {
      headerWidth: header.width,
      actionsRight: actions.right,
      navRight: nav.right,
      navClientWidth: document.querySelector(".primary-nav").clientWidth,
      navScrollWidth: document.querySelector(".primary-nav").scrollWidth,
      navItems: document.querySelectorAll(".primary-nav button").length,
      viewportWidth: innerWidth,
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth
    };
  });
  expect(metrics.horizontalOverflow).toBe(false);
  expect(metrics.actionsRight).toBeLessThanOrEqual(metrics.viewportWidth + 1);
  expect(metrics.navRight).toBeLessThanOrEqual(metrics.viewportWidth + 1);
  expect(metrics.navItems).toBe(4);
  expect(metrics.navScrollWidth).toBeLessThanOrEqual(metrics.navClientWidth);
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-active-section", "lessons");
  await expect(page.locator('[data-page="lessons"]')).toHaveAttribute("aria-current", "page");
  const lessonsNavBackground = await page.locator('[data-page="lessons"]').evaluate(el => getComputedStyle(el).backgroundImage);

  await page.locator('[data-page="quiz"]').click();
  await expect(page.locator("#quizPage")).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-active-section", "quiz");
  await expect(page.locator('[data-page="quiz"]')).toHaveAttribute("aria-current", "page");
  const quizNavBackground = await page.locator('[data-page="quiz"]').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(quizNavBackground).not.toBe(lessonsNavBackground);

  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#flashcardsPage")).toBeVisible();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-active-section", "flashcards");
  await expect(page.locator('[data-page="flashcards"]')).toHaveAttribute("aria-current", "page");
  const gamesNavBackground = await page.locator('[data-page="flashcards"]').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(gamesNavBackground).not.toBe(quizNavBackground);

  await page.locator("#accountButton").click();
  await expect(page.locator("#accountMenu")).toBeVisible();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect(page.locator("#profileContent")).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-active-section", "dashboard");

  await page.locator("#accountButton").click();
  await page.locator("#menuPreferences").click();
  await expect(page.locator("#preferencesPage")).toBeVisible();
  const preferenceLearningTrigger = page.locator('[data-control-for="preferenceLearning"] .sd-language-trigger');
  const preferenceTranslationTrigger = page.locator('[data-control-for="preferenceTranslation"] .sd-language-trigger');
  await expect(preferenceLearningTrigger).toHaveAttribute("aria-label", "Learning language");
  await expect(preferenceTranslationTrigger).toHaveAttribute("aria-label", "Translation language");
  await preferenceLearningTrigger.click();
  await page.locator('#preferenceLearningOptions [role="option"][data-value="zh"]').click();
  await preferenceTranslationTrigger.click();
  await page.locator('#preferenceTranslationOptions [role="option"][data-value="zh"]').click();
  await expect(page.locator("#preferenceLearning")).toHaveValue("zh");
  await expect(page.locator("#preferenceTranslation")).toHaveValue("zh");
  await expect(preferenceLearningTrigger).toContainText("简体中文");
  await expect(preferenceTranslationTrigger).toContainText("简体中文");
  await preferenceLearningTrigger.click();
  await page.locator('#preferenceLearningOptions [role="option"][data-value="ms"]').click();
  const preferenceMalayOption=page.locator('#preferenceTranslationOptions [role="option"][data-value="ms"]');
  await expect(preferenceMalayOption).toBeEnabled();
  await preferenceTranslationTrigger.click();
  await page.locator('#preferenceTranslationOptions [role="option"][data-value="ms"]').click();
  await expect(page.locator("#preferenceLearning")).toHaveValue("ms");
  await expect(page.locator("#preferenceTranslation")).toHaveValue("ms");
  await expect(preferenceTranslationTrigger).toContainText("Bahasa Melayu");

  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-active-section", "dictionary");
  await expect(page.locator('[data-page="dictionary"]')).toHaveAttribute("aria-current", "page");

  for (const width of [320, 375, 390, 760, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 812 });
    const layout = await page.evaluate(() => {
      const rect = selector => {
        const bounds = document.querySelector(selector).getBoundingClientRect();
        return { left: bounds.left, right: bounds.right, width: bounds.width };
      };
      return {
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: innerWidth,
        controls: rect("#globalCourseControls"),
        premium: rect("#premiumPlanOpen"),
        account: rect("#accountButton"),
        nav: rect(".primary-nav")
      };
    });
    expect(layout.documentWidth, `document overflow at ${width}px`).toBeLessThanOrEqual(width);
    for (const key of ["controls", "premium", "account", "nav"]) {
      expect(layout[key].left, `${key} left overflow at ${width}px`).toBeGreaterThanOrEqual(-1);
      expect(layout[key].right, `${key} right overflow at ${width}px`).toBeLessThanOrEqual(width + 1);
    }
  }
});



test("all nine English, Chinese and Malay course/translation pairs remain selectable", async ({ page }) => {
  await preparePublicShell(page);
  const pairs = [
    ["en","en"],["en","zh"],["en","ms"],
    ["zh","en"],["zh","zh"],["zh","ms"],
    ["ms","en"],["ms","zh"],["ms","ms"]
  ];
  for (const [learning, support] of pairs) {
    await page.locator("#courseSelect").selectOption(learning);
    await page.locator("#translationSelect").selectOption(support);
    await expect(page.locator("#courseSelect")).toHaveValue(learning);
    await expect(page.locator("#translationSelect")).toHaveValue(support);
    await expect.poll(()=>page.evaluate(()=>[window.SWIFT_ACTIVE_COURSE,window.SWIFT_ACTIVE_TRANSLATION])).toEqual([learning,support]);
  }
});

test("Account panel disclosure, keyboard dismissal and authenticated action visibility", async ({ page }) => {
  await preparePublicShell(page);
  const trigger = page.locator("#accountButton");
  const menu = page.locator("#accountMenu");

  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).not.toHaveAttribute("aria-haspopup", "true");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#menuSignIn")).toBeHidden();
  await expect(page.locator("#menuProfile")).toBeVisible();
  await expect(page.locator("#menuPreferences")).toBeVisible();
  await expect(page.locator("#menuSwitchAccount")).toBeVisible();
  await expect(page.locator("#menuSignOut")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(menu).toBeVisible();
  await page.locator("#dictionaryPage h1").click({ force: true });
  await expect(menu).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");

  await expect(page.locator("#accountMenu")).toHaveAttribute("role", "group");
  await expect(page.locator("#avatarPicker")).toHaveAttribute("role", "group");

});
