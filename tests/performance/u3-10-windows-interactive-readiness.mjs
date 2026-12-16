import { chromium } from "playwright";
import fs from "node:fs";

const target = process.env.TARGET_URL || "https://swiftdictionary.pages.dev/";
const output = process.env.OUTPUT_PATH || "u3-10-windows-interactive-readiness.json";
const sampleCount = 3;
const warmReloadCount = 3;
const browsers = [
  { name:"Google Chrome stable", channel:"chrome" },
  { name:"Microsoft Edge", channel:"msedge" }
];
const results = [];

function safePath(value) {
  try { return new URL(value).pathname; } catch { return String(value).slice(0,200); }
}

function installObservers(page) {
  return page.addInitScript(() => {
    window.__swiftPerf = { cls:0, longTaskCount:0, longTaskDuration:0, searchStartedAt:null, searchRenderedAt:null };
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__swiftPerf.cls += entry.value;
      }).observe({ type:"layout-shift", buffered:true });
    } catch {}
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          window.__swiftPerf.longTaskCount += 1;
          window.__swiftPerf.longTaskDuration += entry.duration;
        }
      }).observe({ type:"longtask", buffered:true });
    } catch {}
  });
}

async function waitForDictionaryAssets(page) {
  await page.waitForFunction(() => {
    const batches = Array.from({ length:17 }, (_, index) =>
      window["SWIFT_ENGLISH_U36_BATCH_" + String(index + 1).padStart(2, "0")]
    );
    return Array.isArray(window.SWIFT_ENGLISH_BASE_DICTIONARY) &&
      window.SWIFT_ENGLISH_BASE_DICTIONARY.length > 0 &&
      Array.isArray(window.SWIFT_ENGLISH_EXPANSION) &&
      window.SWIFT_ENGLISH_EXPANSION.length > 0 &&
      batches.every(batch => Array.isArray(batch) && batch.length > 0);
  }, { timeout:90000 });
}

async function waitForInteractiveDictionary(page) {
  await page.waitForFunction(() => {
    const root = document.querySelector("#dictionaryPage");
    const search = document.querySelector("#search");
    const grid = document.querySelector("#wordGrid");
    const count = document.querySelector("#count");
    return root?.getAttribute("aria-busy") === "false" &&
      search instanceof HTMLInputElement && search.disabled === false &&
      grid && !grid.classList.contains("dictionary-grid-pending") &&
      grid.getAttribute("aria-hidden") !== "true" &&
      grid.childElementCount > 0 &&
      Boolean(count?.textContent?.trim());
  }, { timeout:90000 });
}

async function capture(page, browser, sampleIndex, run, readiness, httpStatus) {
  return page.evaluate(({ browserName, browserVersion, sampleIndex, run, readiness, httpStatus }) => {
    const resources = performance.getEntriesByType("resource");
    const nav = performance.getEntriesByType("navigation")[0];
    const js = resources.filter(item => item.initiatorType === "script" || /\.js(?:\?|$)/i.test(item.name));
    const css = resources.filter(item => item.initiatorType === "link" && /\.css(?:\?|$)/i.test(item.name));
    const largestResources = [...resources]
      .sort((a,b) => (b.decodedBodySize || 0) - (a.decodedBodySize || 0))
      .slice(0,12)
      .map(item => ({
        resource:new URL(item.name).pathname + new URL(item.name).search,
        initiatorType:item.initiatorType,
        transferBytes:item.transferSize || 0,
        decodedBodyBytes:item.decodedBodySize || 0,
        startTimeMs:Math.round(item.startTime * 100) / 100,
        durationMs:Math.round(item.duration * 100) / 100
      }));
    return {
      browser:browserName, browserVersion, sampleIndex, mode:"normal-browser", run,
      measuredAt:new Date().toISOString(), readiness, httpStatus,
      navigation:nav ? {
        responseStartMs:Math.round(nav.responseStart * 100) / 100,
        domInteractiveMs:Math.round(nav.domInteractive * 100) / 100,
        domContentLoadedMs:Math.round(nav.domContentLoadedEventEnd * 100) / 100,
        loadEventMs:Math.round(nav.loadEventEnd * 100) / 100
      } : null,
      resources:{
        count:resources.length,
        transferBytes:resources.reduce((sum,item) => sum + (item.transferSize || 0), 0),
        decodedBodyBytes:resources.reduce((sum,item) => sum + (item.decodedBodySize || 0), 0),
        javascriptCount:js.length,
        javascriptTransferBytes:js.reduce((sum,item) => sum + (item.transferSize || 0), 0),
        stylesheetCount:css.length,
        stylesheetTransferBytes:css.reduce((sum,item) => sum + (item.transferSize || 0), 0),
        japaneseUiLocalizationLoaderLoaded:resources.some(item => new URL(item.name).pathname.endsWith("/ui-localization-loader.js")),
        japaneseUiLocalizationModuleLoaded:resources.some(item => new URL(item.name).pathname.endsWith("/ui-localization.js")),
        japaneseUiLocalizationModuleTransferBytes:resources.filter(item => new URL(item.name).pathname.endsWith("/ui-localization.js")).reduce((sum,item) => sum + (item.transferSize || 0), 0)
      },
      largestResources,
      runtime:{
        cls:Math.round((window.__swiftPerf?.cls || 0) * 10000) / 10000,
        longTaskCount:window.__swiftPerf?.longTaskCount || 0,
        longTaskDurationMs:Math.round((window.__swiftPerf?.longTaskDuration || 0) * 100) / 100,
        domElementCount:document.getElementsByTagName("*").length,
        jsHeapUsedBytes:performance.memory?.usedJSHeapSize ?? null
      },
      dictionaryUI:{
        ariaBusy:document.querySelector("#dictionaryPage")?.getAttribute("aria-busy"),
        searchEnabled:document.querySelector("#search")?.disabled === false,
        gridPending:document.querySelector("#wordGrid")?.classList.contains("dictionary-grid-pending") ?? null,
        gridHiddenFromAccessibility:document.querySelector("#wordGrid")?.getAttribute("aria-hidden"),
        resultCardCount:document.querySelectorAll("#wordGrid .word-card").length,
        resultCountText:document.querySelector("#count")?.textContent?.trim() || ""
      }
    };
  }, {
    browserName:browser.config.name, browserVersion:browser.version,
    sampleIndex, run, readiness, httpStatus
  });
}

