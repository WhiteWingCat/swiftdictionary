const {test,expect}=require("@playwright/test");
const fs=require("node:fs");
const path=require("node:path");
const candidate=process.env.SWIFT_PHASE6_CANDIDATE_URL;
const perfCandidate=process.env.SWIFT_PHASE6_PERF_CANDIDATE_URL;
const perfBaseline=process.env.SWIFT_PHASE6_PERF_BASELINE_URL;
const out=path.resolve("test-results/u3-4-phase6");
fs.mkdirSync(out,{recursive:true});
test.setTimeout(300000);
async function openSite(page,base,width,height,mock=false){
  const pageErrors=[];
  page.on("pageerror",error=>pageErrors.push(error.stack||error.message));
  await page.setViewportSize({width,height});
  await page.addInitScript(()=>{
    // Only clear first-run overlays during initial page preparation. Keep the
    // observer from dismissing dialogs that the test deliberately opens later.
    window.__phase6AutoDismissStartup=true;
    const dismiss=()=>{
      if(!window.__phase6AutoDismissStartup)return;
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
    window.__phase6Vitals={lcp:0,cls:0,clsTotal:0,clsSessionValue:0,clsSessionStart:null,clsLast:null,layoutShifts:[],longTasks:0,longTaskCount:0,longTaskEntries:[]};
    try{
      new PerformanceObserver(list=>{
        const state=window.__phase6Vitals;
        for(const e of list.getEntries()){
          if(e.hadRecentInput)continue;
          state.clsTotal+=e.value;
          if(state.clsSessionStart===null||e.startTime-state.clsLast>1000||e.startTime-state.clsSessionStart>5000){
            state.clsSessionStart=e.startTime;
            state.clsSessionValue=e.value;
          }else state.clsSessionValue+=e.value;
          state.clsLast=e.startTime;
          state.cls=Math.max(state.cls,state.clsSessionValue);
          if(state.layoutShifts.length<30){
            state.layoutShifts.push({
              startTime:e.startTime,value:e.value,
              sources:(e.sources||[]).slice(0,6).map(source=>({
                tag:source.node?.tagName||"",
                id:source.node?.id||"",
                className:typeof source.node?.className==="string"?source.node.className:(source.node?.className?.baseVal||""),
                previousRect:source.previousRect||null,
                currentRect:source.currentRect||null
              }))
            });
          }
        }
      }).observe({type:"layout-shift",buffered:true});
      new PerformanceObserver(list=>{for(const e of list.getEntries())window.__phase6Vitals.lcp=e.startTime;}).observe({type:"largest-contentful-paint",buffered:true});
      new PerformanceObserver(list=>{
        const state=window.__phase6Vitals;
        for(const e of list.getEntries()){
          state.longTasks+=e.duration;
          state.longTaskCount++;
          if(state.longTaskEntries.length<30){
            state.longTaskEntries.push({
              startTime:e.startTime,duration:e.duration,
              attribution:(e.attribution||[]).slice(0,4).map(item=>({
                containerName:item.containerName||"",
                containerType:item.containerType||"",
                containerSrc:item.containerSrc||"",
                containerId:item.containerId||""
              }))
            });
          }
        }
      }).observe({type:"longtask",buffered:true});
    }catch(_){}
  });
  await page.route("**/supabase-config.js*",route=>route.fulfill({status:200,contentType:"application/javascript",body:'window.SWIFT_SUPABASE_CONFIG={url:"https://swift-phase6.invalid",anonKey:"preview-mock-key"};'}));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2*",route=>route.fulfill({status:200,contentType:"application/javascript",body:mock?'window.supabase={createClient:function(){return {};}};':'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null},error:null}),onAuthStateChange:cb=>{queueMicrotask(()=>cb("INITIAL_SESSION",null));return{data:{subscription:{unsubscribe(){}}}}},signOut:async()=>({error:null})}})};'}));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  const start=Date.now();
  const response=await page.goto(base+"/?u34-phase6="+Date.now()+(mock?"&swiftMock=1":""),{waitUntil:"domcontentloaded"});
  expect(response&&response.ok(),base+" failed to serve the application").toBeTruthy();
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:25000});
  await expect(page.locator("#courseSelect")).toBeAttached({timeout:25000});
  await page.waitForLoadState("load",{timeout:5000}).catch(()=>{});
  await expect(page.locator(".brand.swift-release-brand")).toBeVisible({timeout:15000});
  await page.waitForTimeout(200);
  await page.evaluate(()=>{window.__phase6AutoDismissStartup=false;});
  expect(pageErrors,base+" uncaught startup page errors").toEqual([]);
  return {base,elapsed:Date.now()-start,pageErrors};
}
async function geometry(page){
  return page.evaluate(()=>{
    const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
    const ids=[".brand",".account-menu-wrap","#globalCourseControls",".primary-nav","#dictionaryPage .section-banner","#lessonsPage .section-banner","#quizPage .section-banner","#gamesHub .games-hero","#profilePage .dashboard-hero-banner"];
    const bounds={};for(const selector of ids){const e=document.querySelector(selector);if(e&&!e.closest("[hidden]"))bounds[selector]=rect(e);}
    return {viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,bounds};
  });
}
async function vitals(page,label){
  return page.evaluate(label=>{
    const nav=performance.getEntriesByType("navigation")[0];
    const resources=performance.getEntriesByType("resource");
    const local=resources.filter(e=>{try{return new URL(e.name).origin===location.origin}catch(_){return false}});
    const sum=(rows,key)=>rows.reduce((n,e)=>n+(Number(e[key])||0),0);
    const memory=performance.memory?{usedJSHeapSize:performance.memory.usedJSHeapSize,totalJSHeapSize:performance.memory.totalJSHeapSize,jsHeapSizeLimit:performance.memory.jsHeapSizeLimit}:null;
    const localResourceDetails=local.map(e=>({path:(()=>{try{return new URL(e.name).pathname}catch(_){return e.name}})(),initiatorType:e.initiatorType||"other",transferSize:e.transferSize,encodedBodySize:e.encodedBodySize}));
    const domBreakdown=Object.fromEntries(["dictionaryPage","lessonsPage","quizPage","flashcardsPage","dashboardPage","globalCourseControls","globalTranslationControls","swiftReleaseBackdrop","swiftAboutBackdrop"].map(id=>{
      const el=document.getElementById(id);
      return [id,el?{nodes:el.querySelectorAll("*").length,hidden:el.hidden||getComputedStyle(el).display==="none"}:null];
    }));
    const bodyChildren=Array.from(document.body.children).map(el=>({tag:el.tagName,id:el.id||"",className:typeof el.className==="string"?el.className:"",nodes:el.querySelectorAll("*").length}));
    return {label,url:location.href,viewport:{width:innerWidth,height:innerHeight},domNodes:document.getElementsByTagName("*").length,domBreakdown,bodyChildren,customLanguageControls:document.querySelectorAll(".sd-language-control").length,customLanguageOptions:document.querySelectorAll(".sd-language-option").length,localResourceDetails,navigation:nav?{responseStart:nav.responseStart,domContentLoaded:nav.domContentLoadedEventEnd,load:nav.loadEventEnd,transferSize:nav.transferSize,encodedBodySize:nav.encodedBodySize,decodedBodySize:nav.decodedBodySize}:null,requests:resources.length,localRequests:local.length,localTransferBytes:sum(local,"transferSize"),localEncodedBytes:sum(local,"encodedBodySize"),localDecodedBytes:sum(local,"decodedBodySize"),resourceTypes:local.reduce((a,e)=>{const k=e.initiatorType||"other";a[k]=(a[k]||0)+1;return a;},{}),dashboardAssets:resources.map(e=>e.name).filter(name=>/dashboard(?:-ui)?\.css|dashboard\.js/i.test(name)),mockAdapterAssets:resources.map(e=>e.name).filter(name=>/mock-testing\.js/i.test(name)),vitals:window.__phase6Vitals||null,memory};
  },label);
}
async function assertMobileWidth(page,label){
  await page.setViewportSize({width:320,height:844});
  const width=await page.evaluate(()=>document.documentElement.scrollWidth);
  expect(width,label+" horizontal overflow at 320px").toBeLessThanOrEqual(320);
  await page.setViewportSize({width:390,height:844});
}
async function waitForPageReady(page){
  await expect(page.locator("#swiftPageLoading")).toBeHidden({timeout:45000});
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:15000});
}
async function visit(page,selector,visibleSelector){
  const started=await page.evaluate(()=>performance.now());
  await page.locator(selector).click({timeout:15000});
  await expect(page.locator(visibleSelector)).toBeVisible({timeout:20000});
  await waitForPageReady(page);
  // Allow route-specific first-use prompts to finish mounting before checking
  // them; otherwise a late Quiz intro can intercept the next tab click.
  await page.waitForTimeout(350);
  const intro=page.locator("#learningIntroBackdrop");
  if(await intro.isVisible().catch(()=>false)){
    await page.locator("#learningIntroDismiss").click({timeout:5000});
    await expect(intro).toBeHidden({timeout:5000});
  }
  await page.waitForTimeout(150);
  return page.evaluate(started=>performance.now()-started,started);
}
test("Phase 6 rendered responsive audit and screenshots on the current Pages preview",async({page})=>{
  test.skip(!candidate,"candidate preview URL not supplied");
  const opened=await openSite(page,candidate,390,844,true);
  await expect(page.locator("#swiftMockPanel")).toBeVisible({timeout:15000});
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.activeUser()||null)).toBeTruthy();
  await page.evaluate(()=>{
    const mock=window.__swiftDictionaryMock;
    mock.seedEducationTileReadiness({available:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}});
    mock.seedEducationTileHistory({rows:[{session_id:"phase6-mobile-educationtile",mode:"beginner",rounds:3,correct_count:3,mistake_count:1,status:"won",completed_at:new Date().toISOString(),learning_language_code:"en",translation_language_code:"zh"}]});
    mock.seedFlashcardData({reviewItems:[{card_key:"dict:en:hello",mode:"word",incorrect_count:1}],history:[{id:"phase6-mobile-flashcards",mode:"word",difficulty:"beginner",status:"completed",started_at:new Date().toISOString(),completed_at:new Date().toISOString(),learning_language_code:"en",translation_language_code:"zh",words_seen:10,correct_count:8,incorrect_count:2}]});
    document.getElementById("swiftMockPanel").hidden=true;
    document.getElementById("swiftMockPanel").style.pointerEvents="none";
  });
  const courseOptions=page.locator("#courseSelectOptions");
  await expect(courseOptions.locator('[role="option"]')).toHaveCount(0);
  await page.locator('[data-control-for="courseSelect"] .sd-language-trigger').click();
  await expect(courseOptions).toBeVisible();
  await expect(courseOptions.locator('[role="option"]')).toHaveCount(await page.locator("#courseSelect option").count());
  await page.keyboard.press("Escape");
  await expect(courseOptions).toBeHidden();
  await expect(page.locator("#preferenceLearningOptions [role='option']")).toHaveCount(0);
  const reports=[];
  for(const width of [320,360,375,390,430,768,1024,1440]){
    await page.setViewportSize({width,height:width<500?844:900});
    await page.waitForTimeout(100);
    const g=await geometry(page);
    expect(g.documentWidth,"horizontal overflow at "+width+"px: "+JSON.stringify(g)).toBeLessThanOrEqual(width);
    for(const [selector,r] of Object.entries(g.bounds)){
      expect(r.left,selector+" clipped left at "+width+"px").toBeGreaterThanOrEqual(-1);
      expect(r.right,selector+" clipped right at "+width+"px").toBeLessThanOrEqual(width+1);
    }
    reports.push(g);
    if(width===390||width===1440)await page.screenshot({path:path.join(out,"candidate-dictionary-"+width+".png"),fullPage:true,animations:"disabled"});
  }
  await page.setViewportSize({width:390,height:844});
  // Exercise the remaining shared-shell UI with the mock account; keep the mock
  // controller hidden so it cannot obscure the rendered application surfaces.
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("zh");
  await page.locator("#translationSelect").selectOption("en");
  await expect(page.locator("#swiftDictionaryToast")).toBeVisible();
  await expect(page.locator("#preferenceRefreshToast")).toHaveCount(0);
  await page.locator("#accountButton").click();
  await expect(page.locator("#accountMenu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#accountMenu")).toBeHidden();
  await page.locator(".brand").click();
  await expect(page.locator("#swiftReleaseBackdrop")).toBeVisible({timeout:15000});
  await expect(page.locator("#swiftReleaseTitle")).toBeVisible();
  await page.locator(".swift-release-close").click();
  await expect(page.locator("#swiftReleaseBackdrop")).toBeHidden();
  await page.locator("#swiftAboutFooterLink").click();
  await expect(page.locator("#swiftAboutBackdrop")).toBeVisible();
  await expect(page.locator("#swiftAboutTitle")).toBeVisible();
  await page.locator("#swiftAboutClose").click();
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.evaluate(()=>{
    if(window.showSwiftDictionaryToast)window.showSwiftDictionaryToast("Phase 6 notification preview","success",4000);
    const overlay=document.getElementById("swiftPageLoading");
    overlay.hidden=false;overlay.setAttribute("aria-hidden","false");
  });
  await expect(page.locator("#swiftDictionaryToast")).toBeVisible();
  await expect(page.locator("#swiftPageLoading")).toBeVisible();
  await page.evaluate(()=>{
    const overlay=document.getElementById("swiftPageLoading");
    overlay.hidden=true;overlay.setAttribute("aria-hidden","true");
  });
  await page.setViewportSize({width:320,height:844});
  const toast=page.locator("#swiftDictionaryToast");
  await expect(toast).toBeVisible();
  const toastBounds=await toast.boundingBox();
  expect(toastBounds.width).toBeLessThanOrEqual(288);
  expect(toastBounds.height).toBeLessThan(60);
  expect(toastBounds.x).toBeGreaterThanOrEqual(0);
  expect(toastBounds.x+toastBounds.width).toBeLessThanOrEqual(320);
  await page.screenshot({path:path.join(out,"candidate-shared-shell-mobile.png"),animations:"disabled"});
  await page.setViewportSize({width:390,height:844});
  const initialAssets=await page.evaluate(()=>performance.getEntriesByType("resource").map(e=>e.name));
  expect(initialAssets.filter(name=>/dashboard(?:-ui)?\.css|dashboard\.js/i.test(name))).toEqual([]);
  expect(initialAssets.some(name=>/mock-testing\.js/i.test(name))).toBe(true);
  const initialSignedInVitals=await vitals(page,"candidate-signed-in-dictionary-initial");
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:path.join(out,"candidate-dictionary-mobile-top-viewport.png"),animations:"disabled"});
  await page.evaluate(()=>window.scrollTo(0,Math.min(900,document.documentElement.scrollHeight-innerHeight)));
  await page.waitForTimeout(100);
  await page.screenshot({path:path.join(out,"candidate-dictionary-mobile-mid-viewport.png"),animations:"disabled"});
  await page.evaluate(()=>window.scrollTo(0,0));
  const routeTimes={};
  routeTimes.lessons=await visit(page,'[data-page="lessons"]',"#lessonsPage");
  await assertMobileWidth(page,"Lessons");
  await page.screenshot({path:path.join(out,"candidate-lessons-mobile.png"),fullPage:true,animations:"disabled"});
  routeTimes.quiz=await visit(page,'[data-page="quiz"]',"#quizPage");
  await assertMobileWidth(page,"Quiz");
  const quizCopy=await page.locator("#quizPage").innerText();
  expect(quizCopy).not.toContain("Choose your challenge");
  expect(quizCopy).not.toContain("Test your knowledge");
  await page.screenshot({path:path.join(out,"candidate-quiz-mobile.png"),fullPage:true,animations:"disabled"});
  routeTimes.games=await visit(page,'[data-page="flashcards"]',"#flashcardsPage");
  await assertMobileWidth(page,"Games");
  await expect(page.locator("#gamesHub")).toBeVisible({timeout:30000});
  await waitForPageReady(page);
  await expect(page.locator(".games-recent-list")).not.toContainText(/\d{4}-\d{2}-\d{2}T\d{2}:/);
  await page.screenshot({path:path.join(out,"candidate-games-mobile.png"),fullPage:true,animations:"disabled"});
  const dashboardStarted=await page.evaluate(()=>performance.now());
  await page.locator("#accountButton").click();
  await expect(page.locator("#accountMenu")).toBeVisible();
  await page.locator("#menuProfile").click({timeout:15000});
  await expect(page.locator("#profilePage")).toBeVisible({timeout:20000});
  await waitForPageReady(page);
  await expect(page.locator("#profileContent")).toBeVisible({timeout:20000});
  await expect(page.locator("#dashboardAchievementsGrid .dashboard-achievement-card")).toHaveCount(30,{timeout:30000});
  routeTimes.dashboard=await page.evaluate(started=>performance.now()-started,dashboardStarted);
  const dashboardVitals=await vitals(page,"candidate-dashboard-loaded");
  await assertMobileWidth(page,"Dashboard");
  const loadedDashboardAssets=await page.evaluate(()=>performance.getEntriesByType("resource").map(e=>e.name));
  expect(loadedDashboardAssets.some(name=>/dashboard\.js/i.test(name))).toBe(true);
  expect(loadedDashboardAssets.some(name=>/dashboard-ui\.css/i.test(name))).toBe(true);
  await expect(page.locator("#totalActivity,#todayActivity,#activeLanguageCount,#activeLanguagesList")).toHaveCount(0);
  const dashboardWidth=await page.evaluate(()=>document.documentElement.scrollWidth);
  expect(dashboardWidth,"Dashboard horizontal overflow").toBeLessThanOrEqual(390);
  await page.locator("[data-dashboard-tab=achievements]").click();
  await page.screenshot({path:path.join(out,"candidate-dashboard-achievements-mobile.png"),fullPage:true,animations:"disabled"});
  await page.locator("[data-dashboard-tab=analytics]").click();
  for(const selector of ["#dashboardLearningProgress","#dashboardLessonsQuizAnalytics","#dashboardFlashcardTrend","#dashboardEducationTileTrend"]){
    await expect(page.locator(selector)).not.toContainText(/Loading/i,{timeout:15000});
  }
  await page.screenshot({path:path.join(out,"candidate-dashboard-analytics-mobile.png"),fullPage:true,animations:"disabled"});
  await page.setViewportSize({width:390,height:844});
  expect(opened.pageErrors,"uncaught browser errors: "+opened.pageErrors.join("\n")).toEqual([]);
  const standalone=[
    ["premium-plan.html",".premium-hero","candidate-premium-mobile.png"],
    ["feedback.html","#feedbackForm","candidate-feedback-mobile.png"],
    ["terms.html","h1","candidate-terms-mobile.png"],
    ["data-sources.html","h1","candidate-data-sources-mobile.png"]
  ];
  for(const [route,selector,file] of standalone){
    await page.goto(candidate+"/"+route+"?u34-phase6="+Date.now(),{waitUntil:"domcontentloaded"});
    await expect(page.locator(selector)).toBeVisible({timeout:20000});
    await page.setViewportSize({width:390,height:844});
    const width=await page.evaluate(()=>document.documentElement.scrollWidth);
    expect(width,"horizontal overflow on "+route).toBeLessThanOrEqual(390);
    await page.screenshot({path:path.join(out,file),fullPage:true,animations:"disabled"});
  }
  const report={base:candidate,viewportChecks:reports,routeTimesMs:routeTimes,performance:{initialSignedIn:initialSignedInVitals,dashboard:dashboardVitals}};
  fs.writeFileSync(path.join(out,"candidate-responsive.json"),JSON.stringify(report,null,2));
});
test("Phase 6 desktop/mobile cold and warm startup comparison against current production baseline",async({browser})=>{
  test.skip(!perfCandidate||!perfBaseline,"Cloudflare Pages preview and Production URLs not supplied");
  const rows=[];
  expect(new URL(perfCandidate).hostname,"candidate must be the real Cloudflare Pages preview").toBe("u3-4-development.swiftdictionary.pages.dev");
  expect(new URL(perfBaseline).hostname,"baseline must be the real Cloudflare Pages production site").toBe("swiftdictionary.pages.dev");
  for(const [name,url] of [["baseline",perfBaseline],["candidate",perfCandidate]]){
    for(const profile of [{width:390,height:844,name:"mobile",cpu:4,network:{latency:150,download:1.47*1024*1024/8}},{width:1440,height:900,name:"desktop",cpu:1,network:null}]){
      for(let trial=1;trial<=3;trial++){
        const context=await browser.newContext({viewport:{width:profile.width,height:profile.height},reducedMotion:"reduce"});
        const page=await context.newPage();
        const cdp=await context.newCDPSession(page);
        await cdp.send("Network.enable");
        if(profile.network)await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:profile.network.latency,downloadThroughput:profile.network.download,uploadThroughput:profile.network.download/4,connectionType:"cellular3g"});
        await cdp.send("Emulation.setCPUThrottlingRate",{rate:profile.cpu});
        await openSite(page,url,profile.width,profile.height);
        const cold=await vitals(page,name+"-"+profile.name+"-cold-"+trial);
        expect(cold.dashboardAssets,"Dashboard assets must stay lazy in normal sessions").toEqual([]);
        const coldRoutes={};
        coldRoutes.lessons=await visit(page,'[data-page="lessons"]',"#lessonsPage");
        coldRoutes.quiz=await visit(page,'[data-page="quiz"]',"#quizPage");
        coldRoutes.games=await visit(page,'[data-page="flashcards"]',"#flashcardsPage");
        cold.routeNavigationMs=coldRoutes;
        cold.featureLoadTimings=await page.evaluate(()=>{
          const files=["lessons.js","quiz.js","games.js","flashcards.js","dashboard.js"];
          const entries=performance.getEntriesByType("resource");
          return Object.fromEntries(files.map(file=>[file,entries.filter(entry=>entry.name.includes(file)).map(entry=>({startTime:entry.startTime,responseEnd:entry.responseEnd,duration:entry.duration,transferSize:entry.transferSize,encodedBodySize:entry.encodedBodySize}))]));
        });
        rows.push(cold);
        // Route timings above intentionally visit Lessons, Quiz and Games.
        // Return to Dictionary before reloading so the warm sample measures
        // the same initial route as the cold sample, not the last SPA page.
        await visit(page,'[data-page="dictionary"]',"#dictionaryPage");
        await page.reload({waitUntil:"domcontentloaded"});
        await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:25000});
        await page.waitForLoadState("load",{timeout:20000}).catch(()=>{});
        await page.waitForTimeout(1000);
        await expect(page.locator("#dictionaryPage")).toBeVisible();
        await expect(page.locator("#flashcardsPage")).toBeHidden();
        const warm=await vitals(page,name+"-"+profile.name+"-warm-"+trial);
        expect(warm.dashboardAssets).toEqual([]);
        const warmRoutes={};
        warmRoutes.lessons=await visit(page,'[data-page="lessons"]',"#lessonsPage");
        warmRoutes.quiz=await visit(page,'[data-page="quiz"]',"#quizPage");
        warmRoutes.games=await visit(page,'[data-page="flashcards"]',"#flashcardsPage");
        warm.routeNavigationMs=warmRoutes;
        warm.featureLoadTimings=await page.evaluate(()=>{
          const files=["lessons.js","quiz.js","games.js","flashcards.js","dashboard.js"];
          const entries=performance.getEntriesByType("resource");
          return Object.fromEntries(files.map(file=>[file,entries.filter(entry=>entry.name.includes(file)).map(entry=>({startTime:entry.startTime,responseEnd:entry.responseEnd,duration:entry.duration,transferSize:entry.transferSize,encodedBodySize:entry.encodedBodySize}))]));
        });
        rows.push(warm);
        await context.close();
      }
    }
  }
  const median=values=>{const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);return sorted.length?sorted[Math.floor(sorted.length/2)]:null;};
  const metrics=["localTransferBytes","localEncodedBytes","requests","localRequests","domNodes"];
  const summary={};
  for(const profile of ["mobile","desktop"])for(const phase of ["cold","warm"]){
    summary[profile+"-"+phase]={};
    for(const name of ["baseline","candidate"]){
      const sample=rows.filter(row=>row.label.startsWith(name+"-"+profile+"-"+phase+"-"));
      summary[profile+"-"+phase][name]=Object.fromEntries(metrics.map(key=>[key,median(sample.map(row=>row[key]))]));
      summary[profile+"-"+phase][name].responseStartMs=median(sample.map(row=>row.navigation?.responseStart));
      summary[profile+"-"+phase][name].domContentLoadedMs=median(sample.map(row=>row.navigation?.domContentLoaded));
      summary[profile+"-"+phase][name].loadMs=median(sample.map(row=>row.navigation?.load));
      summary[profile+"-"+phase][name].lcpMs=median(sample.map(row=>row.vitals?.lcp));
      summary[profile+"-"+phase][name].cls=median(sample.map(row=>row.vitals?.cls));
      summary[profile+"-"+phase][name].longTaskMs=median(sample.map(row=>row.vitals?.longTasks));
    }
  }
  fs.writeFileSync(path.join(out,"performance-comparison.json"),JSON.stringify({generatedAt:new Date().toISOString(),baseline:perfBaseline,candidate:perfCandidate,sourceCandidate:candidate,rows,summary,method:"Three cold/warm trials per profile against the real Cloudflare Pages branch preview and Production site. Both are served by the same Cloudflare Pages/CDN provider and measured in the same Chromium browser with identical mobile network/CPU throttling and an unthrottled desktop profile. Preview-only mock tooling is recorded as a resource, not hidden. Captures compressed/encoded transfer, request counts, navigation milestones, route-navigation durations, feature-load timings, LCP, CLS, long tasks, DOM nodes and JS heap where available. Read-only unauthenticated lab; Supabase config/JS are intercepted and no account/data access occurs. Warm reload uses the same browser context."},null,2));
  console.log("Phase 6 like-for-like performance medians:",JSON.stringify(summary));
});
