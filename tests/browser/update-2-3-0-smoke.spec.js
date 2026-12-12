const { test, expect } = require("@playwright/test");

async function autoDismissLearningIntro(page) {
  // Legacy regression cases focus on Lessons/Daily Learning, not the guide.
  // Install this on every page explicitly, including pages created via
  // browser.newPage() which do not run the Playwright page fixture's beforeEach.
  await page.addInitScript(() => {
    const startGuideObserver = () => {
      const root = document.documentElement;
      if (!root) return;
      const dismissGuide = () => {
        const backdrop = document.getElementById("learningIntroBackdrop");
        const dismiss = document.getElementById("learningIntroDismiss");
        if (backdrop && !backdrop.hidden && dismiss) dismiss.click();

        // U3.0 release notes are intentionally shown once per version. These
        // legacy browser suites are not testing that dialog, so dismiss it
        // before it can block the page controls under test.
        const releaseBackdrop = document.getElementById("swiftReleaseBackdrop");
        if (releaseBackdrop && !releaseBackdrop.hidden) {
          releaseBackdrop.querySelector(".swift-release-done, .swift-release-close")?.click();
        }
        const aboutBackdrop = document.getElementById("swiftAboutBackdrop");
        if (aboutBackdrop && !aboutBackdrop.hidden) {
          document.getElementById("swiftAboutAcknowledge")?.click();
        }
      };
      const observer = new MutationObserver(dismissGuide);
      observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      dismissGuide();
    };
    if (document.documentElement) startGuideObserver();
    else document.addEventListener("DOMContentLoaded", startGuideObserver, { once: true });
  });
}

async function waitForDailyLearning(page) {
  // The Lessons route loads the permanent Lessons engine and Daily Learning
  // independently. Wait for both modules; signed-in sessions also wait for
  // the lesson catalogue to attach, while signed-out pages intentionally hide it.
  await expect.poll(
    () => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("lessons")),
    { timeout: 15000 }
  ).toBe(true);
  await expect.poll(
    () => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("dailyLearning")),
    { timeout: 15000 }
  ).toBe(true);
  const signedIn = await page.evaluate(() => typeof currentUser !== "undefined" && Boolean(currentUser));
  if (signedIn) {
    await expect(page.locator("#lessonCards .lesson-card").first()).toBeAttached({ timeout: 15000 });
  }
  await expect.poll(async () => page.evaluate(() => {
    const grid=document.getElementById("dailyActivityGrid");
    return JSON.stringify({
      tabCount:grid?.querySelectorAll("[data-daily-tab]").length ?? -1,
      runtime:typeof window.SwiftDictionaryDailyLearning,
      status:document.getElementById("dailyLearningStatus")?.textContent || "",
      featureError:document.querySelector('[data-feature-load-error="dailyLearning"]')?.textContent || "",
      pageErrors:window.__swiftBrowserErrors || [],
      gridText:grid?.innerText || ""
    });
  }), { timeout: 15000 }).toBe(JSON.stringify({
    tabCount:4,
    runtime:"object",
    status:"Sign in to start activities and sync your preferences and progress across devices.",
    featureError:"",
    pageErrors:[],
    gridText:""
  })).catch(async error => {
    const diagnostic=await page.evaluate(()=>{
      const grid=document.getElementById("dailyActivityGrid");
      return {
        tabCount:grid?.querySelectorAll("[data-daily-tab]").length ?? -1,
        runtime:typeof window.SwiftDictionaryDailyLearning,
        status:document.getElementById("dailyLearningStatus")?.textContent || "",
        featureError:document.querySelector('[data-feature-load-error="dailyLearning"]')?.textContent || "",
        pageErrors:window.__swiftBrowserErrors || [],
        gridText:grid?.innerText || ""
      };
    });
    throw new Error("Daily Learning initialisation diagnostic: "+JSON.stringify(diagnostic)+"; "+error.message);
  });
}

test.beforeEach(async ({ page }) => {
  // Keep browser CI isolated from the hosted project. The signed-out UI only
  // needs the public app shell; account-dependent flows are covered separately.
  await page.route("**/supabase-config.js", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: 'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
  await autoDismissLearningIntro(page);
});

test("dictionary loads and remains usable in signed-out mode", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  await expect(page.locator("#search")).toBeVisible();
  await expect(page.locator(".word-card").first()).toBeVisible();
  await page.locator("#search").fill("hello");
  await expect(page.locator(".word-card").filter({ hasText: /^hello$/i })).toBeVisible();
});

test("Dictionary filter panel animates open on desktop and mobile with reduced motion", async ({ page }) => {
  await page.setViewportSize({width:1280,height:800});
  await page.addInitScript(() => {
    window.__dictionaryFilterAnimations=[];
    document.addEventListener("animationstart",event=>{
      if(event.animationName==="dictionaryFilterExpand")window.__dictionaryFilterAnimations.push(window.innerWidth);
    },true);
  });
  await page.goto("/");
  await page.emulateMedia({reducedMotion:"reduce"});
  const button=page.locator("#openDictionaryFilters");
  const panel=page.locator("#dictionaryFiltersPanel");
  await expect(button).toBeEnabled();
  await button.click();
  await expect(panel).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__dictionaryFilterAnimations.length)).toBe(1);

  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await button.click();
  await expect(panel).toBeHidden();
  await button.click();
  await expect(panel).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__dictionaryFilterAnimations.length)).toBe(2);
  const widths=await page.evaluate(()=>window.__dictionaryFilterAnimations);
  expect(widths[0]).toBeGreaterThan(760);
  expect(widths[1]).toBe(390);
});

test("signed-in lesson library renders and difficulty tabs switch independently", async ({ page }) => {
  await installDailyLearningMock(page, "lesson-library-user");
  await page.goto("/");
  await page.locator("#translationSelect").selectOption("en");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect(page.locator("#lessonCards .lesson-card").first()).toBeVisible();
  await expect(page.locator("#lessonDifficultySummary")).toContainText("lessons");
  const difficultyTabFills=await page.locator("#permanentLessonsPanel .difficulty-tab").evaluateAll(nodes=>nodes.map(node=>{const style=getComputedStyle(node);return style.backgroundColor+"|"+style.backgroundImage;}));
  expect(difficultyTabFills).toHaveLength(3);
  expect(new Set(difficultyTabFills).size).toBe(1);

  for (const difficulty of ["intermediate", "advanced", "beginner"]) {
    await page.locator(`[data-difficulty="${difficulty}"]`).click();
    await expect(page.locator(`[data-difficulty="${difficulty}"]`)).toHaveClass(/active/);
    await expect(page.locator("#lessonCards .lesson-card").first()).toBeVisible();
    await expect(page.locator("#lessonDifficultySummary")).toContainText("lessons");
  }

  const firstLesson=page.locator("#lessonCards .lesson-card").first();
  await firstLesson.click();
  await expect(page.locator("#lessonStartConfirmMessage")).toHaveText("Selecting this lesson will consume one daily lessons allowance, are you sure?");
  await page.locator('.lesson-start-confirm-dialog [data-confirm="no"]').click();
  await expect(page.locator("#lessonDetailPage")).toBeHidden();
  await expect(page.locator("#lessonStartConfirmMessage")).toHaveCount(0);
  expect(await page.evaluate(()=>window.__swiftDailyMock.allowanceUsage.find(row=>row.activity_type==="lesson").used_count)).toBe(0);
  await firstLesson.click();
  await page.locator('.lesson-start-confirm-dialog [data-confirm="yes"]').click();
  await expect(page.locator("#lessonDetailPage")).toBeVisible();
  await expect(page.locator("#lessonStatus")).toContainText(/One daily lesson allowance has been used|已使用一次每日课程额度/);
  expect(await page.evaluate(()=>window.__swiftDailyMock.allowanceUsage.find(row=>row.activity_type==="lesson").used_count)).toBe(1);
  await expect(page.locator("#lessonReader")).toBeVisible();

  const keyPoints=page.locator("#lessonReaderContent .lesson-key-point");
  await expect(keyPoints).toHaveCount(5);
  const pointExtras=page.locator("#lessonReaderContent .lesson-key-point[data-expandable-extra]");
  await expect(pointExtras).toHaveCount(2);
  await expect(pointExtras.first()).toBeHidden();
  const pointToggle=page.locator("#lessonReaderContent .lesson-expandable-group").first().locator("[data-lesson-list-toggle]");
  await pointToggle.click();
  await expect(pointExtras.first()).toBeVisible();
  await expect(pointToggle).toHaveAttribute("aria-expanded","true");
  await pointToggle.click();
  await expect(pointExtras.first()).toBeHidden();
  await expect(pointToggle).toHaveAttribute("aria-expanded","false");

  const examples=page.locator("#lessonReaderContent .lesson-example");
  await expect(examples).toHaveCount(6);
  const exampleExtras=page.locator("#lessonReaderContent .lesson-example[data-expandable-extra]");
  await expect(exampleExtras).toHaveCount(3);
  await expect(exampleExtras.first()).toBeHidden();
  await page.locator("#lessonReaderContent .lesson-expandable-group").nth(1).locator("[data-lesson-list-toggle]").click();
  await expect(exampleExtras.first()).toBeVisible();
  await expect(page.locator("#lessonReaderContent .lesson-answer-options.compact").first()).toBeVisible();

  await page.locator("#lessonBack").click();
  const inProgressLesson=page.locator("#lessonCards .lesson-card").filter({hasText:/In progress|学习中|进行中/});
  await expect(inProgressLesson).toBeVisible();
  await inProgressLesson.click();
  await expect(page.locator("#lessonStartConfirmMessage")).toHaveCount(0);
  await expect(page.locator("#lessonDetailPage")).toBeVisible();
  await expect(page.locator("#lessonStatus")).not.toContainText(/One daily lesson allowance has been used|已使用一次每日课程额度/);
  expect(await page.evaluate(()=>window.__swiftDailyMock.allowanceUsage.find(row=>row.activity_type==="lesson").used_count)).toBe(1);
});


test("English permanent lesson expansion adds three aligned lessons across all difficulties", async ({ page }) => {
  await installDailyLearningMock(page,"u2-9-0-expanded-lesson-user");
  await page.goto("/");
  await page.locator("#translationSelect").selectOption("en");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect.poll(() => page.evaluate(() => window.__swiftEnglishLessonExpansionLoaded === true)).toBe(true);
  await expect(page.locator("#lessonsPage")).toBeVisible();

  await page.locator('[data-difficulty="beginner"]').click();
  await expect.poll(() => page.locator("#lessonCards .lesson-card").count()).toBe(8);
  await expect(page.locator("#lessonCards")).toContainText("Ask questions and form negative statements");

  await page.locator('[data-difficulty="intermediate"]').click();
  await expect.poll(() => page.locator("#lessonCards .lesson-card").count()).toBe(6);
  await expect(page.locator("#lessonCards")).toContainText("Use the passive voice when the action matters");

  await page.locator('[data-difficulty="advanced"]').click();
  await expect.poll(() => page.locator("#lessonCards .lesson-card").count()).toBe(6);
  await expect(page.locator("#lessonCards")).toContainText("Report statements, questions and requests accurately");

  await page.locator("#translationSelect").selectOption("zh");
  await expect(page.locator("#lessonCards")).toContainText("准确转述陈述、问题与请求");
  // Verify translated practice through the public rendered UI rather than
  // reaching into the lazy feature's private closure functions.
  await page.locator("#lessonCards .lesson-card").filter({hasText:"准确转述陈述、问题与请求"}).click();
  await page.locator('.lesson-start-confirm-dialog [data-confirm="yes"]').click();
  await expect(page.locator("#lessonDetailPage")).toBeVisible();
  await expect(page.locator("#lessonDetailPage")).toContainText("时态后移");
  await expect(page.locator("#lessonReaderContent .lesson-practice-box .lesson-question-title").first()).toContainText("选择正确的转述句");
  const firstPracticeQuestion = page.locator("#lessonReaderContent .lesson-practice-box .lesson-question").first();
  await expect(firstPracticeQuestion.locator(".lesson-answer-options label")).toHaveCount(3);
});

