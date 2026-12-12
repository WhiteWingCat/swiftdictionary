const { test, expect } = require("@playwright/test");

async function installReleaseAndIntroDismissal(page) {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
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
}


test("Dictionary shell and auth are available while content packages finish loading", async ({ page }) => {
  await page.setViewportSize({width:1350,height:940});
  let dictionaryAssetReached = false;
  await page.route("**/data/languages/english-dictionary.js*", async route => {
    dictionaryAssetReached = true;
    await new Promise(resolve => setTimeout(resolve, 2000));
    await route.continue();
  });
  await page.route("**/supabase-config.js*", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return { auth: { getSession: async function(){ return { data: { session: null }, error: null }; }, onAuthStateChange: function(){ return { data: { subscription: { unsubscribe: function(){} } } }; }, signOut: async function(){ return { error: null }; } } }; } };"
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());

  await page.goto("/", { waitUntil:"commit" });
  await expect.poll(() => dictionaryAssetReached, { timeout:10000 }).toBe(true);
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:5000});
  await expect(page.locator(".hero-banner")).toBeVisible();
  await expect(page.locator("#dictionaryLoadingStatus")).toBeVisible();
  await expect(page.locator("#search")).toBeDisabled();
  await expect.poll(() => page.evaluate(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("en")))).toBe(false);
  const before = await page.evaluate(() => {
    const grid = document.getElementById("wordGrid");
    const rect = grid.getBoundingClientRect();
    return {
      gridHeight:rect.height,
      gridVisibility:getComputedStyle(grid).visibility,
      gridAriaHidden:grid.getAttribute("aria-hidden"),
      topActionsX:document.querySelector(".top-actions").getBoundingClientRect().x,
      clientWidth:document.documentElement.clientWidth,
      innerHeight:window.innerHeight,
      scrollHeight:document.documentElement.scrollHeight
    };
  });
  expect(before.gridHeight).toBeGreaterThanOrEqual(360);
  expect(before.gridVisibility).toBe("visible");
  expect(before.gridAriaHidden).toBe("true");
  expect(before.scrollHeight).toBeGreaterThan(before.innerHeight);
  await expect(page.locator("#dictionaryLoadingStatus")).toBeHidden({timeout:5000});
  await expect(page.locator("#search")).toBeEnabled();
  const after = await page.evaluate(() => ({
    gridVisibility:getComputedStyle(document.getElementById("wordGrid")).visibility,
    gridAriaHidden:document.getElementById("wordGrid").getAttribute("aria-hidden"),
    topActionsX:document.querySelector(".top-actions").getBoundingClientRect().x,
    clientWidth:document.documentElement.clientWidth,
    paginationTop:document.getElementById("dictionaryPagination").getBoundingClientRect().top,
    innerHeight:window.innerHeight
  }));
  expect(after.gridVisibility).toBe("visible");
  expect(after.gridAriaHidden).toBeNull();
  expect(Math.abs(after.topActionsX-before.topActionsX)).toBeLessThan(1);
  expect(after.clientWidth).toBe(before.clientWidth);
  expect(after.paginationTop).toBeGreaterThan(after.innerHeight);
});


