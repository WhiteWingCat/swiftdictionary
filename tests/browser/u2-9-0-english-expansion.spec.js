const { test, expect } = require("@playwright/test");

async function englishHeadwordCount(page) {
  await expect.poll(async () => Number.parseInt((await page.locator("#count").textContent()) || "0", 10))
    .toBeGreaterThanOrEqual(2414);
  const text = await page.locator("#count").textContent();
  return Number.parseInt(text || "", 10);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const dismissReleaseNotes = () => {
      const backdrop = document.getElementById("swiftReleaseBackdrop");
      if (backdrop && !backdrop.hidden) {
        backdrop.querySelector(".swift-release-done, .swift-release-close")?.click();
      }
    };
    const observer = new MutationObserver(dismissReleaseNotes);
    const start = () => {
      observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      dismissReleaseNotes();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: 'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
});

test("English expansion loads before dictionary state and preserves headword-only search", async ({ page }) => {
  await page.goto("/");

  const englishCount = await englishHeadwordCount(page);
  expect(englishCount).toBeGreaterThanOrEqual(2414);
  await expect(page.locator("#pageStatus")).toHaveText(`Page 1 of ${Math.ceil(englishCount / 100)}`);

  await page.locator("#search").fill("bus stop");
  await expect(page.locator("#count")).toHaveText("1 word");
  await expect(page.locator(".word-card .word-name")).toHaveText("bus stop");

  // Definitions and examples must not become accidental headword search targets.
  await page.locator("#search").fill("place beside a road");
  await expect(page.locator("#count")).toHaveText("0 words");
  await expect(page.locator(".word-card")).toHaveCount(0);
});

test("tranche 14 English headwords load into search and the existing detail drawer", async ({ page }) => {
  await page.goto("/");
  const count = await englishHeadwordCount(page);
  expect(count).toBeGreaterThanOrEqual(2414);
  await page.locator("#search").fill("employment");
  await expect(page.locator("#count")).toHaveText("1 word");
  await page.locator(".word-card .word-name").click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalDefinition")).toContainText("the state of having paid work");
});

test("final tranche 15 English headwords load into search and the existing detail drawer", async ({ page }) => {
  await page.goto("/");
  const count = await englishHeadwordCount(page);
  expect(count).toBeGreaterThanOrEqual(2414);
  await page.locator("#search").fill("abacus");
  await expect(page.locator("#count")).toHaveText("1 word");
  await page.locator(".word-card .word-name").click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalDefinition")).toContainText("counting device with movable beads");
});

test("new English entries open in the existing detail drawer", async ({ page }) => {
  await page.goto("/");
  await page.locator("#search").fill("post office");
  await page.locator(".word-card").first().click();

  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalBackdrop")).toContainText("post office");
  await expect(page.locator("#modalDefinition")).toContainText("A place where people can send letters and parcels");
});

test("switching to Chinese keeps the existing character-only catalogue isolated", async ({ page }) => {
  await page.goto("/");
  const englishCount = await englishHeadwordCount(page);
  expect(englishCount).toBeGreaterThanOrEqual(2414);

  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy","false",{timeout:15000});
  const chineseCountText = await page.locator("#count").textContent();
  const chineseCount = Number((chineseCountText || "").match(/^\d+/)?.[0] || 0);
  expect(chineseCount).toBeGreaterThan(200);
  expect(chineseCount).toBe(1710);
  const visibleChineseWords = await page.locator(".word-card .word-name").allTextContents();
  expect(visibleChineseWords.length).toBeGreaterThan(0);
  expect(visibleChineseWords.every(word => [...word].length === 1)).toBeTruthy();
  await expect(page.locator(".word-card .pinyin-line")).toHaveCount(0);
});