test("lesson highlights stay inside explanations, examples and sentence breakdowns", async ({ page }) => {
  await installDailyLearningMock(page,"scoped-topic-highlight-user");
  await page.goto("/");
  await page.locator("#translationSelect").selectOption("en");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);

  const articleLesson=page.locator("#lessonCards .lesson-card").filter({hasText:"Choose a, an or the"});
  await expect(articleLesson).toBeVisible();
  await articleLesson.click();
  await page.locator('.lesson-start-confirm-dialog [data-confirm="yes"]').click();
  await expect(page.locator("#lessonReaderContent h2")).toContainText("Choose a, an or the");
  console.log("First highlighted lesson heading", await page.locator("#lessonReaderContent h2").textContent());
  await expect.poll(()=>page.locator("#lessonReaderContent mark.lesson-topic-highlight").count()).toBeGreaterThan(0);

  const articleAudit=await page.locator("#lessonReaderContent").evaluate(root=>{
    const marks=[...root.querySelectorAll("mark.lesson-topic-highlight")];
    const allowed=".lesson-explanation-paragraph,.lesson-example,.lesson-breakdown-sentence,.lesson-breakdown > span > strong";
    return {
      texts:marks.map(mark=>mark.textContent.toLowerCase()),
      outsideAllowed:marks.filter(mark=>!mark.closest(allowed)).map(mark=>mark.textContent),
      forbidden:root.querySelectorAll("h2 mark.lesson-topic-highlight,h3 mark.lesson-topic-highlight,.page-intro mark.lesson-topic-highlight,.lesson-question mark.lesson-topic-highlight,.lesson-answer-options mark.lesson-topic-highlight,.lesson-key-point mark.lesson-topic-highlight").length
    };
  });
  expect(articleAudit.texts).toEqual(expect.arrayContaining(["a","an","the"]));
  expect(articleAudit.outsideAllowed).toEqual([]);
  expect(articleAudit.forbidden).toBe(0);

  await page.locator("#lessonBack").click();
  const nounLesson=page.locator("#lessonCards .lesson-card").filter({hasText:"Use countable and uncountable nouns"});
  await expect(nounLesson).toBeVisible();
  await nounLesson.click();
  await page.locator('.lesson-start-confirm-dialog [data-confirm="yes"]').click();
  await expect(page.locator("#lessonReaderContent h2")).toContainText("Use countable and uncountable nouns");
  console.log("Second highlighted lesson heading", await page.locator("#lessonReaderContent h2").textContent());
  await expect.poll(()=>page.locator("#lessonReaderContent mark.lesson-topic-highlight").count()).toBeGreaterThan(0);
  const nounAudit=await page.locator("#lessonReaderContent").evaluate(root=>{
    const marks=[...root.querySelectorAll("mark.lesson-topic-highlight")];
    return {
      texts:marks.map(mark=>mark.textContent.toLowerCase()),
      outsideAllowed:marks.filter(mark=>!mark.closest(".lesson-explanation-paragraph,.lesson-example,.lesson-breakdown-sentence,.lesson-breakdown > span > strong")).length,
      forbidden:root.querySelectorAll("h2 mark.lesson-topic-highlight,h3 mark.lesson-topic-highlight,.page-intro mark.lesson-topic-highlight,.lesson-question mark.lesson-topic-highlight,.lesson-answer-options mark.lesson-topic-highlight,.lesson-key-point mark.lesson-topic-highlight").length
    };
  });
  expect(nounAudit.texts).toEqual(expect.arrayContaining(["countable","uncountable"]));
  expect(nounAudit.outsideAllowed).toBe(0);
  expect(nounAudit.forbidden).toBe(0);

  await page.locator("#lessonBack").click();
  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(()=>page.evaluate(()=>window.__swiftDailyMock.tables.user_preferences[0].learning_language)).toBe("zh");
  await page.locator("#translationSelect").selectOption("en");
  await expect.poll(()=>page.evaluate(()=>window.__swiftDailyMock.tables.user_preferences[0].translation_language)).toBe("en");
  const chineseLesson=page.locator("#lessonCards .lesson-card").filter({hasText:"代词与“是”字句"});
  await expect(chineseLesson).toBeVisible();
  await chineseLesson.click();
  await page.locator('.lesson-start-confirm-dialog [data-confirm="yes"]').click();
  const breakdownPinyin=page.locator("#lessonReaderContent .lesson-breakdown-sentence .lesson-pinyin-line").first();
  await expect(breakdownPinyin).toBeVisible();
  await expect(breakdownPinyin).not.toBeEmpty();
  const chineseAudit=await page.locator("#lessonReaderContent").evaluate(root=>{
    const marks=[...root.querySelectorAll("mark.lesson-topic-highlight")];
    return {
      pinyin:root.querySelectorAll(".lesson-breakdown-sentence .lesson-pinyin-line").length,
      outsideAllowed:marks.filter(mark=>!mark.closest(".lesson-explanation-paragraph,.lesson-example,.lesson-breakdown-sentence,.lesson-breakdown > span > strong")).length,
      forbidden:root.querySelectorAll("h2 mark.lesson-topic-highlight,h3 mark.lesson-topic-highlight,.lesson-question mark.lesson-topic-highlight,.lesson-answer-options mark.lesson-topic-highlight").length
    };
  });
  expect(chineseAudit.pinyin).toBeGreaterThan(0);
  expect(chineseAudit.outsideAllowed).toBe(0);
  expect(chineseAudit.forbidden).toBe(0);
});

test("Chinese Lessons keep English support and place pinyin directly below Chinese text", async ({ page }) => {
  await installDailyLearningMock(page,"chinese-lesson-user");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock?.user?.id)).toBe("chinese-lesson-user");
  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock.tables.user_preferences[0].learning_language)).toBe("zh");
  await page.locator("#translationSelect").selectOption("en");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock.tables.user_preferences[0].translation_language)).toBe("en");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect(page.locator("#lessonLibrary")).toBeVisible();
  await expect(page.locator("#lessonsChineseUnavailable")).toBeHidden();
  await expect(page.locator("#dailyLearningPage")).toBeVisible();
  const chineseDailyTabs=page.locator("#dailyActivityGrid [data-daily-tab]");
  await expect(chineseDailyTabs).toHaveCount(4);
  const chineseTopicCard=page.locator('#dailyActivityGrid [data-activity-card="daily_topic"]');
  console.log("Chinese Daily Learning diagnostics", await page.evaluate(() => ({
    course:document.querySelector("#courseSelect")?.value,
    translation:document.querySelector("#translationSelect")?.value,
    preferences:window.__swiftDailyMock?.tables?.user_preferences,
    catalogue:window.SWIFT_CHINESE_DAILY_LEARNING ? {
      topics:window.SWIFT_CHINESE_DAILY_LEARNING.topics?.length,
      applications:window.SWIFT_CHINESE_DAILY_LEARNING.applications?.length,
      discovery:window.SWIFT_CHINESE_DAILY_LEARNING.discovery?.length,
      firstTopic:window.SWIFT_CHINESE_DAILY_LEARNING.topics?.[0]?.title
    } : null,
    status:document.querySelector("#dailyLearningStatus")?.textContent,
    grid:document.querySelector("#dailyActivityGrid")?.innerText,
    gridHtml:document.querySelector("#dailyActivityGrid")?.innerHTML.slice(0,1400)
  })));
  const selectedChineseTopic = await page.evaluate(() => {
    const card=document.querySelector('#dailyActivityGrid [data-activity-card="daily_topic"]');
    return (window.SWIFT_CHINESE_DAILY_LEARNING?.topics||[]).find(item=>card?.innerText.includes(item.title)||card?.innerText.includes(item.titleEn||""))||null;
  });
  expect(selectedChineseTopic).toBeTruthy();
  await page.evaluate(() => {
    window.__dailyDrawerTransitions = [];
    document.addEventListener("transitionrun", event => {
      if (event.target.matches?.(".daily-activity-modal")) window.__dailyDrawerTransitions.push(event.propertyName);
    });
  });
  await chineseTopicCard.locator("[data-start-daily]").click();
  await expect(page.locator("#dailyActivityReader")).toBeVisible();
  await expect(page.locator("#dailyActivityReader")).toHaveClass(/open/);
  console.log("Daily drawer computed motion", await page.evaluate(() => {
    const panel=document.querySelector("#dailyActivityReader .daily-activity-modal");
    const style=panel ? getComputedStyle(panel) : null;
    return { reducedMotion:matchMedia("(prefers-reduced-motion: reduce)").matches,
      rootClass:document.querySelector("#dailyActivityReader")?.className,
      panelClass:panel?.className, transform:style?.transform, transition:style?.transition,
      animations:panel?.getAnimations().map(animation=>({playState:animation.playState,property:animation.transitionProperty})) || [] };
  }));
  await expect.poll(() => page.evaluate(() => window.__dailyDrawerTransitions.includes("transform"))).toBe(true);
  await expect(page.locator("#dailyActivityReader")).toContainText(selectedChineseTopic.titleEn || selectedChineseTopic.title);
  await expect(page.locator("#dailyActivityReader")).toContainText(selectedChineseTopic.body);
  await expect(page.locator("#dailyActivityReader .daily-pinyin-line").first()).toBeVisible();
  await expect(page.locator("#dailyActivityReader")).toContainText(selectedChineseTopic.en);
  await page.locator("#dailyActivityReader [data-abandon-daily]").click();
  await expect.poll(() => page.evaluate(() => window.__dailyDrawerTransitions.filter(property => property==="transform").length >= 2)).toBe(true);
  await expect(page.locator("#dailyActivityReader")).toBeHidden();
  await page.locator('#dailyActivityGrid [data-daily-tab="daily_application"]').click();
  const chineseApplicationCard=page.locator('#dailyActivityGrid [data-activity-card="daily_application"]');
  await chineseApplicationCard.locator("[data-start-daily]").click();
  await expect(page.locator("#dailyActivityReader .daily-question").first()).toBeVisible();
  expect(await page.locator("#dailyActivityReader .daily-question").count()).toBeGreaterThan(0);
  await expect(page.locator("#dailyActivityReader .daily-pinyin-line").first()).toBeVisible();
  await expect(page.locator("#dailyActivityReader .daily-translation-line").first()).toBeVisible();
  await page.locator("#dailyActivityReader [data-abandon-daily]").click();
  await expect(page.locator("#dailyActivityReader")).toBeHidden();
  await expect(page.locator("#lessonCards .lesson-card")).toHaveCount(7);
  await page.locator('[data-difficulty="intermediate"]').click();
  await expect(page.locator("#lessonCards .lesson-card")).toHaveCount(5);
  await page.locator('[data-difficulty="advanced"]').click();
  await expect(page.locator("#lessonCards .lesson-card")).toHaveCount(5);
  await page.locator('[data-difficulty="beginner"]').click();
  await expect(page.locator("#lessonCards .lesson-card")).toHaveCount(7);

  const card=page.locator("#lessonCards .lesson-card").first();
  await expect(card.locator("h3 .lesson-chinese-line")).toHaveText("拼音基础与四声");
  await expect(card.locator("h3 .lesson-pinyin-line")).toHaveText("pīn yīn jī chǔ yǔ sì shēng");
  await expect(card.locator("h3 .lesson-english-line")).toContainText("Pinyin foundations");

  await card.click();
  await expect(page.locator("#lessonStartConfirmMessage")).toHaveText("Selecting this lesson will consume one daily lessons allowance, are you sure?");
  await page.locator('.lesson-start-confirm-dialog [data-confirm="yes"]').click();
  await expect(page.locator("#lessonDetailPage")).toBeVisible();
  const title=page.locator("#lessonReaderContent h2");
  await expect(title.locator(".lesson-chinese-line")).toHaveText("拼音基础与四声");
  await expect(title.locator(".lesson-pinyin-line")).toHaveText("pīn yīn jī chǔ yǔ sì shēng");
  await expect(title.locator(".lesson-english-line")).toContainText("Pinyin foundations");

  const layout=await title.locator(".lesson-bilingual-block").evaluate(node=>{
    const chinese=node.querySelector(".lesson-chinese-line").getBoundingClientRect();
    const pinyin=node.querySelector(".lesson-pinyin-line").getBoundingClientRect();
    const english=node.querySelector(".lesson-english-line").getBoundingClientRect();
    return {chineseBottom:chinese.bottom,pinyinTop:pinyin.top,pinyinBottom:pinyin.bottom,englishTop:english.top,pinyinDisplay:getComputedStyle(node.querySelector(".lesson-pinyin-line")).display};
  });
  expect(layout.pinyinDisplay).toBe("block");
  expect(layout.pinyinTop).toBeGreaterThanOrEqual(layout.chineseBottom-1);
  expect(layout.englishTop).toBeGreaterThanOrEqual(layout.pinyinBottom-1);

  await page.locator("#translationSelect").selectOption("zh");
  await expect(page.locator("#lessonReaderContent .lesson-english-line")).toHaveCount(0);
  await expect(page.locator("#lessonReaderContent .lesson-selected-translation")).toHaveCount(0);
  await expect(title.locator(".lesson-chinese-line")).toHaveText("拼音基础与四声");
  await expect(page.locator("#lessonReaderContent .lesson-question-title .lesson-chinese-line").first()).toBeVisible();
  await expect(page.locator("#lessonReaderContent .lesson-question-title .lesson-pinyin-line").first()).toBeVisible();
  await expect(page.locator("#lessonReaderContent .lesson-practice-box h3").first()).toHaveText("练习");
  await expect(page.locator("#lessonReaderContent .check-lesson-answer").first()).toHaveText("检查答案");

  // Confirm pinyin remains directly below Chinese text on desktop and mobile,
  // while every English-support line is removed in Chinese translation mode.
  const assertChineseOnlyBlocksStacked = async () => {
    const layouts = await page.locator("#lessonReaderContent .lesson-bilingual-block").evaluateAll(nodes =>
      nodes.map(node => {
        const chinese=node.querySelector(".lesson-chinese-line");
        const pinyin=node.querySelector(".lesson-pinyin-line");
        if(!chinese||!pinyin||!node.getClientRects().length)return null;
        const c=chinese.getBoundingClientRect();
        const p=pinyin.getBoundingClientRect();
        return {chineseBottom:c.bottom,pinyinTop:p.top,hasEnglish:!!node.querySelector(".lesson-english-line")};
      }).filter(Boolean)
    );
    expect(layouts.length).toBeGreaterThan(0);
    for(const item of layouts){
      expect(item.hasEnglish).toBe(false);
      expect(item.pinyinTop).toBeGreaterThanOrEqual(item.chineseBottom-1);
    }
  };
  await assertChineseOnlyBlocksStacked();
  await page.setViewportSize({width:390,height:844});
  await assertChineseOnlyBlocksStacked();
});