test("inactive feature runtimes stay off the cold Dictionary path and load once on demand", async ({ page }) => {
  const requests = [];
  page.on("request", request => {
    try {
      const url = new URL(request.url());
      if (url.origin === "http://127.0.0.1:4173") requests.push(url.pathname);
    } catch (_) {}
  });

  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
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

  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.route("https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.HanziWriter = {};"
  }));

  await page.goto("/?swiftMock=1");
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  await expect(page.locator(".word-card").first()).toBeVisible();
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__swiftDictionaryMock?.activeUser?.() || null)).toBeTruthy();

  const featureRequestCount = name => requests.filter(path => path.endsWith("/" + name)).length;
  expect(featureRequestCount("daily-learning.js")).toBe(0);
  expect(featureRequestCount("lessons-ui.css")).toBe(0);
  expect(featureRequestCount("premium-plan.css")).toBe(0);
  expect(featureRequestCount("lesson-typing-practice.js")).toBe(0);
  expect(featureRequestCount("permanent-lesson-confirmation.js")).toBe(0);
  expect(featureRequestCount("lessons.js")).toBe(0);
  expect(featureRequestCount("lesson-topic-highlights.js")).toBe(0);
  expect(featureRequestCount("flashcards.js")).toBe(0);
  expect(featureRequestCount("favorite-collections.js")).toBe(0);
  expect(featureRequestCount("quiz.js")).toBe(0);
  expect(featureRequestCount("quiz-typing-practice.js")).toBe(0);

  await page.locator('[data-page="quiz"]').click();
  await expect(page.locator("#quizPage")).toBeVisible();
  await expect.poll(() => featureRequestCount("quiz-typing-practice.js")).toBe(1);
  await expect.poll(() => featureRequestCount("quiz.js")).toBe(1);
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("quiz"))).toBe(true);
  await page.locator('[data-page="dictionary"]').click();
  expect(requests.some(path => path.includes("hanzi-writer"))).toBe(false);

  const lessonsLoadDiagnostics = [];
  page.on("console", message => {
    if (message.type() === "error") lessonsLoadDiagnostics.push(message.text());
  });
  page.on("pageerror", error => lessonsLoadDiagnostics.push(error.stack || error.message));
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  try {
    await expect.poll(() => featureRequestCount("lesson-typing-practice.js")).toBe(1);
  } catch (error) {
    console.log("Lessons lazy-load diagnostics:", JSON.stringify(lessonsLoadDiagnostics, null, 2));
    throw error;
  }
  await expect.poll(() => featureRequestCount("permanent-lesson-confirmation.js")).toBe(1);
  await expect.poll(() => featureRequestCount("lessons.js")).toBe(1);
  await expect.poll(() => featureRequestCount("lesson-topic-highlights.js")).toBe(1);
  await expect.poll(() => featureRequestCount("lessons-ui.css")).toBe(1);
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("lessons"))).toBe(true);
  await expect.poll(() => page.evaluate(() => Boolean(window.SwiftDictionaryLessons?.initialise))).toBe(true);
  const lessonRuntimeState = await page.evaluate(() => ({
    activeCourse: window.SWIFT_ACTIVE_COURSE,
    sourceLessons: window.SWIFT_ENGLISH_LESSONS?.beginner?.length || 0,
    packageLessons: window.SWIFT_CONTENT_PACKAGES?.get("en")?.lessons?.permanent?.length || 0,
    packageBeginnerLessons: window.SWIFT_CONTENT_PACKAGES?.get("en")?.lessons?.permanent?.filter(item => item.difficulty === "beginner").length || 0,
    renderedCards: document.querySelectorAll("#lessonCards .lesson-card").length,
    summary: document.getElementById("lessonDifficultySummary")?.textContent || ""
  }));
  console.log("U3.2 Lessons lazy-load state:", JSON.stringify(lessonRuntimeState));
  expect(lessonRuntimeState.sourceLessons).toBeGreaterThan(0);
  expect(lessonRuntimeState.packageLessons).toBeGreaterThan(0);
  expect(lessonRuntimeState.packageBeginnerLessons).toBeGreaterThan(0);
  await expect.poll(() => page.locator("#lessonCards .lesson-card").count()).toBeGreaterThan(0);
  await expect.poll(() => featureRequestCount("daily-learning.js")).toBe(1);
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("dailyLearning"))).toBe(true);

  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#flashcardsPage")).toBeVisible();
  await expect.poll(() => featureRequestCount("flashcards.js")).toBe(1);
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("flashcards"))).toBe(true);

  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect.poll(() => featureRequestCount("favorite-collections.js")).toBe(1);
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("collections"))).toBe(true);

  await page.locator('[data-page="dictionary"]').click();
  await page.locator('[data-page="flashcards"]').click();
  await expect.poll(() => featureRequestCount("flashcards.js")).toBe(1);
  expect(featureRequestCount("daily-learning.js")).toBe(1);
  expect(featureRequestCount("lessons-ui.css")).toBe(1);
  expect(featureRequestCount("favorite-collections.js")).toBe(1);
  await page.locator('[data-page="quiz"]').click();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("quiz"))).toBe(true);
  expect(featureRequestCount("quiz.js")).toBe(1);
  expect(featureRequestCount("quiz-typing-practice.js")).toBe(1);
});

