const { test, expect } = require("@playwright/test");

async function openLessons(page) {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about = document.getElementById("swiftAboutBackdrop");
      if (about && !about.hidden) document.getElementById("swiftAboutAcknowledge")?.click();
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
  await page.locator("#swiftMockPanel").evaluate(panel => { panel.style.pointerEvents = "none"; });
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await page.locator("#lessonsPage").evaluate(node => node.classList.remove("learning-signed-out"));
  if (await page.locator("#learningIntroBackdrop").isVisible().catch(() => false)) await page.locator("#learningIntroDismiss").click();
}

test("Chinese Lesson topic, title and summary render in Malaysian Malay when Malay is selected", async ({ page }) => {
  await openLessons(page);
  await page.locator("#courseSelect").selectOption("zh");
  await page.locator("#translationSelect").selectOption("ms");

  const card = page.locator('#lessonCards [data-lesson-id="zh-b-pinyin-foundations"]');
  await expect(card).toBeVisible({ timeout: 15000 });
  await expect(card.locator(".lesson-chip")).toContainText("Pinyin dan sebutan");
  await expect(card.locator("h3")).toHaveText("Asas Pinyin dan empat nada");
  await expect(card.locator("p")).toHaveText("Pelajari fungsi Hanyu Pinyin, empat nada dan nada neutral, kemudian berlatih membaca suku kata lazim dengan tepat.");
});
