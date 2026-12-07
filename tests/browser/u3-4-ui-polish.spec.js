const{test,expect}=require("@playwright/test");
async function prep(p){
 await p.addInitScript(()=>{try{localStorage.setItem("swiftdictionary-release-seen:guest","3.3.0")}catch{}});
 await p.route("**/supabase-config.js",r=>r.fulfill({status:200,contentType:"application/javascript",body:'window.SWIFT_SUPABASE_CONFIG={url:"https://swift-test.supabase.co",anonKey:"mock-publishable-key"};'}));
 await p.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",r=>r.fulfill({status:200,contentType:"application/javascript",body:"window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:null},error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({error:null})}})};"}));
 await p.route("https://*.supabase.co/**",r=>r.abort());
 await p.goto("/?swiftMock=1");
 await expect(p.locator("#swiftMockPanel")).toBeVisible({timeout:10000});
 await p.locator("#swiftAboutAcknowledge").click().catch(()=>{});
 await p.locator("#swiftMockPanel").evaluate(e=>e.style.pointerEvents="none");
 const release=p.locator("#swiftReleaseBackdrop");await expect(release).toBeVisible({timeout:10000});await release.locator(".swift-release-done").click();await expect(release).toBeHidden();
}
const bg=async l=>l.evaluate(e=>getComputedStyle(e).backgroundImage);
test("shared selectors, account, Preferences and loading use gradients",async({page})=>{
 await prep(page);
 const c=page.locator('[data-control-for="courseSelect"] .sd-language-trigger');await c.click();const cl=page.locator("#courseSelectOptions");await expect(cl).toBeVisible();expect(await bg(cl)).toContain("linear-gradient");await page.locator('#courseSelectOptions [data-value="zh"]').click();
 const tr=page.locator('[data-control-for="translationSelect"] .sd-language-trigger');await tr.click();const tl=page.locator("#translationSelectOptions");await expect(tl).toBeVisible();expect(await bg(tl)).toContain("linear-gradient");await page.keyboard.press("Escape");
 expect(await bg(page.locator("#globalCourseControls"))).toContain("linear-gradient");
 expect(await bg(page.locator("#premiumPlanOpen"))).toContain("linear-gradient");
 await page.locator("#accountButton").click();const menu=page.locator("#accountMenu");await expect(menu).toBeVisible();expect(await bg(menu)).toContain("linear-gradient");
 await page.locator("#menuPreferences").click();await expect(page.locator("#preferencesPage")).toBeVisible();
 expect(await bg(page.locator("#preferencesPage .profile-card").first())).toContain("linear-gradient");
 for(const id of["preferenceLearning","preferenceTranslation"]){const wrap=page.locator('[data-control-for="'+id+'"]');expect(await bg(wrap.locator(".sd-language-trigger"))).toContain("linear-gradient");await wrap.locator(".sd-language-trigger").click();const list=page.locator("#"+id+"Options");await expect(list).toBeVisible();expect(await bg(list)).toContain("linear-gradient");await page.keyboard.press("Escape")}
 const actions=page.locator("#preferencesPage .profile-card button");expect(await actions.count()).toBeGreaterThan(2);for(let i=0;i<await actions.count();i++)expect(await bg(actions.nth(i))).toContain("linear-gradient");
 expect(await bg(page.locator("#preferencesPage .daily-preferences"))).toContain("linear-gradient");
 const load=page.locator("#swiftPageLoading");await load.evaluate(e=>e.hidden=false);expect(await bg(load.locator(".swift-auth-loading-card"))).toContain("linear-gradient");await load.evaluate(e=>e.hidden=true);
 await page.setViewportSize({width:375,height:812});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("Premium, feedback, terms and data sources are themed and fit mobile",async({page})=>{
 await page.setViewportSize({width:375,height:812});await page.goto("/premium-plan.html");await expect(page.locator(".premium-hero")).toBeVisible();expect(await page.locator("body").evaluate(e=>getComputedStyle(e).backgroundColor)).toBe("rgb(16, 20, 28)");expect(await bg(page.locator(".premium-comparison"))).toContain("linear-gradient");expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.goto("/feedback.html");await expect(page.locator("#feedbackForm")).toBeVisible();expect(await bg(page.locator("#feedbackForm"))).toContain("linear-gradient");await expect(page.locator("#copyBtn")).toBeVisible();await expect(page.locator('button[type="submit"]')).toBeVisible();await page.locator("#kindTrigger").click();const opts=page.locator("#kindOptions");await expect(opts).toBeVisible();expect(await bg(opts)).toContain("linear-gradient");await page.locator('#kindOptions [data-value="Bug or technical issue"]').click();await expect(page.locator("#kindValue")).toHaveText("Bug or technical issue");await expect(opts).toBeHidden();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.goto("/terms.html");await expect(page.getByRole("heading",{name:"Terms & Conditions"})).toBeVisible();expect(await bg(page.locator(".notice"))).toContain("linear-gradient");
 await page.goto("/data-sources.html");await expect(page.getByRole("heading",{name:"Dictionary Data Sources"})).toBeVisible();expect(await bg(page.locator(".panel").first())).toContain("linear-gradient");expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});