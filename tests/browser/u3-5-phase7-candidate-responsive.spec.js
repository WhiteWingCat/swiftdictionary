const { test, expect } = require("@playwright/test");

async function prepareMockApp(page) {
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
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); dismiss(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({status:200,contentType:"application/javascript",body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'}));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"}));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:15000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await expect(page.locator("#accountButtonLabel")).toHaveText("Account",{timeout:15000});
}

test("Dictionary, Lessons, Quiz and Games hub have no horizontal overflow on phone, tablet and desktop",async({page})=>{
  await prepareMockApp(page);
  const viewports=[{width:360,height:800,label:"phone"},{width:768,height:1024,label:"tablet"},{width:1280,height:900,label:"desktop"}];
  const destinations=[["dictionary","#dictionaryPage"],["lessons","#lessonsPage"],["quiz","#quizPage"],["flashcards","#gamesHub"]];
  for(const viewport of viewports){
    await page.setViewportSize({width:viewport.width,height:viewport.height});
    for(const [destination,panelSelector] of destinations){
      await page.locator(`[data-page="${destination}"]`).click();
      await expect(page.locator(panelSelector)).toBeVisible({timeout:15000});
      const metrics=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
      console.log(`[Phase 7 responsive] ${viewport.label} ${destination}: ${JSON.stringify(metrics)}`);
      expect(metrics.document,`${viewport.label} ${destination} document width`).toBeLessThanOrEqual(metrics.viewport);
      expect(metrics.body,`${viewport.label} ${destination} body width`).toBeLessThanOrEqual(metrics.viewport);
    }
  }
});


test("page loading surface fully conceals the previous page while a feature is delayed",async({page})=>{
  await prepareMockApp(page);
  let releaseQuiz;
  let quizRequestStarted=false;
  const gate=new Promise(resolve=>{releaseQuiz=resolve;});
  await page.route("**/quiz.js*",async route=>{
    quizRequestStarted=true;
    await gate;
    await route.continue();
  });

  await page.locator('[data-page="quiz"]').click();
  await expect.poll(()=>quizRequestStarted,{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftPageLoading")).toBeVisible({timeout:5000});
  await expect(page.locator("#swiftPageLoading [role='status'][aria-live='polite']")).toBeVisible();
  await expect.poll(()=>page.locator("#swiftPageLoading").evaluate(node=>getComputedStyle(node).backgroundColor)).toBe("rgb(16, 23, 34)");
  await expect.poll(()=>page.locator("#swiftPageLoading").evaluate(node=>getComputedStyle(node).backdropFilter)).toBe("none");
  await expect.poll(()=>page.locator("main").evaluate(node=>node.inert)).toBe(true);

  releaseQuiz();
  await expect(page.locator("#swiftPageLoading")).toBeHidden({timeout:10000});
  await expect(page.locator("#quizPage")).toBeVisible();
  await expect.poll(()=>page.locator("main").evaluate(node=>node.inert)).toBe(false);
});
