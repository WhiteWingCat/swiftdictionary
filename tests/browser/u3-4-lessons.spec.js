const { test, expect } = require("@playwright/test");

async function prepareLessonsShell(page) {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about = document.getElementById("swiftAboutBackdrop");
      if (about && !about.hidden) document.getElementById("swiftAboutAcknowledge")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); dismiss(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({status:200,contentType:"application/javascript",body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'}));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return { auth: { getSession: async function(){ return { data: { session: null }, error: null }; }, onAuthStateChange: function(){ return { data: { subscription: { unsubscribe: function(){} } } }; }, signOut: async function(){ return { error: null }; } } }; } };"}));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible({timeout:10000});
  await page.locator("#swiftMockPanel").evaluate(panel=>{panel.style.pointerEvents="none";});
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  if(await page.locator("#learningIntroBackdrop").isVisible().catch(()=>false)) await page.locator("#learningIntroClose").click();
}

test("Lessons help tips are relocated below the hero and remain available while signed out",async({page})=>{
  await prepareLessonsShell(page);
  const help=page.locator("#lessonsPage > .lessons-help-row [data-learning-help='lessons']");
  await expect(help).toBeVisible();
  await expect(page.locator("#lessonsPage .learning-banner [data-learning-help='lessons']")).toHaveCount(0);
  if(await page.locator("#learningIntroBackdrop").isVisible().catch(()=>false)) await page.locator("#learningIntroClose").click();
  await help.click();
  await expect(page.locator("#learningIntroBackdrop")).toBeVisible();
  await expect(page.locator("#learningIntroTitle")).toHaveText(/Welcome to Lessons|欢迎使用课程学习|Selamat Datang ke Pelajaran/);
});

test("Daily activity sections collapse and expand accessibly without losing keyboard focus",async({page})=>{
  await prepareLessonsShell(page);
  await expect(page.locator("#dailyTab-daily_topic")).toBeAttached({timeout:15000});
  await page.locator("#lessonsPage").evaluate(node=>node.classList.remove("learning-signed-out"));
  const tabs=page.locator("#dailyActivityGrid .daily-activity-tabs"),panel=page.locator("#dailyActivityPanel");
  const topic=page.locator("#dailyTab-daily_topic"),application=page.locator("#dailyTab-daily_application");
  await expect(tabs).toHaveAttribute("role","group");
  await expect(tabs.locator("[data-daily-tab]")).toHaveCount(4);
  await expect(topic).toHaveAttribute("aria-expanded","true");
  await expect(topic).toHaveAttribute("aria-controls","dailyActivityPanel");
  await expect(panel).toBeVisible();
  await topic.focus(); await page.keyboard.press("Enter");
  const focusDiagnostic=await page.evaluate(()=>({activeId:document.activeElement?.id,activeTag:document.activeElement?.tagName,topicConnected:!!document.querySelector("#dailyTab-daily_topic"),topicExpanded:document.querySelector("#dailyTab-daily_topic")?.getAttribute("aria-expanded"),panelHidden:document.querySelector("#dailyActivityPanel")?.hidden}));
  console.log("DAILY_FOCUS_DIAGNOSTIC",JSON.stringify(focusDiagnostic));
  expect(focusDiagnostic.activeId).toBe("dailyTab-daily_topic"); console.log("LESSONS_STEP_topic_focus");
  await expect(topic).toHaveAttribute("aria-expanded","false");
  await expect(panel).toBeHidden(); console.log("LESSONS_STEP_topic_collapsed");
  await application.focus(); await page.keyboard.press("Enter");
  await expect.poll(()=>application.evaluate(el=>document.activeElement===el)).toBe(true);
  await expect(application).toHaveAttribute("aria-expanded","true");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".daily-activity-heading h3")).toContainText(/Daily Application|每日应用|Aplikasi Harian/); console.log("LESSONS_STEP_application_open");
  await application.click();
  await expect(application).toHaveAttribute("aria-expanded","false");
  await expect(panel).toBeHidden(); console.log("LESSONS_STEP_application_collapsed");

  await page.locator("#translationSelect").selectOption("zh");
  await page.locator("#translationSelect").selectOption("en"); console.log("LESSONS_STEP_translation_en");
  await application.click();
  await expect(panel.locator(".daily-activity-heading h3")).toHaveText("Daily Application"); console.log("LESSONS_STEP_translation_refreshed");
});

test("Lessons help and collapsible activity controls fit narrow mobile screens",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await prepareLessonsShell(page);
  await expect(page.locator("#dailyTab-daily_topic")).toBeAttached({timeout:15000});
  await page.locator("#lessonsPage").evaluate(node=>node.classList.remove("learning-signed-out"));
  const layout=await page.evaluate(()=>{
    const help=document.querySelector("#lessonsPage > .lessons-help-row button").getBoundingClientRect();
    const tabs=document.querySelector("#dailyActivityGrid .daily-activity-tabs").getBoundingClientRect();
    const first=document.querySelector("#dailyTab-daily_topic").getBoundingClientRect();
    return {viewport:innerWidth,document:document.documentElement.scrollWidth,helpLeft:help.left,helpRight:help.right,tabsWidth:tabs.width,tabWidth:first.width};
  });
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  expect(layout.helpLeft).toBeGreaterThanOrEqual(0);
  expect(layout.helpRight).toBeLessThanOrEqual(layout.viewport);
  expect(layout.tabsWidth).toBeGreaterThan(layout.tabWidth*1.8);
});
