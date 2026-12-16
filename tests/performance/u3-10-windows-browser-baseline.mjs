import { chromium } from "playwright";
import fs from "node:fs";

const target = process.env.TARGET_URL || "https://swiftdictionary.pages.dev/";
const output = process.env.OUTPUT_PATH || "u3-10-windows-browser-baseline.json";
const sampleCount = 3;
const warmReloadCount = 3;
const browsers = [
  { name:"Google Chrome stable",channel:"chrome" },
  { name:"Microsoft Edge",channel:"msedge" }
];
const results = [];

function safePath(value) {
  try { return new URL(value).pathname; } catch { return String(value).slice(0,200); }
}

function installObservers(page) {
  return page.addInitScript(() => {
    window.__swiftPerf = {
      cls:0,longTaskCount:0,longTaskDuration:0,longTasks:[],
      longAnimationFrames:[],searchStartedAt:null,searchRenderedAt:null,
      searchPaintedAt:null,searchObserver:null
    };
    const round = value => Math.round(value*100)/100;
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__swiftPerf.cls += entry.value;
        }
      }).observe({ type:"layout-shift",buffered:true });
    } catch {}
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          window.__swiftPerf.longTaskCount += 1;
          window.__swiftPerf.longTaskDuration += entry.duration;
          window.__swiftPerf.longTasks.push({
            startTimeMs:round(entry.startTime),durationMs:round(entry.duration),
            attribution:Array.from(entry.attribution || []).map(item => ({
              containerType:item.containerType || "",containerName:item.containerName || "",
              containerId:item.containerId || "",containerSrc:item.containerSrc || ""
            }))
          });
        }
      }).observe({ type:"longtask",buffered:true });
    } catch {}
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          const scripts = Array.from(entry.scripts || [])
            .sort((a,b)=>(b.duration || 0)-(a.duration || 0))
            .slice(0,5)
            .map(item => ({
              sourceURL:item.sourceURL || "",sourceFunctionName:item.sourceFunctionName || "",
              invoker:item.invoker || "",durationMs:round(item.duration || 0),
              executionStartMs:round(item.executionStart || 0)
            }));
          window.__swiftPerf.longAnimationFrames.push({
            startTimeMs:round(entry.startTime),durationMs:round(entry.duration),scripts
          });
        }
      }).observe({ type:"long-animation-frame",buffered:true });
    } catch {}
  });
}

async function capture(page,label,config,sampleIndex,browserVersion) {
  const result = await page.evaluate(({label,browserName,sampleIndex,browserVersion}) => {
    const nav = performance.getEntriesByType("navigation")[0];
    const resources = performance.getEntriesByType("resource");
    const js = resources.filter(item=>item.initiatorType==="script" || /\.js(?:\?|$)/i.test(item.name));
    const css = resources.filter(item=>item.initiatorType==="link" && /\.css(?:\?|$)/i.test(item.name));
    const largestResources = [...resources]
      .sort((a,b)=>(b.decodedBodySize || 0)-(a.decodedBodySize || 0))
      .slice(0,12)
      .map(item=>({
        resource:new URL(item.name).pathname+new URL(item.name).search,
        initiatorType:item.initiatorType,
        transferBytes:item.transferSize || 0,
        decodedBodyBytes:item.decodedBodySize || 0,
        startTimeMs:Math.round(item.startTime*100)/100,
        requestStartMs:Math.round(item.requestStart*100)/100,
        responseStartMs:Math.round(item.responseStart*100)/100,
        responseEndMs:Math.round(item.responseEnd*100)/100,
        durationMs:Math.round(item.duration*100)/100
      }));
    return {
      browser:browserName,browserVersion,sampleIndex,mode:"normal-browser",run:label,
      measuredAt:new Date().toISOString(),
      elapsedFromNavigationStartMs:Math.round(performance.now()*100)/100,
      navigation:nav ? {
        responseStartMs:Math.round(nav.responseStart*100)/100,
        domInteractiveMs:Math.round(nav.domInteractive*100)/100,
        domContentLoadedMs:Math.round(nav.domContentLoadedEventEnd*100)/100,
        loadEventMs:Math.round(nav.loadEventEnd*100)/100,
        durationMs:Math.round(nav.duration*100)/100
      } : null,
      largestResources,
      resources:{
        count:resources.length,
        transferBytes:resources.reduce((sum,item)=>sum+(item.transferSize || 0),0),
        decodedBodyBytes:resources.reduce((sum,item)=>sum+(item.decodedBodySize || 0),0),
        javascriptCount:js.length,
        javascriptTransferBytes:js.reduce((sum,item)=>sum+(item.transferSize || 0),0),
        stylesheetCount:css.length,
        stylesheetTransferBytes:css.reduce((sum,item)=>sum+(item.transferSize || 0),0),
        japaneseUiLocalizationLoaderLoaded:resources.some(item=>new URL(item.name).pathname.endsWith("/ui-localization-loader.js")),
        japaneseUiLocalizationModuleLoaded:resources.some(item=>new URL(item.name).pathname.endsWith("/ui-localization.js")),
        japaneseUiLocalizationModuleTransferBytes:resources.filter(item=>new URL(item.name).pathname.endsWith("/ui-localization.js")).reduce((sum,item)=>sum+(item.transferSize || 0),0)
      },
      runtime:{
        cls:Math.round((window.__swiftPerf?.cls || 0)*10000)/10000,
        longTaskCount:window.__swiftPerf?.longTaskCount || 0,
        longTaskDurationMs:Math.round((window.__swiftPerf?.longTaskDuration || 0)*100)/100,
        longTasks:(window.__swiftPerf?.longTasks || []).slice(0,20),
        longAnimationFrames:(window.__swiftPerf?.longAnimationFrames || []).slice(0,10),
        domElementCount:document.getElementsByTagName("*").length,
        jsHeapUsedBytes:performance.memory?.usedJSHeapSize ?? null
      }
    };
  },{label,browserName:config.name,sampleIndex,browserVersion});
  return result;
}

