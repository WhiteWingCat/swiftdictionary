const fs = require("node:fs");
const { chromium } = require("playwright");

const target = process.env.SWIFT_URL || "https://swiftdictionary.pages.dev/";
const output = process.env.OUTPUT_PATH || "feature-memory-diagnostic.json";

async function capture(browser, profile) {
  const context = await browser.newContext({
    viewport: profile.viewport,
    deviceScaleFactor: profile.deviceScaleFactor,
    isMobile: profile.isMobile,
    hasTouch: profile.isMobile
  });
  const page = await context.newPage();
  const requests = [];
  page.on("request", request => requests.push({ url: request.url(), method: request.method(), at: Date.now() }));

  await page.addInitScript(() => {
    window.__swiftLongTasks = [];
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          window.__swiftLongTasks.push({ startTime: entry.startTime, duration: entry.duration });
        }
      }).observe({ type: "longtask", buffered: true });
    } catch {}
  });

  const steps = [];
  try {
    const response = await page.goto(target, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForFunction(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("en")), null, { timeout: 30000 });
    await page.waitForTimeout(1000);
    // Dismiss the one-time What's New overlay in this isolated, unauthenticated browser context.
    try {
      await page.waitForSelector("#swiftReleaseBackdrop:not([hidden])", { state: "visible", timeout: 5000 });
      await page.locator(".swift-release-done").click({ timeout: 3000 });
      await page.waitForTimeout(250);
    } catch {}

    const snapshot = async (name, action, visibleSelector) => {
      const before = await page.evaluate(() => performance.now());
      const requestCountBefore = requests.length;
      const startedAt = Date.now();
      let error = null;
      try {
        await action();
        // Each learning page has a one-time guide. Dismiss it in this disposable guest context
        // so subsequent feature navigation measures the page rather than a modal overlay.
        const guide = page.locator("#learningIntroBackdrop");
        if (await guide.isVisible().catch(() => false)) {
          await page.locator("#learningIntroDismiss").click({ timeout: 3000 });
        }
        if (visibleSelector) await page.waitForSelector(visibleSelector, { state: "visible", timeout: 3000 });
        await page.waitForTimeout(500);
      } catch (e) {
        error = String(e);
      }
      const elapsedMs = Date.now() - startedAt;
      const metrics = await page.evaluate((mark) => {
        const memory = performance.memory ? {
          usedJSHeapSize: performance.memory.usedJSHeapSize,
          totalJSHeapSize: performance.memory.totalJSHeapSize,
          jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
        } : null;
        const resources = performance.getEntriesByType("resource")
          .filter(entry => entry.startTime >= mark)
          .map(entry => ({
            name: entry.name,
            initiatorType: entry.initiatorType,
            duration: Math.round(entry.duration * 10) / 10,
            transferSize: entry.transferSize || 0,
            encodedBodySize: entry.encodedBodySize || 0,
            decodedBodySize: entry.decodedBodySize || 0
          }));
        return {
          currentUrl: location.href,
          visiblePageIds: ["dictionaryPage","lessonsPage","quizPage","flashcardsPage","profilePage","preferencesPage"]
            .filter(id => { const el = document.getElementById(id); return el && !el.hidden; }),
          heap: memory,
          domNodeCount: document.getElementsByTagName("*").length,
          longTaskCount: (window.__swiftLongTasks || []).length,
          longTaskDurationMs: (window.__swiftLongTasks || []).reduce((sum, task) => sum + task.duration, 0),
          resourceEntries: resources.length,
          resourceTransferBytes: resources.reduce((sum, item) => sum + item.transferSize, 0),
          resources
        };
      }, before);
      steps.push({
        name,
        elapsedMs,
        requestEvents: requests.length - requestCountBefore,
        requestUrls: requests.slice(requestCountBefore).map(item => item.url),
        ...metrics,
        error
      });
    };

    await snapshot("open-lessons", async () => {
      await page.locator('[data-page="lessons"]').click({ timeout: 3000 });
    }, "#lessonsPage:not([hidden])");

    await snapshot("open-quiz", async () => {
      await page.locator('[data-page="quiz"]').click({ timeout: 3000 });
    }, "#quizPage:not([hidden])");

    await snapshot("open-flashcards", async () => {
      await page.locator('[data-page="flashcards"]').click({ timeout: 3000 });
    }, "#flashcardsPage:not([hidden])");

    // Signed-out users are intentionally redirected away from account-only pages.
    await snapshot("guest-dashboard-redirect", async () => {
      await page.locator("#accountButton").click({ timeout: 3000 });
      await page.locator("#menuProfile").click({ timeout: 3000 });
    });

    await snapshot("guest-preferences-redirect", async () => {
      await page.locator("#accountButton").click({ timeout: 3000 });
      await page.locator("#menuPreferences").click({ timeout: 3000 });
    });

    for (const course of ["zh", "ms", "en"]) {
      await snapshot("select-course-" + course, async () => {
        await page.locator("#courseSelect").selectOption(course, { timeout: 3000 });
      });
    }

    for (const language of ["zh", "ms", "en"]) {
      await snapshot("select-translation-" + language, async () => {
        await page.locator("#translationSelect").selectOption(language, { timeout: 3000 });
      });
    }

    await snapshot("return-dictionary", async () => {
      await page.locator('[data-page="dictionary"]').click({ timeout: 3000 });
    }, "#dictionaryPage:not([hidden])");

    return {
      profile: profile.name,
      status: response?.status() || null,
      title: await page.title(),
      viewport: profile.viewport,
      initialHeap: steps[0]?.heap || null,
      steps
    };
  } catch (error) {
    return { profile: profile.name, error: String(error), steps };
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    const results = [];
    results.push(await capture(browser, { name: "desktop", viewport: { width: 1350, height: 940 }, deviceScaleFactor: 1, isMobile: false }));
    results.push(await capture(browser, { name: "mobile", viewport: { width: 412, height: 823 }, deviceScaleFactor: 2, isMobile: true }));
    const report = {
      target,
      capturedAt: new Date().toISOString(),
      browserVersion: browser.version(),
      note: "Unauthenticated synthetic navigation only. No account data is read or written. Heap values use Chromium performance.memory when exposed.",
      results
    };
    fs.writeFileSync(output, JSON.stringify(report, null, 2));
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  } finally {
    await browser.close();
  }
})().catch(error => {
  process.stderr.write(String(error.stack || error) + "\n");
  process.exitCode = 1;
});
