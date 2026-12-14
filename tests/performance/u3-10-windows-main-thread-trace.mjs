import { chromium } from "playwright";
import fs from "node:fs";

const target = process.env.TARGET_URL || "https://swiftdictionary.pages.dev/";
const output = process.env.OUTPUT_PATH || "u3-10-windows-main-thread-trace.json";
const browserConfigs = [
  { name:"Google Chrome stable", channel:"chrome" },
  { name:"Microsoft Edge", channel:"msedge" }
];
const results = [];

function summarizeTrace(trace) {
  const threadNames = new Map();
  const processNames = new Map();
  const events = trace.traceEvents || [];
  for (const event of events) {
    if (event.ph !== "M") continue;
    if (event.name === "thread_name") {
      const key = String(event.pid) + ":" + String(event.tid);
      threadNames.set(key,event.args?.name || "");
    } else if (event.name === "process_name") {
      processNames.set(String(event.pid),event.args?.name || "");
    }
  }

  const longEvents = events
    .filter(event => event.ph === "X" && Number(event.dur || 0) >= 10000)
    .map(event => {
      const args = event.args?.data || event.args?.beginData || {};
      const threadName = threadNames.get(String(event.pid) + ":" + String(event.tid)) || "";
      return {
        name:event.name,
        durationMs:Math.round(Number(event.dur || 0)/1000*100)/100,
        timestampMs:Math.round(Number(event.ts || 0)/1000*100)/100,
        processName:processNames.get(String(event.pid)) || "",
        threadName,
        url:args.url || args.scriptName || null,
        functionName:args.functionName || args.name || null,
        lineNumber:Number.isInteger(args.lineNumber) ? args.lineNumber + 1 : null,
        scriptId:args.scriptId || null,
        frame:args.frame || null,
        category:event.cat || ""
      };
    });

  const mainThreadEvents = longEvents.filter(event =>
    /renderer.?main|crrenderer.?main|mainthread/i.test(event.threadName)
  );
  const selected = mainThreadEvents.length ? mainThreadEvents : longEvents;
  const diagnosticEvents = events
    .filter(event => /Invalidation|RecalculateStyles|StyleRecalc|Layout|UpdateLayoutTree/i.test(event.name || ""))
    .map(event => ({
      name:event.name,
      phase:event.ph || "",
      timestampMs:Math.round(Number(event.ts || 0)/1000*100)/100,
      durationMs:Number.isFinite(Number(event.dur)) ? Math.round(Number(event.dur)/1000*100)/100 : null,
      processName:processNames.get(String(event.pid)) || "",
      threadName:threadNames.get(String(event.pid) + ":" + String(event.tid)) || "",
      category:event.cat || "",
      args:event.args || {}
    }))
    .slice(0,300);
  const diagnosticEventSummary = new Map();
  for (const event of diagnosticEvents) {
    const current = diagnosticEventSummary.get(event.name) || { name:event.name,count:0,totalDurationMs:0 };
    current.count += 1;
    current.totalDurationMs = Math.round((current.totalDurationMs + (event.durationMs || 0))*100)/100;
    diagnosticEventSummary.set(event.name,current);
  }

  const byName = new Map();
  for (const event of selected) {
    const current = byName.get(event.name) || { name:event.name,count:0,totalDurationMs:0,maxDurationMs:0 };
    current.count += 1;
    current.totalDurationMs = Math.round((current.totalDurationMs + event.durationMs)*100)/100;
    current.maxDurationMs = Math.max(current.maxDurationMs,event.durationMs);
    byName.set(event.name,current);
  }
  return {
    eventCount:events.length,
    longEventCount:longEvents.length,
    mainThreadLongEventCount:mainThreadEvents.length,
    longestEvents:selected.sort((a,b)=>b.durationMs-a.durationMs).slice(0,40),
    eventTypeSummary:[...byName.values()].sort((a,b)=>b.totalDurationMs-a.totalDurationMs),
    diagnosticEventCount:diagnosticEvents.length,
    diagnosticEventSummary:[...diagnosticEventSummary.values()].sort((a,b)=>b.count-a.count),
    diagnosticEvents
  };
}