async function waitForDictionary(page) {
  await page.locator("#search").waitFor({state:"visible",timeout:90000});
  await page.waitForLoadState("load",{timeout:30000}).catch(()=>{});
  await page.waitForFunction(()=>{
    const batches=Array.from({length:17},(_,index)=>window["SWIFT_ENGLISH_U36_BATCH_"+String(index+1).padStart(2,"0")]);
    return Array.isArray(window.SWIFT_ENGLISH_BASE_DICTIONARY) &&
      window.SWIFT_ENGLISH_BASE_DICTIONARY.length>0 &&
      Array.isArray(window.SWIFT_ENGLISH_EXPANSION) &&
      window.SWIFT_ENGLISH_EXPANSION.length>0 &&
      batches.every(batch=>Array.isArray(batch)&&batch.length>0);
  },null,{timeout:90000});
}

async function measureSample(browser,config,sampleIndex,browserVersion) {
  const context=await browser.newContext({
    viewport:{width:1365,height:900},
    reducedMotion:"reduce",
    serviceWorkers:"allow"
  });
  const page=await context.newPage();
  const browserDiagnostics={pageErrors:[],consoleErrors:[],failedRequests:[]};
  const diagnosticSnapshot=()=>({
    pageErrors:[...browserDiagnostics.pageErrors],
    consoleErrors:[...browserDiagnostics.consoleErrors],
    failedRequests:[...browserDiagnostics.failedRequests]
  });
  page.on("pageerror",error=>browserDiagnostics.pageErrors.push(String(error.message||error).slice(0,500)));
  page.on("console",message=>{if(message.type()==="error")browserDiagnostics.consoleErrors.push(message.text().slice(0,500));});
  page.on("requestfailed",request=>browserDiagnostics.failedRequests.push({path:safePath(request.url()),reason:request.failure()?.errorText||"unknown"}));
  let networkClient=null;
  const latency=Number(process.env.NETWORK_LATENCY_MS || 0);
  if(latency>0){
    const downloadMbps=Number(process.env.DOWNLOAD_MBPS || 10);
    const uploadMbps=Number(process.env.UPLOAD_MBPS || 5);
    networkClient=await context.newCDPSession(page);
    await networkClient.send("Network.enable");
    await networkClient.send("Network.emulateNetworkConditions",{
      offline:false,latency,
      downloadThroughput:downloadMbps*1024*1024/8,
      uploadThroughput:uploadMbps*1024*1024/8,
      connectionType:"wifi"
    });
  }
  await installObservers(page);

  const start=Date.now();
  const response=await page.goto(target,{waitUntil:"domcontentloaded",timeout:90000});
  await page.locator("#search").waitFor({state:"visible",timeout:90000});
  const controlReadyMs=Date.now()-start;
  await waitForDictionary(page);
  const cold=await capture(page,"cold-first-navigation",config,sampleIndex,browserVersion);
  cold.httpStatus=response?.status() ?? null;
  cold.firstUsefulControlReadyMs=controlReadyMs;
  cold.firstDictionaryReadyMs=Date.now()-start;
  cold.loadStateComplete=await page.evaluate(()=>document.readyState==="complete");
  cold.browserDiagnostics=diagnosticSnapshot();
  if(cold.resources.japaneseUiLocalizationModuleLoaded)throw new Error("English UI sessions must not download the Japanese localization catalogue.");
  results.push(cold);

  for(let index=1;index<=warmReloadCount;index+=1){
    const warmStart=Date.now();
    const warmResponse=await page.reload({waitUntil:"domcontentloaded",timeout:90000});
    await page.locator("#search").waitFor({state:"visible",timeout:90000});
    const warmControlReadyMs=Date.now()-warmStart;
    await waitForDictionary(page);
    const warm=await capture(page,"warm-reload-"+index,config,sampleIndex,browserVersion);
    warm.firstUsefulControlReadyMs=warmControlReadyMs;
    warm.firstDictionaryReadyMs=Date.now()-warmStart;
    warm.loadStateComplete=await page.evaluate(()=>document.readyState==="complete");
    warm.httpStatus=warmResponse?.status() ?? null;
    warm.browserDiagnostics=diagnosticSnapshot();
    results.push(warm);
  }

  await page.evaluate(()=>{
    const grid=document.querySelector("#wordGrid");
    if(!grid) throw new Error("Dictionary result grid is unavailable for interaction timing.");
    window.__swiftPerf.searchStartedAt=performance.now();
    window.__swiftPerf.searchRenderedAt=null;
    window.__swiftPerf.searchPaintedAt=null;
    window.__swiftPerf.searchObserver?.disconnect();
    window.__swiftPerf.searchObserver=new MutationObserver(()=>{
      if(window.__swiftPerf.searchRenderedAt===null) window.__swiftPerf.searchRenderedAt=performance.now();
    });
    window.__swiftPerf.searchObserver.observe(grid,{childList:true,subtree:true,characterData:true,attributes:true});
  });
  await page.locator("#search").fill("water");
  await page.waitForFunction(()=>window.__swiftPerf?.searchRenderedAt!==null,null,{timeout:5000});
  await page.evaluate(()=>new Promise(resolve=>{
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      window.__swiftPerf.searchPaintedAt=performance.now();
      window.__swiftPerf.searchObserver?.disconnect();
      resolve();
    }));
  }));
  const interaction=await page.evaluate(()=>({
    elapsedMs:Math.round((window.__swiftPerf.searchPaintedAt-window.__swiftPerf.searchStartedAt)*100)/100,
    firstDictionaryResultsReadyMs:Math.round(window.__swiftPerf.searchPaintedAt*100)/100,
    searchValue:document.querySelector("#search")?.value || "",
    resultCardCount:document.querySelectorAll("#wordGrid .word-card").length,
    searchControlEnabled:!document.querySelector("#search")?.disabled
  }));
  results.push({
    browser:config.name,browserVersion,sampleIndex,mode:"normal-browser",
    run:"first-search-interaction",interaction,browserDiagnostics:diagnosticSnapshot()
  });

  await networkClient?.detach();
  await context.close();
}

