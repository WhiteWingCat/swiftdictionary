import { chromium } from "playwright";
import fs from "node:fs";

const target = process.env.TARGET_URL || "https://swiftdictionary.pages.dev/";
const output = process.env.OUTPUT_PATH || "u3-10-windows-browser-baseline.json";
const browsers = [
  { name: "Chrome", channel: undefined },
  { name: "Microsoft Edge", channel: "msedge" }
];
const results = [];

for (const config of browsers) {
  let browser;
  try {
    browser = await chromium.launch({ headless: true, ...(config.channel ? { channel: config.channel } : {}) });
    const context = await browser.newContext({
      viewport: { width: 1365, height: 900 },
      reducedMotion: "reduce",
      serviceWorkers: "allow"
    });
    const page = await context.newPage();
    const networkLatencyMs = Number(process.env.NETWORK_LATENCY_MS || 0);
    if (networkLatencyMs > 0) {
      const downloadMbps = Number(process.env.DOWNLOAD_MBPS || 10);
      const uploadMbps = Number(process.env.UPLOAD_MBPS || 5);
      const client = await context.newCDPSession(page);
      await client.send("Network.enable");
      await client.send("Network.emulateNetworkConditions", {
        offline:false,
        latency:networkLatencyMs,
        downloadThroughput:downloadMbps * 1024 * 1024 / 8,
        uploadThroughput:uploadMbps * 1024 * 1024 / 8,
        connectionType:"wifi"
      });
    }
    await page.addInitScript(() => {
      window.__swiftPerf = { cls: 0, longTaskCount: 0, longTaskDuration: 0 };
      try {
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__swiftPerf.cls += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
      } catch {}
      try {
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            window.__swiftPerf.longTaskCount += 1;
            window.__swiftPerf.longTaskDuration += entry.duration;
          }
        }).observe({ type: "longtask", buffered: true });
      } catch {}
    });

    const capture = async (label, navigationStart) => {
      return page.evaluate(({ label, navigationStart, browserName }) => {
        const nav = performance.getEntriesByType("navigation")[0];
        const resources = performance.getEntriesByType("resource");
        const js = resources.filter(item => item.initiatorType === "script" || /\.js(?:\?|$)/i.test(item.name));
        const css = resources.filter(item => item.initiatorType === "link" && /\.css(?:\?|$)/i.test(item.name));
        const largestResources = [...resources]
          .sort((a, b) => (b.decodedBodySize || 0) - (a.decodedBodySize || 0))
          .slice(0, 12)
          .map(item => ({
            resource: new URL(item.name).pathname + new URL(item.name).search,
            initiatorType: item.initiatorType,
            transferBytes: item.transferSize || 0,
            decodedBodyBytes: item.decodedBodySize || 0,
            startTimeMs: Math.round(item.startTime * 100) / 100,
            requestStartMs: Math.round(item.requestStart * 100) / 100,
            responseStartMs: Math.round(item.responseStart * 100) / 100,
            responseEndMs: Math.round(item.responseEnd * 100) / 100,
            durationMs: Math.round(item.duration * 100) / 100
          }));
        return {
          browser: browserName,
          mode: "normal-browser",
          run: label,
          measuredAt: new Date().toISOString(),
          elapsedFromNavigationStartMs: Math.round(performance.now() * 100) / 100,
          navigation: nav ? {
            responseStartMs: Math.round(nav.responseStart * 100) / 100,
            domInteractiveMs: Math.round(nav.domInteractive * 100) / 100,
            domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd * 100) / 100,
            loadEventMs: Math.round(nav.loadEventEnd * 100) / 100,
            durationMs: Math.round(nav.duration * 100) / 100
          } : null,
          largestResources,
          resources: {
            count: resources.length,
            transferBytes: resources.reduce((sum, item) => sum + (item.transferSize || 0), 0),
            decodedBodyBytes: resources.reduce((sum, item) => sum + (item.decodedBodySize || 0), 0),
            javascriptCount: js.length,
            javascriptTransferBytes: js.reduce((sum, item) => sum + (item.transferSize || 0), 0),
            stylesheetCount: css.length,
            stylesheetTransferBytes: css.reduce((sum, item) => sum + (item.transferSize || 0), 0)
          },
          runtime: {
            cls: Math.round((window.__swiftPerf?.cls || 0) * 10000) / 10000,
            longTaskCount: window.__swiftPerf?.longTaskCount || 0,
            longTaskDurationMs: Math.round((window.__swiftPerf?.longTaskDuration || 0) * 100) / 100,
            domElementCount: document.getElementsByTagName("*").length,
            jsHeapUsedBytes: performance.memory?.usedJSHeapSize ?? null
          }
        };
      }, { label, navigationStart, browserName: config.name });
    };

    const start = Date.now();
    const response = await page.goto(target, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.locator("#search").waitFor({ state: "visible", timeout: 90000 });
    const coldReadyMs = Date.now() - start;
    await page.waitForLoadState("load", { timeout: 30000 }).catch(() => {});
    const cold = await capture("cold-first-navigation", start);
    cold.httpStatus = response?.status() ?? null;
    cold.firstUsefulControlReadyMs = coldReadyMs;
    cold.loadStateComplete = await page.evaluate(() => document.readyState === "complete");
    results.push(cold);

    // The warm sample reuses the same browser context and its HTTP cache/service-worker state.
    for (let index = 1; index <= 3; index += 1) {
      const warmStart = Date.now();
      const warmResponse = await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 });
      await page.locator("#search").waitFor({ state: "visible", timeout: 90000 });
      const warmReadyMs = Date.now() - warmStart;
      await page.waitForLoadState("load", { timeout: 30000 }).catch(() => {});
      const warm = await capture("warm-reload-" + index, warmStart);
      warm.firstUsefulControlReadyMs = warmReadyMs;
      warm.loadStateComplete = await page.evaluate(() => document.readyState === "complete");
      warm.httpStatus = warmResponse?.status() ?? null;
      results.push(warm);
    }

    const interactionStart = Date.now();
    await page.locator("#search").fill("water");
    await page.waitForTimeout(400);
    const interaction = await page.evaluate(() => ({
      elapsedMs: 0,
      searchValue: document.querySelector("#search")?.value || "",
      resultCardCount: document.querySelectorAll("#wordGrid .word-card").length,
      searchControlEnabled: !document.querySelector("#search")?.disabled
    }));
    interaction.elapsedMs = Date.now() - interactionStart;
    results.push({ browser: config.name, mode: "normal-browser", run: "first-search-interaction", interaction });

    await context.close();
  } catch (error) {
    results.push({ browser: config.name, status: "failed", error: String(error) });
  } finally {
    await browser?.close();
  }
}

