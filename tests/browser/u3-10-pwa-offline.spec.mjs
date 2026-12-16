import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const baseUrl = process.env.PWA_BASE_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({ headless:true });
const pageErrors = [];
try {
  const context = await browser.newContext({ serviceWorkers:"allow" });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.setCacheDisabled", { cacheDisabled:true });
  page.on("pageerror", error => pageErrors.push(String(error.message || error)));

  await page.goto(baseUrl + "?swiftMock=1", { waitUntil:"domcontentloaded", timeout:30000 });
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) {
    await page.reload({ waitUntil:"domcontentloaded", timeout:30000 });
  }
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout:20000 });

  await page.evaluate(() => {
    localStorage.setItem("swiftdictionary-course-preferences", JSON.stringify({
      learning_language:"en",
      translation_language:"ja"
    }));
  });

  const cachedPaths = await page.evaluate(async () => {
    const cache = await caches.open("swiftdictionary-pwa-shell-v8");
    return (await cache.keys()).map(request => {
      const url = new URL(request.url);
      return url.pathname + url.search;
    });
  });
  assert.ok(cachedPaths.includes("/offline.html"), "offline fallback page is precached");
  assert.ok(cachedPaths.includes("/js/core/standalone-language-preference.js?v=3.10.0-ja1"));
  assert.ok(cachedPaths.includes("/js/core/ui-localization-loader.js?v=3.10.0-ja1"));
  assert.ok(cachedPaths.includes("/js/core/ui-localization.js?v=3.10.0-ja4"));

  const offlinePageErrorStart = pageErrors.length;
  await cdp.send("Network.clearBrowserCache");
  const serverPidFile = process.env.PWA_SERVER_PID_FILE;
  assert.ok(serverPidFile, "the isolated Pages server PID file must be provided");
  const serverPid = Number(readFileSync(serverPidFile, "utf8").trim());
  assert.ok(Number.isInteger(serverPid) && serverPid > 0, "the isolated Pages server PID must be valid");
  process.kill(serverPid, "SIGTERM");
  let serverStopped = false;
  for (let attempt = 0; attempt < 15; attempt += 1) {
    try {
      await fetch(baseUrl);
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch {
      serverStopped = true;
      break;
    }
  }
  assert.equal(serverStopped, true, "the local Pages server must be stopped before testing offline navigation");
  await context.setOffline(true);
  await page.reload({ waitUntil:"domcontentloaded", timeout:30000 });
  try {
    await page.waitForFunction(() =>
      document.body?.dataset.uiSurface === "standalone" &&
      document.querySelector("main h1")?.textContent === "現在オフラインです" &&
      window.SwiftUILocalization?.language === "ja",
      null,
      { timeout:15000 }
    );
  } catch (error) {
    const diagnostic = await page.evaluate(async () => ({
      url:location.href,
      controlled:Boolean(navigator.serviceWorker?.controller),
      registrations:(await navigator.serviceWorker.getRegistrations()).map(r => ({scope:r.scope,state:r.active?.state || null})),
      uiSurface:document.body?.dataset.uiSurface || null,
      heading:document.querySelector("main h1")?.textContent || null,
      bodyText:document.body?.innerText || null,
      savedPreferences:localStorage.getItem("swiftdictionary-course-preferences"),
      activeTranslation:window.SWIFT_ACTIVE_TRANSLATION || null,
      localizationLanguage:window.SwiftUILocalization?.language || null,
      scripts:[...document.scripts].map(script=>({src:script.src,loaded:Boolean(script.dataset.loaded)})),
      cacheKeys:await caches.keys(),
      cachedLocalization:(await caches.open("swiftdictionary-pwa-shell-v8")).keys().then(keys=>keys.map(key=>new URL(key.url).pathname+new URL(key.url).search))
    }));
    throw new Error(error.message + "\nOffline fallback diagnostic: " + JSON.stringify(diagnostic));
  }

  const offlineState = await page.evaluate(() => ({
    heading:document.querySelector("main h1")?.textContent || "",
    retry:document.querySelector("main a")?.textContent || "",
    language:window.SwiftUILocalization?.language || "",
    title:document.title
  }));
  assert.equal(offlineState.heading, "現在オフラインです");
  assert.equal(offlineState.retry, "再試行");
  assert.equal(offlineState.language, "ja");
  assert.match(offlineState.title, /オフライン/);
  assert.deepEqual(pageErrors.slice(offlinePageErrorStart), [], "offline fallback and its cached localization scripts must not raise page errors");

  await context.setOffline(false);
  await context.close();
  process.stdout.write(JSON.stringify({ status:"passed", cachedOfflineAssets:cachedPaths, offlineState }, null, 2) + "\n");
} finally {
  await browser.close();
}