test("English permanent lesson expansion adds three translated, practice-ready lessons", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("lessons"))).toBe(true);
  const catalogue = await page.evaluate(() => {
    const data = eval("lessonData");
    const zh = eval("lessonZh");
    const ids = ["b-question-forms-negatives", "i-passive-voice", "a-reported-speech"];
    return {
      counts: Object.fromEntries(Object.entries(data).map(([level, items]) => [level, items.length])),
      lessons: ids.map(id => {
        const level = Object.keys(data).find(key => data[key].some(item => item.id === id));
        const lesson = level ? data[level].find(item => item.id === id) : null;
        const translation = zh[id];
        return {
          id, level, title: lesson?.title, practiceCount: lesson?.practices?.length,
          examplesCount: lesson?.examples?.length, pointsCount: lesson?.points?.length,
          translationTitle: translation?.title, translationPracticeCount: translation?.practices?.length
        };
      })
    };
  });
  expect(catalogue.counts).toEqual({ beginner: 24, intermediate: 24, advanced: 24 });
  expect(catalogue.lessons).toEqual([
    expect.objectContaining({ id: "b-question-forms-negatives", level: "beginner", practiceCount: 5, examplesCount: 7, translationPracticeCount: 5 }),
    expect.objectContaining({ id: "i-passive-voice", level: "intermediate", practiceCount: 5, examplesCount: 6, translationPracticeCount: 5 }),
    expect.objectContaining({ id: "a-reported-speech", level: "advanced", practiceCount: 5, examplesCount: 6, translationPracticeCount: 5 })
  ]);
  expect(catalogue.lessons.every(item => item.title && item.translationTitle && item.pointsCount >= 5)).toBeTruthy();
});

test("English Daily Learning applies Malay translations when the translation language changes", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    window.SWIFT_ACTIVE_COURSE = "en";
    window.SWIFT_ACTIVE_TRANSLATION = "en";
    await window.SwiftDictionaryFeatureLoader.load("dailyLearning");
    window.SWIFT_ACTIVE_TRANSLATION = "ms";
    await window.SwiftDictionaryContentLoader.ensure("en", "dailyLearning", "ms");
  });

  const translated = await page.evaluate(() => {
    const content = window.SWIFT_DAILY_LEARNING_CONTENT?.en;
    return {
      topicTitle: content?.topics?.find(item => item.id === "topic-present-perfect-01")?.titleMs,
      applicationPrompt: content?.applications?.find(item => item.id === "application-verb-patterns-01")?.questions?.[0]?.qMs,
      discoveryDefinition: content?.discovery?.find(item => item.id === "discovery-word-meticulous-01")?.definitionMs,
      discoveryPart: content?.discovery?.find(item => item.id === "discovery-word-meticulous-01")?.partMs
    };
  });

  expect(translated.topicTitle).toBe("Past simple atau present perfect?");
  expect(translated.applicationPrompt).toContain("Pilih bentuk kata kerja yang betul");
  expect(translated.discoveryDefinition).toContain("Sangat teliti");
  expect(translated.discoveryPart).toBe("kata sifat");
});

test("English permanent Lessons loads Malay fields and practice support for legacy and expanded lessons", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    window.SWIFT_ACTIVE_COURSE = "en";
    window.SWIFT_ACTIVE_TRANSLATION = "ms";
    await window.SwiftDictionaryFeatureLoader.load("lessons");
  });

  const coverage = await page.evaluate(() => {
    const catalogue = window.SWIFT_ENGLISH_LESSONS;
    const records = window.SWIFT_LESSON_TRANSLATIONS_MS?.en || {};
    const legacyPractice = window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.lessons?.en || {};
    const ids = ["b-question-forms-negatives", "i-passive-voice", "a-reported-speech"];
    return {
      lessonCount: Object.values(catalogue || {}).flat().length,
      expanded: ids.map(id => ({
        id,
        title: records[id]?.title,
        practiceCount: records[id]?.practices?.length,
        prompt: records[id]?.practices?.[0]?.q
      })),
      legacyPracticeCount: legacyPractice["b-sentence"]?.length
    };
  });

  expect(coverage.lessonCount).toBe(72);
  expect(coverage.expanded).toEqual([
    expect.objectContaining({ id: "b-question-forms-negatives", practiceCount: 5 }),
    expect.objectContaining({ id: "i-passive-voice", practiceCount: 5 }),
    expect.objectContaining({ id: "a-reported-speech", practiceCount: 5 })
  ]);
  expect(coverage.expanded.every(item => item.title && item.prompt)).toBeTruthy();
  expect(coverage.legacyPracticeCount).toBeGreaterThan(0);
});