test("Malay Daily Discovery rebuilds when Malay content is loaded after the Daily Learning runtime", async ({ page }) => {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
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
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  await expect(page.locator(".word-card").first()).toBeVisible();
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();

  // Load the Daily Learning runtime in English first. Malay dictionary and
  // Daily Learning assets must not be needed until the learner switches.
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("dailyLearning"))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.SWIFT_MALAY_DAILY_LEARNING || null)).toBeNull();

  await page.locator("#courseSelect").selectOption("ms");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE)).toBe("ms");
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryContentLoader?.isLoaded("ms","dictionary","zh"))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryContentLoader?.isLoaded("ms","dailyLearning","zh"))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.SWIFT_MALAY_DAILY_LEARNING?.discovery?.length || 0)).toBeGreaterThanOrEqual(80);

  const state = await page.evaluate(() => ({
    dictionaryWords:window.SWIFT_MALAY_DICTIONARY?.length || 0,
    sourceTopics:window.SWIFT_MALAY_DAILY_LEARNING?.topics?.length || 0,
    sourceApplications:window.SWIFT_MALAY_DAILY_LEARNING?.applications?.length || 0,
    sourceDiscovery:window.SWIFT_MALAY_DAILY_LEARNING?.discovery?.length || 0,
    runtimeTopics:window.SWIFT_DAILY_LEARNING_CONTENT?.ms?.topics?.length || 0,
    runtimeApplications:window.SWIFT_DAILY_LEARNING_CONTENT?.ms?.applications?.length || 0,
    runtimeDiscovery:window.SWIFT_DAILY_LEARNING_CONTENT?.ms?.discovery?.length || 0,
    packageTopics:window.SWIFT_CONTENT_PACKAGES?.get("ms")?.dailyLearning?.topics?.length || 0,
    packageApplications:window.SWIFT_CONTENT_PACKAGES?.get("ms")?.dailyLearning?.applications?.length || 0,
    packageDiscovery:window.SWIFT_CONTENT_PACKAGES?.get("ms")?.dailyLearning?.discovery?.length || 0
  }));
  console.log("U3.2 late Malay Daily Learning state:", JSON.stringify(state));
  expect(state.dictionaryWords).toBeGreaterThan(0);
  expect(state.sourceTopics).toBeGreaterThanOrEqual(60);
  expect(state.sourceApplications).toBeGreaterThanOrEqual(60);
  expect(state.sourceDiscovery).toBeGreaterThanOrEqual(80);
  expect(state.runtimeTopics).toBe(state.sourceTopics);
  expect(state.runtimeApplications).toBe(state.sourceApplications);
  expect(state.runtimeDiscovery).toBe(state.sourceDiscovery);
  expect(state.packageTopics).toBe(state.sourceTopics);
  expect(state.packageApplications).toBe(state.sourceApplications);
  expect(state.packageDiscovery).toBe(state.sourceDiscovery);
});

test("Hanzi Writer is requested only when a Chinese word detail opens", async ({ page }) => {
  await page.addInitScript(() => {
    const dismissRelease = () => {
      const backdrop = document.getElementById("swiftReleaseBackdrop");
      if (backdrop && !backdrop.hidden) backdrop.querySelector(".swift-release-done, .swift-release-close")?.click();
    };
    const observer = new MutationObserver(dismissRelease);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismissRelease();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  const hanziRequests = [];
  page.on("request", request => {
    if (request.url().includes("hanzi-writer@3.7.3")) hanziRequests.push(request.url());
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
  await page.route("https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.HanziWriter = {};"
  }));
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  expect(hanziRequests).toHaveLength(0);
  await page.locator("#openDictionaryFilters").click();
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#search")).toBeEnabled({timeout:10000});
  await page.locator("#search").fill("你");
  const card = page.locator("#wordGrid .word-card").filter({hasText:"你"}).first();
  await expect(card).toBeVisible();
  await card.click();
  await expect.poll(() => hanziRequests.length).toBe(1);
});

test("automatic What's New dialog preserves page geometry and does not lock body scrolling", async ({ page }) => {
  await page.setViewportSize({width:1350,height:940});
  await page.addInitScript(() => {
    window.__swiftLayoutShifts = [];
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        const rect = value => value ? {
          x:value.x,y:value.y,width:value.width,height:value.height
        } : null;
        window.__swiftLayoutShifts.push({
          value:entry.value,
          sources:(entry.sources || []).map(source => ({
            node:source.node ? {
              tag:source.node.tagName,
              id:source.node.id || "",
              className:typeof source.node.className === "string" ? source.node.className.slice(0,120) : "",
              text:(source.node.textContent || "").trim().slice(0,100)
            } : null,
            previousRect:rect(source.previousRect),
            currentRect:rect(source.currentRect)
          }))
        });
      }
    }).observe({type:"layout-shift",buffered:true});
  });
  await page.route("**/data/release-notes.json*", async route => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
  await page.goto("/");
  await expect(page.locator("#swiftAuthLoading")).toBeHidden();
  await expect.poll(() => page.evaluate(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("en")))).toBe(true);
  await expect(page.locator("#swiftReleaseBackdrop")).toHaveCount(0);
  await page.evaluate(() => document.fonts?.ready);
  const before = await page.evaluate(() => {
    const shifts=window.__swiftLayoutShifts || [];
    return {
      overflow:getComputedStyle(document.body).overflow,
      innerWidth:window.innerWidth,
      clientWidth:document.documentElement.clientWidth,
      scrollY:window.scrollY,
      shiftCount:shifts.length,
      initialCls:shifts.reduce((sum,entry)=>sum+entry.value,0),
      initialSources:shifts.flatMap(entry=>entry.sources || []).slice(0,12)
    };
  });
  console.log("U3.2 initial layout-shift diagnostics", JSON.stringify({
    cls:before.initialCls,
    sources:before.initialSources
  }));
  expect(before.initialCls).toBeLessThan(0.1);
  await expect(page.locator("#swiftReleaseBackdrop")).toBeVisible({timeout:5000});
  await page.waitForTimeout(900);
  const after = await page.evaluate(start => ({
    overflow:getComputedStyle(document.body).overflow,
    innerWidth:window.innerWidth,
    clientWidth:document.documentElement.clientWidth,
    scrollY:window.scrollY,
    cls:(window.__swiftLayoutShifts || []).slice(start).reduce((sum,entry)=>sum+entry.value,0)
  }), before.shiftCount);
  expect(after.overflow).not.toBe("hidden");
  expect(after.innerWidth).toBe(before.innerWidth);
  expect(after.clientWidth).toBe(before.clientWidth);
  expect(after.scrollY).toBe(before.scrollY);
  expect(after.cls).toBeLessThan(0.1);
});

