import { chromium } from "playwright";
import fs from "node:fs";

const target = process.env.TARGET_URL || "https://swiftdictionary.pages.dev/";
const output = process.env.OUTPUT_PATH || "u3-10-windows-cpu-profile.json";
const browserConfigs = [
  { name:"Google Chrome stable", channel:"chrome" },
  { name:"Microsoft Edge", channel:"msedge" }
];
const results = [];

function summarizeProfile(profile) {
  const nodes = new Map((profile.nodes || []).map(node => [node.id,node]));
  const frames = new Map();
  const scripts = new Map();
  const samples = profile.samples || [];
  const deltas = profile.timeDeltas || [];
  let totalMicroseconds = 0;

  for (let index = 0; index < samples.length; index += 1) {
    const delta = Number(deltas[index] || 0);
    totalMicroseconds += delta;
    const node = nodes.get(samples[index]);
    if (!node) continue;
    const frame = node.callFrame || {};
    const url = frame.url || "(inline-or-native)";
    const functionName = frame.functionName || "(anonymous)";
    const lineNumber = Number.isInteger(frame.lineNumber) ? frame.lineNumber + 1 : null;
    const scriptId = String(frame.scriptId || "0");
    const key = [scriptId,url,functionName,lineNumber].join("|");
    const current = frames.get(key) || { scriptId,url,functionName,lineNumber,sampledMicroseconds:0,sampleCount:0 };
    current.sampledMicroseconds += delta;
    current.sampleCount += 1;
    frames.set(key,current);
    const scriptKey = [scriptId,url].join("|");
    const script = scripts.get(scriptKey) || { scriptId,url,sampledMicroseconds:0,sampleCount:0 };
    script.sampledMicroseconds += delta;
    script.sampleCount += 1;
    scripts.set(scriptKey,script);
  }

  const sort = values => values
    .map(item => ({ ...item, sampledMilliseconds:Math.round(item.sampledMicroseconds / 1000 * 100) / 100 }))
    .sort((a,b) => b.sampledMicroseconds - a.sampledMicroseconds)
    .slice(0,30);
  return {
    sampleCount:samples.length,
    totalSampledMilliseconds:Math.round(totalMicroseconds / 1000 * 100) / 100,
    topFrames:sort([...frames.values()]),
    topScripts:sort([...scripts.values()])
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
    const cdp = await context.newCDPSession(page);
    const debug = await context.newCDPSession(page);
    const parsedScripts = new Map();
    debug.on("Debugger.scriptParsed", details => parsedScripts.set(String(details.scriptId),details));
    await debug.send("Debugger.enable");
    await cdp.send("Profiler.enable");
    await cdp.send("Profiler.setSamplingInterval",{ interval:1000 });
    await cdp.send("Profiler.start");

    const startedAt = Date.now();
    const response = await page.goto(target,{ waitUntil:"domcontentloaded",timeout:90000 });
    await page.locator("#search").waitFor({ state:"visible",timeout:90000 });
    await page.locator("#search").waitFor({ state:"attached",timeout:90000 });
    await page.waitForFunction(() => {
      const batches = Array.from({ length:17 },(_,index) => window["SWIFT_ENGLISH_U36_BATCH_" + String(index + 1).padStart(2,"0")]);
      return Array.isArray(window.SWIFT_ENGLISH_BASE_DICTIONARY) &&
        window.SWIFT_ENGLISH_BASE_DICTIONARY.length > 0 &&
        Array.isArray(window.SWIFT_ENGLISH_EXPANSION) &&
        window.SWIFT_ENGLISH_EXPANSION.length > 0 &&
        batches.every(batch => Array.isArray(batch) && batch.length > 0);
    },{ timeout:90000 });

    const readyAt = Date.now();
    const stopped = await cdp.send("Profiler.stop");
    const summary = summarizeProfile(stopped.profile);
    const scriptSources = [];
    for (const script of summary.topScripts.slice(0,20)) {
      if (!script.scriptId || script.scriptId === "0") continue;
      try {
        const details = parsedScripts.get(String(script.scriptId)) || {};
        const source = await debug.send("Debugger.getScriptSource",{ scriptId:String(script.scriptId) });
        const sourceText = source.scriptSource || "";
        scriptSources.push({
          scriptId:String(script.scriptId),
          url:details.url || script.url,
          hash:details.hash || null,
          startLine:details.startLine ?? null,
          endLine:details.endLine ?? null,
          sourceLength:sourceText.length,
          lineCount:sourceText ? sourceText.split("\n").length : 0,
          sampledMilliseconds:script.sampledMilliseconds
        });
      } catch (error) {
        scriptSources.push({ scriptId:String(script.scriptId),url:script.url,sourceError:String(error) });
      }
    }
    const browserMetrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const resources = performance.getEntriesByType("resource");
      return {
        navigation:nav ? {
          responseStartMs:Math.round(nav.responseStart*100)/100,
          domInteractiveMs:Math.round(nav.domInteractive*100)/100,
          domContentLoadedMs:Math.round(nav.domContentLoadedEventEnd*100)/100,
          loadEventMs:Math.round(nav.loadEventEnd*100)/100
        } : null,
        resourceCount:resources.length,
        transferBytes:resources.reduce((sum,item)=>sum+(item.transferSize||0),0),
        decodedBodyBytes:resources.reduce((sum,item)=>sum+(item.decodedBodySize||0),0),
        domElementCount:document.getElementsByTagName("*").length,
        jsHeapUsedBytes:performance.memory?.usedJSHeapSize ?? null
      };
    });
    results.push({
      browser:config.name,
      httpStatus:response?.status() ?? null,
      measuredAt:new Date().toISOString(),
      elapsedToFullDictionaryMs:readyAt-startedAt,
      cpuProfile:summary,
      scriptSources,
      browserMetrics,
      caveat:"CDP sampling adds overhead. This is a diagnostic profile, not a performance timing baseline. Anonymous public Production only; no account credentials or private data."
    });
    await debug.detach();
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
    profile:"Chrome DevTools Profiler at 1 ms sampling interval from navigation start until all 17 English Dictionary batches are present",
    intent:"Identify the source of the long Chrome main-thread task observed in the unprofiled Production baseline.",
    caveats:[
      "Profiler sampling overhead means these timings must not be compared to the unprofiled baseline.",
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
    topFrames:result.cpuProfile?.topFrames?.slice(0,8)
  }))
},null,2));
if(results.some(result=>result.status==="failed")) process.exitCode=1;