test("Chinese course completion stores progress separately from English", async ({ page }) => {
  const userId = "chinese-progress-isolation-user";
  await installDailyLearningMock(page, userId);
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock?.user?.id)).toBe(userId);
  await page.locator("#courseSelect").selectOption("zh");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.locator("#lessonCards .lesson-card").first().click();
  const lessonStartPrompt=page.locator(".lesson-start-confirm-backdrop");
  await expect(lessonStartPrompt).toBeVisible();
  await lessonStartPrompt.locator('[data-confirm="yes"]').click();
  await expect(page.locator("#lessonDetailPage")).toBeVisible();
  // Insert the English row after the mock has returned the newly inserted zh row.
  await page.evaluate(id => {
    window.__swiftDailyMock.tables.lesson_progress.push({
      user_id:id, learning_language:"en", difficulty:"beginner",
      lesson_id:"zh-b-pinyin-foundations", status:"in_progress",
      started_at:new Date().toISOString(), completed_at:null, updated_at:new Date().toISOString()
    });
  }, userId);
  const answers = await page.evaluate(() => {
    const item = window.SWIFT_CHINESE_LESSONS.beginner.find(x => x.id === "zh-b-pinyin-foundations");
    return item.practices.map(q => ({zh:q.options[q.answer].zh,pinyin:q.options[q.answer].pinyin}));
  });
  for (let i=0; i<answers.length; i++) {
    const question = page.locator(".lesson-question").nth(i);
    const labels = question.locator("label");
    let index = -1;
    for (let j=0; j<await labels.count(); j++) {
      const value = (await labels.nth(j).locator(".lesson-chinese-line").textContent())?.trim();
      const pinyin = (await labels.nth(j).locator(".lesson-pinyin-line").textContent())?.trim();
      if (value === answers[i].zh && pinyin === answers[i].pinyin) { index = j; break; }
    }
    expect(index).toBeGreaterThanOrEqual(0);
    await labels.nth(index).locator("input").check();
    await question.locator(".check-lesson-answer").click();
    if (i === answers.length - 1) {
      // Successful completion re-renders the reader, so the final feedback node is replaced.
      await expect(page.locator("#lessonFinishNote")).toContainText(/Lesson completed|本课已完成/);
    } else {
      await expect(question.locator(".lesson-question-feedback")).toContainText(/Correct|正确/);
    }
  }
  await expect(page.locator("#lessonFinishNote")).toContainText(/Lesson completed|本课已完成/);
  const rows = await page.evaluate(id => window.__swiftDailyMock.tables.lesson_progress
    .filter(row => row.user_id === id && row.lesson_id === "zh-b-pinyin-foundations")
    .map(row => [row.learning_language,row.status])
    .sort((a,b) => a[0].localeCompare(b[0])), userId);
  expect(rows).toEqual([["en","in_progress"],["zh","completed"]]);
});

test("exhausted lesson allowance blocks new lessons but preserves completed lesson review", async ({ page }) => {
  await installDailyLearningMock(page,"lesson-limit-user","free");
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock?.user?.id)).toBe("lesson-limit-user");
  await page.evaluate(() => {
    const state = window.__swiftDailyMock;
    state.allowanceUsage.find(row => row.activity_type === "lesson").used_count = 5;
    state.tables.lesson_progress = [{
      user_id:"lesson-limit-user",learning_language:"en",difficulty:"beginner",lesson_id:"b-sentence",status:"completed",
      started_at:new Date().toISOString(),completed_at:new Date().toISOString(),updated_at:new Date().toISOString()
    }];
  });
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#lessonAllowanceCount")).toHaveText("0 / 5");
  const completed = page.locator("#lessonCards .lesson-card").nth(0);
  const notStarted = page.locator("#lessonCards .lesson-card").nth(1);
  await expect(completed).toBeEnabled();
  await expect(notStarted).toBeDisabled();
  await completed.click();
  await expect(page.locator("#lessonStartConfirmMessage")).toHaveCount(0);
  await expect(page.locator("#lessonReader")).toBeVisible();
  await expect(page.locator("#lessonStatus")).toContainText("已完成课程已重新打开，可免费复习。");
  expect(await page.evaluate(()=>window.__swiftDailyMock.allowanceUsage.find(row=>row.activity_type==="lesson").used_count)).toBe(5);
});

test("Free lesson allowance is charged on first confirmed start and blocks the next selection", async ({ page }) => {
  await installDailyLearningMock(page, "lesson-start-limit-user", "free");
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock?.user?.id)).toBe("lesson-start-limit-user");
  await page.evaluate(() => {
    window.__swiftDailyMock.allowanceUsage.find(row => row.activity_type === "lesson").used_count = 4;
  });
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  const firstLesson=page.locator("#lessonCards .lesson-card").first();
  await expect(firstLesson).toBeVisible();
  await firstLesson.click();
  await expect(page.locator("#lessonStartConfirmMessage")).toBeVisible();
  await page.locator('.lesson-start-confirm-dialog [data-confirm="yes"]').click();
  await expect(page.locator("#lessonDetailPage")).toBeVisible();
  expect(await page.evaluate(()=>window.__swiftDailyMock.allowanceUsage.find(row=>row.activity_type==="lesson").used_count)).toBe(5);
  await page.locator("#lessonBack").click();
  await expect.poll(()=>page.locator("#lessonCards .lesson-card[disabled]").count()).toBeGreaterThan(0);
  const started=page.locator("#lessonCards .lesson-card").filter({hasText:/In progress|学习中/});
  await started.click();
  await expect(page.locator("#lessonStartConfirmMessage")).toHaveCount(0);
  expect(await page.evaluate(()=>window.__swiftDailyMock.allowanceUsage.find(row=>row.activity_type==="lesson").used_count)).toBe(5);
});

test("Premium lesson allowance blocks new lessons after fifteen first starts but keeps reviews free", async ({ page }) => {
  await installDailyLearningMock(page,"premium-lesson-limit-user","premium");
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock?.user?.id)).toBe("premium-lesson-limit-user");
  await page.evaluate(() => {
    const state = window.__swiftDailyMock;
    state.allowanceUsage.find(row => row.activity_type === "lesson").used_count = 15;
    state.tables.lesson_progress = [{
      user_id:"premium-lesson-limit-user",learning_language:"en",difficulty:"beginner",lesson_id:"b-sentence",status:"completed",
      started_at:new Date().toISOString(),completed_at:new Date().toISOString(),updated_at:new Date().toISOString()
    }];
  });
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#lessonAllowanceCount")).toHaveText("0 / 15");
  await expect(page.locator("#lessonCards .lesson-card").nth(0)).toBeEnabled();
  await expect(page.locator("#lessonCards .lesson-card").nth(1)).toBeDisabled();
});

test("signed-out Lessons shows a sign-in panel and hides progress-bearing content", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-page="daily-learning"]')).toHaveCount(0);
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect(page.locator("#lessonsSignedOut")).toBeVisible();
  await expect(page.locator("#lessonsSignIn")).toBeVisible();
  await expect(page.locator("#dailyLearningPage")).toBeHidden();
  await expect(page.locator("#lessonLibrary")).toBeHidden();
  await expect(page.locator(".difficulty-tabs")).toBeHidden();
  await expect(page.locator("#lessonDetailPage")).toBeHidden();

  await page.locator("#lessonsSignIn").click();
  await expect(page.locator("#accountDialog")).toHaveClass(/open/);
});

test("signed-out Dashboard route safely redirects to Dictionary", async ({ page }) => {
  await page.goto("/#profile");
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  await expect(page.locator("#profilePage")).toBeHidden();
});