test("direct Quiz hash navigation loads the Quiz feature on demand", async ({ page }) => {
  const quizRequests = [];
  page.on("request", request => {
    if (request.url().includes("/quiz.js") || request.url().includes("/quiz-typing-practice.js")) quizRequests.push(request.url());
  });
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); dismiss(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/#quiz");
  await expect(page.locator("#quizPage")).toBeVisible();
  await expect(page.locator("#quizSignedOut")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("quiz"))).toBe(true);
  expect(quizRequests.filter(url => url.includes("/quiz-typing-practice.js"))).toHaveLength(1);
  expect(quizRequests.filter(url => url.includes("/quiz.js"))).toHaveLength(1);
});

test("Quiz feature retries a failed script without reloading the page", async ({ page }) => {
  let quizAttempts = 0;
  await page.addInitScript(() => {
    const release = () => {
      const backdrop = document.getElementById("swiftReleaseBackdrop");
      if (backdrop && !backdrop.hidden) backdrop.querySelector(".swift-release-done, .swift-release-close")?.click();
    };
    const observer = new MutationObserver(release);
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); release(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.route("**/quiz.js*", route => {
    quizAttempts += 1;
    return quizAttempts === 1 ? route.abort() : route.continue();
  });
  test.setTimeout(20000);
  await page.goto("/");
  await page.evaluate(() => {
    const backdrop = document.getElementById("swiftReleaseBackdrop");
    if (backdrop && !backdrop.hidden) backdrop.querySelector(".swift-release-done, .swift-release-close")?.click();
    if (typeof showPage !== "function") throw new Error("The shared page router is unavailable.");
    showPage("quiz");
  });
  await expect.poll(() => quizAttempts, { timeout: 5000 }).toBe(1);
  await expect(page.locator('[data-feature-load-error="quiz"]')).toBeVisible();
  await page.locator("#learningIntroDismiss").click({ force: true }).catch(() => {});
  await page.locator('[data-feature-load-error="quiz"] button').click({ force: true });
  await expect.poll(() => quizAttempts).toBe(2);
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("quiz"))).toBe(true);
  await expect(page.locator('[data-feature-load-error="quiz"]')).toHaveCount(0);
  await expect(page.locator("#quizSignedOut")).toBeVisible();
});

test("the standalone Premium information page loads its own stylesheet", async ({ page }) => {
  const styles = [];
  page.on("request", request => {
    if (request.url().includes("/premium-plan.css")) styles.push(request.url());
  });
  await page.goto("/premium-plan.html");
  await expect(page.locator(".premium-page")).toBeVisible();
  expect(styles).toHaveLength(1);
});