async function measureSearchInteraction(page) {
  await page.evaluate(() => {
    const grid = document.querySelector("#wordGrid");
    const search = document.querySelector("#search");
    if (!grid || !search || search.disabled) throw new Error("Dictionary is not interactive before search timing.");
    window.__swiftPerf.searchStartedAt = performance.now();
    window.__swiftPerf.searchRenderedAt = null;
    window.__swiftPerf.searchObserver?.disconnect();
    window.__swiftPerf.searchObserver = new MutationObserver(() => {
      if (window.__swiftPerf.searchRenderedAt === null) window.__swiftPerf.searchRenderedAt = performance.now();
    });
    window.__swiftPerf.searchObserver.observe(grid, { childList:true, subtree:true, characterData:true, attributes:true });
  });
  await page.locator("#search").fill("water");
  await page.waitForFunction(() => window.__swiftPerf?.searchRenderedAt !== null, null, { timeout:10000 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      window.__swiftPerf.searchPaintedAt = performance.now();
      window.__swiftPerf.searchObserver?.disconnect();
      resolve();
    })
  )));
  return page.evaluate(() => ({
    elapsedMs:Math.round((window.__swiftPerf.searchPaintedAt - window.__swiftPerf.searchStartedAt) * 100) / 100,
    searchValue:document.querySelector("#search")?.value || "",
    resultCardCount:document.querySelectorAll("#wordGrid .word-card").length,
    searchControlEnabled:document.querySelector("#search")?.disabled === false,
    dictionaryAriaBusy:document.querySelector("#dictionaryPage")?.getAttribute("aria-busy")
  }));
}