for (const config of browserConfigs) {
  let browser;
  try {
    browser = await chromium.launch({ headless:true, ...(config.channel ? { channel:config.channel } : {}) });
    const context = await browser.newContext({
      viewport:{ width:1365,height:900 },
      reducedMotion:"reduce",
      serviceWorkers:"allow"
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.__swiftTraceLongTasks = [];
      window.__swiftTraceLoAF = [];
      try {
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            window.__swiftTraceLongTasks.push({
              startTime:entry.startTime,
              duration:entry.duration,
              attribution:Array.from(entry.attribution || [],item => ({
                name:item.name || null,
                entryType:item.entryType || null,
                containerType:item.containerType || null,
                containerName:item.containerName || null,
                containerId:item.containerId || null
              }))
            });
          }
        }).observe({ type:"longtask",buffered:true });
      } catch {}
      try {
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            window.__swiftTraceLoAF.push({
              startTime:entry.startTime,
              duration:entry.duration,
              blockingDuration:entry.blockingDuration || 0,
              scripts:Array.from(entry.scripts || [],item => ({
                sourceURL:item.sourceURL || null,
                sourceFunctionName:item.sourceFunctionName || null,
                sourceCharPosition:item.sourceCharPosition ?? null,
                duration:item.duration || 0,
                invokerType:item.invokerType || null,
                invoker:item.invoker || null
              }))
            });
          }
        }).observe({ type:"long-animation-frame",buffered:true });
      } catch {}
    });
    const cdp = await context.newCDPSession(page);
    const completed = new Promise(resolve => cdp.once("Tracing.tracingComplete",resolve));
    await cdp.send("Tracing.start",{
      categories:"devtools.timeline,blink.user_timing,loading,v8.execute,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.invalidationTracking",
      transferMode:"ReturnAsStream",
      options:"record-until-full"
    });

    const startedAt = Date.now();
    const response = await page.goto(target,{ waitUntil:"domcontentloaded",timeout:90000 });
    await page.locator("#search").waitFor({ state:"visible",timeout:90000 });
    await page.waitForFunction(() => {
      const batches = Array.from({ length:17 },(_,index) => window["SWIFT_ENGLISH_U36_BATCH_" + String(index + 1).padStart(2,"0")]);
      return Array.isArray(window.SWIFT_ENGLISH_BASE_DICTIONARY) &&
        window.SWIFT_ENGLISH_BASE_DICTIONARY.length > 0 &&
        Array.isArray(window.SWIFT_ENGLISH_EXPANSION) &&
        window.SWIFT_ENGLISH_EXPANSION.length > 0 &&
        batches.every(batch => Array.isArray(batch) && batch.length > 0);
    },{ timeout:90000 });
    const readyAt = Date.now();

    await cdp.send("Tracing.end");
    const traceComplete = await completed;
    let traceText = "";
    if (traceComplete.stream) {
      while (true) {
        const chunk = await cdp.send("IO.read",{ handle:traceComplete.stream,size:1024*1024 });
        traceText += chunk.base64Encoded ? Buffer.from(chunk.data,"base64").toString("utf8") : chunk.data;
        if (chunk.eof) break;
      }
      await cdp.send("IO.close",{ handle:traceComplete.stream });
    }
    const trace = JSON.parse(traceText);
    const summary = summarizeTrace(trace);
    const pageMetrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      return {
        responseStartMs:nav ? Math.round(nav.responseStart*100)/100 : null,
        domContentLoadedMs:nav ? Math.round(nav.domContentLoadedEventEnd*100)/100 : null,
        resourceCount:performance.getEntriesByType("resource").length,
        domElementCount:document.getElementsByTagName("*").length,
        longTasks:window.__swiftTraceLongTasks || [],
        longAnimationFrames:window.__swiftTraceLoAF || []
      };
    });
    results.push({
      browser:config.name,
      httpStatus:response?.status() ?? null,
      elapsedToFullDictionaryMs:readyAt-startedAt,
      pageMetrics,
      traceSummary:summary,
      caveat:"Chrome tracing adds overhead. This is an attribution diagnostic, not a timing baseline. Anonymous public Production only; no account credentials or private data."
    });
    await cdp.detach();
    await context.close();
  } catch (error) {
    results.push({ browser:config.name,status:"failed",error:String(error) });
  } finally {
    await browser?.close();
  }
}

const report = {
  schemaVersion:1,
  target,
  collectedAt:new Date().toISOString(),
  runner:{ platform:process.platform,arch:process.arch,node:process.version },
  methodology:{
    mode:"normal-browser",
    browsers:["Google Chrome stable","Microsoft Edge"],
    categories:"devtools.timeline,blink.user_timing,loading,v8.execute,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.invalidationTracking",
    captureWindow:"Navigation start through completion of all 17 English Dictionary batches",
    caveats:[
      "Tracing overhead means these timings must not be compared with the untraced baseline.",
      "The GitHub Windows runner is a synthetic lab environment, not the owner's physical PC.",
      "This is not an installed-PWA measurement.",
      "No account credentials or private data are loaded."
    ]
  },
  results
};
fs.writeFileSync(output,JSON.stringify(report,null,2));
console.log(JSON.stringify({
  output,
  browsers:results.map(result=>({
    browser:result.browser,
    status:result.status || "captured",
    elapsedToFullDictionaryMs:result.elapsedToFullDictionaryMs,
    longestEvents:result.traceSummary?.longestEvents?.slice(0,8)
  }))
},null,2));
if(results.some(result=>result.status==="failed")) process.exitCode=1;