function networkProfile() {
  const latency = Number(process.env.NETWORK_LATENCY_MS || 0);
  return latency > 0 ? {
    latencyMs:latency,
    downloadMbps:Number(process.env.DOWNLOAD_MBPS || 10),
    uploadMbps:Number(process.env.UPLOAD_MBPS || 5)
  } : { mode:"unthrottled" };
}

const report = {
  schemaVersion: 1,
  target,
  targetLabel: process.env.TARGET_LABEL || "unspecified",
  networkProfile: networkProfile(),
  collectedAt: new Date().toISOString(),
  runner: { platform: process.platform, arch: process.arch, node: process.version },
  methodology: {
    viewport: "1365x900",
    browserModes: ["normal-browser"],
    cold: "fresh browser context, first navigation",
    warm: "three reloads reusing the same browser context",
    interaction: "fill the Dictionary search field with 'water'; record result-card count",
    caveats: [
      "GitHub-hosted Windows runner is a synthetic lab environment, not the owner's physical PC.",
      "Standalone installed-PWA measurements are intentionally not inferred from normal browser runs.",
      "Resource counts use PerformanceResourceTiming initiatorType plus URL fallback; transferSize can be zero for cached or cross-origin resources.",
      "No authenticated account state or user data is loaded."
    ]
  },
  samples: results
};
fs.writeFileSync(output, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ output, sampleCount: results.length, failures: results.filter(item => item.status === "failed") }, null, 2));
if (results.some(item => item.status === "failed")) process.exitCode = 1;
