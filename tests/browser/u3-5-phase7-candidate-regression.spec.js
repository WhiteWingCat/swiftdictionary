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
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:15000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await expect(page.locator("#accountButtonLabel")).toHaveText("Account",{timeout:15000});
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:10000});
}

test("lesson detail region is labelled by its rendered lesson heading",async({page})=>{
  await prepareMockApp(page);
  await page.locator("#courseSelect").selectOption("ms");
  await page.locator("#translationSelect").selectOption("ms");
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect(page.locator("#lessonsPage")).not.toHaveClass(/learning-signed-out/);
  await expect(page.locator("#lessonAllowanceCount")).toHaveText(/\d+ \/ \d+/, {timeout:15000});
  const firstLesson=page.locator('#lessonCards [data-lesson-id="ms-b-greetings"]');
  await expect(firstLesson).toBeVisible({timeout:15000});
  await expect(firstLesson).toBeEnabled();
  const beforeClick=await page.evaluate(()=>({busy:ls.busy,user:currentUser?.id||null,hasSupabase:!!supabaseClient,course,translationLanguage}));
  expect(beforeClick.busy).toBe(false);
  expect(beforeClick.user).toBeTruthy();
  expect(beforeClick.hasSupabase).toBe(true);
  const handlerType=await firstLesson.evaluate(node=>typeof node.onclick);
  expect(handlerType).toBe("function");
  // Await the actual generated button handler so any asynchronous lesson
  // activation error is surfaced by this regression instead of being swallowed.
  const activation=await firstLesson.evaluate(async node=>{
    try{
      await node.onclick();
      return {resolved:true,active:Boolean(ls.active),busy:ls.busy,status:document.getElementById("lessonStatus")?.textContent||""};
    }catch(error){return {resolved:false,error:String(error),active:Boolean(ls.active),busy:ls.busy};}
  });
  expect(activation.resolved,activation.error||"Lesson activation did not resolve").toBe(true);
  expect(activation.active,JSON.stringify(activation)).toBe(true);
  await expect(page.locator("#lessonStatus")).toContainText(/Lesson opened|Completed lesson reopened|课程已打开|已完成课程已重新打开/, {timeout:10000});
  const detail=page.locator("#lessonDetailPage");
  await expect(detail).toBeVisible();
  await expect(detail).toHaveAttribute("aria-labelledby","lessonDetailHeading");
  const heading=page.locator("#lessonDetailHeading");
  await expect(heading).toBeVisible();
  await expect(heading).toContainText("Memberi salam dan menyapa");
  await expect(page.locator("#lessonReaderContent")).toContainText("Gunakan “Selamat pagi”");
  await expect(heading).toHaveRole("heading",{level:2});
  expect(await detail.evaluate(node=>node.contains(document.getElementById(node.getAttribute("aria-labelledby"))))).toBe(true);
});

test("Flashcards setup modal traps keyboard focus, supports Escape and restores its trigger",async({page})=>{
  await prepareMockApp(page);
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  const flashcardsCard=page.locator('#gamesHub [data-action="flashcards"]');
  await expect(flashcardsCard).toBeVisible();
  await flashcardsCard.click();
  await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
  const app=page.locator(".games-flashcards-dialog #flashcardsApp");
  await expect(app).toBeVisible();
  const setupTrigger=app.locator('[data-action="open-setup"]').first();
  await expect(setupTrigger).toBeVisible();
  await setupTrigger.click();
  const dialog=page.locator("#flashOverlayRoot [role=dialog][aria-modal=true]");
  await expect(dialog).toBeVisible();
  await expect.poll(()=>dialog.evaluate(node=>node.contains(document.activeElement))).toBe(true);
  const first=dialog.locator('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])').first();
  const last=dialog.locator('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])').last();
  await expect(first).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(last).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(setupTrigger).toBeFocused();
});