test("signed-in Daily Topic completes through the server RPC without answer-level data", async ({ page }) => {
  await installDailyLearningMock(page);
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#dailyLearningPage")).toBeVisible();
  await page.locator('[data-daily-tab="daily_topic"]').click();
  const start = page.locator('#dailyActivityGrid [data-start-daily="daily_topic"]');
  await expect(start).toBeEnabled();
  await page.evaluate(() => window.installSwiftAllowanceNotifications?.());
  await start.click();
  const reader=page.locator("#dailyActivityReader");
  await expect(reader).toBeVisible();
  await expect(reader.locator(".daily-activity-modal")).toBeVisible();
  await expect(reader).toHaveClass(/open/);
  const drawerMotion=await reader.locator(".daily-activity-modal").evaluate(el=>{
    const style=getComputedStyle(el);
    return {transition:style.transitionProperty,duration:style.transitionDuration,transform:style.transform};
  });
  expect(drawerMotion.transition).toContain("transform");
  expect(parseFloat(drawerMotion.duration)).toBeGreaterThan(0);
  await expect.poll(()=>reader.locator(".daily-activity-modal").evaluate(el=>getComputedStyle(el).transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
  await expect(reader.locator(".daily-drawer-actions")).toBeVisible();
  await expect(reader.locator("h2").first()).not.toBeEmpty();
  expect(await reader.evaluate(el=>el.parentElement===document.body)).toBeTruthy();
  await page.locator("#dailyActivityReader [data-complete-daily]").click();
  await expect(page.locator("#dailyActivityReader")).toBeHidden();
  await expect(page.locator("#swiftDictionaryToast")).toContainText("主题学习额度");

  const dailyRpcNames = () => page.evaluate(() => window.__swiftDailyMock.rpcCalls
    .filter(call => ["start_daily_activity_session","complete_daily_activity_session"].includes(call.name))
    .map(call => call.name));
  await expect.poll(dailyRpcNames).toEqual(["start_daily_activity_session","complete_daily_activity_session"]);
  const calls = await page.evaluate(() => window.__swiftDailyMock.rpcCalls
    .filter(call => ["start_daily_activity_session","complete_daily_activity_session"].includes(call.name)));
  expect(calls[0].args.p_activity_type).toBe("daily_topic");
  expect(calls[1].args).toEqual({
    p_session_id: "daily-session-1",
    p_correct_count: null,
    p_question_count: null
  });
  expect(JSON.stringify(calls)).not.toMatch(/selectedAnswer|answerIndex|questionAnswer/i);
  const topicCards = page.locator('#dailyActivityGrid [data-activity-card="daily_topic"]');
  await expect(topicCards).toHaveCount(1);
  await expect(page.locator("#dailyActivityPanel .daily-activity-heading h3")).toHaveText(/^(Daily Topic|每日主题)$/);
  await expect(page.locator("#dailyActivityPanel .daily-activity-allowance")).toBeVisible();
  await expect(page.locator("#dailyActivityPanel .daily-activity-allowance-top strong")).toContainText("0 / 1");
  await expect(page.locator("#dailyActivityPanel .daily-activity-status")).toHaveCount(0);
  await expect(topicCards.first()).toContainText("已完成 · 可免费重温");
  await expect(topicCards.first().locator("[data-start-daily]")).toBeEnabled();

  // Reviewing the completed item reopens the saved content without charging again.
  await topicCards.first().locator("[data-start-daily]").click();
  await expect(page.locator("#dailyActivityReader")).toBeVisible();
  await expect(page.locator("#dailyActivityReader")).toContainText("已完成 · 可免费重温");
  await expect(page.locator("#dailyActivityReader [data-complete-daily]")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock.allowanceUsage.find(row => row.activity_type === "daily_topic").used_count)).toBe(1);
});

test("Daily Application renders nested localized question and option objects as text, not object coercions", async ({ page }) => {
  await installDailyLearningMock(page,"daily-object-question-user","free","en","ms");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.evaluate(() => {
    const packageContent=window.SWIFT_CONTENT_PACKAGES?.get("en")?.dailyLearning;
    const applications=packageContent?.applications || window.SWIFT_DAILY_LEARNING_CONTENT?.en?.applications || [];
    if (packageContent && applications.length === 0) {
      applications.push({
        id:"daily-object-question-fixture",topicId:"daily-object-question-fixture",difficulty:"beginner",
        title:"Nested localization fixture",
        questions:[{q:"Fixture question",options:["First","Second"],answer:0,explanation:"Fixture explanation"}]
      });
    }
    for (const application of applications) {
      for (const question of application.questions || []) {
        question.q={
          en:"Object prompt for " + application.id + ": what is the safest next step?",
          ms:"Apakah langkah seterusnya yang paling selamat?",
          zh:"接下来最安全的步骤是什么？"
        };
        question.options=(question.options||[]).map((option,index)=>{
          const en=typeof option==="string"?option:(typeof option.en==="string"?option.en:typeof option.text==="string"?option.text:typeof option.text?.en==="string"?option.text.en:typeof option.value==="string"?option.value:"Option "+(index+1));
          return {
            en,
            ms:"Pilihan Bahasa Melayu " + (index+1),
            zh:"中文选项 " + (index+1),
            text:{
              en,
              ms:"Pilihan Bahasa Melayu " + (index+1),
              zh:"中文选项 " + (index+1)
            }
          };
        });
      }
    }
  });
  await page.locator('[data-daily-tab="daily_application"]').click();
  await page.locator('#dailyActivityGrid [data-start-daily="daily_application"]').click();
  const questions=page.locator("#dailyActivityReader #dailyQuestions");
  await expect(questions.locator(".daily-question").first()).toBeVisible();
  const rendered=await questions.innerText();
  expect(rendered).toContain("Object prompt for");
  expect(rendered).toContain("Pilihan Bahasa Melayu");
  expect(rendered).not.toContain("[object Object]");
});

test("signed-in Daily Application submits only aggregate first-try results", async ({ page }) => {
  await installDailyLearningMock(page, "daily-user-b");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.locator('[data-daily-tab="daily_application"]').click();
  const start = page.locator('#dailyActivityGrid [data-start-daily="daily_application"]');
  await expect(start).toBeEnabled();
  await start.click();
  await expect(page.locator("#dailyActivityReader #dailyQuestions .daily-question").first()).toBeVisible();

  const examples = page.locator("#dailyActivityReader .daily-examples-box li");
  await expect(examples).toHaveCount(2);
  const exampleTexts = await examples.allTextContents();
  const questionPrompts = await page.locator("#dailyActivityReader #dailyQuestions .daily-question strong").allTextContents();
  expect(exampleTexts.every(text => !text.trim().endsWith("?"))).toBeTruthy();
  expect(exampleTexts.some(example => questionPrompts.includes(example))).toBeFalsy();

  const questions = page.locator("#dailyActivityReader #dailyQuestions .daily-question");
  const count = await questions.count();
  expect(count).toBeGreaterThan(0);

  // Try the first option first. If it is wrong, keep trying until the UI accepts
  // a correct option; the first-try score must remain unchanged.
  let firstTryCorrect = 0;
  for (let i = 0; i < count; i += 1) {
    const question = questions.nth(i);
    const options = question.locator('input[type="radio"]');
    const optionCount = await options.count();
    await options.nth(0).check();
  }
  await page.locator("#dailyActivityReader [data-check-daily]").click();
  for (let i = 0; i < count; i += 1) {
    const question = questions.nth(i);
    let feedback = await question.locator(".daily-question-feedback").textContent();
    if (feedback.includes("Correct.") || feedback.includes("正确。")) {
      firstTryCorrect += 1;
      continue;
    }
    const options = question.locator('input[type="radio"]');
    const optionCount = await options.count();
    let solved = false;
    for (let option = 1; option < optionCount; option += 1) {
      await options.nth(option).check();
      await page.locator("#dailyActivityReader [data-check-daily]").click();
      feedback = await question.locator(".daily-question-feedback").textContent();
      if (feedback.includes("Correct.") || feedback.includes("正确。")) { solved = true; break; }
    }
    expect(solved).toBeTruthy();
  }

  const complete = page.locator("#dailyActivityReader [data-complete-daily]");
  await expect(complete).toBeVisible();
  await complete.click();
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock.rpcCalls.filter(call => call.name === "complete_daily_activity_session").length)).toBe(1);

  const result = await page.evaluate(() => {
    const call = window.__swiftDailyMock.rpcCalls.find(item => item.name === "complete_daily_activity_session");
    return { args: call.args, session: window.__swiftDailyMock.sessions[0] };
  });
  expect(result.args.p_correct_count).toBe(firstTryCorrect);
  expect(result.args.p_question_count).toBe(count);
  expect(Object.keys(result.args).sort()).toEqual(["p_correct_count","p_question_count","p_session_id"]);
  expect(result.session.status).toBe("completed");
});

async function installMockSupabase(page, initialUser = null) {
  await page.unroute("**/supabase-config.js");
  await page.route("**/supabase-config.js", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: `window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "test-publishable-key" };
window.__SWIFT_TEST_INITIAL_USER = ${JSON.stringify(initialUser)};`
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: `(() => {
      const state = {
        user: null,
        initialized: false,
        listeners: [],
        oauthCalls: [],
        tables: {
          profiles: [],
          user_age_verifications: [],
          user_preferences: [],
          saved_words: [],
          user_entitlements: [],
          learning_plan_limits: [],
          lesson_progress: [],
          learning_activity_log: [],
          lesson_practice_results: [],
          daily_activity_sessions: [],
          learning_page_introduction_preferences: []
        },
        ensureUserRows(user) {
          if (!user) return;
          if (!this.tables.profiles.some(row => row.user_id === user.id)) {
            this.tables.profiles.push({ user_id:user.id, display_name:"Test Learner", avatar_icon:"📘", saved_words:[] });
          }
          if (!this.tables.user_age_verifications.some(row => row.user_id === user.id)) {
            this.tables.user_age_verifications.push({ user_id:user.id, confirmed_16_plus:true, policy_version:"2026-11-29-v1" });
          }
          if (!this.tables.user_preferences.some(row => row.user_id === user.id)) {
            this.tables.user_preferences.push({
              user_id:user.id, learning_language:"en", translation_language:"zh",
              timezone:"Asia/Kuala_Lumpur", saved_words:[],
              daily_topic_enabled:true, daily_application_enabled:true,
              daily_discovery_enabled:true, daily_revision_enabled:true
            });
          }
          if (!this.tables.user_entitlements.some(row => row.user_id === user.id)) {
            this.tables.user_entitlements.push({ user_id:user.id, plan_code:"free", status:"active", valid_from:null, valid_until:null });
          }
        },
        setUser(user) {
          this.user = user;
          this.ensureUserRows(user);
          const session = user ? { user } : null;
          this.listeners.forEach(listener => listener(user ? "SIGNED_IN" : "SIGNED_OUT", session));
        }
      };
      function query(table) {
        const filters = [];
        const rows = () => Array.isArray(state.tables[table]) ? state.tables[table] : [];
        const matches = row => filters.every(([column,value]) => row[column] === value);
        const q = {
          select() { return q; },
          eq(column,value) { filters.push([column,value]); return q; },
          neq() { return q; },
          gte() { return q; }, gt() { return q; }, lte() { return q; }, lt() { return q; },
          order() { return q; }, limit() { return q; }, insert() { return q; },
          update() { return q; }, delete() { return q; },
          upsert(payload) {
            const incoming=Array.isArray(payload)?payload:[payload];
            for(const row of incoming){
              const existing=rows().find(item=>item.user_id===row.user_id&&item.page_key===row.page_key);
              if(existing)Object.assign(existing,row);else rows().push({...row});
            }
            return Promise.resolve({ data: incoming, error: null });
          },
          maybeSingle() { return Promise.resolve({ data: rows().find(matches) || null, error: null }); },
          single() { return Promise.resolve({ data: rows().find(matches) || null, error: null }); },
          then(resolve, reject) {
            const data = rows().filter(matches);
            return Promise.resolve({ data, error: null, count: data.length }).then(resolve, reject);
          }
        };
        return q;
      }
      const client = {
        auth: {
          async getSession() { if (!state.initialized) { state.user = window.__SWIFT_TEST_INITIAL_USER || null; state.ensureUserRows(state.user); state.initialized = true; } return { data: { session: state.user ? { user: state.user } : null }, error: null }; },
          onAuthStateChange(callback) { state.listeners.push(callback); return { data: { subscription: { unsubscribe() {} } } }; },
          async signInWithOAuth(options) { state.oauthCalls.push(options); return { data: {}, error: null }; },
          async signOut() { state.setUser(null); return { error: null }; }
        },
        from(table) { return query(table); },
        channel(name, options) {
          const channel = { name, options, handlers: [], on(type, filter, callback) { this.handlers.push({ type, filter, callback }); return this; }, subscribe(callback) { callback?.("SUBSCRIBED"); return this; } };
          return channel;
        },
        removeChannel(channel) { channel.removed = true; return Promise.resolve("ok"); },
        async rpc() { return { data: false, error: null }; }
      };
      window.__swiftTestAuth = state;
      window.supabase = { createClient() { return client; } };
    })();`
  }));
}