test("a stale feature request cannot initialise after navigation moves elsewhere", async ({ page }) => {
  let releaseQuiz;
  let markQuizRequestStarted;
  const quizRequestStarted = new Promise(resolve => { markQuizRequestStarted = resolve; });
  const quizRequestGate = new Promise(resolve => { releaseQuiz = resolve; });
  page.on("request", request => {
    if (new URL(request.url()).pathname.endsWith("/quiz.js")) markQuizRequestStarted();
  });
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); dismiss(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.route("**/quiz.js*", async route => {
    await quizRequestGate;
    await route.continue();
  });

  test.setTimeout(20000);
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  await page.evaluate(() => showPage("quiz"));
  await quizRequestStarted;
  await page.evaluate(() => showPage("dictionary"));
  releaseQuiz();

  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("quiz"))).toBe(true);
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  await expect(page.locator("#quizPage")).toBeHidden();
  await expect(page.locator("#quizSignedOut")).toBeHidden();
});

test("direct Lessons hash navigation loads Lessons and Daily Learning on demand", async ({ page }) => {
  const requests = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/lessons.js") || path.endsWith("/daily-learning.js")) requests.push(path);
  });
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); dismiss(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"
  }));

  await page.goto("/#lessons");
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("lessons"))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("dailyLearning"))).toBe(true);
  expect(requests.filter(path => path.endsWith("/lessons.js"))).toHaveLength(1);
  expect(requests.filter(path => path.endsWith("/daily-learning.js"))).toHaveLength(1);
});

test("direct Games hash navigation loads the Games hub on demand", async ({ page }) => {
  const requests = [];
  page.on("request", request => {
    if (new URL(request.url()).pathname.endsWith("/flashcards.js")) requests.push(request.url());
  });
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); dismiss(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"
  }));

  await page.goto("/#flashcards");
  await expect(page.locator("#flashcardsPage")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("flashcards"))).toBe(true);
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#gamesHub h2")).toHaveText("Games");
  await expect(page.locator("#flashcardsApp")).toBeHidden();
  expect(requests).toHaveLength(1);
});

 
test("precomputed Dictionary index preserves search semantics and logs constrained mobile latency", async ({ page }) => {
  page.on("pageerror",error=>console.log("[BROWSER PAGEERROR]",error.message,error.stack||""));
  page.on("console",message=>{if(message.type()==="error")console.log("[BROWSER CONSOLE ERROR]",message.text());});
  await page.setViewportSize({width:412,height:823});
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
  const measureSearch = async (course, queries) => {
    const result = await page.evaluate(queries => {
      const input = document.getElementById("search");
      const run = query => {
        input.value = query;
        const start = performance.now();
        input.dispatchEvent(new Event("input",{bubbles:true}));
        return performance.now() - start;
      };
      for (let warmup = 0; warmup < 5; warmup++) for (const query of queries) run(query);
      const samples = [];
      for (let iteration = 0; iteration < 12; iteration++) for (const query of queries) samples.push(run(query));
      input.value = "";
      input.dispatchEvent(new Event("input",{bubbles:true}));
      samples.sort((a,b)=>a-b);
      return {p50:+samples[Math.floor(samples.length*0.5)].toFixed(2),p75:+samples[Math.floor(samples.length*0.75)].toFixed(2),samples:samples.length};
    },queries);
    console.log("[Dictionary search render latency]",course,"412x823 / 4x CPU",JSON.stringify(result));
  };
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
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
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/");
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:10000});
  await expect.poll(() => page.evaluate(() => Boolean(window.SWIFT_DICTIONARY_SEARCH_INDEX))).toBe(true);
  await expect(page.locator("#search")).toBeEnabled({timeout:10000});

  await page.locator("#search").fill("ater");
  await expect(page.locator("#wordGrid .word-card").filter({hasText:"water"}).first()).toBeVisible();
  await measureSearch("en",["water","ater","house","tion","good","a","z","xyl"]);

  await page.locator("#openDictionaryFilters").click();
  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(() => page.evaluate(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("zh")))).toBe(true);
  await page.locator("#search").fill("ni");
  await expect(page.locator("#wordGrid .word-card").filter({hasText:"你"}).first()).toBeVisible();
  await measureSearch("zh",["shi","yi","人","zhong","de","xue"]);

  if (!await page.locator("#courseSelect").isVisible()) await page.locator("#openDictionaryFilters").click();
  await page.locator("#courseSelect").selectOption("ms");
  await expect.poll(() => page.evaluate(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("ms"))),{timeout:15000}).toBe(true);
  await page.locator("#search").fill("berjalan");
  await expect(page.locator("#wordGrid .word-card").filter({hasText:"jalan"}).first()).toBeVisible();
  await measureSearch("ms",["makan","kan","ber","per","meng","jalan","a","xyl"]);
  await cdp.detach();
});


