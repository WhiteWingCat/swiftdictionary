const { test, expect } = require("@playwright/test");

async function startEducationTile(page) {
  await page.locator('#gamesHub [data-action="educationtile"]').click();
  const difficulty = page.locator(".educationtile-difficulty-dialog");
  if (await difficulty.isVisible().catch(() => false)) {
    const selected=difficulty.locator("[data-start-mode]");
    await expect(selected.locator("strong")).toHaveText("Beginner");
    await difficulty.locator("[data-next]").click();
    await expect(selected.locator("strong")).toHaveText("Intermediate");
    await difficulty.locator("[data-previous]").click();
    await expect(selected.locator("strong")).toHaveText("Beginner");
    await difficulty.locator("[data-start-mode]").click();
    await expect(page.locator("#gamesSessionLoading")).toBeVisible();
    await expect(page.locator("#gamesSessionLoading")).toContainText("Preparing your EducationTile session");
    await expect(page.locator(".educationtile-announcement-text")).toContainText("Ready?");
    await expect.poll(()=>page.locator(".educationtile-announcement-text").evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
    await expect(page.locator(".educationtile-announcement-text")).toContainText("Pick a Tile!", { timeout: 3000 });
    await expect(page.locator(".educationtile-announcement-backdrop")).toHaveCount(0, { timeout: 5000 });
    await expect(page.locator("[data-position=\"1\"]")).toBeEnabled();
  }
  await expect(page.locator(".educationtile-board")).toBeVisible();
  await expect(page.locator("#gamesSessionLoading")).toBeHidden();
  await expect(page.locator("body > header")).toBeHidden();
}

async function waitForAnswerReveal(page) {
  await expect(page.locator(".educationtile-feedback")).toBeVisible();
  await expect(page.locator(".educationtile-question")).toBeVisible();
  await page.waitForTimeout(4800);
  await expect(page.locator(".educationtile-question")).toBeVisible();
  await page.evaluate(()=>{
    window.__educationTileCloseFrames=[];
    const initialTiles=[...document.querySelectorAll(".educationtile-tile")];
    const started=performance.now();
    const sample=()=>{
      const tiles=[...document.querySelectorAll(".educationtile-tile")];
      const sameNodes=tiles.length===9&&tiles.every((tile,index)=>tile===initialTiles[index]&&tile.isConnected);
      const visible=tiles.length===9&&tiles.every(tile=>{
        const rect=tile.getBoundingClientRect();let effectiveOpacity=1;
        for(let node=tile;node&&node!==document.body;node=node.parentElement){
          const style=getComputedStyle(node);
          if(style.display==="none"||style.visibility==="hidden")return false;
          effectiveOpacity*=Number(style.opacity||1);
        }
        return rect.width>0&&rect.height>0&&effectiveOpacity>.9;
      });
      window.__educationTileCloseFrames.push({count:tiles.length,visible,sameNodes,questionPresent:!!document.querySelector(".educationtile-question")});
      if(performance.now()-started<1100)requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.waitForTimeout(750);
  await expect(page.locator(".educationtile-question")).toHaveCount(0);
  await expect(page.locator(".educationtile-board-frame")).toHaveClass(/educationtile-board-slide-right/);
  await expect(page.locator(".educationtile-tile-motion")).toHaveCount(0);
  await expect.poll(()=>page.locator(".educationtile-tile").evaluateAll(tiles=>tiles.length===9&&tiles.every(tile=>Number(getComputedStyle(tile).opacity)>.9))).toBe(true);
  await page.waitForTimeout(150);
  const closeFrames=await page.evaluate(()=>window.__educationTileCloseFrames);
  expect(closeFrames.length).toBeGreaterThan(10);
  expect(closeFrames.every(frame=>frame.count===9&&frame.visible&&frame.sameNodes)).toBe(true);
}

test("Games destination lazily loads the Games hub and keeps signed-out game access gated", async ({ page }) => {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  const requested=[];
  page.on("request",request=>{try{const url=new URL(request.url());if(url.origin==="http://127.0.0.1:4173")requested.push(url.pathname);}catch(_){}});
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return { auth: { getSession: async function(){ return { data: { session: null }, error: null }; }, onAuthStateChange: function(){ return { data: { subscription: { unsubscribe: function(){} } } }; }, signOut: async function(){ return { error: null }; } } }; } };"
  }));
  await page.route("https://*.supabase.co/**",route=>route.abort());
  await page.goto("/");
  await expect(page.locator("#swiftAuthLoading")).toBeHidden({timeout:10000});
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#flashcardsPage")).toBeVisible();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#flashcardsApp")).toBeHidden();
  await expect(page.locator("#gamesHub h2")).toHaveText("Games");
  await expect(page.locator("#gamesHub h3")).toContainText(["Flashcards","EducationTile"]);
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toBeDisabled();
  await expect(page.locator("#gamesHub h2")).toHaveText("Games");
  await expect.poll(()=>requested.filter(path=>path.endsWith("/games.js")).length).toBe(1);
  await expect(page.locator("#gamesHub .games-card")).toHaveCount(2);
  await expect(page.locator("#gamesHub .games-activity-grid")).toHaveCSS("display","grid");
  const cardColumns=await page.locator("#gamesHub .games-activity-grid").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(cardColumns).toBe(1);
  const cardRects=await page.locator("#gamesHub .games-card").evaluateAll(nodes=>nodes.map(node=>{const rect=node.getBoundingClientRect();return {x:rect.x,y:rect.y,width:rect.width};}));
  expect(cardRects[1].y).toBeGreaterThan(cardRects[0].y);
  expect(Math.abs(cardRects[1].x-cardRects[0].x)).toBeLessThan(10);
  await expect(page.locator("#gamesHub .games-icon svg")).toHaveCount(2);
  const flashcardsIcon=page.locator("#gamesHub .games-icon-flashcards svg");
  const educationTileIcon=page.locator("#gamesHub .games-icon-educationtile svg");
  await expect(flashcardsIcon).toHaveAttribute("viewBox","0 0 120 96");
  await expect(educationTileIcon).toHaveAttribute("viewBox","0 0 120 96");
  await page.locator("#gamesHub .games-icon-flashcards").click();
  await expect(page.locator(".educationtile-overlay")).toContainText("How to play Flashcards");
  await expect(page.locator(".educationtile-overlay")).toContainText("Translation language:");
  await expect(page.locator(".educationtile-overlay")).toContainText("same course and translation language");
  await expect(page.locator(".educationtile-overlay")).toContainText("0.2 seconds");
  await expect(page.locator(".educationtile-overlay")).toContainText("Choose your cards");
  await expect(page.locator(".educationtile-overlay")).toContainText("Daily Games allowance");
  await page.locator(".educationtile-overlay [data-close]").click();
  await page.locator("#gamesHub .games-icon-educationtile").click();
  await expect(page.locator(".educationtile-overlay")).toContainText("How to play EducationTile");
  await page.locator(".educationtile-overlay [data-close]").click();
  await expect(page.locator("#gamesHub .games-recent")).toBeVisible();
  await expect(page.locator("#flashcardsBackToGames")).toBeHidden();
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
  await expect(page.locator(".games-flashcards-dialog #flashcardsApp")).toBeVisible();
  await expect(page.locator(".games-flashcards-dialog .flash-banner")).toBeHidden();
  await expect(page.locator(".games-flashcards-dialog [data-learning-help=\"flashcards\"]")).toHaveCount(0);
  await expect(page.locator(".games-flashcards-dialog .flash-mode")).toHaveCount(0);
  await expect(page.locator(".games-flashcards-dialog .learning-auth-card")).toBeVisible();

  await expect(page.locator(".games-flashcards-dialog")).toContainText("Sign in to use Flashcards");
  await page.evaluate(()=>window.SwiftDictionaryGames.enterFlashcardsGamePage());
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect(page.locator("#gamesHub")).toBeHidden();
  await expect(page.locator("#flashcardsApp")).toBeVisible();
  await expect(page.locator("#flashcardsBackToGames")).toBeVisible();
  await expect(page.locator("#flashcardsBackToGames")).toHaveText("← Return to Games");
  await page.locator("#flashcardsBackToGames").click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#flashcardsApp")).toBeHidden();
  await expect(page.locator("#flashcardsBackToGames")).toBeHidden();
  await expect.poll(()=>page.evaluate(()=>document.getElementById("flashOverlayRoot")?.hidden)).toBe(true);
  await page.locator('[data-page="dictionary"]').click();
  await page.locator('[data-page="flashcards"]').click();
  await expect.poll(()=>requested.filter(path=>path.endsWith("/games.js")).length).toBe(1);
});