async function installDailyLearningMock(page, userId = "daily-user-a", plan = "free", learningLanguage = "en", translationLanguage = "zh") {
  await page.unroute("**/supabase-config.js");
  await page.route("**/supabase-config.js", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: `window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "test-publishable-key" };
window.__SWIFT_TEST_INITIAL_USER = { id: ${JSON.stringify(userId)}, email: ${JSON.stringify(userId + "@example.test")} };`
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: `(() => {
      const state = {
        user: null,
        legacySchema: false,
        listeners: [],
        rpcCalls: [],
        sessions: [],
        allowanceDay: null,
        allowanceUsage: [
          { activity_type: "lesson", used_count: 0 },
          { activity_type: "daily_topic", used_count: 0 },
          { activity_type: "daily_application", used_count: 0 },
          { activity_type: "daily_discovery", used_count: 0 },
          { activity_type: "daily_revision", used_count: 0 }
        ],
        tables: {
          profiles: [],
          user_age_verifications: [{ user_id: ${JSON.stringify(userId)}, confirmed_16_plus: true, policy_version: "2026-11-29-v1" }],
          saved_words: [],
          user_preferences: [{
            user_id: ${JSON.stringify(userId)},
            timezone: "Asia/Kuala_Lumpur",
            learning_language: ${JSON.stringify(learningLanguage)},
            translation_language: ${JSON.stringify(translationLanguage)},
            daily_topic_enabled: true,
            daily_application_enabled: true,
            daily_discovery_enabled: true,
            daily_revision_enabled: true
          }],
          user_entitlements: [{ user_id: ${JSON.stringify(userId)}, plan_code: ${JSON.stringify(plan)}, status: "active", valid_from: null, valid_until: null }],
          learning_plan_limits: [{ plan_code: ${JSON.stringify(plan)}, activity_type:"lesson", daily_limit:${JSON.stringify(plan)} === "premium" ? 15 : 5, is_enabled:true }, ...["daily_topic","daily_application","daily_discovery","daily_revision"].map(activity_type => ({ plan_code: ${JSON.stringify(plan)}, activity_type, daily_limit: ${JSON.stringify(plan)} === "premium" ? 3 : 1, is_enabled: true }))],
          lesson_progress: [],
          learning_activity_log: [],
          lesson_practice_results: [],
          daily_activity_sessions: []
        },
        setUser(user) {
          this.user = user;
          this.listeners.forEach(listener => listener(user ? "SIGNED_IN" : "SIGNED_OUT", user ? { user } : null));
        }
      };
      function rowsFor(table, filters) {
        let rows = state.tables[table] || [];
        if (!Array.isArray(rows)) rows = [rows];
        return rows.filter(row => Object.entries(filters).every(([key, rule]) => {
          const value = row[key];
          if (rule.op === "eq") return value === rule.value;
          if (rule.op === "in") return rule.value.includes(value);
          if (rule.op === "gte") return value >= rule.value;
          if (rule.op === "lt") return value < rule.value;
          return true;
        }));
      }
      function query(table) {
        const filters = {};
        let selectError = null;
        let operation = "select";
        let writeValues = null;
        let conflictColumns = null;
        let ignoreDuplicates = false;
        const q = {
          insert(values) {
            // Preserve immediate INSERT behavior while mirroring the server's
            // first-start lesson allowance trigger in browser regression tests.
            const rows = state.tables[table] || (state.tables[table] = []);
            const inserted = (Array.isArray(values) ? values : [values]).map(value=>({...value,...(table==="lesson_progress"?{learning_language:value.learning_language||"en"}:{})}));
            if(table==="lesson_progress"){
              const usage=state.allowanceUsage.find(row=>row.activity_type==="lesson");
              const limit=state.tables.learning_plan_limits.find(row=>row.plan_code===${JSON.stringify(plan)}&&row.activity_type==="lesson");
              const duplicate=inserted.some(value=>rows.some(row=>row.user_id===value.user_id
                && row.learning_language===value.learning_language && row.difficulty===value.difficulty && row.lesson_id===value.lesson_id));
              if(duplicate){
                selectError={code:"23505",message:"duplicate key value violates unique constraint"};
                return q;
              }
              if(!usage||!limit||usage.used_count+inserted.length>limit.daily_limit){
                selectError={code:"P0001",message:"Daily lesson start limit reached"};
                return q;
              }
              rows.push(...inserted);
              usage.used_count+=inserted.length;
              for(const row of inserted)state.tables.learning_activity_log.push({
                user_id:row.user_id,activity_type:"lesson",language_code:row.learning_language,event_type:"started",created_at:new Date().toISOString()
              });
            }else rows.push(...inserted);
            return q;
          },
          select(columns) {
            const selected = String(columns || "");
            if (state.legacySchema && table === "user_preferences" && selected.includes("allowance_timezone")) {
              selectError = { code:"PGRST204", message:"Could not find the allowance_timezone column in the user_preferences schema cache" };
            } else if (state.legacySchema && table === "learning_activity_log" && selected.includes("event_type")) {
              selectError = { code:"42703", message:"column learning_activity_log.event_type does not exist" };
            } else if (state.legacySchema && table === "daily_activity_sessions") {
              selectError = { code:"PGRST205", message:"Could not find the daily_activity_sessions table in the schema cache" };
            }
            return q;
          },
          eq(key, value) { filters[key] = { op: "eq", value }; return q; },
          in(key, value) { filters[key] = { op: "in", value }; return q; },
          gte(key, value) { filters[key] = { op: "gte", value }; return q; },
          lt(key, value) { filters[key] = { op: "lt", value }; return q; },
          order() { return q; },
          limit() { return q; },
          upsert(values, options) {
            operation = "upsert";
            writeValues = values;
            conflictColumns = options?.onConflict ? options.onConflict.split(",") : null;
            ignoreDuplicates = !!options?.ignoreDuplicates;
            return q;
          },
          delete() { operation = "delete"; return q; },
          maybeSingle() { return Promise.resolve({ data: selectError ? null : (rowsFor(table, filters)[0] || null), error: selectError }); },
          single() { return Promise.resolve({ data: selectError ? null : (rowsFor(table, filters)[0] || null), error: selectError }); },
          then(resolve, reject) {
            if (selectError) return Promise.resolve({ data:null, error:selectError }).then(resolve,reject);
            const rows = state.tables[table] || (state.tables[table] = []);
            if (operation === "upsert") {
              const values = Array.isArray(writeValues) ? writeValues : [writeValues];
              for (const value of values) {
                const keys = conflictColumns || Object.keys(value);
                const existing = rows.find(row => keys.every(key => row[key] === value[key]));
                if (existing) { if (!ignoreDuplicates) Object.assign(existing,value); }
                else rows.push({ ...value });
              }
              return Promise.resolve({ data:null, error:null }).then(resolve,reject);
            }
            if (operation === "delete") {
              const removed = rowsFor(table,filters);
              state.tables[table] = rows.filter(row => !removed.includes(row));
              return Promise.resolve({ data:removed, error:null }).then(resolve,reject);
            }
            if (operation === "insert") {
              rows.push(...(Array.isArray(writeValues) ? writeValues : [writeValues]));
              return Promise.resolve({ data:null, error:null }).then(resolve,reject);
            }
            return Promise.resolve({ data:rowsFor(table,filters), error:null }).then(resolve,reject);
          }
        };
        return q;
      }
      const client = {
        auth: {
          async getSession() { state.user = window.__SWIFT_TEST_INITIAL_USER || null; return { data: { session: state.user ? { user: state.user } : null }, error: null }; },
          onAuthStateChange(callback) { state.listeners.push(callback); return { data: { subscription: { unsubscribe() {} } } }; },
          async signInWithOAuth() { return { data: {}, error: null }; },
          async signOut() { state.setUser(null); return { error: null }; }
        },
        from(table) { return query(table); },
        channel(name, options) {
          const channel = { name, options, handlers: [], on(type, filter, callback) { this.handlers.push({ type, filter, callback }); return this; }, subscribe(callback) { callback?.("SUBSCRIBED"); return this; } };
          return channel;
        },
        removeChannel(channel) { channel.removed = true; return Promise.resolve("ok"); },
        async rpc(name, args) {
          state.rpcCalls.push({ name, args: structuredClone(args) });
          if (name === "get_my_learning_allowance_usage") {
            if (state.legacySchema) return { data:null, error:{ code:"PGRST202", message:"Could not find the get_my_learning_allowance_usage function in the schema cache" } };
            const localDay=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kuala_Lumpur",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
            if(state.allowanceDay!==localDay){state.allowanceDay=localDay;state.allowanceUsage.forEach(row=>{row.used_count=0;});}
            return { data: state.allowanceUsage, error: null };
          }
          if (name === "is_personal_learning_test_access") return { data: false, error: null };
          if (name === "complete_permanent_lesson" || name === "complete_permanent_lesson_for_language") {
            const learningLanguage = name === "complete_permanent_lesson" ? "en" : args.p_learning_language;
            const progress = state.tables.lesson_progress.find(row => row.user_id === state.user.id && row.learning_language === learningLanguage && row.difficulty === args.p_difficulty && row.lesson_id === args.p_lesson_id);
            if (progress) Object.assign(progress,{status:"completed",completed_at:new Date().toISOString(),updated_at:new Date().toISOString()});
            state.tables.learning_activity_log.push({user_id:state.user.id,activity_type:"lesson",event_type:"completed",language_code:learningLanguage,created_at:new Date().toISOString()});
            return { data:progress||{learning_language:learningLanguage,status:"completed"}, error:null };
          }
          if (name === "record_completed_lesson_practice_result_for_language") return { data:true, error:null };
          if (name === "start_daily_activity_session") {
            const completed = state.sessions.find(row => row.activity_type === args.p_activity_type && row.content_id === args.p_content_id && row.status === "completed");
            if (completed) return { data: completed, error: null };
            const existing = state.sessions.find(row => row.activity_type === args.p_activity_type && row.status === "in_progress");
            if (existing) return { data: existing, error: null };
            const limit = state.tables.learning_plan_limits.find(row => row.plan_code === ${JSON.stringify(plan)} && row.activity_type === args.p_activity_type);
            const used = state.allowanceUsage.find(row => row.activity_type === args.p_activity_type)?.used_count || 0;
            if (!limit?.is_enabled || used >= (limit?.daily_limit ?? 1)) return { data:null, error:{code:"P0001",message:"Daily learning completion limit reached"} };
            const session = {
              id: "daily-session-" + (state.sessions.length + 1),
              user_id: state.user.id,
              activity_type: args.p_activity_type,
              language_code: state.tables.user_preferences[0]?.learning_language || "en",
              content_id: args.p_content_id,
              topic_id: args.p_topic_id,
              difficulty: args.p_difficulty,
              source: args.p_source,
              status: "in_progress",
              started_at: new Date().toISOString(),
              completed_at: null,
              correct_count: null,
              question_count: null
            };
            state.sessions.push(session);
            state.tables.daily_activity_sessions = state.sessions;
            return { data: session, error: null };
          }
          if (name === "complete_daily_activity_session") {
            const session = state.sessions.find(row => row.id === args.p_session_id);
            if (!session) return { data: null, error: { message: "Session not found" } };
            Object.assign(session, {
              status: "completed",
              completed_at: new Date().toISOString(),
              correct_count: args.p_correct_count,
              question_count: args.p_question_count
            });
            state.tables.daily_activity_sessions = state.sessions;
            state.tables.learning_activity_log.push({
              user_id: state.user.id,
              activity_type: session.activity_type,
              event_type: "completed",
              created_at: session.completed_at
            });
            const allowance = state.allowanceUsage.find(row => row.activity_type === session.activity_type);
            if (allowance) allowance.used_count += 1;
            return { data: session, error: null };
          }
          if (name === "abandon_daily_activity_session") {
            const session = state.sessions.find(row => row.id === args.p_session_id);
            if (!session) return { data: null, error: { message: "Session not found" } };
            session.status = "abandoned";
            return { data: session, error: null };
          }
          return { data: null, error: null };
        }
      };
      state.completePermanentLesson = () => client.rpc("complete_permanent_lesson", {});
      window.__swiftDailyMock = state;
      window.supabase = { createClient() { return client; } };
    })();`
  }));
}

test("Daily activity translation refreshes in place while preserving English learning context", async ({ page }) => {
  await installDailyLearningMock(page, "daily-translation-user");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#dailyLearningHeading")).toHaveText("每日学习");
  await expect(page.locator('[data-daily-pref-label="daily_topic"]')).toHaveText("每日主题");
  await expect(page.locator("#dailyLearningStatus")).toContainText("每日活动于午夜重置");
  await page.locator('[data-daily-tab="daily_application"]').click();
  await page.locator('#dailyActivityGrid [data-start-daily="daily_application"]').click();
  await expect(page.locator("#dailyActivityReader")).toBeVisible();
  await expect(page.locator("#dailyActivityReader [data-daily-back]")).toHaveText("← 返回课程");
  await expect(page.locator("#dailyActivityReader #dailyQuestions .daily-question strong").first()).toContainText(/[A-Za-z]/);
  await page.locator('#dailyActivityReader #dailyQuestions input[type="radio"]').first().check();
  await page.locator("#dailyActivityReader [data-check-daily]").click();
  await expect(page.locator("#dailyActivityReader .daily-question-feedback").first()).toContainText("中文说明");

  await page.locator("#translationSelect").evaluate(el => { el.value="en"; el.dispatchEvent(new Event("change",{bubbles:true})); });
  await expect(page.locator("#dailyActivityReader [data-daily-back]")).toHaveText("← Back to Lessons");
  await expect(page.locator("#dailyLearningHeading")).toHaveText("Daily Learning");
  await expect(page.locator('[data-daily-pref-label="daily_topic"]')).toHaveText("Daily Topic");
  await expect(page.locator("#dailyLearningStatus")).toContainText("Your daily activities reset at midnight");
  await expect(page.locator("#dailyActivityReader #dailyQuestions .daily-question strong").first()).toContainText(/[A-Za-z]/);
  await expect(page.locator("#dailyActivityReader .daily-question-feedback").first()).not.toBeEmpty();
  await expect(page.locator("#dailyActivityReader .daily-question-feedback").first()).not.toContainText("中文说明");

  await page.locator("#translationSelect").evaluate(el => { el.value="zh"; el.dispatchEvent(new Event("change",{bubbles:true})); });
  await expect(page.locator("#dailyActivityReader [data-daily-back]")).toHaveText("← 返回课程");
  await expect(page.locator("#dailyLearningHeading")).toHaveText("每日学习");
  await expect(page.locator('[data-daily-pref-label="daily_topic"]')).toHaveText("每日主题");
  await expect(page.locator("#dailyLearningStatus")).toContainText("每日活动于午夜重置");
  await expect(page.locator("#dailyActivityReader .daily-question-feedback").first()).toContainText("中文说明");
});

