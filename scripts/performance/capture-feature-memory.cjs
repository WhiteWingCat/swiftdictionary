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
  const browserErrors = [];
  page.on("console", message => {
    if (message.type() === "error") browserErrors.push({
      type:"console",
      text:message.text(),
      location:message.location()
    });
  });
  page.on("pageerror", error => browserErrors.push({
    type:"pageerror",
    text:error.message,
    stack:error.stack || null
  }));
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Performance.enable");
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
  const networkLoads = [];
  const pendingNetworkResponses = new Map();
  cdp.on("Network.responseReceived", event => {
    const headers = event.response.headers || {};
    pendingNetworkResponses.set(event.requestId, {
      url: event.response.url,
      status: event.response.status,
      mimeType: event.response.mimeType,
      cacheControl: headers["cache-control"] || headers["Cache-Control"] || null,
      contentEncoding: headers["content-encoding"] || headers["Content-Encoding"] || null,
      contentLength: headers["content-length"] || headers["Content-Length"] || null,
      etag: headers.etag || headers.ETag || null,
      age: headers.age || headers.Age || null,
      cfCacheStatus: headers["cf-cache-status"] || headers["CF-Cache-Status"] || null
    });
  });
  cdp.on("Network.loadingFinished", event => {
    const response = pendingNetworkResponses.get(event.requestId);
    if (response) networkLoads.push({ ...response, encodedDataLength: event.encodedDataLength });
    pendingNetworkResponses.delete(event.requestId);
  });
  cdp.on("Network.loadingFailed", event => {
    const response = pendingNetworkResponses.get(event.requestId);
    if (response) networkLoads.push({ ...response, failed: event.errorText });
    pendingNetworkResponses.delete(event.requestId);
  });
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
  const getCdpMetrics = async () => {
    const result = await cdp.send("Performance.getMetrics");
    return Object.fromEntries(result.metrics.map(metric => [metric.name, metric.value]));
  };
  const collectRuntimeMetrics = async () => {
    const before = await getCdpMetrics();
    await cdp.send("HeapProfiler.collectGarbage").catch(() => {});
    const after = await getCdpMetrics();
    return {
      jsHeapUsedBeforeGcBytes: Number.isFinite(before.JSHeapUsedSize) ? Math.round(before.JSHeapUsedSize) : null,
      jsHeapUsedAfterGcBytes: Number.isFinite(after.JSHeapUsedSize) ? Math.round(after.JSHeapUsedSize) : null,
      jsHeapTotalAfterGcBytes: Number.isFinite(after.JSHeapTotalSize) ? Math.round(after.JSHeapTotalSize) : null,
      cdpDomNodes: Number.isFinite(after.Nodes) ? after.Nodes : null,
      cdpDocuments: Number.isFinite(after.Documents) ? after.Documents : null,
      scriptDurationDeltaMs: Number.isFinite(before.ScriptDuration) && Number.isFinite(after.ScriptDuration) ? Math.round((after.ScriptDuration-before.ScriptDuration)*1000*10)/10 : null,
      taskDurationDeltaMs: Number.isFinite(before.TaskDuration) && Number.isFinite(after.TaskDuration) ? Math.round((after.TaskDuration-before.TaskDuration)*1000*10)/10 : null
    };
  };
  try {
    const coldNetworkStart = networkLoads.length;
    const response = await page.goto(target, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForFunction(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("en")), null, { timeout: 30000 });
    await page.waitForLoadState("load", { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(500);

    const collectLoad = async (label, networkStart) => {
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
      const runtime = await collectRuntimeMetrics();
      const loads = networkLoads.slice(networkStart);
      return {
        ...metrics,
        ...runtime,
        completedNetworkResponses: loads.length,
        networkTransferBytes: loads.reduce((sum, item) => sum + (item.encodedDataLength || 0), 0),
        networkLoads: loads
      };
    };

    const cold = await collectLoad("cold", coldNetworkStart);
    const coldResponses = responses.slice();

    // Dismiss the one-time What's New overlay in this isolated, unauthenticated browser context.
    try {
      await page.waitForSelector("#swiftReleaseBackdrop:not([hidden])", { state: "visible", timeout: 5000 });
      await page.locator(".swift-release-done").click({ timeout: 3000 });
      await page.waitForTimeout(250);
    } catch {}

    const warmNetworkStart = networkLoads.length;
    const warmRequestStart = requests.length;
    const warmResponseStart = responses.length;
    await page.reload({ waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForFunction(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("en")), null, { timeout: 30000 });
    await page.waitForLoadState("load", { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(500);
    const warm = await collectLoad("warm", warmNetworkStart);
    const warmRequests = requests.slice(warmRequestStart);
    const warmResponses = responses.slice(warmResponseStart);

    const snapshot = async (name, action, visibleSelector, featureName = null) => {
      const before = await page.evaluate(() => performance.now());
      const networkLoadStart = networkLoads.length;
      const cdpBefore = await getCdpMetrics();
      const requestCountBefore = requests.length;
      const responseCountBefore = responses.length;
      const browserErrorStart = browserErrors.length;
      const startedAt = Date.now();
      let actionMs = null;
      let visibleMs = null;
      let settledMs = null;
      const featureNames = Array.isArray(featureName) ? featureName : (featureName ? [featureName] : []);
      const featureReadyMsByName = {};
      let featureLoaderAvailable = false;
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
        if (featureNames.length) {
          featureLoaderAvailable = await page.evaluate(() => typeof window.SwiftDictionaryFeatureLoader?.isLoaded === "function");
          if (featureLoaderAvailable) {
            for (const name of featureNames) {
              await page.waitForFunction(feature => window.SwiftDictionaryFeatureLoader?.isLoaded(feature) === true, name, { timeout: 15000 });
              featureReadyMsByName[name] = Date.now() - startedAt;
            }
          }
        }
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        settledMs = Date.now() - startedAt;
      } catch (e) {
        error = String(e);
      }
      const elapsedMs = Date.now() - startedAt;
      await cdp.send("HeapProfiler.collectGarbage").catch(() => {});
      const cdpAfter = await getCdpMetrics();
      const stepNetworkLoads = networkLoads.slice(networkLoadStart);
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
      steps.push({
        name,
        elapsedMs,
        actionMs,
        visibleMs,
        settledMs,
        featureNames,
        featureLoaderAvailable,
        featureReadyMs: Object.values(featureReadyMsByName).length ? Math.max(...Object.values(featureReadyMsByName)) : null,
        featureReadyMsByName,
        requestEvents: requests.length - requestCountBefore,
        responseEvents: responses.length - responseCountBefore,
        browserErrors: browserErrors.slice(browserErrorStart),
        responseStatuses: responses.slice(responseCountBefore).map(item => item.status),
        requestUrls: requests.slice(requestCountBefore).map(item => item.url),
        completedNetworkResponses: stepNetworkLoads.length,
        networkTransferBytes: stepNetworkLoads.reduce((sum, item) => sum + (item.encodedDataLength || 0), 0),
        networkLoads: stepNetworkLoads,
        jsHeapUsedBeforeGcBytes: Number.isFinite(cdpBefore.JSHeapUsedSize) ? Math.round(cdpBefore.JSHeapUsedSize) : null,
        jsHeapUsedAfterGcBytes: Number.isFinite(cdpAfter.JSHeapUsedSize) ? Math.round(cdpAfter.JSHeapUsedSize) : null,
        jsHeapTotalAfterGcBytes: Number.isFinite(cdpAfter.JSHeapTotalSize) ? Math.round(cdpAfter.JSHeapTotalSize) : null,
        cdpDomNodes: Number.isFinite(cdpAfter.Nodes) ? cdpAfter.Nodes : null,
        cdpDocuments: Number.isFinite(cdpAfter.Documents) ? cdpAfter.Documents : null,
        scriptDurationDeltaMs: Number.isFinite(cdpBefore.ScriptDuration) && Number.isFinite(cdpAfter.ScriptDuration) ? Math.round((cdpAfter.ScriptDuration-cdpBefore.ScriptDuration)*1000*10)/10 : null,
        taskDurationDeltaMs: Number.isFinite(cdpBefore.TaskDuration) && Number.isFinite(cdpAfter.TaskDuration) ? Math.round((cdpAfter.TaskDuration-cdpBefore.TaskDuration)*1000*10)/10 : null,
        ...metrics,
        error
      });
    };

    const openPage = pageName => snapshot("open-" + pageName, async () => {
      await page.locator('[data-page="' + pageName + '"]').click({ timeout: 3000 });
    }, "#" + (pageName === "flashcards" ? "flashcardsPage" : pageName + "Page") + ":not([hidden])", {
      lessons: ["lessons", "dailyLearning"], quiz: ["quiz"], flashcards: ["flashcards"]
    }[pageName] || null);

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
    for (let cycle = 2; cycle <= 5; cycle++) {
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

    await snapshot("open-chinese-stroke-order", async () => {
      await page.locator("#courseSelect").selectOption("zh", { timeout: 3000 });
      await page.locator("#search").fill("");
      await page.waitForTimeout(80);
      await page.locator("#search").fill("你", { timeout: 3000 });
      await page.waitForFunction(() => [...document.querySelectorAll("#wordGrid .word-card .word-name")]
        .some(node => String(node.textContent || "").trim().includes("你")), null, { timeout: 5000 });
      await page.locator("#wordGrid .word-card").filter({ hasText:"你" }).first().click();
    }, null, "strokeOrder");

    // Profile is account-gated. Measure it only on the isolated Pages preview,
    // where the mock adapter is intentionally available. Production builds strip it.
    if (target.includes("perf-u3-2-feature-splitting")) {
      await page.goto(target + (target.includes("?") ? "&" : "?") + "swiftMock=1", { waitUntil:"domcontentloaded", timeout:45000 });
      const mockAccountReady = await page.waitForFunction(
        () => Boolean(window.__swiftDictionaryMock?.activeUser?.()),
        null,
        { timeout:5000 }
      ).then(() => true).catch(() => false);
      if (mockAccountReady) {
        await page.waitForFunction(() => Boolean(window.SWIFT_CONTENT_PACKAGES?.get("en")), null, { timeout:15000 });
        await snapshot("open-profile-collections", async () => {
          await page.locator("#accountButton").click({ timeout:5000 });
          await page.locator("#menuProfile").click({ timeout:5000 });
        }, "#profilePage:not([hidden])", "collections");

        // Measure each Dashboard section independently, then revisit them to distinguish
        // first-render cost from warm in-session tab switching.
        const dashboardTabs = ["favourites", "progress", "history", "analytics"];
        for (const tab of dashboardTabs) {
          const panelId = {
            favourites:"dashboardTabFavourites",
            progress:"dashboardTabProgress",
            history:"dashboardTabHistory",
            analytics:"dashboardTabAnalytics"
          }[tab];
          await snapshot("dashboard-first-open-" + tab, async () => {
            await page.locator('[data-dashboard-tab="' + tab + '"]').click({ timeout:5000 });
          }, "#" + panelId + ":not([hidden])");
        }
        for (const tab of ["history", "progress", "favourites", "analytics"]) {
          const panelId = {
            favourites:"dashboardTabFavourites",
            progress:"dashboardTabProgress",
            history:"dashboardTabHistory",
            analytics:"dashboardTabAnalytics"
          }[tab];
          await snapshot("dashboard-warm-visit-" + tab, async () => {
            await page.locator('[data-dashboard-tab="' + tab + '"]').click({ timeout:5000 });
          }, "#" + panelId + ":not([hidden])");
        }
      } else {
        steps.push({ name:"open-profile-collections", skipped:"Disposable mock account is unavailable on this Pages preview; local browser regression covers this route." });
      }
    }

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
      steps,
      browserErrors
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
      note: "Unauthenticated synthetic navigation only. No account data is read or written. Cold/warm loads share one disposable browser context. Network and CPU throttling are emulated with Chromium CDP; transfer bytes use CDP Network.loadingFinished encodedDataLength, and heap metrics use CDP Performance metrics with explicit garbage collection.",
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