test("page loading overlay blocks navigation and page interaction until the requested feature is ready", async ({ page }) => {
  await installReleaseAndIntroDismissal(page);
  let releaseQuiz;
  let quizRequestStarted = false;
  const quizGate = new Promise(resolve => { releaseQuiz = resolve; });
  await page.route("**/quiz.js*", async route => {
    quizRequestStarted = true;
    await quizGate;
    await route.continue();
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return { auth: { getSession: async function(){ return { data: { session: null }, error: null }; }, onAuthStateChange: function(){ return { data: { subscription: { unsubscribe: function(){} } } }; }, signOut: async function(){ return { error: null }; } } }; } };"
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());

  await page.goto("/", { waitUntil:"domcontentloaded" });
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:10000});
  await expect(page.locator("#search")).toBeEnabled({timeout:15000});
  await page.locator('[data-page="quiz"]').click();
  await expect.poll(() => quizRequestStarted, { timeout:10000 }).toBe(true);
  await expect(page.locator("#swiftPageLoading")).toBeVisible({timeout:5000});
  await expect(page.locator("#swiftPageLoading [role='status'][aria-live='polite']")).toBeVisible();
  await expect(page.locator("#swiftPageLoadingTitle")).toContainText("Loading Quiz");
  await expect.poll(() => page.locator("#swiftPageLoading").evaluate(element => getComputedStyle(element).backdropFilter)).toBe("none");
  await expect.poll(() => page.locator("#swiftPageLoading").evaluate(element => getComputedStyle(element).backgroundColor)).toBe("rgb(16, 23, 34)");
  await expect.poll(() => page.locator("#swiftPageLoading").evaluate(element => getComputedStyle(element).backdropFilter)).toBe("none");
  await expect.poll(() => page.locator("main").evaluate(element => element.inert)).toBe(true);
  await expect.poll(() => page.locator("body > header").evaluate(element => element.inert)).toBe(true);

  releaseQuiz();
  await expect(page.locator("#swiftPageLoading")).toBeHidden({timeout:10000});
  await expect.poll(() => page.locator("main").evaluate(element => element.inert)).toBe(false);
  await expect.poll(() => page.locator("body > header").evaluate(element => element.inert)).toBe(false);
  await expect(page.locator("#quizPage")).toBeVisible();
});

test("leaving the Games hub hides the Flashcards overlay and restores the hub on return", async ({ page }) => {
  await installReleaseAndIntroDismissal(page);
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/");
  await expect(page.locator("#search")).toBeEnabled({timeout:15000});
  await page.locator('[data-page="flashcards"]').click();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("flashcards"))).toBe(true);
  await expect(page.locator("#flashcardsPage")).toBeVisible();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#flashcardsApp")).toBeHidden();
  await page.evaluate(() => {
    const overlay = document.getElementById("flashOverlayRoot");
    if (overlay) overlay.hidden = false;
  });
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#flashcardsPage")).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.getElementById("flashOverlayRoot")?.hidden)).toBe(true);
  await expect.poll(() => page.locator("#flashcardsApp").evaluate(element => element.childElementCount)).toBe(0);
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#flashcardsPage")).toBeVisible();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#flashcardsApp")).toBeHidden();
  await expect(page.locator("#flashOverlayRoot .flash-modal-backdrop")).toHaveCount(0);
});

test("leaving Lessons releases generated lesson cards and rebuilds them on return", async ({ page }) => {
  await installReleaseAndIntroDismissal(page);
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/");
  await expect(page.locator("#search")).toBeEnabled({timeout:15000});
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect.poll(() => page.locator("#lessonCards .lesson-card").count()).toBeGreaterThan(0);
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#lessonsPage")).toBeHidden();
  await expect.poll(() => page.locator("#lessonCards").evaluate(element => element.childElementCount)).toBe(0);
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage")).toBeVisible();
  await expect.poll(() => page.locator("#lessonCards .lesson-card").count()).toBeGreaterThan(0);
});