test("Daily Revision presents real examples separately from its practice questions", async ({ page }) => {
  await installDailyLearningMock(page,"daily-revision-example-user");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.locator('[data-daily-tab="daily_revision"]').click();
  await page.locator('#dailyActivityGrid [data-start-daily="daily_revision"]').click();
  await expect(page.locator("#dailyActivityReader")).toBeVisible();
  const examples = page.locator("#dailyActivityReader .daily-examples-box li");
  const questions = page.locator("#dailyActivityReader #dailyQuestions .daily-question strong");
  await expect(examples).toHaveCount(2);
  await expect(questions).toHaveCount(2);
  const exampleTexts = await examples.allTextContents();
  const questionTexts = await questions.allTextContents();
  expect(exampleTexts.every(text => !text.trim().endsWith("?"))).toBeTruthy();
  expect(exampleTexts.some(example => questionTexts.some(question => question.includes(example)))).toBeFalsy();
});

test("completed Discovery content remains reviewable across UTC rollover within the local allowance day", async ({ page }) => {
  await installDailyLearningMock(page,"discovery-rollover-review-user","free");
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock?.user?.id)).toBe("discovery-rollover-review-user");
  await page.evaluate(() => {
    const state = window.__swiftDailyMock;
    const todayUtc = new Date().toISOString().slice(0,10);
    const previousUtc = new Date(Date.parse(todayUtc + "T00:00:00.000Z") - 86400000).toISOString().slice(0,10);
    const completed = {
      id:"discovery-rollover-completed",user_id:"discovery-rollover-review-user",
      activity_type:"daily_discovery",language_code:"en",content_id:"discovery-word-meticulous-01:" + previousUtc,
      topic_id:null,difficulty:null,source:"daily",status:"completed",
      started_at:new Date().toISOString(),completed_at:new Date().toISOString(),
      correct_count:null,question_count:null
    };
    state.sessions = [completed];
    state.tables.daily_activity_sessions = state.sessions;
    state.allowanceUsage.find(row => row.activity_type === "daily_discovery").used_count = 1;
  });
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.locator('[data-daily-tab="daily_discovery"]').click();
  await expect(page.locator('#dailyActivityGrid [data-activity-card="daily_discovery"]')).toHaveCount(1);
  const discoveryCards = page.locator('#dailyActivityGrid [data-activity-card="daily_discovery"]');
  await expect(discoveryCards).toHaveCount(1);
  await expect(discoveryCards.first()).toContainText("重温已完成内容");
  await expect(page.locator("#dailyActivityPanel .daily-activity-allowance")).toBeVisible();
  await expect(page.locator("#dailyActivityPanel .daily-activity-allowance-top strong")).toContainText("0 / 1");
  await expect(page.locator("#dailyActivityPanel .daily-activity-status")).toHaveCount(0);
  await expect(discoveryCards.first().locator("[data-start-daily]")).toBeEnabled();
  await discoveryCards.first().locator("[data-start-daily]").click();
  await expect(page.locator("#dailyActivityReader")).toBeVisible();
  await expect(page.locator("#dailyActivityReader")).toContainText("meticulous");
});

test("Daily activity tabs show one Free card or three Premium cards with row actions", async ({ browser }) => {
  const freePage = await browser.newPage();
  const premiumPage = await browser.newPage();
  await autoDismissLearningIntro(freePage);
  await autoDismissLearningIntro(premiumPage);
  await installDailyLearningMock(freePage,"daily-tabs-free","free");
  await installDailyLearningMock(premiumPage,"daily-tabs-premium","premium");
  for (const page of [freePage,premiumPage]) {
    await page.goto("/");
    await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
    await expect(page.locator("#dailyActivityGrid [role='tab']")).toHaveCount(4);
    const tabStrip=page.locator(".daily-activity-tabs");
    const tabLayout=await tabStrip.evaluate(el=>({scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,overflowX:getComputedStyle(el).overflowX}));
    expect(tabLayout.scrollWidth).toBeLessThanOrEqual(tabLayout.clientWidth+1);
    expect(tabLayout.overflowX).not.toMatch(/auto|scroll/);
    for (const type of ["daily_topic","daily_application","daily_discovery","daily_revision"]) {
      await page.locator('[data-daily-tab="' + type + '"]').click();
      const panel = page.locator("#dailyActivityPanel");
      await expect(panel.locator(".daily-activity-heading-kicker")).toBeVisible();
      await expect(panel.locator(".daily-activity-allowance")).toBeVisible();
      await expect(panel.locator('[data-activity-card="' + type + '"]')).toHaveCount(page===freePage?1:3);
      await expect(page.locator('[data-daily-tab="' + type + '"]')).toHaveAttribute("aria-selected","true");
      const card = panel.locator('[data-activity-card="' + type + '"]').first();
      await expect(card.locator(".daily-activity-card-action")).toBeVisible();
      const actionLayout = await card.evaluate(el => {
        const copy = el.querySelector(".daily-activity-card-copy");
        const action = el.querySelector(".daily-activity-card-action");
        return action.getBoundingClientRect().left >= copy.getBoundingClientRect().right - 1;
      });
      expect(actionLayout).toBeTruthy();
    }
  }
  await freePage.close();
  await premiumPage.close();
});

test("Daily Discovery shows one Free entry and three identical Premium entries globally", async ({ browser }) => {
  const freePage = await browser.newPage();
  const premiumPageA = await browser.newPage();
  const premiumPageB = await browser.newPage();
  await autoDismissLearningIntro(freePage);
  await autoDismissLearningIntro(premiumPageA);
  await autoDismissLearningIntro(premiumPageB);
  await installDailyLearningMock(freePage,"discovery-free-account","free");
  await installDailyLearningMock(premiumPageA,"discovery-premium-account-a","premium");
  await installDailyLearningMock(premiumPageB,"discovery-premium-account-b","premium");
  for (const page of [freePage,premiumPageA,premiumPageB]) {
    await page.goto("/");
    await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
    await page.locator('[data-daily-tab="daily_discovery"]').click();
    await expect(page.locator('#dailyActivityGrid [data-discovery-card]')).toHaveCount(page === freePage ? 1 : 3);
  }
  const freeWords = await freePage.locator('#dailyActivityGrid [data-discovery-card] h3').allTextContents();
  const premiumWordsA = await premiumPageA.locator('#dailyActivityGrid [data-discovery-card] h3').allTextContents();
  const premiumWordsB = await premiumPageB.locator('#dailyActivityGrid [data-discovery-card] h3').allTextContents();
  expect(freeWords).toHaveLength(1);
  expect(premiumWordsA).toHaveLength(3);
  expect(new Set(premiumWordsA).size).toBe(3);
  expect(premiumWordsA).toEqual(premiumWordsB);
  expect(freeWords[0]).toBe(premiumWordsA[0]);
  await freePage.close();
  await premiumPageA.close();
  await premiumPageB.close();
});

test("Malay Daily Discovery uses only the 93 approved dictionary-derived catalogue IDs", async ({ page }) => {
  await installDailyLearningMock(page,"daily-discovery-malay-user","free","ms","en");
  await page.goto("/");
  await expect.poll(()=>page.evaluate(()=>window.SWIFT_ACTIVE_COURSE)).toBe("ms");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  const pool=await page.evaluate(()=>window.SWIFT_CONTENT_PACKAGES.get("ms").dailyLearning.discovery.map(item=>({id:item.id,word:item.legacySource?.word||item.word})));
  expect(pool).toHaveLength(93);
  expect(new Set(pool.map(item=>item.id)).size).toBe(93);
  expect(pool.every(item=>item.id.startsWith("ms-discovery-dict-"))).toBeTruthy();
  const dictionaryWords=await page.evaluate(()=>window.SWIFT_MALAY_DICTIONARY.map(item=>item.word));
  expect(pool.every(item=>dictionaryWords.includes(item.word))).toBeTruthy();
  await page.locator('[data-daily-tab="daily_discovery"]').click();
  await page.locator('#dailyActivityGrid [data-start-daily="daily_discovery"]').click();
  await expect(page.locator("#dailyActivityReader")).toBeVisible();
  const start=await page.evaluate(()=>window.__swiftDailyMock.rpcCalls.find(call=>call.name==="start_daily_activity_session"));
  const approvedId=start.args.p_content_id.split(":")[0];
  expect(pool.map(item=>item.id)).toContain(approvedId);
  expect(start.args.p_topic_id).toBeNull();
  expect(start.args.p_difficulty).toBeNull();
  expect(start.args.p_source).toBe("daily");
});


test("Malay Daily Learning late course switch restores Topics, Applications and Discovery", async ({ page }) => {
  await installDailyLearningMock(page,"late-malay-daily-user","free","en","en");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#dailyActivityGrid [data-daily-tab]")).toHaveCount(4);

  // The runtime is already active in English when Malay assets arrive.
  await page.locator("#courseSelect").selectOption("ms");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE)).toBe("ms");
  await expect.poll(() => page.evaluate(() => window.SWIFT_CONTENT_PACKAGES?.get("ms")?.dailyLearning?.topics?.length || 0)).toBeGreaterThanOrEqual(60);
  await expect.poll(() => page.evaluate(() => window.SWIFT_CONTENT_PACKAGES?.get("ms")?.dailyLearning?.applications?.length || 0)).toBeGreaterThanOrEqual(60);
  await expect.poll(() => page.evaluate(() => window.SWIFT_CONTENT_PACKAGES?.get("ms")?.dailyLearning?.discovery?.length || 0)).toBe(93);

  await expect(page.locator("#dailyActivityGrid [data-daily-tab]")).toHaveCount(4);
  await expect(page.locator("#dailyLearningStatus")).not.toContainText("Daily Learning could not load");
  for (const activity of ["daily_topic","daily_application","daily_discovery"]) {
    await page.locator(`[data-daily-tab="${activity}"]`).click();
    await expect(page.locator(`#dailyActivityGrid [data-start-daily="${activity}"]`).first()).toBeVisible();
  }
});
test("Daily Discovery uses dictionary layout and the approved global catalogue metadata", async ({ page }) => {
  await installDailyLearningMock(page, "daily-discovery-layout-user");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.locator('[data-daily-tab="daily_discovery"]').click();
  await page.locator('#dailyActivityGrid [data-start-daily="daily_discovery"]').click();
  const reader = page.locator("#dailyActivityReader");
  await expect(reader.locator(".daily-discovery-modal .modal-head")).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  const mobileDrawerWidth=await reader.locator(".daily-activity-modal").evaluate(el=>el.getBoundingClientRect().width);
  expect(Math.abs(mobileDrawerWidth-390)).toBeLessThanOrEqual(1);
  await expect(reader.locator(".daily-discovery-modal .detail-section h3").first()).toContainText("释义");
  expect(await reader.locator(".daily-discovery-modal .example-list li").count()).toBeGreaterThan(1);
  await expect(reader.locator("[data-daily-back]")).toHaveCount(0);
  await expect(reader.locator("[data-previous],[data-next],#previousButton,#nextButton")).toHaveCount(0);
  const style = await reader.evaluate(el => ({
    backdrop: getComputedStyle(el).backgroundColor,
    padding: getComputedStyle(el.querySelector(".daily-discovery-modal .modal-content")).padding,
    border: getComputedStyle(el.querySelector(".daily-discovery-modal")).borderTopWidth,
    definitionColor: getComputedStyle(el.querySelector(".daily-discovery-modal .definition")).color
  }));
  expect(style.backdrop).toBe("rgba(3, 7, 14, 0.58)");
  expect(style.padding).not.toBe("0px");
  expect(style.border).toBe("0px");
  expect(style.definitionColor).toBe("rgb(243, 246, 252)");

  const start = await page.evaluate(() => window.__swiftDailyMock.rpcCalls.find(call => call.name === "start_daily_activity_session"));
  expect(start.args.p_activity_type).toBe("daily_discovery");
  expect(start.args.p_topic_id).toBeNull();
  expect(start.args.p_difficulty).toBeNull();
});

test("Permanent lessons open on their own page and refresh language without losing lesson context", async ({ page }) => {
  await installDailyLearningMock(page, "permanent-lesson-page-user");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.locator("#lessonCards .lesson-card").first().click();
  const lessonStartPrompt=page.locator(".lesson-start-confirm-backdrop");
  await expect(lessonStartPrompt).toBeVisible();
  await lessonStartPrompt.locator('[data-confirm="yes"]').click();
  await expect(page.locator("#lessonDetailPage")).toBeVisible();
  await expect(page.locator("#lessonsPage")).toBeHidden();
  await expect(page.locator("#lessonReaderContent")).toContainText("本课目标");

  await page.locator("#translationSelect").evaluate(el => { el.value="en"; el.dispatchEvent(new Event("change",{bubbles:true})); });
  await expect(page.locator("#lessonReaderContent")).toContainText("What you will learn");
  await expect(page.locator("#lessonDetailPage")).toBeVisible();

  await page.locator("#lessonBack").click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect(page.locator("#lessonDetailPage")).toBeHidden();
});