test("EducationTile remains gated until approved inventory is ready and Recent Games is account-scoped", async ({ page }) => {
  test.setTimeout(60000);
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } }; "
  }));
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => { observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); dismiss(); };
    if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  // Keep the persistent mock identity panel from intercepting real UI clicks.
  // Re-enable it only when the test needs to switch the simulated account.
  await page.locator("#swiftMockPanel").evaluate(panel => { panel.style.pointerEvents = "none"; });
  console.log("recent-history checkpoint: mock ready");
  // Release notes are intentionally shown on first visit; dismiss them so the
  // overlay does not intercept the Games navigation in this isolated test.
  await page.evaluate(() => {
    const release = document.getElementById("swiftReleaseBackdrop");
    if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
  });
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  console.log("recent-history checkpoint: Games hub visible");
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toBeDisabled();
  await expect(page.locator('#gamesHub .educationtile-mode-option')).toHaveCount(0);
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toBeDisabled();
  await expect(page.locator("#gamesHub")).toContainText("being prepared for this language pair");

  await page.evaluate(() => {
    window.__swiftDictionaryMock.seedFlashcardData({history:[{
      id:"mock-flashcard-history-a",mode:"word",difficulty:"beginner",status:"completed",
      started_at:new Date().toISOString(),completed_at:new Date().toISOString(),learning_language_code:"en",translation_language_code:"zh",words_seen:2,correct_count:1,incorrect_count:1,
      review_items:[{position:1,recall_mode:"word",mode:"word",is_correct:false,prompt:"Choose the matching word",
        card:{word:"hello"},options:[{text:"hello"},{text:"world"}],correct_option_index:0,selected_option_index:1}]
    }]});
    window.__swiftDictionaryMock.seedEducationTileHistory({
      rows:[{
        session_id:"mock-educationtile-user-a",
        mode:"beginner",
        rounds:3,
        mistake_count:1,
        status:"won",
        completed_at:new Date().toISOString(),
        learning_language_code:"en",
        translation_language_code:"zh"
      }]
    });
  });
  await page.evaluate(() => window.SwiftDictionaryGames.refresh());
  console.log("recent-history checkpoint: refresh complete", await page.locator(".games-recent-row").count());
  const educationTileRecentRow = page.locator(".games-recent-row").filter({ hasText: "EducationTile ·" });
  const flashcardsRecentRow = page.locator(".games-recent-row").filter({ hasText: "Flashcards ·" });
  await expect(educationTileRecentRow).toContainText("EducationTile");
  await expect(flashcardsRecentRow).toContainText("Flashcards");
  console.log("recent-history checkpoint: both rows located");
  await expect(page.locator(".games-recent-list")).not.toContainText(/\d{4}-\d{2}-\d{2}T\d{2}:/);
  await flashcardsRecentRow.locator("[data-flashcard-review]").click();
  await expect(page.locator(".flash-game-review-modal")).toBeVisible();
  console.log("recent-history checkpoint: flashcard review open");
  await expect(page.locator(".flash-setup-modal")).toBeHidden();
  await page.locator(".flash-game-review-modal [data-action=\"close-review\"]").first().click();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect(page.locator("#gamesHub")).toBeVisible();

  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await page.locator('[data-dashboard-tab="history"]').click();
  console.log("recent-history checkpoint: dashboard history tab clicked");
  await expect(page.locator('[data-dashboard-educationtile-review]')).toBeVisible();
  console.log("recent-history checkpoint: dashboard review button visible");
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await page.locator('[data-dashboard-educationtile-review]').click();
  await expect(page.locator(".educationtile-overlay")).toContainText("EDUCATIONTILE REVIEW");
  await expect(page.locator(".educationtile-review-dialog")).toHaveCSS("overflow","auto");
  const reviewWidth=await page.locator(".educationtile-review-dialog").evaluate(el=>el.getBoundingClientRect().width);
  expect(reviewWidth).toBeGreaterThan(1100);
  await expect(page.locator("body")).toHaveCSS("position","fixed");
  const lockedScroll=await page.evaluate(()=>window.scrollY);
  await page.mouse.wheel(0,600);
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(lockedScroll);
  await page.locator(".educationtile-overlay [data-close]").click();
  await expect(page.locator("body")).not.toHaveCSS("overflow","hidden");

  await page.locator("#swiftMockPanel").evaluate(panel => { panel.style.pointerEvents = "auto"; });
  await page.locator("#swiftMockUser").selectOption("mock-user-b");
  await page.locator('[data-page="flashcards"]').click();
  await expect.poll(()=>page.locator(".games-recent-row").count()).toBe(0);
  await expect(page.locator("#gamesHub")).toContainText("Completed games will appear here.");
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toBeDisabled();
});


test("Recent Games pagination exposes completed sessions beyond the first ten",async({page})=>{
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
 await page.goto("/?swiftMock=1");await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
 await page.evaluate(()=>{const now=Date.now();window.__swiftDictionaryMock.seedEducationTileHistory({rows:Array.from({length:15},(_,i)=>{const date=new Date(now-i*60000).toISOString();return {session_id:"mock-recent-"+i,mode:"beginner",status:"won",started_at:date,completed_at:date,successful_rounds:10,mistake_count:0,learning_language_code:"en",translation_language_code:"zh"};})});});
 await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
 await page.locator('[data-page="flashcards"]').click();await expect(page.locator(".games-recent-row")).toHaveCount(10);
 await expect(page.locator(".games-recent-pagination")).toContainText("Showing 1–10 of 15");
 await page.locator('[data-recent-page="next"]').click();await expect(page.locator(".games-recent-row")).toHaveCount(5);
 await expect(page.locator(".games-recent-pagination")).toContainText("Showing 11–15 of 15");
 await expect(page.locator('[data-recent-page="previous"]')).toBeEnabled();
 await page.locator('[data-recent-page="previous"]').click();await expect(page.locator(".games-recent-row")).toHaveCount(10);
});
test("Chinese EducationTile question panels show Pinyin and the selected translation",async({page})=>{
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
 await page.goto("/?swiftMock=1");await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
 await page.locator("#courseSelect").selectOption("zh");
 await page.locator("#translationSelect").selectOption("en");
 await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({available:true,preview_only:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}}));
 await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
 await page.locator('[data-page="flashcards"]').click();
 await expect(page.locator("#gamesHub")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>Boolean(window.SwiftDictionaryGames))).toBe(true);
 await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
 await startEducationTile(page);
 await page.locator('[data-position="1"]').click();
 await expect(page.locator(".educationtile-question")).toContainText("你吃什么？");
 await expect(page.locator(".educationtile-pinyin")).toContainText("nǐ chī shén me");
 await expect(page.locator(".educationtile-translation").first()).toContainText("What do you eat?");
 await expect(page.locator(".educationtile-option-translation").first()).toContainText("eat");
 await expect(page.locator(".educationtile-option-pinyin").first()).toContainText("chī");
});
test("English EducationTile panels show Malaysian Standard Malay support for en-to-ms",async({page})=>{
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
 await page.goto("/?swiftMock=1");
 await expect(page.locator("#swiftMockPanel")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
 await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
 await page.locator("#courseSelect").selectOption("en");
 await page.locator("#translationSelect").selectOption("ms");
 await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({available:true,preview_only:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}}));
 await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
 await page.locator('[data-page="flashcards"]').click();
 await expect(page.locator("#gamesHub")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>Boolean(window.SwiftDictionaryGames))).toBe(true);
 await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
 await startEducationTile(page);
 await page.locator('[data-position="1"]').click();
 await expect(page.locator(".educationtile-question")).toBeVisible();
 const support=page.locator(".educationtile-translation").first();
 await expect(support).toBeVisible();
 const translatedText=(await support.textContent()||"").trim();
 expect(translatedText.length).toBeGreaterThan(0);
 expect(translatedText).not.toMatch(/[\u3400-\u9fff\uf900-\ufaff]/u);
});