// U3.6: verify selected translation language in the rendered Daily Learning and
// permanent English Lessons UI, not only in the underlying content objects.
async function openEnglishLessonsForTranslationCheck(page) {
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
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("en");
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  if(await page.locator("#learningIntroBackdrop").isVisible().catch(()=>false)) await page.locator("#learningIntroDismiss").click();
  await expect(page.locator("#dailyTab-daily_topic")).toBeAttached({timeout:15000});
  await page.locator("#lessonsPage").evaluate(node => node.classList.remove("learning-signed-out"));
  await expect(page.locator("#lessonLibrary")).toBeVisible();
}

test("U3.6 Daily Learning cards refresh their rendered support language between English, Chinese and Malay", async ({page}) => {
  await openEnglishLessonsForTranslationCheck(page);
  const topicTab = page.locator("#dailyTab-daily_topic");
  await topicTab.click();
  const panel = page.locator("#dailyActivityPanel");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".daily-activity-card").first()).toBeVisible();
  await page.locator("#translationSelect").selectOption("zh");
  await expect(panel.locator(".daily-activity-heading h3")).toHaveText("每日主题");
  const topicChinese = await panel.locator(".daily-activity-card").first().locator("h3").innerText();
  expect(/[\u3400-\u9fff]/.test(topicChinese)).toBeTruthy();

  await page.locator("#translationSelect").selectOption("ms");
  await expect(panel.locator(".daily-activity-heading h3")).toHaveText("Daily Topic");
  const topicMalay = await panel.locator(".daily-activity-card").first().locator("h3").innerText();
  expect(topicMalay).not.toBe(topicChinese);
  expect(topicMalay.length).toBeGreaterThan(3);

  await page.locator("#dailyTab-daily_application").click();
  await expect(panel.locator(".daily-activity-heading h3")).toHaveText("Daily Application");
  await expect(panel.locator(".daily-activity-card").first()).toBeVisible();
  const applicationMalay = await panel.locator(".daily-activity-card").first().locator("h3").innerText();
  await page.locator("#translationSelect").selectOption("zh");
  await expect(panel.locator(".daily-activity-heading h3")).toHaveText("每日应用");
  const applicationChinese = await panel.locator(".daily-activity-card").first().locator("h3").innerText();
  expect(/[\u3400-\u9fff]/.test(applicationChinese)).toBeTruthy();
  expect(applicationChinese).not.toBe(applicationMalay);
  await page.locator("#translationSelect").selectOption("en");
  await expect(panel.locator(".daily-activity-heading h3")).toHaveText("Daily Application");
  await expect(panel.locator(".daily-activity-card").first().locator(".daily-translation")).toHaveCount(0);
});

test("U3.6 permanent English Lessons refresh rendered lesson titles and summaries for Chinese and Malay", async ({page}) => {
  await openEnglishLessonsForTranslationCheck(page);
  const firstCard = page.locator("#lessonCards .lesson-card").first();
  await expect(firstCard).toBeVisible();
  const englishTitle = await firstCard.locator("h3").innerText();
  const englishSummary = await firstCard.locator("p").innerText();
  await page.locator("#translationSelect").selectOption("zh");
  await expect.poll(() => firstCard.locator("h3").innerText()).not.toBe(englishTitle);
  const chineseTitle = await firstCard.locator("h3").innerText();
  const chineseSummary = await firstCard.locator("p").innerText();
  expect(/[\u3400-\u9fff]/.test(chineseTitle + chineseSummary)).toBeTruthy();
  await page.locator("#translationSelect").selectOption("ms");
  await expect.poll(() => firstCard.locator("h3").innerText()).not.toBe(chineseTitle);
  const malayTitle = await firstCard.locator("h3").innerText();
  const malaySummary = await firstCard.locator("p").innerText();
  expect(malayTitle.length).toBeGreaterThan(2);
  expect(malaySummary.length).toBeGreaterThan(5);
  await page.locator("#translationSelect").selectOption("en");
  await expect(firstCard.locator("h3")).toHaveText(englishTitle);
  await expect(firstCard.locator("p")).toHaveText(englishSummary);
});