test("Daily Revision is adaptive, abandonment is free, and Daily Discovery is unscored", async ({ page }) => {
  await installDailyLearningMock(page, "daily-behaviour-user");
  await page.goto("/");
  await page.evaluate(() => {
    const state = window.__swiftDailyMock;
    const now = Date.now();
    state.tables.lesson_practice_results = [
      { user_id:"daily-behaviour-user", learning_language:"en", topic_id:"verb-tenses", correct_count:1, question_count:3, attempted_at:new Date(now-2*86400000).toISOString() },
      { user_id:"daily-behaviour-user", learning_language:"en", topic_id:"verb-tenses", correct_count:1, question_count:3, attempted_at:new Date(now-86400000).toISOString() }
    ];
  });
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.locator('[data-daily-tab="daily_revision"]').click();

  await page.locator('#dailyActivityGrid [data-start-daily="daily_revision"]').click();
  await expect(page.locator("#dailyActivityReader #dailyQuestions .daily-question").first()).toBeVisible();
  const revisionStart = await page.evaluate(() => window.__swiftDailyMock.rpcCalls.find(call => call.name === "start_daily_activity_session" && call.args.p_activity_type === "daily_revision"));
  expect(revisionStart.args.p_source).toBe("adaptive_revision");
  expect(revisionStart.args.p_topic_id).toBe("verb-tenses");
  await page.locator("#dailyActivityReader [data-abandon-daily]").click();
  await expect(page.locator("#dailyLearningStatus")).toContainText("Session abandoned. No daily allowance was used.");
  const revisionUsage = await page.evaluate(() => window.__swiftDailyMock.allowanceUsage.find(row => row.activity_type === "daily_revision").used_count);
  expect(revisionUsage).toBe(0);

  await page.locator('[data-daily-tab="daily_discovery"]').click();
  await page.locator('#dailyActivityGrid [data-start-daily="daily_discovery"]').click();
  await expect(page.locator("#dailyActivityReader")).toBeVisible();
  await expect(page.locator("#dailyActivityReader #dailyQuestions")).toHaveCount(0);
  await page.locator("#dailyActivityReader [data-complete-daily]").click();
  await expect(page.locator("#dailyLearningStatus")).toContainText("活动已成功完成。");
  const discovery = await page.evaluate(() => ({
    call: window.__swiftDailyMock.rpcCalls.find(call => call.name === "complete_daily_activity_session"),
    session: window.__swiftDailyMock.sessions.find(row => row.activity_type === "daily_discovery"),
    used: window.__swiftDailyMock.allowanceUsage.find(row => row.activity_type === "daily_discovery").used_count
  }));
  expect(discovery.call.args.p_correct_count).toBeNull();
  expect(discovery.call.args.p_question_count).toBeNull();
  expect(discovery.session.status).toBe("completed");
  expect(discovery.used).toBe(1);
});

test("unfinished daily activities expire at the user's local midnight", async ({ page }) => {
  await installDailyLearningMock(page, "daily-expiry-user");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.evaluate(() => {
    const state = window.__swiftDailyMock;
    state.sessions.push({
      id:"stale-daily-session", user_id:"daily-expiry-user", activity_type:"daily_topic", language_code:"en",
      content_id:"topic-present-perfect-01", topic_id:"verb-tenses", status:"in_progress",
      started_at:"2026-11-13T08:00:00.000Z", completed_at:null, correct_count:null, question_count:null
    });
    state.tables.daily_activity_sessions = state.sessions;
  });
  await page.evaluate(() => window.initialiseDailyLearning());
  await expect.poll(() => page.evaluate(() =>
    window.__swiftDailyMock.sessions.find(row => row.id === "stale-daily-session")?.status
  )).toBe("abandoned");
  await expect(page.locator('#dailyActivityGrid [data-activity-card="daily_topic"]')).not.toContainText("In progress");
  await expect(page.locator('#dailyActivityGrid [data-start-daily="daily_topic"]')).toBeEnabled();
  await page.locator('#dailyActivityGrid [data-start-daily="daily_topic"]').click();
  await expect(page.locator("#dailyActivityReader")).toBeVisible();
  const active = await page.evaluate(() => window.__swiftDailyMock.sessions.find(row => row.status === "in_progress"));
  expect(active.id).not.toBe("stale-daily-session");
  expect(active.started_at).toBeTruthy();
});

test("Dashboard shows saved words, course recency, ledger allowances and practice insights; Preferences stays separate", async ({ page }) => {
  const userId = "dashboard-user";
  await installDailyLearningMock(page, userId);
  await page.goto("/");
  await page.evaluate(userId => {
    const state = window.__swiftDailyMock;
    const now = Date.now();
    state.tables.profiles = [{ user_id:userId, display_name:"Learner", avatar_icon:"🦊" }];
    state.tables.saved_words = [
      { user_id:userId, course:"en", word:"hello" },
      { user_id:userId, course:"zh", word:"你" },
      // Legacy rows were sometimes assigned the default English course.
      { user_id:userId, course:"en", word:"好" },
      { user_id:userId, course:"zh", word:"hello" }
    ];
    state.tables.learning_activity_log = [
      { user_id:userId, activity_type:"lesson", event_type:"completed", language_code:"en", created_at:new Date(now-2*86400000).toISOString() },
      { user_id:userId, activity_type:"lesson", event_type:"completed", language_code:"zh", created_at:new Date(now-3600000).toISOString() }
    ];
    state.tables.user_entitlements = [{ user_id:userId, plan_code:"free", status:"active", valid_from:null, valid_until:null }];
    state.tables.learning_plan_limits = [
      { plan_code:"free", activity_type:"lesson", daily_limit:5, is_enabled:true },
      ...["daily_topic","daily_application","daily_discovery","daily_revision"].map(activity_type => ({ plan_code:"free", activity_type, daily_limit:1, is_enabled:true }))
    ];
    state.allowanceUsage = [
      { activity_type:"lesson", used_count:2 },
      { activity_type:"daily_topic", used_count:1 },
      { activity_type:"daily_application", used_count:0 },
      { activity_type:"daily_discovery", used_count:0 },
      { activity_type:"daily_revision", used_count:0 }
    ];
    state.tables.lesson_practice_results = [
      { user_id:userId, topic_id:"sentence-basics", correct_count:1, question_count:3, attempted_at:new Date(now-2*86400000).toISOString() },
      { user_id:userId, topic_id:"sentence-basics", correct_count:1, question_count:3, attempted_at:new Date(now-86400000).toISOString() }
    ];
    state.tables.daily_activity_sessions = [];
  }, userId);

  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect(page.locator("#profileHeading")).toHaveText("Your Dashboard");
  await expect(page.locator("#dashboardAvatar")).toHaveText("🦊");
  await expect(page.locator("#activeLanguagesList .active-language-row").first()).toContainText("简体中文");
  await expect(page.locator("#activeLanguagesList .active-language-row").first()).toContainText("Last active");
  await expect(page.locator("#dashboardAllowanceBars")).toContainText("2/5");
  await expect(page.locator("#dashboardAllowanceBars")).toContainText("0/1");
  await expect(page.locator("#practiceAccuracy")).toHaveText("33%");
  await expect(page.locator("#practiceReviewTopics")).toContainText("Sentence Basics");
  await page.locator("#favoriteEnglishGrid").locator("xpath=..").locator("summary").click();
  await expect(page.locator("#favoriteEnglishGrid")).toContainText("hello");
  await page.locator("#favoriteChineseGrid").locator("xpath=..").locator("summary").click();
  await expect(page.locator("#favoriteChineseGrid")).toContainText("你");
  await expect(page.locator("#favoriteEnglishGrid")).not.toContainText("好");
  await expect(page.locator("#favoriteEnglishGrid")).not.toContainText("你");
  await expect(page.locator("#favoriteChineseGrid")).not.toContainText("hello");
  const repairedFavorites = await page.evaluate(() => window.__swiftDailyMock.tables.saved_words.map(row => ({course:row.course,word:row.word})));
  expect(repairedFavorites).toContainEqual({course:"zh",word:"好"});
  expect(repairedFavorites).toContainEqual({course:"en",word:"hello"});
  expect(repairedFavorites.filter(row => row.word === "hello")).toHaveLength(1);
  expect(repairedFavorites.filter(row => row.word === "好")).toHaveLength(1);

  await page.locator("#accountButton").click();
  await page.locator("#menuPreferences").click();
  await expect(page.locator("#preferencesPage")).toBeVisible();
  await expect(page.locator("#preferencesPage")).toContainText("Account preferences");
  await expect(page.locator("#preferencesPage")).toContainText("Delete Account");
  await expect(page.locator("#preferencesPage")).toContainText("Learning history");
  await expect(page.locator("#profilePage")).toBeHidden();
});

test("Dashboard remains readable on the legacy 2.2 database while Daily Learning waits for migrations", async ({ page }) => {
  const userId = "legacy-dashboard-user";
  await installDailyLearningMock(page, userId);
  await page.goto("/");
  await page.evaluate(userId => {
    const state = window.__swiftDailyMock;
    state.legacySchema = true;
    state.tables.profiles = [{ user_id:userId, display_name:"Legacy Learner", avatar_icon:"🐼" }];
    state.tables.user_preferences = [{ user_id:userId, learning_language:"en", translation_language:"zh", timezone:"Asia/Kuala_Lumpur" }];
    state.tables.user_entitlements = [{ user_id:userId, plan_code:"free", status:"active", valid_from:null, valid_until:null }];
    state.tables.learning_plan_limits = [{ plan_code:"free", activity_type:"lesson", daily_limit:5, is_enabled:true }];
    state.tables.learning_activity_log = [{ user_id:userId, activity_type:"lesson", language_code:"en", created_at:new Date().toISOString() }];
    state.tables.saved_words = [{ user_id:userId, course:"en", word:"hello" }];
    state.tables.lesson_practice_results = [];
    state.tables.daily_activity_sessions = [];
  }, userId);

  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect(page.locator("#profileHeading")).toHaveText("Your Dashboard");
  await expect(page.locator("#favoriteEnglishGrid")).toContainText("hello");
  await expect(page.locator("#activeLanguagesList")).toContainText("English");
  await expect(page.locator("#dashboardAllowanceBars")).toContainText("Progress unavailable");
  await expect(page.locator("#allowanceDetails")).toContainText("Counts are not estimated from learning history.");
  await expect(page.locator("#practiceInsightsDetails")).toContainText("Daily activity practice data will appear after the matching server update");

  await page.locator('[data-page="lessons"]').click();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("dailyLearning")), { timeout: 15000 }).toBe(true);
  await expect(page.locator("#dailyLearningStatus")).toContainText("matching server database update has not been applied yet");
  await expect(page.locator("#dailyActivityGrid")).toContainText("waiting for a server update");
});

test("Google sign-in requests account selection and a stable callback URL", async ({ page }) => {
  await installMockSupabase(page);
  await page.goto("/");
  await page.locator("#accountButton").click();
  await page.locator("#menuSignIn").click();
  await expect(page.locator("#accountDialog")).toHaveClass(/open/);
  await page.locator("#googleSignIn").click();
  await expect.poll(() => page.evaluate(() => window.__swiftTestAuth.oauthCalls.length)).toBe(1);
  const call = await page.evaluate(() => window.__swiftTestAuth.oauthCalls[0]);
  expect(call.provider).toBe("google");
  expect(call.options.queryParams.prompt).toBe("select_account");
  expect(call.options.redirectTo).toBe(new URL("/", page.url()).origin + "/");
});

test("account switching clears the previous account state before another sign-in", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("swiftdictionary-saved", JSON.stringify(["hello", "world"])));
  await installMockSupabase(page, { id: "account-a", email: "first@example.test" });
  await page.goto("/");
  await expect(page.locator("#accountButtonLabel")).toHaveText("Account");
  await expect(page.locator("#accountStatus")).toContainText("Signed in as first@example.test");
  expect(await page.evaluate(() => localStorage.getItem("swiftdictionary-saved"))).toBeNull();

  await page.locator("#accountButton").click();
  await expect(page.locator("#menuSwitchAccount")).toBeVisible();
  await page.locator("#menuSwitchAccount").click();
  await expect(page.locator("#accountDialog")).toHaveClass(/open/);
  await expect(page.locator("#accountButtonLabel")).toHaveText("Sign in");
  await page.locator("#accountClose").click();
  await page.locator("#accountButton").click();
  await expect(page.locator("#menuSignIn")).toBeVisible();
  await expect(page.locator("#menuSwitchAccount")).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem("swiftdictionary-saved"))).toBeNull();

  await page.evaluate(() => window.__swiftTestAuth.setUser({ id: "account-b", email: "second@example.test" }));
  await expect(page.locator("#accountStatus")).toContainText("Signed in as second@example.test");
  expect(await page.evaluate(() => localStorage.getItem("swiftdictionary-saved"))).toBeNull();
});