test("English EducationTile panels show Simplified Chinese support for en-to-zh",async({page})=>{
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
 await page.goto("/?swiftMock=1");
 await expect(page.locator("#swiftMockPanel")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
 await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
 await page.locator("#courseSelect").selectOption("en");
 await page.locator("#translationSelect").selectOption("zh");
 await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({available:true,preview_only:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}}));
 await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
 await page.locator('[data-page="flashcards"]').click();
 await expect(page.locator("#gamesHub")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>Boolean(window.SwiftDictionaryGames))).toBe(true);
 await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
 await startEducationTile(page);
 await page.locator('[data-position="1"]').click();
 await expect(page.locator(".educationtile-question")).toBeVisible();
 const support=page.locator(".educationtile-translation").first();
 await expect(support).toBeVisible();
 expect((await support.textContent()||"")).toMatch(/[\u3400-\u9fff\uf900-\ufaff]/u);
 await expect(page.locator(".educationtile-option-translation").first()).toBeVisible();
});

test("English same-language EducationTile en-to-en renders learning text once without a duplicate translation panel",async({page})=>{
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
 await page.goto("/?swiftMock=1");
 await expect(page.locator("#swiftMockPanel")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
 await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
 await page.locator("#courseSelect").selectOption("en");
 await page.locator("#translationSelect").selectOption("en");
 await expect.poll(()=>page.evaluate(()=>{
  const userId=window.__swiftDictionaryMock.activeUser();
  return window.__swiftDictionaryMock.getPreferences().find(row=>row.user_id===userId)?.translation_language;
 })).toBe("en");
 await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({available:true,preview_only:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}}));
 await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
 await page.locator('[data-page="flashcards"]').click();
 await expect(page.locator("#gamesHub")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>Boolean(window.SwiftDictionaryGames))).toBe(true);
 await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
 await startEducationTile(page);
 await page.locator('[data-position="1"]').click();
 await expect(page.locator(".educationtile-question")).toBeVisible();
 await expect(page.locator(".educationtile-translation")).toHaveCount(0);
 await expect(page.locator(".educationtile-option-translation")).toHaveCount(0);
 await expect(page.locator(".educationtile-prompt")).toBeVisible();
});

