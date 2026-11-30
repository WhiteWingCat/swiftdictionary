const fs = require("node:fs");
const { chromium } = require("playwright");

const target = process.env.SWIFT_URL || "https://swiftdictionary.pages.dev/";
const output = process.env.OUTPUT_PATH || "layout-shift-diagnostic.json";

async function capture(browser, profile) {
  const context = await browser.newContext({
    viewport: profile.viewport,
    deviceScaleFactor: profile.deviceScaleFactor,
    isMobile: profile.isMobile,
    hasTouch: profile.isMobile
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__swiftLayoutShifts = [];
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          window.__swiftLayoutShifts.push({
            value: entry.value,
            hadRecentInput: entry.hadRecentInput,
            startTime: entry.startTime,
            sources: (entry.sources || []).map(source => {
              const node = source.node;
              return {
                tag: node?.tagName || null,
                id: node?.id || null,
                className: typeof node?.className === "string" ? node.className : null,
                html: node?.outerHTML?.slice(0, 700) || null,
                parentHtml: node?.parentElement?.outerHTML?.slice(0, 900) || null,
                previousRect: source.previousRect,
                currentRect: source.currentRect
              };
            })
          });
        }
      }).observe({ type: "layout-shift", buffered: true });
    } catch (error) {
      window.__swiftLayoutShiftObserverError = String(error);
    }
  });

  let response;
  try {
    response = await page.goto(target, { waitUntil: "load", timeout: 90000 });
    await page.waitForTimeout(4500);
    const result = await page.evaluate(() => {
      const rect = selector => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const value = element.getBoundingClientRect();
        return { x:value.x, y:value.y, width:value.width, height:value.height, scrollHeight:element.scrollHeight };
      };
      const entries = window.__swiftLayoutShifts || [];
      return {
        title: document.title,
        readyState: document.readyState,
        viewport: { width:innerWidth, height:innerHeight, devicePixelRatio },
        document: { width:document.documentElement.scrollWidth, height:document.documentElement.scrollHeight },
        scrollY,
        bodyOverflow: getComputedStyle(document.body).overflow,
        main: rect("body > main.wrap"),
        dictionaryPage: rect("#dictionaryPage"),
        wordGrid: rect("#wordGrid"),
        pagination: rect(".pagination"),
        previousPage: rect("#previousPage"),
        footer: rect("footer"),
        hero: rect(".hero-banner"),
        layoutShifts: entries,
        cls: entries.filter(entry => !entry.hadRecentInput).reduce((sum,entry) => sum + entry.value,0),
        observerError: window.__swiftLayoutShiftObserverError || null
      };
    });
    return { profile:profile.name, status:response?.status() || null, ...result };
  } catch (error) {
    return { profile:profile.name, status:response?.status() || null, error:String(error) };
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ headless:true, args:["--no-sandbox","--disable-dev-shm-usage"] });
  try {
    const results = [];
    results.push(await capture(browser,{name:"desktop",viewport:{width:1350,height:940},deviceScaleFactor:1,isMobile:false}));
    results.push(await capture(browser,{name:"mobile",viewport:{width:412,height:823},deviceScaleFactor:2,isMobile:true}));
    const report = { target, capturedAt:new Date().toISOString(), results };
    fs.writeFileSync(output,JSON.stringify(report,null,2));
    process.stdout.write(JSON.stringify(report,null,2)+"\n");
  } finally {
    await browser.close();
  }
})().catch(error => {
  process.stderr.write(String(error.stack || error)+"\n");
  process.exitCode = 1;
});
