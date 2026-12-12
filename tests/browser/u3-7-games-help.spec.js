const { test, expect } = require("@playwright/test");

test("Games overview help opens the shared guide and stays out of active gameplay", async ({ page }) => {
  await page.addInitScript(() => {
    const dismissNonLearningPrompts = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about = document.getElementById("swiftAboutBackdrop");
      if (about && !about.hidden) document.getElementById("swiftAboutAcknowledge")?.click();
    };
    const observer = new MutationObserver(dismissNonLearningPrompts);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismissNonLearningPrompts();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return { auth: { getSession: async function(){ return { data: { session: null }, error: null }; }, onAuthStateChange: function(){ return { data: { subscription: { unsubscribe: function(){} } } }; }, signOut: async function(){ return { error: null }; } } }; } };"
  }));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  await page.goto("/");
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:10000});
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#gamesHelpButton")).toBeVisible();
  await page.locator("#gamesHelpButton").click();
  await expect(page.locator("#learningIntroBackdrop")).toBeVisible();
  await expect(page.locator("#learningIntroContent")).toContainText("EducationTile");
  await expect(page.locator("#learningIntroContent")).toContainText("Malay question sets include native Malay content");
  await page.locator("#learningIntroDismiss").click();
  await expect(page.locator("#learningIntroBackdrop")).toBeHidden();
  await page.evaluate(()=>document.body.classList.add("educationtile-active-game"));
  await expect(page.locator("#gamesHelpButton")).toBeHidden();
});