async function measureSample(browser, config, sampleIndex) {
  const context = await browser.newContext({
    viewport:{ width:1365, height:900 },
    reducedMotion:"reduce",
    serviceWorkers:"allow"
  });
  const page = await context.newPage();
  const browserDiagnostics={pageErrors:[],consoleErrors:[],failedRequests:[]};
  const diagnosticSnapshot=()=>({
    pageErrors:[...browserDiagnostics.pageErrors],
    consoleErrors:[...browserDiagnostics.consoleErrors],
    failedRequests:[...browserDiagnostics.failedRequests]
  });
  page.on("pageerror",error=>browserDiagnostics.pageErrors.push(String(error.message||error).slice(0,500)));
  page.on("console",message=>{if(message.type()==="error")browserDiagnostics.consoleErrors.push(message.text().slice(0,500));});
  page.on("requestfailed",request=>browserDiagnostics.failedRequests.push({path:safePath(request.url()),reason:request.failure()?.errorText||"unknown"}));
  let networkClient = null;
  const latency = Number(process.env.NETWORK_LATENCY_MS || 0);
  if (latency > 0) {
    networkClient = await context.newCDPSession(page);
    await networkClient.send("Network.enable");
    await networkClient.send("Network.emulateNetworkConditions", {
      offline:false, latency,
      downloadThroughput:Number(process.env.DOWNLOAD_MBPS || 10) * 1024 * 1024 / 8,
      uploadThroughput:Number(process.env.UPLOAD_MBPS || 5) * 1024 * 1024 / 8,
      connectionType:"wifi"
    });
  }
  await installObservers(page);

  const start = Date.now();
  const response = await page.goto(target, { waitUntil:"domcontentloaded", timeout:90000 });
  await page.locator("#search").waitFor({ state:"visible", timeout:90000 });
  const controlVisibleMs = Date.now() - start;
  await waitForDictionaryAssets(page);
  const dataAssetsReadyMs = Date.now() - start;
  await waitForInteractiveDictionary(page);
  const interactiveReadyMs = Date.now() - start;
  const cold=await capture(page, { config, version:browser.version() }, sampleIndex,
    "cold-first-navigation", {
      controlVisibleMs, dataAssetsReadyMs, interactiveReadyMs
    }, response?.status() ?? null);
  cold.browserDiagnostics=diagnosticSnapshot();
  if(cold.resources.japaneseUiLocalizationModuleLoaded)throw new Error("English UI sessions must not download the Japanese localization catalogue.");
  results.push(cold);

  for (let index = 1; index <= warmReloadCount; index += 1) {
    const warmStart = Date.now();
    const warmResponse = await page.reload({ waitUntil:"domcontentloaded", timeout:90000 });
    await page.locator("#search").waitFor({ state:"visible", timeout:90000 });
    const warmControlVisibleMs = Date.now() - warmStart;
    await waitForDictionaryAssets(page);
    const warmDataAssetsReadyMs = Date.now() - warmStart;
    await waitForInteractiveDictionary(page);
    const warmInteractiveReadyMs = Date.now() - warmStart;
    const warm=await capture(page, { config, version:browser.version() }, sampleIndex,
      "warm-reload-" + index, {
        controlVisibleMs:warmControlVisibleMs,
        dataAssetsReadyMs:warmDataAssetsReadyMs,
        interactiveReadyMs:warmInteractiveReadyMs
      }, warmResponse?.status() ?? null);
    warm.browserDiagnostics=diagnosticSnapshot();
    results.push(warm);
  }

  const interaction = await measureSearchInteraction(page);
  results.push({
    browser:config.name, browserVersion:browser.version(), sampleIndex,
    mode:"normal-browser", run:"first-search-interaction", interaction,browserDiagnostics:diagnosticSnapshot()
  });
  await networkClient?.detach();
  await context.close();
}

for (const config of browsers) {
  let browser;
  try {
    browser = await chromium.launch({ headless:true, channel:config.channel });
    for (let sampleIndex = 1; sampleIndex <= sampleCount; sampleIndex += 1) {
      await measureSample(browser, config, sampleIndex);
    }
  } catch (error) {
    results.push({ browser:config.name, status:"failed", error:String(error) });
  } finally {
    await browser?.close();
  }
}

const latency = Number(process.env.NETWORK_LATENCY_MS || 0);
const report = {
  schemaVersion:4,
  target,
  targetLabel:process.env.TARGET_LABEL || "unspecified",
  collectedAt:new Date().toISOString(),
  runner:{ platform:process.platform, arch:process.arch, node:process.version },
  networkProfile:latency > 0 ? {
    latencyMs:latency,
    downloadMbps:Number(process.env.DOWNLOAD_MBPS || 10),
    uploadMbps:Number(process.env.UPLOAD_MBPS || 5)
  } : { mode:"unthrottled" },
  methodology:{
    viewport:"1365x900",
    browsers:["Google Chrome stable","Microsoft Edge"],
    sampleCount,
    cold:"three independent fresh browser contexts; record control visibility, all English data assets, then actual interactive Dictionary readiness",
    warm:"three reloads per fresh context; record the same three readiness milestones",
    interactiveReady:"dictionaryPage aria-busy=false, search input enabled, pending grid class removed, grid exposed to accessibility and rendered content/count present",
    interaction:"fill search with 'water' only after interactive readiness; measure first grid mutation through two animation frames",
    caveats:[
      "Readiness is measured at the application UI contract, not merely at data-global availability or control visibility.",
      "Google Chrome uses the branded 'chrome' channel; Edge uses 'msedge'.",
      "GitHub-hosted Windows results are synthetic and are not the owner's physical PC.",
      "Standalone installed-PWA performance is not inferred from normal-browser runs.",
      "Transfer sizes may be zero for cached or cross-origin resources.",
      "No authenticated account state or user data is loaded."
    ]
  },
  samples:results
};
fs.writeFileSync(output, JSON.stringify(report, null, 2));
const failures = results.filter(item => item.status === "failed");
console.log(JSON.stringify({ output, resultCount:results.length, failures }, null, 2));
if (failures.length) process.exitCode = 1;
