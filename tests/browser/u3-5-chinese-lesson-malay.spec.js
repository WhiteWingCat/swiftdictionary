const { test, expect } = require("@playwright/test");

async function openLessons(page, course = "en") {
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
  if (course !== "en") await page.locator("#courseSelect").selectOption(course);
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

async function holdPublishedLessonRequests(page){
  await page.waitForFunction(() => Boolean(window.SWIFT_TRANSLATION_CATALOGUE_CLIENT), { timeout:15000 });
  await page.evaluate(() => {
    Object.defineProperty(window,"SWIFT_TRANSLATION_CATALOGUE_CLIENT",{
      configurable:true,
      value:{
        applyDictionary:()=>new Promise(()=>{}),
        applyLessons:()=>new Promise(()=>{}),
        applyDailyLearning:()=>new Promise(()=>{}),
        applyFlashcards:()=>new Promise(()=>{})
      }
    });
  });
}

test("Japanese target Lesson translation is visible in the English course without waiting for Translation Bus", async ({ page }) => {
  await openLessons(page,"en");
  await holdPublishedLessonRequests(page);
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await page.waitForFunction(() => Boolean(window.SWIFT_LESSON_TRANSLATIONS_JA?.en?.["b-sentence"]), { timeout:30000 });
  const card=page.locator('#lessonCards [data-lesson-id="b-sentence"]');
  await expect(card).toBeVisible({timeout:15000});
  await expect(card.locator("h3")).toHaveText("わかりやすい基本文を作る");
});

test("Japanese target Lesson translation is visible in the Chinese course without waiting for Translation Bus", async ({ page }) => {
  await openLessons(page,"zh");
  await holdPublishedLessonRequests(page);
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await page.waitForFunction(() => Boolean(window.SWIFT_LESSON_TRANSLATIONS_JA?.zh?.["zh-b-pinyin-foundations"]), { timeout:30000 });
  const card=page.locator('#lessonCards [data-lesson-id="zh-b-pinyin-foundations"]');
  await expect(card).toBeVisible({timeout:15000});
  await expect(card.locator("h3")).toHaveText("ピンインの基礎と四つの声調");
});

test("Japanese target Lesson translation is visible in the Malay course without waiting for Translation Bus", async ({ page }) => {
  await openLessons(page,"ms");
  await holdPublishedLessonRequests(page);
  await page.locator("#translationSelect").selectOption("ja");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_TRANSLATION)).toBe("ja");
  await page.waitForFunction(() => Boolean(window.SWIFT_LESSON_TRANSLATIONS_JA?.ms?.["ms-b-greetings"]), { timeout:30000 });
  console.log("[Japanese Malay runtime diagnostic]", JSON.stringify(await page.evaluate(() => ({
    activeCourse:window.SWIFT_ACTIVE_COURSE,
    activeTranslation:window.SWIFT_ACTIVE_TRANSLATION,
    runtimeAvailable:typeof window.SwiftDictionaryLessons,
    refreshAvailable:typeof window.SwiftDictionaryLessons?.refreshTranslation,
    lessonsPageHidden:document.getElementById("lessonsPage")?.hidden,
    detailPageHidden:document.getElementById("lessonDetailPage")?.hidden,
    staticJapaneseTitle:window.SWIFT_LESSON_TRANSLATIONS_JA?.ms?.["ms-b-greetings"]?.title||null,
    dynamicJapaneseTitle:window.SWIFT_LESSON_TRANSLATIONS_BY_PAIR?.ms?.ja?.["ms-b-greetings"]?.title||null,
    visibleTitle:document.querySelector('#lessonCards [data-lesson-id="ms-b-greetings"] h3')?.textContent||null
  }))));
  await page.evaluate(() => window.SwiftDictionaryLessons?.refreshTranslation?.());
  console.log("[Japanese Malay manual refresh]",await page.locator('#lessonCards [data-lesson-id="ms-b-greetings"] h3').textContent());
  const card=page.locator('#lessonCards [data-lesson-id="ms-b-greetings"]');
  await expect(card).toBeVisible({timeout:15000});
  await expect(card.locator("h3")).toHaveText("あいさつをして人に声をかける");
});
