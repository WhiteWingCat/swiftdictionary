const { test, expect } = require("@playwright/test");

async function prepareGamesHub(page) {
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