test("EducationTile renders Q, T, L, B and R questions and replaces a correct tile after five seconds", async ({ page }) => {
  test.setTimeout(120000);
  console.log("U3.3 gameplay: begin");
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  // This test isolates the Games transitions, not the first-visit release
  // or learning-intro overlays. Remove those transient shells deterministically.
  await page.evaluate(() => {
    document.getElementById("swiftReleaseBackdrop")?.remove();
    document.getElementById("learningIntroBackdrop")?.remove();
    const about=document.getElementById("swiftAboutBackdrop");
    if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
  });
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.evaluate(() => window.__swiftDictionaryMock.seedEducationTileReadiness({
    available:true,
    question_counts:{Q:30,T:30,L:30,B:30},
    difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}
  }));
  await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
  await page.evaluate(() => window.SwiftDictionaryGames.refresh());
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toBeEnabled();
  await startEducationTile(page);
  await expect(page.locator(".educationtile-question")).toHaveCount(0);
  await expect(page.locator(".educationtile-tile")).toHaveCount(9);
  await expect(page.locator(".educationtile-board-frame")).toHaveAttribute("data-motion-played","enter");
  await expect(page.locator(".educationtile-tile").first()).toHaveAttribute("data-motion-played","enter");
  await expect.poll(()=>page.locator(".educationtile-board-frame").evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
  await expect.poll(()=>page.locator(".educationtile-tile").first().evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
  const desktopBoard=await page.locator(".educationtile-board").boundingBox();
  expect(desktopBoard.width).toBeLessThanOrEqual(420);
  expect(Math.abs(desktopBoard.width-desktopBoard.height)).toBeLessThan(2);
  await page.setViewportSize({width:390,height:844});
  // Wait for the responsive entrance/resize transform to settle before the
  // baseline; boundingClientRect includes the temporary scale while it runs.
  await page.locator(".educationtile-board-frame").evaluate(async el=>{
    await Promise.all(el.getAnimations().map(animation=>animation.finished.catch(()=>{})));
  });
  await expect.poll(()=>page.locator(".educationtile-board-frame").evaluate(el=>getComputedStyle(el).transform)).toBe("none");
  const mobileBoard=await page.locator(".educationtile-board").boundingBox();
  const mobileBoardMetricsBefore=await page.locator(".educationtile-board").evaluate(el=>{const rect=node=>{const r=node.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,top:r.top};};const frame=el.closest(".educationtile-board-frame"),layout=el.closest(".educationtile-layout"),hub=el.closest("#gamesHub");return {board:rect(el),frame:rect(frame),layout:rect(layout),hub:rect(hub),body:{clientWidth:document.body.clientWidth,scrollWidth:document.body.scrollWidth},frameTransform:getComputedStyle(frame).transform,layoutTransform:getComputedStyle(layout).transform};});
  console.log("U3.3 gameplay: desktop/mobile board geometry checked");
  expect(mobileBoard.width).toBeLessThanOrEqual(360);
  expect(Math.abs(mobileBoard.width-mobileBoard.height)).toBeLessThan(2);

  await page.emulateMedia({reducedMotion:"reduce"});
  await page.locator('[data-position="1"]').focus();
  await page.keyboard.press("Enter");
  console.log("U3.3 gameplay: opened Q tile by keyboard");
  await expect(page.locator(".educationtile-question")).toContainText("Choose the correct answer.");
  await expect(page.locator(".educationtile-answer")).toHaveClass(/educationtile-options-compact/);
  await expect(page.locator(".educationtile-tile").first()).not.toHaveAttribute("data-motion-played","question-open");
  await expect.poll(()=>page.locator(".educationtile-question").evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
  const questionPanelHeight=await page.locator(".educationtile-question").evaluate(el=>el.getBoundingClientRect().height);
  const assertQuestionPanelHeight=async()=>{const height=await page.locator(".educationtile-question").evaluate(el=>el.getBoundingClientRect().height);expect(Math.abs(height-questionPanelHeight)).toBeLessThan(1);};
  await expect.poll(()=>page.locator(".educationtile-board").evaluate(el=>el.getBoundingClientRect().width),{timeout:2500}).toBeLessThanOrEqual(264);
  const mobileQuestionBoard=await page.locator(".educationtile-board").boundingBox();
  const mobileBoardMetricsAfter=await page.locator(".educationtile-board").evaluate(el=>{const rect=node=>{const r=node.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,top:r.top};};const frame=el.closest(".educationtile-board-frame"),layout=el.closest(".educationtile-layout"),hub=el.closest("#gamesHub");return {board:rect(el),frame:rect(frame),layout:rect(layout),hub:rect(hub),body:{clientWidth:document.body.clientWidth,scrollWidth:document.body.scrollWidth},frameTransform:getComputedStyle(frame).transform,layoutTransform:getComputedStyle(layout).transform};});
  console.log("U3.3 mobile board width metrics",JSON.stringify({before:mobileBoardMetricsBefore,after:mobileBoardMetricsAfter}));
  expect(mobileQuestionBoard.width).toBeLessThanOrEqual(264);
  expect(mobileQuestionBoard.width).toBeLessThan(mobileBoard.width);
  expect(mobileBoardMetricsAfter.frame.width).toBeLessThanOrEqual(280);
  console.log("U3.3 gameplay: Q question rendered in the compact mobile board layout");
  await expect(page.locator('[data-option="a"]')).toBeFocused();
  console.log("U3.3 gameplay: Q focus verified");
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.locator("[data-exit]").click();
  await expect(page.locator("body > header")).toBeVisible();
  console.log("U3.3 gameplay: exited to hub");
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toHaveText("Resume EducationTile");
  await startEducationTile(page);
  console.log("U3.3 gameplay: resumed session");
  await expect(page.locator(".educationtile-question")).toContainText("Choose the correct answer.");
  await expect(page.locator('[data-option="a"]')).toBeFocused();
  await page.keyboard.press("Enter");
  console.log("U3.3 gameplay: selected Q answer by keyboard");
  await expect(page.locator('[data-option="a"]')).toBeFocused();
  await expect(page.locator('[data-option="a"]')).toHaveAttribute("aria-pressed","true");
  await expect(page.locator('[data-option="a"]')).toHaveClass(/is-selected/);
  await expect(page.locator('[data-option="a"]')).toHaveAttribute("data-selected","true");
  await expect(page.locator('[data-option="a"]')).toHaveCSS("outline-style","solid");
  await expect.poll(()=>page.locator('[data-option="a"]').evaluate(el=>getComputedStyle(el,"::after").content)).toBe('"✓"');
  await expect(page.locator('[data-option="a"]')).toHaveCSS("border-color","rgb(255, 192, 229)");
  await page.locator("[data-submit]").focus();
  await page.keyboard.press("Enter");
  console.log("U3.3 gameplay: Q answer submitted by keyboard");
  await expect(page.locator(".educationtile-feedback.correct")).toBeVisible();
  await expect(page.locator('[data-position="1"]')).toHaveAttribute("data-feedback-motion","pop");
  await expect.poll(()=>page.locator('[data-position="1"]').evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
  await assertQuestionPanelHeight();
  await expect(page.locator(".educationtile-question")).toBeFocused();
  await expect(page.locator(".educationtile-question")).toBeVisible();
  await waitForAnswerReveal(page);
  await expect(page.locator("#gamesHub")).not.toHaveClass(/has-question/);
  await expect(page.locator('[data-position="2"]')).toBeEnabled();
  const boardReturnedAt=Date.now();
  await expect.poll(()=>page.locator('[data-position="1"]').getAttribute("data-state"),{timeout:10000}).toBe("available");
  await expect(page.locator('[data-position="1"]')).toHaveAttribute("data-feedback-motion","replacement-pop");
  expect(Date.now()-boardReturnedAt).toBeGreaterThanOrEqual(5000);
  await expect(page.locator('[data-position="1"]')).toBeFocused();
  await expect(page.locator('[data-position="1"]')).toHaveText("R");
  console.log("U3.3 gameplay: Q replacement completed");

  await page.locator('[data-position="2"]').click();
  await expect(page.locator('[data-bool="true"]')).toBeVisible();
  await expect(page.locator('[data-bool="false"]')).toBeVisible();
  await page.locator('[data-bool="false"]').click();
  await expect(page.locator('[data-bool="false"]')).toHaveAttribute("aria-pressed","true");
  await expect(page.locator('[data-bool="false"]')).toHaveClass(/is-selected/);
  await expect(page.locator('[data-bool="false"]')).toHaveAttribute("data-selected","true");
  await expect(page.locator('[data-bool="false"]')).toHaveCSS("outline-style","solid");
  await expect.poll(()=>page.locator('[data-bool="false"]').evaluate(el=>getComputedStyle(el,"::after").content)).toBe('"✓"');
  const selectedBorder=await page.locator('[data-bool="false"]').evaluate(el=>getComputedStyle(el).borderColor.match(/\d+/g).map(Number));
  expect(selectedBorder[0]).toBe(255);
  expect(selectedBorder[1]).toBeGreaterThanOrEqual(192);
  expect(selectedBorder[1]).toBeLessThanOrEqual(220);
  expect(selectedBorder[2]).toBeGreaterThanOrEqual(225);
  expect(selectedBorder[2]).toBeLessThanOrEqual(240);
  await page.locator("[data-submit]").click();
  await expect(page.locator(".educationtile-feedback.incorrect")).toBeVisible();
  await expect(page.locator('[data-position="2"]')).toHaveAttribute("data-feedback-motion","shake");
  await assertQuestionPanelHeight();
  await expect(page.locator(".educationtile-feedback-answer")).toContainText("Correct answer");
  await expect(page.locator(".educationtile-feedback-answer p")).toBeVisible();
  await expect(page.locator(".educationtile-hint")).toContainText("This explanation is shown only in isolated mock mode.");
  await waitForAnswerReveal(page);
  await expect(page.locator('[data-position="2"]')).toHaveAttribute("data-state","incorrect_locked");
  console.log("U3.3 gameplay: T answer completed");

  await page.locator('[data-position="3"]').click();
  await assertQuestionPanelHeight();
  await expect(page.locator(".educationtile-missing-letter")).toHaveCount(0);
  await expect(page.locator("#educationtileTextAnswer")).toHaveAttribute("placeholder","Type the complete word");
  await expect(page.locator(".educationtile-input-hint")).toContainText("entire word");
  await page.locator("#educationtileTextAnswer").fill("water");
  await page.locator("[data-submit]").click();
  await expect(page.locator(".educationtile-feedback.correct")).toBeVisible();
  await expect(page.locator('[data-position="3"]')).toHaveAttribute("data-feedback-motion","pop");
  await waitForAnswerReveal(page);
  await expect.poll(()=>page.locator('[data-position="3"]').getAttribute("data-state"),{timeout:15000}).toBe("available");
  await expect(page.locator('[data-position="3"]')).toHaveAttribute("data-feedback-motion","replacement-pop");
  console.log("U3.3 gameplay: full-word L answer accepted");

  await page.locator('[data-position="4"]').click();
  await expect(page.locator("#educationtileTextAnswer")).toHaveAttribute("placeholder","Enter the missing word");
  await page.locator("#educationtileTextAnswer").fill("incorrect");
  await page.locator("[data-submit]").click();
  await expect(page.locator(".educationtile-feedback.incorrect")).toBeVisible();
  await waitForAnswerReveal(page);
  await expect(page.locator('[data-position="4"]')).toHaveAttribute("data-state","incorrect_locked");
  console.log("U3.3 gameplay: B answer completed");

  await page.locator('[data-position="5"]').click();
  await expect(page.locator(".educationtile-question")).toContainText("Complete the sentence: _______.");
  await expect(page.locator(".educationtile-prompt")).not.toContainText("{{Blank}}");
  await expect(page.locator(".educationtile-prompt")).not.toContainText("{{blank}}");
  await page.locator("#educationtileTextAnswer").fill("incorrect");
  await page.locator("[data-submit]").click();
  await expect(page.locator(".educationtile-feedback.incorrect")).toBeVisible();
  await expect(page.locator(".educationtile-feedback.incorrect")).toHaveCSS("animation-name","educationtile-shake");
  await waitForAnswerReveal(page);
  await expect(page.locator('[data-position="5"]')).toHaveAttribute("data-state","incorrect_locked");
  console.log("U3.3 gameplay: R answer completed");

  await page.locator('[data-position="6"]').click();
  await expect(page.locator('[data-option="a"]')).toBeVisible();
  await page.locator('[data-option="b"]').click();
  await expect(page.locator('[data-option="b"]')).toHaveAttribute("aria-pressed","true");
  await expect(page.locator('[data-option="b"]')).toHaveClass(/is-selected/);
  await expect(page.locator('[data-option="b"]')).toHaveAttribute("data-selected","true");
  await page.mouse.move(0,0);
  await expect(page.locator('[data-option="b"]')).toHaveCSS("outline-style","solid");
  await expect(page.locator('[data-option="b"]')).toHaveCSS("border-color","rgb(255, 192, 229)");
  await page.locator("[data-submit]").click();
  await expect(page.locator(".educationtile-feedback.incorrect")).toBeVisible();
  await expect(page.locator('[data-position="6"]')).toHaveAttribute("data-feedback-motion","shake");
  await waitForAnswerReveal(page);
  await expect(page.locator('[data-position="6"]')).toHaveAttribute("data-state","incorrect_locked");
  await page.locator('[data-position="7"]').click();
  await expect(page.locator('[data-bool="true"]')).toBeVisible();
  await page.locator('[data-bool="false"]').click();
  await page.locator("[data-submit]").click();
  await expect(page.locator(".educationtile-feedback.incorrect")).toBeVisible();
  await expect(page.locator('[data-position="7"]')).toHaveAttribute("data-feedback-motion","shake");
  await waitForAnswerReveal(page);
  await expect(page.locator(".educationtile-gameover-text")).toContainText("Game Over!");
  await expect.poll(()=>page.locator(".educationtile-announcement-text").evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
  await expect(page.locator(".educationtile-result-dialog")).toContainText("Keep learning!");
  await expect(page.locator(".educationtile-result-dialog")).toContainText("Successful rounds");
  await expect(page.locator(".educationtile-result-dialog [data-return-games]")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator(".games-recent-row")).toContainText("EducationTile");
  await expect(page.locator(".games-recent-row")).toContainText("lost");
  await expect(page.locator(".games-recent-row")).toContainText("Course:");
  await expect(page.locator(".games-recent-row")).toContainText("Translation:");
  await expect(page.locator("#gamesHub")).toContainText("1 / 3 · 2 remaining");
});


test("EducationTile victory displays the result and settles the shared Games allowance once", async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.evaluate(() => window.__swiftDictionaryMock.seedEducationTileReadiness({
    available:true,
    question_counts:{Q:30,T:30,L:30,B:30},
    difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}
  }));
  await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
  await page.evaluate(() => window.SwiftDictionaryGames.refresh());
  await startEducationTile(page);
  await expect(page.locator(".educationtile-board")).toBeVisible();
  await page.clock.install();

  for(let round=0;round<10;round++){
    await page.locator('[data-position="1"]').click();
    if(round===0){
      await page.locator('[data-option="a"]').click();
    }else{
      await page.locator("#educationtileTextAnswer").fill("word");
    }
    await page.locator("[data-submit]").click();
    await expect(page.locator(".educationtile-feedback.correct")).toBeVisible();
    if(round<9){
      await page.clock.fastForward(5200);
      await page.clock.fastForward(600);
      await page.clock.fastForward(6000);
      await expect(page.locator('[data-position="1"]')).toHaveAttribute("data-state","available");
    }else{
      await page.clock.fastForward(5200);
      await page.clock.fastForward(600);
      await page.clock.fastForward(1600);
    }
  }

  await expect(page.locator(".educationtile-result-dialog")).toContainText("Brilliant work!");
  await expect(page.locator(".educationtile-result-dialog")).toContainText("10");
  await expect(page.locator(".educationtile-result-dialog")).toContainText("Successful rounds");
  await page.locator(".educationtile-result-dialog [data-return-games]").click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator(".games-recent-row")).toContainText("won");
  await expect(page.locator("#gamesHub")).toContainText("1 / 3 · 2 remaining");
});


