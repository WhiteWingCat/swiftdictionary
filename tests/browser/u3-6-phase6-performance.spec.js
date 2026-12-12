const {test,expect}=require("@playwright/test");

async function prepareMockApp(page){
  await page.addInitScript(()=>{
    const dismiss=()=>{
      const release=document.getElementById("swiftReleaseBackdrop");
      if(release&&!release.hidden)release.querySelector(".swift-release-done,.swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro=document.getElementById("learningIntroBackdrop");
      if(intro&&!intro.hidden)document.getElementById("learningIntroDismiss")?.click();
    };
    const observer=new MutationObserver(dismiss);
    const start=()=>{observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});dismiss();};
    if(document.documentElement)start();else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({status:200,contentType:"application/javascript",body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'}));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"}));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock!==undefined),{timeout:10000}).toBe(true);
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:15000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.locator("#swiftMockPanel").evaluate(panel=>{panel.style.pointerEvents="none";});

}

test("cold and warm Games feature loads record startup and transfer metrics without reloading feature scripts",async({page})=>{
  test.setTimeout(90000);
  await page.setViewportSize({width:1280,height:900});
  await prepareMockApp(page);
  const initial=await page.evaluate(()=>{
    const nav=performance.getEntriesByType("navigation")[0];
    const resources=performance.getEntriesByType("resource").map(entry=>entry.name);
    return {
      domContentLoadedMs:Math.round(nav?.domContentLoadedEventEnd||0),
      loadEventMs:Math.round(nav?.loadEventEnd||0),
      transferBytes:nav?.transferSize||0,
      featureScripts:resources.filter(name=>/\/(games|flashcards)\.js(?:\?|$)/.test(name))
    };
  });
  expect(initial.featureScripts).toEqual([]);

  await page.evaluate(()=>performance.clearResourceTimings());
  await page.evaluate(()=>window.__gamesColdStart=performance.now());
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible({timeout:20000});
  console.log("[U3.6 Games perf] Games hub ready");
  const intro=page.locator("#learningIntroBackdrop");
  if(await intro.isVisible().catch(()=>false))await page.locator("#learningIntroDismiss").click();
  const supportLanguage=await page.locator("#translationSelect").inputValue();
  if(supportLanguage!=="en")await page.locator("#translationSelect").selectOption("en");
  await expect(page.locator("#translationSelect")).toHaveValue("en");
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-dialog #flashcardsApp")).toBeVisible({timeout:20000});
  console.log("[U3.6 Games perf] Flashcards modal ready");
  await expect.poll(()=>page.evaluate(()=>window.eval("typeof englishWords===\'undefined\'?0:englishWords.length")),{timeout:30000}).toBe(2270);
  console.log("[U3.6 Games perf] English dictionary ready");
  const cold=await page.evaluate(()=>{
    const resources=performance.getEntriesByType("resource");
    const scripts=resources.filter(entry=>/\/(games|flashcards)\.js(?:\?|$)/.test(entry.name));
    return {
      featureReadyMs:Math.round(performance.now()-window.__gamesColdStart),
      featureScripts:scripts.map(entry=>({name:entry.name,transferBytes:entry.transferSize||0,encodedBytes:entry.encodedBodySize||0,durationMs:Math.round(entry.duration||0)})),
      featureTransferBytes:scripts.reduce((sum,entry)=>sum+(entry.transferSize||0),0)
    };
  });
  expect(cold.featureScripts.some(entry=>entry.name.includes("games.js"))).toBe(true);
  expect(cold.featureScripts.some(entry=>entry.name.includes("flashcards.js"))).toBe(true);
  console.log("[U3.6 Games perf] Cold metrics captured");

  await page.locator(".games-flashcards-close").click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.locator('[data-page="dictionary"]').click();
  await expect(page.locator("#dictionaryPage")).toBeVisible();
  await page.evaluate(()=>performance.clearResourceTimings());
  await page.evaluate(()=>window.__gamesWarmStart=performance.now());
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-dialog #flashcardsApp")).toBeVisible();
  const warm=await page.evaluate(()=>{
    const resources=performance.getEntriesByType("resource");
    const scripts=resources.filter(entry=>/\/(games|flashcards)\.js(?:\?|$)/.test(entry.name));
    return {featureReadyMs:Math.round(performance.now()-window.__gamesWarmStart),featureScripts:scripts.map(entry=>entry.name),featureTransferBytes:scripts.reduce((sum,entry)=>sum+(entry.transferSize||0),0)};
  });
  console.log("[U3.6 Games cold/warm synthetic performance]",JSON.stringify({initial,cold,warm}));
  expect(warm.featureScripts).toEqual([]);
  console.log("[U3.6 Games perf] Warm navigation metrics captured");
});


test("mobile cold and warm Games loads remain responsive on constrained CPU and 3G",async({browser})=>{
  test.setTimeout(120000);
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const page=await context.newPage();
  const cdp=await context.newCDPSession(page);
  try{
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions",{
      offline:false,latency:150,downloadThroughput:200*1024,uploadThroughput:96*1024,connectionType:"cellular3g"
    });
    await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
    await prepareMockApp(page);
    const initial=await page.evaluate(()=>{
      const nav=performance.getEntriesByType("navigation")[0];
      const resources=performance.getEntriesByType("resource").map(entry=>entry.name);
      return {
        domContentLoadedMs:Math.round(nav?.domContentLoadedEventEnd||0),
        loadEventMs:Math.round(nav?.loadEventEnd||0),
        transferBytes:nav?.transferSize||0,
        featureScripts:resources.filter(name=>/\/(games|flashcards)\.js(?:\?|$)/.test(name))
      };
    });
    expect(initial.featureScripts).toEqual([]);
    await page.evaluate(()=>performance.clearResourceTimings());
    await page.evaluate(()=>window.__gamesMobileColdStart=performance.now());
    await page.locator('[data-page="flashcards"]').click();
    await expect(page.locator("#gamesHub")).toBeVisible({timeout:30000});
    const supportLanguage=await page.locator("#translationSelect").inputValue();
    if(supportLanguage!=="en")await page.locator("#translationSelect").selectOption("en");
    await expect(page.locator("#translationSelect")).toHaveValue("en");
    await page.locator('#gamesHub [data-action="flashcards"]').click();
    await expect(page.locator(".games-flashcards-dialog #flashcardsApp")).toBeVisible({timeout:30000});
    await expect.poll(()=>page.evaluate(()=>window.eval("typeof englishWords==='undefined'?0:englishWords.length")),{timeout:60000}).toBe(2270);
    const cold=await page.evaluate(()=>{
      const resources=performance.getEntriesByType("resource");
      const scripts=resources.filter(entry=>/\/(games|flashcards)\.js(?:\?|$)/.test(entry.name));
      return {
        featureReadyMs:Math.round(performance.now()-window.__gamesMobileColdStart),
        featureScripts:scripts.map(entry=>({name:entry.name,transferBytes:entry.transferSize||0,encodedBytes:entry.encodedBodySize||0,durationMs:Math.round(entry.duration||0)})),
        featureTransferBytes:scripts.reduce((sum,entry)=>sum+(entry.transferSize||0),0),
        noHorizontalOverflow:document.documentElement.scrollWidth<=window.innerWidth
      };
    });
    expect(cold.featureScripts.some(entry=>entry.name.includes("games.js"))).toBe(true);
    expect(cold.featureScripts.some(entry=>entry.name.includes("flashcards.js"))).toBe(true);
    expect(cold.noHorizontalOverflow).toBe(true);
    await page.locator(".games-flashcards-close").click();
    await expect(page.locator("#gamesHub")).toBeVisible();
    await page.locator('[data-page="dictionary"]').click();
    await expect(page.locator("#dictionaryPage")).toBeVisible();
    await page.evaluate(()=>performance.clearResourceTimings());
    await page.evaluate(()=>window.__gamesMobileWarmStart=performance.now());
    await page.locator('[data-page="flashcards"]').click();
    await expect(page.locator("#gamesHub")).toBeVisible({timeout:30000});
    await page.locator('#gamesHub [data-action="flashcards"]').click();
    await expect(page.locator(".games-flashcards-dialog #flashcardsApp")).toBeVisible({timeout:30000});
    const warm=await page.evaluate(()=>{
      const scripts=performance.getEntriesByType("resource").filter(entry=>/\/(games|flashcards)\.js(?:\?|$)/.test(entry.name));
      return {
        featureReadyMs:Math.round(performance.now()-window.__gamesMobileWarmStart),
        featureScripts:scripts.map(entry=>entry.name),
        featureTransferBytes:scripts.reduce((sum,entry)=>sum+(entry.transferSize||0),0)
      };
    });
    console.log("[U3.6 Games mobile constrained performance]",JSON.stringify({viewport:{width:390,height:844},network:"3G 150ms / 200KB/s",cpuThrottle:4,initial,cold,warm}));
    expect(warm.featureScripts).toEqual([]);
    expect(warm.featureTransferBytes).toBe(0);
  }finally{
    await cdp.detach().catch(()=>{});
    await context.close();
  }
});