test("English Dictionary shows concise verb and noun word forms", async ({page}) => {
  await page.goto("/");
  const openWord = async word => {
    await page.locator("#search").fill(word);
    const card=page.locator(".word-card .word-name").filter({hasText:new RegExp("^"+word+"$","i")});
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  };
  await openWord("admit");
  await expect(page.locator("#tenseSection")).toBeVisible();
  await expect(page.locator("#tenseSection h3")).toHaveText("Word Forms");
  await expect(page.locator("#modalTenses")).toContainText("Past tense");
  await expect(page.locator("#modalTenses")).toContainText("admitting");
  await expect(page.locator("#modalTenses")).not.toContainText("continuous");
  await expect(page.locator("#modalTenses")).not.toContainText("will admit");
  await expect(page.locator("#modalTenses")).not.toContainText("future");
  await page.locator("#closeButton").click();
  await openWord("child");
  await expect(page.locator("#modalTenses")).toContainText("Singular");
  await expect(page.locator("#modalTenses")).toContainText("children");
  await page.locator("#closeButton").click();
  await openWord("access");
  await expect(page.locator("#modalTenses")).toContainText("accessing");
  await page.locator("#closeButton").click();
  await openWord("analyze");
  await expect(page.locator("#modalTenses")).toContainText("analyzing");
});

test("English Dictionary word families open full related-word details", async ({page}) => {
  await page.goto("/");
  const openWord = async word => {
    await page.locator("#search").fill(word);
    const card=page.locator(".word-card .word-name").filter({hasText:new RegExp("^"+word+"$","i")});
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  };
  await openWord("adapt");
  await expect(page.locator("#englishWordFamilySection")).toBeVisible();
  await expect(page.locator("#modalEnglishWordFamily")).toContainText("adaptation");
  await expect(page.locator("#modalEnglishWordFamily")).toContainText("-able suffix");
  await page.locator("#closeButton").click();
  await openWord("fortunately");
  await expect(page.locator("#englishWordFamilySection")).toBeVisible();
  const family=page.locator("#modalEnglishWordFamily");
  await expect(family).toContainText("fortune");
  await expect(family).toContainText("unfortunate");
  await family.locator(".english-word-family-member strong").filter({hasText:/^unfortunate$/i}).click();
  await expect(page.locator("#modalWord")).toHaveText("unfortunate");
  await expect(page.locator("#modalDefinition")).toContainText("Unlucky");
  await page.locator("#closeButton").click();
  await openWord("fortunately");
  await family.locator(".english-word-family-member strong").filter({hasText:/^fortune$/i}).click();
  await expect(page.locator("#modalWord")).toHaveText("fortune");
  await expect(page.locator("#modalDefinition")).toContainText("Chance or luck");
  await page.locator("#closeButton").click();
  await openWord("stability");
  await expect(page.locator("#modalEnglishWordFamily")).toContainText("unstable");
  await page.locator("#modalEnglishWordFamily .english-word-family-member strong").filter({hasText:/^stable$/i}).click();
  await expect(page.locator("#modalWord")).toHaveText("stable");
  await expect(page.locator("#modalDefinition")).toContainText("Firm, steady");
});


test("English Dictionary tranche 16 morphology headwords are searchable and linked", async ({page}) => {
  await page.goto("/");
  await page.locator("#search").fill("helpfulness");
  const card=page.locator(".word-card .word-name").filter({hasText:/^helpfulness$/i});
  await expect(card).toBeVisible();
  await card.click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalWord")).toHaveText("helpfulness");
  await expect(page.locator("#englishWordFamilySection")).toBeVisible();
  await expect(page.locator("#modalEnglishWordFamily")).toContainText("helplessness");
});


test("English Dictionary tranche 17 morphology headwords are searchable and linked", async ({page}) => {
  await page.goto("/");
  await page.locator("#search").fill("unfriendly");
  const card=page.locator(".word-card .word-name").filter({hasText:/^unfriendly$/i});
  await expect(card).toBeVisible();
  await card.click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalWord")).toHaveText("unfriendly");
  await expect(page.locator("#englishWordFamilySection")).toBeVisible();
  await expect(page.locator("#modalEnglishWordFamily")).toContainText("friendliness");
});
