const{test,expect}=require("@playwright/test");
const base=process.env.SWIFT_LIVE_BASE_URL;
test.setTimeout(60000);
async function openLiveApp(page){
 if(!base)throw new Error("SWIFT_LIVE_BASE_URL is required");
 await page.addInitScript(()=>{try{localStorage.setItem("swiftdictionary-release-seen:guest","3.3.0")}catch{}});
 await page.route("**/supabase-config.js*",r=>r.fulfill({status:200,contentType:"application/javascript",body:'window.SWIFT_SUPABASE_CONFIG={url:"https://swift-ui-preview.invalid",anonKey:"preview-mock-key"};'}));
 await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2*",r=>r.fulfill({status:200,contentType:"application/javascript",body:'window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null},error:null}),onAuthStateChange:(cb)=>{queueMicrotask(()=>cb("INITIAL_SESSION",null));return{data:{subscription:{unsubscribe(){}}}}},signOut:async()=>({error:null})}})};'}));
 await page.route("https://*.supabase.co/**",r=>r.abort());
 const response=await page.goto(base+"/?live-ui-check="+(process.env.GITHUB_SHA||"manual"),{waitUntil:"domcontentloaded"});
 expect(response&&response.ok()).toBeTruthy();
 await expect(page.locator("#globalCourseControls .sd-language-control[data-control-for=courseSelect] .sd-language-trigger")).toBeVisible({timeout:20000});
 await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:20000});
 await page.waitForFunction(()=>!!window.SwiftGlobalSelectors);
}
const bg=async(locator)=>locator.evaluate(e=>getComputedStyle(e).backgroundImage);
test("LIVE preview: selectors, Account, Preferences, loading, About, What's New and notifications",async({page})=>{
 await openLiveApp(page);
 const cssLink=page.locator('link[href*="ui-polish.css?v=3.4.0-p3"]');await expect(cssLink).toHaveCount(1);
 const course=page.locator('#globalCourseControls [data-control-for="courseSelect"] .sd-language-trigger');await course.click();
 const courseList=page.locator("#courseSelectOptions");await expect(courseList).toBeVisible();expect(await bg(courseList)).toContain("linear-gradient");
 await page.locator('#courseSelectOptions [data-value="zh"]').click();await expect(course).toContainText("简体中文");
 const translation=page.locator('#globalCourseControls [data-control-for="translationSelect"] .sd-language-trigger');await translation.click();const translationList=page.locator("#translationSelectOptions");await expect(translationList).toBeVisible();expect(await bg(translationList)).toContain("linear-gradient");await page.keyboard.press("Escape");
 const parent=page.locator("#globalCourseControls");expect(await bg(parent)).toContain("linear-gradient");
 const premiumTrigger=page.locator("#premiumPlanOpen");expect(await bg(premiumTrigger)).toContain("linear-gradient");
 await page.locator("#accountButton").click();const menu=page.locator("#accountMenu");await expect(menu).toBeVisible();expect(await bg(menu)).toContain("linear-gradient");
 await page.locator("#menuSignIn").click();const accountDialog=page.locator("#accountDialog");await expect(accountDialog).toHaveClass(/open/);expect(await bg(accountDialog.locator(".modal"))).toContain("linear-gradient");expect(await bg(accountDialog.locator("#googleSignIn"))).toContain("linear-gradient");expect(await bg(accountDialog.locator(".account-status"))).toContain("linear-gradient");await page.locator("#accountClose").click();await expect(accountDialog).not.toHaveClass(/open/);await page.locator("#accountButton").click();
 // The live preview is deliberately signed out. Reveal only the existing Preferences panel in this isolated visual test; do not simulate sign-in or invoke any account action.
 await page.locator("#preferencesPage").evaluate(e=>e.hidden=false);await expect(page.locator("#preferencesPage")).toBeVisible();
 const card=page.locator("#preferencesPage .profile-card").first();expect(await bg(card)).toContain("linear-gradient");
 for(const id of ["preferenceLearning","preferenceTranslation"]){const wrapper=page.locator('#preferencesPage [data-control-for="'+id+'"]');await expect(wrapper).toHaveCount(1);expect(await bg(wrapper.locator(".sd-language-trigger"))).toContain("linear-gradient");await wrapper.locator(".sd-language-trigger").click();const list=page.locator("#"+id+"Options");await expect(list).toBeVisible();expect(await bg(list)).toContain("linear-gradient");await page.keyboard.press("Escape")}
 const actions=page.locator("#preferencesPage .profile-card button");expect(await actions.count()).toBeGreaterThan(2);for(let i=0;i<await actions.count();i++)expect(await bg(actions.nth(i))).toContain("linear-gradient");
 const daily=page.locator("#preferencesPage .daily-preferences");expect(await bg(daily)).toContain("linear-gradient");
 const loading=page.locator("#swiftPageLoading");await loading.evaluate(e=>e.hidden=false);expect(await bg(loading.locator(".swift-auth-loading-card"))).toContain("linear-gradient");await loading.evaluate(e=>e.hidden=true);
 await page.locator("#swiftAboutFooterLink").click();const about=page.locator("#swiftAboutBackdrop");await expect(about).toBeVisible();expect(await bg(about.locator(".swift-about-dialog"))).toContain("linear-gradient");await page.locator("#swiftAboutClose").click();
 await page.locator(".brand").click();const notes=page.locator("#swiftReleaseBackdrop");await expect(notes).toBeVisible();expect(await bg(notes.locator(".swift-release-dialog"))).toContain("linear-gradient");for(const section of await notes.locator(".swift-release-section").all())expect(await bg(section)).toContain("linear-gradient");await notes.locator(".swift-release-done").click();
 await page.evaluate(()=>window.showSwiftDictionaryToast("Live preview notification","info",4000));const toast=page.locator("#swiftDictionaryToast");await expect(toast).toHaveClass(/is-visible/);expect(await bg(toast)).toContain("linear-gradient");
 await page.evaluate(()=>{const n=document.querySelector("#preferenceRefreshToast");n.textContent="Language updated";n.classList.add("visible")});expect(await bg(page.locator("#preferenceRefreshToast"))).toContain("linear-gradient");
 console.log("LIVE main UI: all desktop surfaces and dropdowns passed");await page.screenshot({path:"test-results/u3-4-ui-polish-live-desktop.png",fullPage:true});
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:"test-results/u3-4-ui-polish-live-mobile.png",fullPage:true});console.log("LIVE main UI: mobile overflow check passed");
});
test("LIVE preview: Premium, Feedback, Terms and Data Sources pages",async({page})=>{
 if(!base)throw new Error("SWIFT_LIVE_BASE_URL is required");await page.setViewportSize({width:1440,height:1000});
 await page.goto(base+"/premium-plan.html?live-ui-check="+(process.env.GITHUB_SHA||"manual"),{waitUntil:"domcontentloaded"});await expect(page.locator(".premium-hero")).toBeVisible();expect(await bg(page.locator("body"))).toContain("linear-gradient");expect(await bg(page.locator(".premium-hero"))).toContain("linear-gradient");expect(await bg(page.locator(".premium-comparison"))).toContain("linear-gradient");expect(await bg(page.locator(".premium-note").first())).toContain("linear-gradient");await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:"test-results/u3-4-premium-live-mobile.png",fullPage:true});
 await page.goto(base+"/feedback.html?live-ui-check="+(process.env.GITHUB_SHA||"manual"),{waitUntil:"domcontentloaded"});await expect(page.locator("#feedbackForm")).toBeVisible();expect(await bg(page.locator("#feedbackForm"))).toContain("linear-gradient");await page.locator("#kindTrigger").click();const options=page.locator("#kindOptions");await expect(options).toBeVisible();expect(await bg(options)).toContain("linear-gradient");await page.locator('#kindOptions [data-value="Bug or technical issue"]').click();await expect(page.locator("#kindValue")).toHaveText("Bug or technical issue");await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.goto(base+"/terms.html?live-ui-check="+(process.env.GITHUB_SHA||"manual"),{waitUntil:"domcontentloaded"});await expect(page.getByRole("heading",{name:"Terms & Conditions"})).toBeVisible();expect(await bg(page.locator("body"))).toContain("linear-gradient");expect(await bg(page.locator(".notice"))).toContain("linear-gradient");
 await page.goto(base+"/data-sources.html?live-ui-check="+(process.env.GITHUB_SHA||"manual"),{waitUntil:"domcontentloaded"});await expect(page.getByRole("heading",{name:"Dictionary Data Sources"})).toBeVisible();expect(await bg(page.locator("body"))).toContain("linear-gradient");expect(await bg(page.locator(".panel").first())).toContain("linear-gradient");await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:"test-results/u3-4-data-sources-live-mobile.png",fullPage:true});
});