for(const config of browsers){
  let browser;
  try{
    browser=await chromium.launch({headless:true,channel:config.channel});
    const browserVersion=browser.version();
    for(let sampleIndex=1;sampleIndex<=sampleCount;sampleIndex+=1){
      await measureSample(browser,config,sampleIndex,browserVersion);
    }
  }catch(error){
    results.push({browser:config.name,status:"failed",error:String(error)});
  }finally{
    await browser?.close();
  }
}

function networkProfile(){
  const latency=Number(process.env.NETWORK_LATENCY_MS || 0);
  return latency>0 ? {
    latencyMs:latency,
    downloadMbps:Number(process.env.DOWNLOAD_MBPS || 10),
    uploadMbps:Number(process.env.UPLOAD_MBPS || 5)
  } : {mode:"unthrottled"};
}

const report={
  schemaVersion:3,target,targetLabel:process.env.TARGET_LABEL || "unspecified",
  networkProfile,collectedAt:new Date().toISOString(),
  runner:{platform:process.platform,arch:process.arch,node:process.version},
  methodology:{
    viewport:"1365x900",
    browsers:["Google Chrome stable","Microsoft Edge"],
    sampleCount,
    cold:"three independent fresh BrowserContexts per browser, each with an empty HTTP cache and a first navigation; wait until base Dictionary, expansion and all 17 English batches are populated",
    warm:"three reloads within each fresh context; record control and full Dictionary readiness",
    interaction:"fill Dictionary search with 'water'; measure from input to first result-grid mutation and two animation frames; no fixed sleep",
    runtimeDiagnostics:"collect Long Task entries, Long Animation Frame script attribution and browser page/console/request failures when supported",
    caveats:[
      "Google Chrome is launched through the branded channel 'chrome'; Edge through 'msedge'. The browser version is recorded on every sample.",
      "GitHub-hosted Windows runner is a synthetic lab environment, not the owner's physical PC.",
      "Standalone installed-PWA measurements are not inferred from normal browser runs.",
      "Resource counts use PerformanceResourceTiming initiatorType plus URL fallback; transferSize can be zero for cached or cross-origin resources.",
      "Long Animation Frame attribution is browser-dependent and omitted when unsupported.",
      "Controlled main-vs-branch runs use the same local static server and synthetic network throttle; transfer sizes are not Cloudflare Production compression measurements.",
      "No authenticated account state or user data is loaded."
    ]
  },
  samples:results
};
fs.writeFileSync(output,JSON.stringify(report,null,2));
console.log(JSON.stringify({
  output,sampleCount:results.length,
  failures:results.filter(item=>item.status==="failed")
},null,2));
if(results.some(item=>item.status==="failed")) process.exitCode=1;