test("EducationTile abandonment dialog traps focus, supports Escape and does not charge Games", async ({ page }) => {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.evaluate(() => window.__swiftDictionaryMock.seedEducationTileReadiness({
    available:true,
    question_counts:{Q:30,T:30,L:30,B:30},
    difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}
  }));
  await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
  await page.evaluate(() => window.SwiftDictionaryGames.refresh());
  await startEducationTile(page);
  await expect(page.locator("[data-abandon]")).toBeVisible();

  await page.locator("[data-abandon]").click();
  await expect(page.locator(".educationtile-dialog [data-cancel]")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator(".educationtile-dialog [data-confirm]")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".educationtile-dialog [data-cancel]")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".educationtile-overlay")).toHaveCount(0);
  await expect(page.locator("[data-abandon]")).toBeFocused();

  await page.locator("[data-abandon]").click();
  await page.locator(".educationtile-dialog [data-confirm]").click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#gamesHub")).toContainText("0 / 3 · 3 remaining");
  await expect(page.locator(".games-recent-row")).toHaveCount(0);
  await expect(page.locator('#gamesHub [data-action="flashcards"]')).toBeFocused();

  await startEducationTile(page);
  await expect(page.locator(".educationtile-board")).toBeVisible();
  await page.locator("[data-exit]").click();
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
  await expect(page.locator(".games-flashcards-dialog #flashcardsApp")).toBeVisible();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.locator(".games-flashcards-close").click();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toHaveText("Play EducationTile");
  await expect(page.locator("#gamesHub")).toContainText("0 / 3 · 3 remaining");
});


