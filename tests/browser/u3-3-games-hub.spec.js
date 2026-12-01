const { test, expect } = require("@playwright/test");

test("Games destination lazily loads the Games hub and keeps signed-out game access gated", async ({ page }) => {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  const requested=[];
  page.on("request",request=>{try{const url=new URL(request.url());if(url.origin==="http://127.0.0.1:4173")requested.push(url.pathname);}catch(_){}});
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
  await expect(page.locator("#flashcardsPage")).toBeVisible();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#flashcardsApp")).toBeHidden();
  await expect(page.locator("#gamesHub h2")).toHaveText("Games");
  await expect(page.locator("#gamesHub h3")).toContainText(["Flashcards","EducationTile"]);
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toBeDisabled();
  await expect(page.locator("#flashcardsHeading")).toHaveText("Games");
  await expect.poll(()=>requested.filter(path=>path.endsWith("/games.js")).length).toBe(1);
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator("#flashcardsApp")).toBeVisible();
  await expect(page.locator("#flashcardsBackToGames")).toBeVisible();
  await expect(page.locator("#flashcardsHeading")).toHaveText("Flashcards");
  await page.locator("#flashcardsBackToGames").click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#flashcardsApp")).toBeHidden();
  await expect(page.locator("#flashcardsHeading")).toHaveText("Games");
  await expect.poll(()=>page.evaluate(()=>document.getElementById("flashOverlayRoot")?.hidden)).toBe(true);
  await page.locator('[data-page="dictionary"]').click();
  await page.locator('[data-page="flashcards"]').click();
  await expect.poll(()=>requested.filter(path=>path.endsWith("/games.js")).length).toBe(1);
});