test("mock mode activates on the explicit local test host only with the opt-in query", async ({ page }) => {
  await page.goto("/?swiftMock=1");
  expect(await page.evaluate(() => window.SWIFT_DICTIONARY_MOCK_MODE === true)).toBeTruthy();
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect(page.locator("#dictionaryPage")).toBeVisible();
});


test("Dashboard favorite words open expanded details without navigating to Dictionary", async ({ page }) => {
  const userId = "dashboard-favorite-details-user";
  await installDailyLearningMock(page, userId);
  await page.goto("/");
  await page.evaluate(()=>{
    window.__dictionaryModalAnimations=[];
    const modal=document.querySelector("#modalBackdrop .modal");
    modal?.addEventListener("animationstart",event=>window.__dictionaryModalAnimations.push(event.animationName));
  });
  await page.evaluate(userId => {
    const state = window.__swiftDailyMock;
    state.tables.profiles = [{ user_id:userId, display_name:"Favorite Learner", avatar_icon:"🐦" }];
    state.tables.saved_words = [
      { user_id:userId, course:"en", word:"hello" },
      { user_id:userId, course:"zh", word:"你" }
    ];
  }, userId);

  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await page.locator("#favoriteEnglishGrid").locator("xpath=..").locator("summary").click();
  await page.locator("#favoriteChineseGrid").locator("xpath=..").locator("summary").click();
  await page.locator('#favoriteEnglishGrid button[aria-label="Open saved word hello"]').click();

  await expect(page.locator("#profilePage")).toBeVisible();
  await expect(page.locator("#dictionaryPage")).toBeHidden();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect.poll(()=>page.evaluate(()=>window.__dictionaryModalAnimations.includes("slide-in"))).toBe(true);
  await expect(page.locator("#modalWord")).toHaveText("hello");
  await expect(page.locator("#previousButton")).toBeHidden();
  await expect(page.locator("#nextButton")).toBeHidden();
  await page.setViewportSize({width:390,height:844});
  const slowExitStyle=await page.addStyleTag({content:".modal-backdrop.closing .modal{animation-duration:1s!important}"});
  await page.locator("#closeButton").click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/closing/);
  await expect.poll(()=>page.evaluate(()=>window.__dictionaryModalAnimations.includes("slide-out"))).toBe(true);
  await expect(page.locator("#modalBackdrop")).toBeVisible();
  await expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/);
  await expect(page.locator("#profilePage")).toBeVisible();

  await page.evaluate(()=>document.querySelector('#favoriteChineseGrid button[aria-label="Open saved word 你"]')?.click());
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect(page.locator("#dictionaryPage")).toBeHidden();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await expect(page.locator("#modalBackdrop")).not.toHaveClass(/closing/);
  await expect.poll(()=>page.evaluate(()=>window.__dictionaryModalAnimations.filter(name=>name==="slide-in").length)).toBe(2);
  await page.waitForTimeout(400);
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await slowExitStyle.evaluate(el=>el.remove());
  await expect(page.locator("#modalWord")).toHaveText("你");
  await expect(page.locator("#modalPhonetic")).toContainText("Pinyin:");
  await page.locator("#closeButton").click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/closing/);
  await expect.poll(()=>page.evaluate(()=>window.__dictionaryModalAnimations.filter(name=>name==="slide-out").length)).toBe(2);
  await expect.poll(()=>page.locator("#modalBackdrop").evaluate(el=>!el.classList.contains("closing")),{timeout:1000}).toBe(true);
  await expect(page.locator("#modalBackdrop")).toBeHidden();
  await expect(page.locator("#profilePage")).toBeVisible();
});


test("English Daily Discovery remains populated after switching courses", async ({ page }) => {
  await installDailyLearningMock(page,"daily-discovery-course-switch");
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock.tables.user_preferences[0].learning_language)).toBe("zh");
  await page.locator("#courseSelect").selectOption("en");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock.tables.user_preferences[0].learning_language)).toBe("en");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await page.locator('#dailyActivityGrid [data-daily-tab="daily_discovery"]').click();
  const cards=page.locator('#dailyActivityGrid [data-activity-card="daily_discovery"]');
  await expect(cards.first()).toBeVisible();
  await expect(cards.first().locator("h3")).not.toBeEmpty();
  await expect(cards.first().locator("[data-start-daily]")).toBeEnabled();
});


test("completed Chinese Daily Learning activities remain reviewable when the page selector and loaded course differ", async ({ page }) => {
  await installDailyLearningMock(page,"course-scoped-daily-review-user","free");
  await page.goto("/");
  await expect.poll(()=>page.evaluate(()=>window.__swiftDailyMock?.user?.id)).toBe("course-scoped-daily-review-user");

  // Deliberately leave the visible selector on English while the saved session
  // catalogue and completed activity rows belong to Simplified Chinese.
  await page.locator("#courseSelect").selectOption("en");
  await expect.poll(()=>page.evaluate(()=>window.__swiftDailyMock.tables.user_preferences[0].learning_language)).toBe("en");
  await page.evaluate(()=>{
    const state=window.__swiftDailyMock;
    const now=new Date().toISOString();
    const day=new Date().toISOString().slice(0,10);
    state.tables.user_preferences[0].learning_language="zh";
    state.tables.user_preferences[0].translation_language="zh";
    state.allowanceUsage.forEach(row=>{if(row.activity_type!=="lesson")row.used_count=1;});
    state.sessions=[
      {id:"zh-completed-topic",user_id:state.user.id,activity_type:"daily_topic",language_code:"zh",content_id:"zh-topic-tones-01",topic_id:"zh-pronunciation-tones",difficulty:"beginner",source:"daily",status:"completed",started_at:now,completed_at:now,correct_count:null,question_count:null},
      {id:"zh-completed-application",user_id:state.user.id,activity_type:"daily_application",language_code:"zh",content_id:"zh-app-tones-01",topic_id:"zh-pronunciation-tones",difficulty:"beginner",source:"daily",status:"completed",started_at:now,completed_at:now,correct_count:2,question_count:2},
      {id:"zh-completed-discovery",user_id:state.user.id,activity_type:"daily_discovery",language_code:"zh",content_id:"zh-character-516b:"+day,topic_id:null,difficulty:null,source:"daily",status:"completed",started_at:now,completed_at:now,correct_count:null,question_count:null},
      {id:"zh-completed-revision",user_id:state.user.id,activity_type:"daily_revision",language_code:"zh",content_id:"revision:zh-pronunciation-tones:zh-app-tones-01:"+day+":1",topic_id:"zh-pronunciation-tones",difficulty:"beginner",source:"adaptive_revision",status:"completed",started_at:now,completed_at:now,correct_count:1,question_count:2}
    ];
    state.tables.daily_activity_sessions=state.sessions;
  });
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.evaluate(()=>window.initialiseDailyLearning());

  const cases=[
    ["daily_topic","认识普通话四声"],
    ["daily_application","辨认普通话声调"],
    ["daily_discovery","八"],
    ["daily_revision","复习：辨认普通话声调"]
  ];
  for(const [type,expectedText] of cases){
    await page.locator('#dailyActivityGrid [data-daily-tab="'+type+'"]').click();
    const completed=page.locator('#dailyActivityGrid [data-activity-card="'+type+'"]').filter({hasText:"已完成 · 可免费重温"});
    await expect(completed).toHaveCount(1);
    await expect(completed.locator("[data-start-daily]")).toHaveText("重温已完成内容");
    await completed.locator("[data-start-daily]").click();
    await expect(page.locator("#dailyActivityReader")).toBeVisible();
    await expect(page.locator("#dailyActivityReader")).toContainText(expectedText);
    await expect(page.locator("#dailyActivityReader")).toContainText("已完成 · 可免费重温");
    await expect(page.locator("#dailyActivityReader [data-complete-daily]")).toHaveCount(0);
    const starts=await page.evaluate(()=>window.__swiftDailyMock.rpcCalls.filter(call=>call.name==="start_daily_activity_session").length);
    expect(starts).toBe(0);
    await page.locator("#dailyActivityReader [data-daily-close]").click();
    await expect(page.locator("#dailyActivityReader")).toBeHidden();
  }
});

test("prior-day Daily Learning completions stay out of today's activity slots", async ({ page }) => {
  await installDailyLearningMock(page,"historical-daily-review-user","free");
  await page.goto("/");
  await page.evaluate(() => {
    const state=window.__swiftDailyMock;
    state.tables.user_preferences[0].learning_language="zh";
    state.tables.user_preferences[0].translation_language="zh";
    const yesterday=new Date(Date.now()-86400000).toISOString();
    state.sessions=[{
      id:"historical-topic-session",user_id:state.user.id,activity_type:"daily_topic",language_code:"zh",
      content_id:"zh-topic-tones-01",topic_id:"zh-pronunciation-tones",difficulty:"beginner",
      source:"daily",status:"completed",started_at:yesterday,completed_at:yesterday,
      correct_count:null,question_count:null
    }];
    state.tables.daily_activity_sessions=state.sessions;
  });
  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(() => page.evaluate(() => window.__swiftDailyMock.tables.user_preferences[0].learning_language)).toBe("zh");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await page.locator('[data-daily-tab="daily_topic"]').click();
  const cards=page.locator('#dailyActivityGrid [data-activity-card="daily_topic"]');
  await expect(cards).toHaveCount(1);
  await expect(cards.filter({hasText:"已完成 · 可免费重温"})).toHaveCount(0);
  await expect(cards.filter({hasText:"新活动"})).toHaveCount(1);
});

test("Daily Learning resets completed content and allowance automatically at local midnight", async ({ page }) => {
  await page.clock.install({time:new Date("2026-11-24T15:59:30.000Z")});
  await installDailyLearningMock(page,"daily-midnight-reset-user");
  await page.goto("/");
  await page.locator('[data-page="lessons"]').click();
  await waitForDailyLearning(page);
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await page.locator('[data-daily-tab="daily_topic"]').click();
  const startButton=page.locator('#dailyActivityGrid [data-activity-card="daily_topic"] [data-start-daily="daily_topic"]').first();
  await expect(startButton).toBeVisible();
  const contentId=await startButton.getAttribute("data-content-id");
  expect(contentId).toBeTruthy();
  await page.evaluate(({contentId})=>{
    const state=window.__swiftDailyMock;
    state.tables.daily_activity_sessions.push({
      id:"daily-midnight-session",user_id:state.user.id,activity_type:"daily_topic",language_code:"en",
      content_id:contentId,topic_id:null,difficulty:"beginner",source:"topic",status:"completed",
      started_at:"2026-11-24T15:58:00.000Z",completed_at:"2026-11-24T15:59:00.000Z",
      correct_count:1,question_count:1
    });
    state.allowanceUsage.find(row=>row.activity_type==="daily_topic").used_count=1;
  },{contentId});
  await page.evaluate(()=>window.initialiseDailyLearning());
  const oldContent=page.locator('#dailyActivityGrid [data-content-id="'+contentId+'"]');
  await expect(oldContent).toBeVisible();
  await expect(oldContent).toContainText(/Review completed content|Completed|重温已完成内容/);
  await expect.poll(()=>page.evaluate(()=>window.__swiftDailyMock.allowanceUsage.find(row=>row.activity_type==="daily_topic").used_count)).toBe(1);
  const usageCallsBeforeMidnight=await page.evaluate(()=>window.__swiftDailyMock.rpcCalls.filter(call=>call.name==="get_my_learning_allowance_usage").length);
  await page.clock.fastForward(31000);
  await expect.poll(()=>page.evaluate(()=>window.__swiftDailyMock.rpcCalls.filter(call=>call.name==="get_my_learning_allowance_usage").length)).toBeGreaterThan(usageCallsBeforeMidnight);
  await expect.poll(()=>page.evaluate(()=>window.__swiftDailyMock.allowanceUsage.find(row=>row.activity_type==="daily_topic").used_count)).toBe(0);
  await expect(page.locator('#dailyActivityGrid [data-content-id="'+contentId+'"]')).toHaveCount(0);
  await expect(page.locator('#dailyActivityGrid [data-activity-card="daily_topic"] [data-start-daily="daily_topic"]').first()).toBeEnabled();
});