test("Dashboard Daily History groups Flashcards and EducationTile under Games with full session details",async({page})=>{
  await page.addInitScript(()=>{
    const dismiss=()=>{const release=document.getElementById("swiftReleaseBackdrop");if(release&&!release.hidden)release.querySelector(".swift-release-done,.swift-release-close")?.click();
  const about=document.getElementById("swiftAboutBackdrop");
  if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();const intro=document.getElementById("learningIntroBackdrop");if(intro&&!intro.hidden)document.getElementById("learningIntroDismiss")?.click();};
    const observer=new MutationObserver(dismiss);const start=()=>{observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});dismiss();};
    if(document.documentElement)start();else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({status:200,contentType:"application/javascript",body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'}));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({status:200,contentType:"application/javascript",body:"window.supabase = { createClient: function(){ return {}; } };"}));
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileHistory({rows:[{
    session_id:"mock-history-educationtile",mode:"beginner",rounds:3,mistake_count:1,status:"won",
    completed_at:new Date().toISOString(),learning_language_code:"en",translation_language_code:"en"
  }]}));
  await page.evaluate(()=>window.__swiftDictionaryMock.seedFlashcardData({reviewItems:[{
    card_key:"dict:en:hello",mode:"word",incorrect_count:1
  }],history:[{
    id:"mock-history-flashcards",mode:"word",difficulty:"beginner",status:"completed",
    started_at:new Date().toISOString(),completed_at:new Date().toISOString(),learning_language_code:"en",
    words_seen:10,correct_count:8,incorrect_count:2
  }]}));
  await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-dialog .flash-banner")).toBeHidden();
  await expect(page.locator(".games-flashcards-dialog [data-learning-help=\"flashcards\"]")).toHaveCount(0);

  await page.locator('.games-flashcards-dialog [data-action="open-setup"]').first().click();
  await expect(page.locator(".flash-setup-modal #flashSetupTitle")).toHaveText(/Recall|回忆/);
  await expect(page.locator(".flash-setup-modal .flash-modal-description").first()).toBeVisible();
  await expect(page.locator(".flash-setup-modal")).toHaveCSS("background-image",/linear-gradient/);
  await page.locator('.flash-setup-modal [data-action="close-overlay"]').first().click();
  await page.locator('.games-flashcards-dialog [data-action="open-review"]').click();
  await expect(page.locator(".flash-review-modal #flashReviewTitle")).toHaveText(/Review Weak Memory|复习薄弱记忆/);
  await expect(page.locator(".flash-review-modal .flash-modal-description")).toBeVisible();
  await page.locator('.flash-review-modal [data-action="review-detail"]').first().click();
  await expect(page.locator(".flash-review-modal #flashReviewDetail")).toHaveCSS("background-image", /linear-gradient/);
  await page.locator('.flash-review-modal [data-action="close-review"]').first().click();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-dialog")).toBeVisible();
  await page.locator('.games-flashcards-dialog [data-action="open-setup"]').first().click();
  await page.locator('.flash-setup-modal [data-action="begin-game"]').click();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect(page.locator("#flashcardsBackToGames")).toBeVisible();
  await expect(page.locator(".flash-game-mode-heading")).toBeHidden();
  await expect(page.locator(".flash-memory")).toBeVisible();
  await expect(page.locator(".flash-game")).toHaveCSS("background-image", /linear-gradient/);
  await page.locator("#flashcardsBackToGames").click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await page.locator('[data-dashboard-tab="history"]').click();
  await expect(page.locator("#dashboardDailyHistory")).toContainText("Games");
  await expect(page.locator("#dashboardDailyHistory")).toContainText("Flashcards");
  await expect(page.locator("#dashboardDailyHistory")).toContainText("EducationTile");
  await expect(page.locator("#dashboardDailyHistory")).toContainText("Course: English");
  await expect(page.locator("#dashboardDailyHistory")).toContainText("Difficulty: Beginner");
  await expect(page.locator("#dashboardDailyHistory")).toContainText("Mode: Word Recall");
  await expect(page.locator("#dashboardDailyHistory")).toContainText("Mode: 9-Tile Challenge");
  await expect(page.locator("#dashboardDailyHistory")).toContainText("Played:");
  await expect(page.locator('[data-dashboard-educationtile-review]')).toBeVisible();
  await expect(page.locator('[data-dashboard-flashcard-review-game]')).toBeVisible();
  await page.locator('[data-dashboard-tab="analytics"]').click();
  await expect(page.locator("#dashboardEducationTileSection")).toBeVisible();
  await expect(page.locator("#dashboardEducationTileGames")).toHaveText("1");
  await expect(page.locator("#dashboardEducationTileRounds")).toHaveText("3");
  await expect(page.locator("#dashboardEducationTileMistakes")).toHaveText("1");
  await expect(page.locator("#dashboardEducationTileAccuracy")).toHaveText("75%");
  await expect(page.locator("#dashboardEducationTileWinRate")).toHaveText("100%");
  await expect(page.locator("#dashboardEducationTileSection")).toContainText("Track successful rounds, accuracy and outcomes across your completed challenges.");
  const weakCard=page.locator("#profilePage .dashboard-flashcard-weak-card");
  const weakButton=page.locator("#profilePage .dashboard-flashcard-review-button");
  await expect(weakCard).toHaveCSS("background-image",/linear-gradient/);
  await expect(weakButton).toHaveCSS("border-top-color","rgb(255, 192, 229)");
  await weakButton.click();
  await expect(page.locator(".flash-review-modal #flashReviewTitle")).toHaveText(/Review Weak Memory|复习薄弱记忆/);
  await expect(page.locator(".flash-review-modal .flash-modal-description")).toBeVisible();
  await expect(page.locator(".flash-review-modal #flashReviewDetail")).toHaveCSS("background-image",/linear-gradient/);
  await page.locator('.flash-review-modal [data-action="close-review"]').first().click();
});

test("Mobile EducationTile stacks the question panel below the board without horizontal overflow",async({page})=>{
  await page.setViewportSize({width:390,height:844});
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
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("en");
  await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({available:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}}));
  await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
  await startEducationTile(page);
  await page.locator('[data-position="1"]').click();
  await expect(page.locator(".educationtile-question")).toBeVisible();
  const board=await page.locator(".educationtile-board").boundingBox();
  const question=await page.locator(".educationtile-question").boundingBox();
  const metrics=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
  expect(question.y).toBeGreaterThan(board.y+board.height-2);
  expect(question.x).toBeGreaterThanOrEqual(0);
  expect(question.x+question.width).toBeLessThanOrEqual(metrics.viewport+1);
  expect(metrics.document).toBeLessThanOrEqual(metrics.viewport+1);
  expect(metrics.body).toBeLessThanOrEqual(metrics.viewport+1);
});

test("Desktop EducationTile question layout moves the unchanged board left",async({page})=>{
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({
    available:true,
    question_counts:{Q:30,T:30,L:30,B:30},
    difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}
  }));
  await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
  await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
  await startEducationTile(page);
  await expect(page.locator(".educationtile-board")).toBeVisible();
  await expect(page.locator(".educationtile-board-frame")).toBeVisible();
  await expect(page.locator(".educationtile-tile")).toHaveCount(9);
  await expect(page.locator(".educationtile-board-frame .educationtile-board .educationtile-tile")).toHaveCount(9);
  const visualStyles=await page.locator("#u33-games-styles-p35").textContent();
  expect(visualStyles).toContain("@keyframes educationtile-board-enter");
  expect(visualStyles).toContain("@keyframes educationtile-in{");
  expect(visualStyles).toContain("@keyframes educationtile-out{");
  expect(visualStyles).toContain("@keyframes educationtile-bounce{");
  expect(visualStyles).toContain("@keyframes educationtile-shake{");
  expect(visualStyles).toContain("@keyframes educationtile-gameover-pop{");
  expect(visualStyles).toContain("@keyframes educationtile-result-enter{");
  expect(visualStyles).toContain("@media(prefers-reduced-motion:reduce)");
  const boardFrameGradient=await page.locator(".educationtile-board-frame").evaluate(el=>getComputedStyle(el).backgroundImage);
  expect(boardFrameGradient).toContain("linear-gradient");

  // Capture the steady-state board size, not the tail of its entrance animation.
  await page.locator(".educationtile-board-frame").evaluate(async el=>{
    await Promise.all(el.getAnimations().map(animation=>animation.finished.catch(()=>{})));
  });
  await expect.poll(()=>page.locator(".educationtile-board-frame").evaluate(el=>getComputedStyle(el).transform)).toBe("none");
  const boardBefore=await page.locator(".educationtile-board").boundingBox();
  const wideWrap=await page.locator("main.wrap.educationtile-wide-wrap").boundingBox();
  // Allow minor Chromium subpixel/layout rounding while still requiring the board to be visually centred.
  expect(Math.abs((boardBefore.x+boardBefore.width/2)-(wideWrap.x+wideWrap.width/2))).toBeLessThan(8);
  await page.locator(".educationtile-tile").evaluateAll(async tiles=>{await Promise.all(tiles.flatMap(tile=>tile.getAnimations()).map(animation=>animation.finished.catch(()=>{})));});
  await page.locator('[data-position="1"]').click();
  await expect(page.locator(".educationtile-question")).toBeVisible();
  await expect(page.locator(".educationtile-tile").first()).not.toHaveAttribute("data-motion-played","question-open");
  await expect.poll(()=>page.locator(".educationtile-tile").evaluateAll(tiles=>tiles.filter(tile=>tile.getAnimations().length>0).length)).toBe(0);
  await expect.poll(()=>page.locator(".educationtile-board-frame").evaluate(el=>getComputedStyle(el).animationName)).toContain("educationtile-board-slide-left");
  await expect.poll(()=>page.locator(".educationtile-tile").evaluateAll(tiles=>tiles.length===9&&tiles.every(tile=>Number(getComputedStyle(tile).opacity)>.9))).toBe(true);
  const questionGradient=await page.locator(".educationtile-question").evaluate(el=>getComputedStyle(el).backgroundImage);
  expect(questionGradient).toContain("linear-gradient");
  await expect.poll(()=>page.locator(".educationtile-question").evaluate(el=>getComputedStyle(el).animationName)).toContain("educationtile-question-fade-in");
  await expect.poll(async()=>{
    const board=await page.locator(".educationtile-board").boundingBox();
    return Math.abs(board.width-boardBefore.width);
  }).toBeLessThan(2);
  await expect.poll(async()=>{
    const board=await page.locator(".educationtile-board").boundingBox();
    const question=await page.locator(".educationtile-question").boundingBox();
    return question.x-(board.x+board.width);
  }).toBeGreaterThan(0);
  await expect.poll(async()=>{
    const board=await page.locator(".educationtile-board").boundingBox();
    return board.x;
  }).toBeLessThan(boardBefore.x-10);
  const boardAfter=await page.locator(".educationtile-board").boundingBox();
  const questionAfter=await page.locator(".educationtile-question").boundingBox();
  expect(questionAfter.width).toBeGreaterThan(boardAfter.width);
  expect(boardAfter.x).toBeLessThan(boardBefore.x-10);
  expect(Math.abs(boardAfter.width-boardBefore.width)).toBeLessThan(3);
});


