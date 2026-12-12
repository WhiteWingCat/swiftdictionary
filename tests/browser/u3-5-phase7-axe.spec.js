const { test, expect } = require("@playwright/test");

async function prepareAxeApp(page) {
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
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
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
    body:"window.supabase = { createClient: function(){ return {}; } }; "
  }));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:10000});
  await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
}

async function auditVisiblePage(page,label) {
  const violations=await page.evaluate(async()=>{
    const result=await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","best-practice"]}});
    return result.violations.map(v=>({
      id:v.id,impact:v.impact,help:v.help,
      nodes:v.nodes.slice(0,4).map(n=>({
        target:n.target,html:n.html,
        any:n.any.map(check=>({id:check.id,message:check.message,data:check.data})),
        all:n.all.map(check=>({id:check.id,message:check.message,data:check.data})),
        summary:(n.failureSummary||"").slice(0,400)
      }))
    }));
  });
  console.log("Phase 7 axe audit — "+label,JSON.stringify(violations));
  const severe=violations.filter(v=>v.impact==="critical"||v.impact==="serious");
  expect(severe, label+" has critical/serious axe violations: "+JSON.stringify(severe)).toEqual([]);
}

test("axe-core finds no critical or serious violations on core learning surfaces and Flashcards modal",async({page})=>{
  await prepareAxeApp(page);
  await auditVisiblePage(page,"Dictionary");
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await auditVisiblePage(page,"Lessons");
  await page.locator('[data-page="quiz"]').click();
  await expect(page.locator("#quizPage")).toBeVisible();
  await auditVisiblePage(page,"Quiz");
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await auditVisiblePage(page,"Games hub");
  await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({available:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}}));
  await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
  await page.locator('#gamesHub [data-action="educationtile"]').click();
  const difficulty=page.locator(".educationtile-difficulty-dialog");
  if(await difficulty.isVisible().catch(()=>false)){
    await difficulty.locator("[data-start-mode]").click();
    await expect(page.locator("#gamesSessionLoading")).toBeVisible();
    await expect(page.locator(".educationtile-announcement-text")).toContainText("Ready?");
    await expect(page.locator(".educationtile-announcement-text")).toContainText("Pick a Tile!",{timeout:3000});
    await expect(page.locator(".educationtile-announcement-backdrop")).toHaveCount(0,{timeout:5000});
  }
  await expect(page.locator(".educationtile-board")).toBeVisible();
  await expect(page.locator(".educationtile-announcement-backdrop")).toHaveCount(0,{timeout:5000});
  await expect(page.locator('[data-position="1"]')).toBeEnabled();
  await page.locator('[data-position="1"]').click();
  await expect(page.locator(".educationtile-question")).toBeVisible();
  // Audit the fully rendered palette, not the transient entrance-animation blend.
  await page.locator(".educationtile-question").evaluate(el=>Promise.all(el.getAnimations().map(animation=>animation.finished)));
  await auditVisiblePage(page,"EducationTile question panel");
  await page.locator("[data-abandon]").click();
  await page.locator(".educationtile-dialog [data-confirm]").click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  const card=page.locator('#gamesHub [data-action="flashcards"]');
  await expect(card).toBeVisible();
  await card.click();
  const app=page.locator(".games-flashcards-dialog #flashcardsApp");
  await expect(app).toBeVisible();
  await app.locator('[data-action="open-setup"]').first().click();
  await expect(page.locator("#flashOverlayRoot [role=dialog][aria-modal=true]")).toBeVisible();
  await auditVisiblePage(page,"Flashcards setup modal");
});
