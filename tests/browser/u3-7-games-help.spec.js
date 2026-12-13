const { test, expect } = require("@playwright/test");

async function prepareGamesHub(page, dismissIntros = true) {
  await page.addInitScript((dismissIntros) => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about = document.getElementById("swiftAboutBackdrop");
      if (about && !about.hidden) document.getElementById("swiftAboutAcknowledge")?.click();
      if (dismissIntros) {
        const intro = document.getElementById("learningIntroBackdrop");
        if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
      }
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  }, dismissIntros);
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

test("Games hub help explains both activities and remains outside active gameplay", async ({ page }) => {
  await prepareGamesHub(page);
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();

  const educationTileHelp = page.locator('#gamesHub [data-help="educationtile"]');
  await expect(educationTileHelp).toBeVisible();
  await educationTileHelp.click();
  const guide = page.locator(".games-help-dialog");
  await expect(guide).toBeVisible();
  await expect(guide).toContainText("Malay includes native Malay questions with English and Chinese support sets");
  await expect(guide).toContainText("five mistakes");
  await guide.locator("[data-close]").click();
  await expect(guide).toHaveCount(0);

  const flashcardsHelp = page.locator('#gamesHub [data-help="flashcards"]');
  await expect(flashcardsHelp).toBeVisible();
  await flashcardsHelp.click();
  await expect(page.locator(".games-help-dialog")).toContainText("Malaysian Standard Malay has its own card bank");
  await page.locator(".games-help-dialog [data-close]").click();
  await expect(page.locator(".games-help-dialog")).toHaveCount(0);

  // The active EducationTile renderer replaces the hub's overview markup;
  // help controls therefore cannot remain over the live board.
  await expect(page.locator('#gamesHub [data-help]')).toHaveCount(2);
  await expect(page.locator("#gamesHub .educationtile-shell")).toHaveCount(0);
});


test("Lessons, Quiz and Games navigation introductions share the numbered FAQ-card interface", async ({ page }) => {
  await prepareGamesHub(page, false);

  const cases = [
    { nav: "lessons", key: "lessons", title: /Welcome to Lessons|欢迎使用课程学习|Selamat Datang ke Pelajaran/, guide: /LEARNING GUIDE|学习指南|PANDUAN PEMBELAJARAN/ },
    { nav: "quiz", key: "quiz", title: /Welcome to Quiz|欢迎使用测验|Selamat Datang ke Kuiz/, guide: /QUIZ GUIDE|测验指南|PANDUAN KUIZ/ },
    { nav: "flashcards", key: "flashcards", title: /Welcome to Games|欢迎使用游戏|Selamat Datang ke Permainan/, guide: /GAMES GUIDE|游戏指南|PANDUAN PERMAINAN/ }
  ];

  for (const item of cases) {
    await page.locator('[data-page="' + item.nav + '"]').click();
    const backdrop = page.locator("#learningIntroBackdrop");
    await expect(backdrop).toBeVisible();
    await expect(backdrop).toHaveAttribute("data-learning-intro-page", item.key);
    await expect(page.locator("#learningIntroTitle")).toHaveText(item.title);
    await expect(backdrop.locator(".learning-intro-dialog > .eyebrow")).toHaveText(item.guide);
    await expect(backdrop.locator(".learning-intro-faq-list .learning-intro-faq").first()).toBeVisible();
    const faqNumbers = await backdrop.locator(".learning-intro-faq-number").allTextContents();
    expect(faqNumbers.length).toBeGreaterThanOrEqual(5);
    expect(faqNumbers[0]).toBe("01");
    expect(faqNumbers[1]).toBe("02");
    await expect(backdrop.locator("#learningIntroDismiss")).toBeVisible();

    const palette = await backdrop.locator(".learning-intro-dialog").evaluate(node => ({
      background: getComputedStyle(node).backgroundImage,
      border: getComputedStyle(node).borderTopColor
    }));
    expect(palette.background).toContain("linear-gradient");
    if (item.key === "lessons") expect(palette.border).toContain("102, 143, 190");
    if (item.key === "flashcards") expect(palette.border).toContain("215, 138, 192");

    await page.locator("#learningIntroDismiss").click();
    await expect(backdrop).toBeHidden();
  }
});

test("Signed-out Quiz card matches the Quiz page treatment", async ({ page }) => {
  await prepareGamesHub(page, false);
  await page.locator('[data-page="quiz"]').click();
  const intro = page.locator("#learningIntroBackdrop");
  if (await intro.isVisible().catch(() => false)) await page.locator("#learningIntroDismiss").click();
  // Reveal the auth-gated card to isolate its visual styling from async Quiz availability.
  await page.locator("#quizSignedOut").evaluate(node => { node.hidden = false; });
  await expect(page.locator("#quizSignedOut")).toBeVisible();
  await expect(page.locator("#quizSignedOut h2")).toHaveText(/Sign in to take a Quiz|登录后开始测验/);
  const style = await page.locator("#quizSignedOut").evaluate(node => ({
    background: getComputedStyle(node).backgroundImage,
    border: getComputedStyle(node).borderTopColor,
    radius: getComputedStyle(node).borderTopLeftRadius
  }));
  expect(style.background).toContain("linear-gradient");
  expect(style.border).toContain("156, 122, 171");
  expect(style.radius).toBe("20px");
});