test("Signing out clears EducationTile client state and the owner can resume without exposing it to another account",async({page})=>{
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({
    available:true,
    question_counts:{Q:30,T:30,L:30,B:30},
    difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}
  }));
  await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
  await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
  await startEducationTile(page);
  await expect(page.locator(".educationtile-board")).toBeVisible();

  await expect(page.locator("body > header")).toBeHidden();
  // The global account menu is intentionally unavailable during gameplay.
  // Drive the mock auth event directly so this test still verifies that a
  // sign-out clears the active session without reopening global navigation.
  await page.evaluate(async()=>await window.eval("supabaseClient.auth.signOut()"));
  await expect(page.locator("#gamesHub")).toContainText("Sign in to play Games");
  await expect(page.locator("body > header")).toBeVisible();
  await expect(page.locator(".educationtile-board")).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock.activeUser())).toBe(null);

  await page.evaluate(()=>window.__swiftDictionaryMock.setActiveUser("mock-user-b"));
  await expect(page.locator(".educationtile-board")).toHaveCount(0);
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).toBeDisabled();
  await expect(page.locator('#gamesHub [data-action="educationtile"]')).not.toHaveText("Resume EducationTile");

  await page.evaluate(()=>window.__swiftDictionaryMock.setActiveUser("mock-user-a"));
  await expect(page.locator(".educationtile-board")).toBeVisible();
  await expect(page.locator("body > header")).toBeHidden();
});


