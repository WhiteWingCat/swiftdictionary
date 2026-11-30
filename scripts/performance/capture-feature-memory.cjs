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
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: profile.latencyMs,
    downloadThroughput: profile.downloadBytesPerSecond,
    uploadThroughput: profile.uploadBytesPerSecond,
    connectionType: profile.connectionType
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: profile.cpuSlowdownMultiplier });
  const requests = [];
  const responses = [];
  await cdp.send("Performance.enable");
  const collectCdpRuntime = async () => {
    // Collect after GC so repeated feature/course cycles can be compared for retained heap.
    await cdp.send("HeapProfiler.collectGarbage").catch(() => {});
    const heap = await cdp.send("Runtime.getHeapUsage").catch(() => null);
    const performance = await cdp.send("Performance.getMetrics").catch(() => ({ metrics: [] }));
    const values = Object.fromEntries((performance.metrics || []).map(metric => [metric.name, metric.value]));
    return {
      runtimeHeapUsedBytes: heap?.usedSize ?? null,
      runtimeHeapTotalBytes: heap?.totalSize ?? null,
      runtimeEmbedderHeapUsedBytes: heap?.embedderHeapUsedSize ?? null,
      runtimeBackingStorageBytes: heap?.backingStorageSize ?? null,
      cdpRuntimeMetrics: Object.fromEntries(
        ["JSHeapUsedSize", "JSHeapTotalSize", "Nodes", "Documents", "JSEventListeners",
          "LayoutCount", "RecalcStyleCount", "TaskDuration", "ScriptDuration",
          "LayoutDuration", "RecalcStyleDuration"]
          .filter(name => Number.isFinite(values[name]))
          .map(name => [name, values[name]])
      )
    };
  };
  page.on("request", request => requests.push({ url: request.url(), method: request.method(), at: Date.now() }));
  page.on("response", response => {
    const headers = response.headers();
    responses.push({
      url: response.url(),
      status: response.status(),
      cacheControl: headers["cache-control"] || null,
      etag: headers.etag || null,
      age: headers.age || null,
      cfCacheStatus: headers["cf-cache-status"] || null,
      contentEncoding: headers["content-encoding"] || null
    });
  });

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
    await page.waitForLoadState("load", { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(500);

    const collectLoad = async label => {
      const metrics = await page.evaluate(async label => {
        const nav = performance.getEntriesByType("navigation")[0];
        const resources = performance.getEntriesByType("resource");
        const memoryBeforeGc = performance.memory?.usedJSHeapSize ?? null;
        const forcedGcAvailable = typeof window.gc === "function";
        if (forcedGcAvailable) window.gc();
        const memoryAfterGc = performance.memory?.usedJSHeapSize ?? null;
        const byType = {};
        for (const entry of resources) {
          byType[entry.initiatorType] = (byType[entry.initiatorType] || 0) + (entry.transferSize || 0);
        }
        let originStorageEstimate = null;
        try {
          const estimate = await navigator.storage?.estimate?.();
          if (estimate) originStorageEstimate = { usageBytes: estimate.usage ?? null, quotaBytes: estimate.quota ?? null };
        } catch {}
        let cacheStorageNames = [];
        try { cacheStorageNames = await caches.keys(); } catch {}
        let indexedDBDatabaseNames = null;
        try {
          if (typeof indexedDB.databases === "function") indexedDBDatabaseNames = (await indexedDB.databases()).map(database => database.name).filter(Boolean);
        } catch {}
        return {
          label,
          navigationTimingMs: nav ? {
            ttfb: Math.round((nav.responseStart - nav.requestStart) * 10) / 10,
            domInteractive: Math.round(nav.domInteractive * 10) / 10,
            domContentLoaded: Math.round(nav.domContentLoadedEventEnd * 10) / 10,
            loadEventEnd: Math.round(nav.loadEventEnd * 10) / 10
          } : null,
          resourceCount: resources.length,
          transferBytes: resources.reduce((sum, item) => sum + (item.transferSize || 0), 0),
          encodedBodyBytes: resources.reduce((sum, item) => sum + (item.encodedBodySize || 0), 0),
          decodedBodyBytes: resources.reduce((sum, item) => sum + (item.decodedBodySize || 0), 0),
          transferBytesByInitiator: byType,
          heapBeforeGcBytes: memoryBeforeGc,
          heapAfterGcBytes: memoryAfterGc,
          forcedGcAvailable,
          domNodeCount: document.getElementsByTagName("*").length,
          longTaskCount: (window.__swiftLongTasks || []).length,
          longTaskDurationMs: (window.__swiftLongTasks || []).reduce((sum, task) => sum + task.duration, 0),
          browserStorage: {
            localStorageKeyCount: localStorage.length,
            sessionStorageKeyCount: sessionStorage.length,
            cacheStorageNames,
            indexedDBDatabaseNames,
            originStorageEstimate
          }
        };
      }, label);
      return { ...metrics, ...await collectCdpRuntime() };
    };

    const cold = await collectLoad("cold");
    const coldResponses = responses.slice();

    // Dismiss the one-time What's New overlay in this isolated, unauthenticated browser context.
    try {
      await page.waitForSelector("#swiftReleaseBackdrop:not([hidden])", { state: "visible", timeout: 5000 });
      await page.locator(".swift-release-done").click({ timeout: 3000 });
      await page.waitForTimeout(250);
    } catch {}

    const warmRequestStart = requests.length;
    const warmResponseStart = responses.length;
    await page.reload({ waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForFunction(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("en")), null, { timeout: 30000 });
    await page.waitForLoadState("load", { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(500);
    const warm = await collectLoad("warm");
    const warmRequests = requests.slice(warmRequestStart);
    const warmResponses = responses.slice(warmResponseStart);

    const snapshot = async (name, action, visibleSelector) => {
      const before = await page.evaluate(() => performance.now());
      const requestCountBefore = requests.length;
      const responseCountBefore = responses.length;
      const startedAt = Date.now();
      let actionMs = null;
      let visibleMs = null;
      let settledMs = null;
      let error = null;
      try {
        await action();
        actionMs = Date.now() - startedAt;
        // Each learning page has a one-time guide. Dismiss it in this disposable guest context
        // so subsequent feature navigation measures the page rather than a modal overlay.
        const guide = page.locator("#learningIntroBackdrop");
        if (await guide.isVisible().catch(() => false)) {
          await page.locator("#learningIntroDismiss").click({ timeout: 3000 });
        }
        if (visibleSelector) await page.waitForSelector(visibleSelector, { state: "visible", timeout: 3000 });
        visibleMs = Date.now() - startedAt;
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        settledMs = Date.now() - startedAt;
      } catch (e) {
        error = String(e);
      }
      const elapsedMs = Date.now() - startedAt;
      const metrics = await page.evaluate(mark => {
        const heapBeforeGcBytes = performance.memory?.usedJSHeapSize ?? null;
        const forcedGcAvailable = typeof window.gc === "function";
        if (forcedGcAvailable) window.gc();
        const heapAfterGcBytes = performance.memory?.usedJSHeapSize ?? null;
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
          heapBeforeGcBytes,
          heapAfterGcBytes,
          forcedGcAvailable,
          domNodeCount: document.getElementsByTagName("*").length,
          longTaskCount: (window.__swiftLongTasks || []).length,
          longTaskDurationMs: (window.__swiftLongTasks || []).reduce((sum, task) => sum + task.duration, 0),
          resourceEntries: resources.length,
          resourceTransferBytes: resources.reduce((sum, item) => sum + item.transferSize, 0),
          resources
        };
      }, before);
      const cdpRuntime = await collectCdpRuntime();
      steps.push({
        name,
        elapsedMs,
        actionMs,
        visibleMs,
        settledMs,
        requestEvents: requests.length - requestCountBefore,
        responseEvents: responses.length - responseCountBefore,
        responseStatuses: responses.slice(responseCountBefore).map(item => item.status),
        requestUrls: requests.slice(requestCountBefore).map(item => item.url),
        ...metrics,
        ...cdpRuntime,
        error
      });
    };

    const openPage = pageName => snapshot("open-" + pageName, async () => {
      await page.locator('[data-page="' + pageName + '"]').click({ timeout: 3000 });
    }, "#" + (pageName === "flashcards" ? "flashcardsPage" : pageName + "Page") + ":not([hidden])");

    await openPage("lessons");
    await openPage("quiz");
    await openPage("flashcards");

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

    await openPage("dictionary");

    // Repeat the feature and course-switch cycle to reveal retained heap or DOM growth.
    for (let cycle = 2; cycle <= 3; cycle++) {
      await openPage("lessons");
      await openPage("quiz");
      await openPage("flashcards");
      await openPage("dictionary");
      for (const course of ["zh", "ms", "en"]) {
        await snapshot("cycle-" + cycle + "-course-" + course, async () => {
          await page.locator("#courseSelect").selectOption(course, { timeout: 3000 });
        });
      }
      await openPage("dictionary");
    }

    const measureSearch = async (language, query) => {
      const runs = [];
      for (let run = 1; run <= 3; run++) {
        await page.locator("#search").fill("");
        await page.waitForTimeout(80);
        const startedAt = Date.now();
        let error = null;
        try {
          await page.locator("#search").fill(query, { timeout: 3000 });
          await page.waitForFunction(needle => {
            const words = [...document.querySelectorAll("#wordGrid .word-card .word-name")]
              .map(node => String(node.textContent || "").trim().toLocaleLowerCase());
            return words.some(word => word.includes(String(needle).toLocaleLowerCase()));
          }, query, { timeout: 5000 });
        } catch (e) {
          error = String(e);
        }
        const elapsedMs = Date.now() - startedAt;
        const resultCount = await page.locator("#wordGrid .word-card").count();
        const matchedWords = await page.locator("#wordGrid .word-card .word-name").allTextContents();
        runs.push({ run, elapsedMs, resultCount, matchedWords: matchedWords.slice(0, 8), error });
      }
      await page.locator("#search").fill("");
      await page.waitForTimeout(80);
      steps.push({ name: "dictionary-search-" + language, query, runs });
    };

    await page.locator("#courseSelect").selectOption("zh", { timeout: 3000 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await measureSearch("zh", "水");
    await page.locator("#courseSelect").selectOption("ms", { timeout: 3000 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await measureSearch("ms", "air");
    await page.locator("#courseSelect").selectOption("en", { timeout: 3000 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await measureSearch("en", "water");

    return {
      profile: profile.name,
      status: response?.status() || null,
      title: await page.title(),
      viewport: profile.viewport,
      networkProfile: {
        latencyMs: profile.latencyMs,
        downloadBytesPerSecond: profile.downloadBytesPerSecond,
        uploadBytesPerSecond: profile.uploadBytesPerSecond,
        cpuSlowdownMultiplier: profile.cpuSlowdownMultiplier,
        connectionType: profile.connectionType
      },
      coldWarm: {
        cold,
        warm,
        coldResponseCount: coldResponses.length,
        coldStatusCounts: coldResponses.reduce((acc, item) => { acc[item.status] = (acc[item.status] || 0) + 1; return acc; }, {}),
        coldResponseHeaders: coldResponses,
        warmRequestCount: warmRequests.length,
        warmStatusCounts: warmResponses.reduce((acc, item) => { acc[item.status] = (acc[item.status] || 0) + 1; return acc; }, {}),
        warmResponseHeaders: warmResponses
      },
      steps
    };
  } catch (error) {
    return { profile: profile.name, error: String(error), steps };
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage", "--js-flags=--expose-gc"] });
  try {
    const results = [];
    results.push(await capture(browser, {
      name: "desktop", viewport: { width: 1350, height: 940 }, deviceScaleFactor: 1, isMobile: false,
      latencyMs: 40, downloadBytesPerSecond: 1280000, uploadBytesPerSecond: 0,
      cpuSlowdownMultiplier: 1, connectionType: "ethernet"
    }));
    results.push(await capture(browser, {
      name: "mobile", viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true,
      latencyMs: 150, downloadBytesPerSecond: 204800, uploadBytesPerSecond: 84375,
      cpuSlowdownMultiplier: 4, connectionType: "cellular4g"
    }));
    const report = {
      target,
      capturedAt: new Date().toISOString(),
      browserVersion: browser.version(),
      note: "Unauthenticated synthetic navigation only. No account data is read or written. Cold/warm loads share one disposable browser context. Network and CPU throttling are emulated with Chromium CDP. Runtime heap snapshots use CDP Runtime.getHeapUsage after a best-effort forced garbage collection; performance.memory is retained only as a secondary coarse reading.",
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