test("EducationTile visibly slides the nine-tile board and fades the question panel in and out", async ({ page }) => {
  test.setTimeout(45000);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.route("**/supabase-config.js",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url: "https://swift-test.supabase.co", anonKey: "mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",route=>route.fulfill({
    status:200,contentType:"application/javascript",
    body:"window.supabase = { createClient: function(){ return {}; } };"
  }));
  await page.addInitScript(() => {
    const originalAnimate = Element.prototype.animate;
    window.__educationTileAnimationLog = [];
    Element.prototype.animate = function(keyframes, options) {
      if (this.classList?.contains("educationtile-tile") || this.classList?.contains("educationtile-board-frame")) {
        window.__educationTileAnimationLog.push({
          target: this.classList.contains("educationtile-tile") ? "tile" : "board",
          position: this.dataset.position || null,
          frames: Array.from(keyframes || []).map(frame => ({...frame})),
          options: {...(options || {})}
        });
      }
      return originalAnimate.call(this,keyframes,options);
    };
  });
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
      const about=document.getElementById("swiftAboutBackdrop");
      if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      const intro = document.getElementById("learningIntroBackdrop");
      if (intro && !intro.hidden) document.getElementById("learningIntroDismiss")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded",start,{once:true});
  });
  await page.goto("/?swiftMock=1");
  console.log("animation-regression: page loaded");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  console.log("animation-regression: mock panel visible");
  console.log("animation-regression: transient overlays removed");
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  console.log("animation-regression: Games page opened");
  await page.evaluate(() => window.__swiftDictionaryMock.seedEducationTileReadiness({
    available:true,
    question_counts:{Q:30,T:30,L:30,B:30},
    difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}
  }));
  await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
  await page.evaluate(() => window.SwiftDictionaryGames.refresh());
  console.log("animation-regression: Games refreshed");
  await startEducationTile(page);
  console.log("animation-regression: EducationTile started");
  await expect(page.locator(".educationtile-board-frame")).toHaveAttribute("data-motion-played","enter");
  await expect.poll(()=>page.locator(".educationtile-tile").evaluateAll(tiles=>tiles.filter(tile=>tile.dataset.motionPlayed==="enter").length)).toBe(9);
  await expect.poll(()=>page.evaluate(()=>window.__educationTileAnimationLog.filter(entry=>entry.target==="tile"&&entry.frames[0]?.transform?.includes("translateY(26px)")).length)).toBe(9);
  const staggeredTileDelays=await page.evaluate(()=>window.__educationTileAnimationLog.filter(entry=>entry.target==="tile").map(entry=>entry.options.delay));
  expect(staggeredTileDelays).toEqual([0,70,140,210,280,350,420,490,560]);
  await page.locator('[data-position="1"]').click();
  console.log("animation-regression: tile opened");
  await expect(page.locator(".educationtile-question")).toBeVisible();
  await expect.poll(()=>page.locator(".educationtile-board-frame").evaluate(el=>el.getAnimations().some(a=>a.playState==="running")),{timeout:1500}).toBe(true);
  await expect.poll(()=>page.locator(".educationtile-question").evaluate(el=>el.getAnimations().some(a=>a.playState==="running")),{timeout:1500}).toBe(true);
  await page.locator('[data-option="b"]').click();
  await page.locator("[data-submit]").click();
  console.log("animation-regression: answer submitted");
  await expect(page.locator(".educationtile-feedback.incorrect")).toBeVisible();
  await expect(page.locator('.educationtile-tile[data-position="1"]')).toHaveAttribute("data-state","incorrect_locked");
  await expect(page.locator('.educationtile-tile[data-position="1"]')).toHaveAttribute("data-feedback-motion","shake");
  // Save the actual tile nodes after answer feedback is rendered. Closing the
  // question must retain these exact nodes, not replace the board wholesale.
  await page.evaluate(()=>{
    window.__educationTileBoardNodes=[...document.querySelectorAll(".educationtile-tile")];
    window.__educationTileAnimationCount=window.__educationTileAnimationLog.filter(entry=>entry.target==="tile").length;
    window.__educationTileCloseSamples=[];
    window.__educationTileCloseSampling=true;
    const sample=()=>{
      if(!window.__educationTileCloseSampling)return;
      const live=[...document.querySelectorAll(".educationtile-tile")];
      const frame=document.querySelector(".educationtile-board-frame");
      const visible=live.length===9&&live.every(tile=>{
        const rect=tile.getBoundingClientRect();let effectiveOpacity=1;
        for(let node=tile;node&&node!==document.body;node=node.parentElement){
          const style=getComputedStyle(node);
          if(style.display==="none"||style.visibility==="hidden")return false;
          effectiveOpacity*=Number(style.opacity||1);
        }
        return rect.width>0&&rect.height>0&&effectiveOpacity>.9;
      });
      window.__educationTileCloseSamples.push({
        sameNodes:live.length===9&&live.every((tile,index)=>tile===window.__educationTileBoardNodes[index]),
        visible,
        frameVisible:!!frame&&frame.getBoundingClientRect().width>0&&frame.getBoundingClientRect().height>0
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.waitForTimeout(5000);
  await expect.poll(()=>page.locator(".educationtile-question").evaluate(el=>el.getAnimations().some(a=>a.playState==="running")),{timeout:2000}).toBe(true);
  await expect(page.locator(".educationtile-question")).toHaveCount(0,{timeout:2000});
  await page.evaluate(()=>{window.__educationTileCloseSampling=false;});
  const sampledClose=await page.evaluate(()=>({
    frameCount:window.__educationTileCloseSamples.length,
    invalidFrames:window.__educationTileCloseSamples.filter(frame=>!frame.sameNodes||!frame.visible||!frame.frameVisible)
  }));
  expect(sampledClose.frameCount).toBeGreaterThan(20);
  expect(sampledClose.invalidFrames).toEqual([]);
  await expect.poll(()=>page.evaluate(()=>{
    const live=[...document.querySelectorAll(".educationtile-tile")];
    return live.length===9&&live.every((tile,index)=>tile===window.__educationTileBoardNodes[index]);
  })).toBe(true);
  const closeMetrics=await page.evaluate(()=>({
    visible:[...document.querySelectorAll(".educationtile-tile")].every(tile=>{
      const rect=tile.getBoundingClientRect(),style=getComputedStyle(tile);
      return rect.width>0&&rect.height>0&&style.display!=="none"&&style.visibility==="visible"&&Number(style.opacity)>.9;
    }),
    tileAnimations:window.__educationTileAnimationLog.filter(entry=>entry.target==="tile").length,
    capturedAnimations:window.__educationTileAnimationCount
  }));
  expect(closeMetrics.visible).toBe(true);
  expect(closeMetrics.tileAnimations).toBe(closeMetrics.capturedAnimations);
  await expect.poll(()=>page.locator(".educationtile-board-frame").evaluate(el=>el.getAnimations().some(a=>a.playState==="running")),{timeout:1500}).toBe(true);
  await page.locator('[data-position="2"]').click();
  await page.locator('[data-bool="false"]').click();
  await expect(page.locator('[data-bool="false"]')).toHaveAttribute("aria-pressed","true");
  await expect(page.locator('[data-bool="false"]')).toHaveClass(/is-selected/);
  await page.locator("[data-submit]").click();
  await expect(page.locator(".educationtile-feedback.incorrect")).toBeVisible();
  await page.waitForTimeout(5750);
  await page.locator('[data-position="3"]').click();
  await expect(page.locator("#educationtileTextAnswer")).toHaveAttribute("placeholder","Type the complete word");
  await page.locator("#educationtileTextAnswer").fill("water");
  await page.locator("[data-submit]").click();
  await expect(page.locator(".educationtile-feedback.correct")).toBeVisible();
  await expect(page.locator('.educationtile-tile[data-position="3"]')).toHaveAttribute("data-state","correct_waiting_replacement");
  await expect(page.locator('.educationtile-tile[data-position="3"]')).toHaveAttribute("data-feedback-motion","pop");
});


test("EducationTile uses document scrolling and keeps the viewport position when answers rerender",async({page})=>{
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
 await page.goto("/?swiftMock=1");await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
 await page.locator("#courseSelect").selectOption("zh");
 await page.locator("#translationSelect").selectOption("en");
 await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({available:true,preview_only:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}}));
 await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
 await page.locator('[data-page="flashcards"]').click();
 await expect.poll(()=>page.evaluate(()=>Boolean(window.SwiftDictionaryGames))).toBe(true);
 await page.evaluate(()=>window.SwiftDictionaryGames.refresh());
 await page.setViewportSize({width:390,height:420});
 await startEducationTile(page);
 await page.locator('[data-position="1"]').click();
 await expect(page.locator(".educationtile-question")).toBeVisible();
 await expect.poll(()=>page.locator(".educationtile-question").evaluate(el=>el.scrollHeight>window.innerHeight)).toBe(true);
 await expect(page.locator(".educationtile-question")).toHaveCSS("max-height","none");
 await expect(page.locator(".educationtile-question")).toHaveCSS("overflow","visible");
 await page.evaluate(()=>window.scrollTo(0,120));
 await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(120);
 const before=await page.evaluate(()=>window.scrollY);
 await page.locator('[data-option="b"]').evaluate(el=>el.click());
 await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(before);
 const afterSelection=await page.evaluate(()=>window.scrollY);
 await page.locator("[data-submit]").evaluate(el=>el.click());
 await expect(page.locator(".educationtile-feedback")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(afterSelection);
 // This is the narrow mobile viewport. Verify the same nine live tile nodes
 // survive the automatic feedback close and remain visible throughout it.
 await page.evaluate(()=>{
  window.__mobileEducationTileNodes=[...document.querySelectorAll(".educationtile-tile")];
  window.__mobileEducationTileCloseSamples=[];
  window.__mobileEducationTileCloseSampling=true;
  const sample=()=>{
   if(!window.__mobileEducationTileCloseSampling)return;
   const live=[...document.querySelectorAll(".educationtile-tile")],frame=document.querySelector(".educationtile-board-frame");
   const metrics=live.map(tile=>{
    const rect=tile.getBoundingClientRect(),chain=[];let effectiveOpacity=1,visible=true;
    for(let node=tile;node&&node!==document.body;node=node.parentElement){
     const style=getComputedStyle(node);chain.push({className:typeof node.className==="string"?node.className:node.id,opacity:style.opacity,display:style.display,visibility:style.visibility});
     if(style.display==="none"||style.visibility==="hidden")visible=false;
     effectiveOpacity*=Number(style.opacity||1);
    }
    return {position:tile.dataset.position,width:rect.width,height:rect.height,effectiveOpacity,visible,chain};
   });
   const visible=live.length===9&&metrics.every(metric=>metric.visible&&metric.width>0&&metric.height>0&&metric.effectiveOpacity>.9);
   window.__mobileEducationTileCloseSamples.push({
    sameNodes:live.length===9&&live.every((tile,index)=>tile===window.__mobileEducationTileNodes[index]),
    visible,
    frameVisible:!!frame&&frame.getBoundingClientRect().width>0&&frame.getBoundingClientRect().height>0,
    invalidMetrics:metrics.filter(metric=>!metric.visible||metric.width<=0||metric.height<=0||metric.effectiveOpacity<=.9)
   });
   requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
 });
 await waitForAnswerReveal(page);
 await page.evaluate(()=>{window.__mobileEducationTileCloseSampling=false;});
 const mobileSamples=await page.evaluate(()=>({frameCount:window.__mobileEducationTileCloseSamples.length,invalidFrames:window.__mobileEducationTileCloseSamples.filter(frame=>!frame.sameNodes||!frame.visible||!frame.frameVisible)}));
 expect(mobileSamples.frameCount).toBeGreaterThan(20);
 expect(mobileSamples.invalidFrames).toEqual([]);
 const mobileClose=await page.evaluate(()=>({
   sameNodes:[...document.querySelectorAll(".educationtile-tile")].length===9&&[...document.querySelectorAll(".educationtile-tile")].every((tile,index)=>tile===window.__mobileEducationTileNodes[index]),
   visible:[...document.querySelectorAll(".educationtile-tile")].every(tile=>{const rect=tile.getBoundingClientRect();let effectiveOpacity=1;for(let node=tile;node&&node!==document.body;node=node.parentElement){const style=getComputedStyle(node);if(style.display==="none"||style.visibility==="hidden")return false;effectiveOpacity*=Number(style.opacity||1);}return rect.width>0&&rect.height>0&&effectiveOpacity>.9;}),
   boardWidth:document.querySelector(".educationtile-board-frame")?.getBoundingClientRect().width||0
 }));
 expect(mobileClose.sameNodes).toBe(true);
 expect(mobileClose.visible).toBe(true);
 expect(mobileClose.boardWidth).toBeGreaterThan(0);
});


test("Rapid course switching followed by EducationTile start never leaves a loading screen",async({page})=>{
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
 await page.goto("/?swiftMock=1");await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
 await page.evaluate(()=>window.__swiftDictionaryMock.seedEducationTileReadiness({available:true,preview_only:true,question_counts:{Q:30,T:30,L:30,B:30},difficulty_ready:{beginner:true,intermediate:true,advanced:true,endless:true}}));
 await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
 await page.locator('[data-page="flashcards"]').click();
 await expect(page.locator("#gamesHub")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>Boolean(window.SwiftDictionaryGames))).toBe(true);
 await page.locator("#courseSelect").selectOption("zh");
 await page.locator("#translationSelect").selectOption("en");
 await page.locator("#courseSelect").selectOption("ms");
 await page.locator("#translationSelect").selectOption("zh");
 await page.locator("#courseSelect").selectOption("en");
 await page.locator("#translationSelect").selectOption("ms");
 await page.locator('#gamesHub [data-action="educationtile"]').click();
 const difficulty=page.locator(".educationtile-difficulty-dialog");
 await expect(difficulty).toBeVisible();
 await difficulty.locator("[data-start-mode]").click();
 await expect(page.locator("#gamesSessionLoading")).toBeVisible();
 await expect(page.locator(".educationtile-board")).toBeVisible({timeout:15000});
 await expect(page.locator("#gamesSessionLoading")).toBeHidden();
 await expect(page.locator(".educationtile-announcement-backdrop")).toHaveCount(0);
});
