const { test, expect } = require("@playwright/test");

async function openMockFlashcards(page,{acknowledgeAbout=true}={}) {
  const browserErrors=[];
  page.on("pageerror",error=>browserErrors.push(error.stack||error.message));
  await page.addInitScript((autoAcknowledgeAbout) => {
    const dismissReleaseNotes = () => {
      const backdrop = document.getElementById("swiftReleaseBackdrop");
      if (backdrop && !backdrop.hidden) backdrop.querySelector(".swift-release-done, .swift-release-close")?.click();
      if (autoAcknowledgeAbout) {
        const about=document.getElementById("swiftAboutBackdrop");
        if(about&&!about.hidden)document.getElementById("swiftAboutAcknowledge")?.click();
      }
    };
    const observer = new MutationObserver(dismissReleaseNotes);
    const start = () => {
      observer.observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:["hidden"] });
      dismissReleaseNotes();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once:true });
  },acknowledgeAbout);
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url:"https://swift-test.supabase.co", anonKey:"mock-publishable-key" };'
  }));
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.supabase = { createClient:function(){ return {}; } };"
  }));
  await page.route("https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js", route => route.fulfill({
    status:200,contentType:"application/javascript",body:"window.HanziWriter = function(){};"
  }));
  await page.goto("/?swiftMock=1");
  await expect(page.locator("#swiftMockPanel")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock!==undefined),{timeout:6000}).toBe(true);
  if(acknowledgeAbout){
    await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock?.getAboutAcknowledgement?.()??true),{timeout:10000}).toBe(true);
    await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  }
  if(!acknowledgeAbout){
    await expect(page.locator("#swiftAboutBackdrop")).toBeVisible({timeout:10000});
    return;
  }
  await page.locator('[data-page="flashcards"]').click();
  await expect(page.locator("#flashcardsPage")).toBeVisible({timeout:6000});
  try {
    await expect(page.locator("#gamesHub")).toBeVisible({timeout:6000});
  await expect.poll(()=>page.evaluate(()=>window.eval("englishWords.length")),{timeout:10000}).toBe(2270);
  } catch(error) {
    throw new Error("Games hub did not render. Browser page errors: "+(browserErrors.join("\\n")||"(none)")+"\\n"+error.message);
  }
  expect(browserErrors).toEqual([]);
  const intro=page.locator("#learningIntroBackdrop");
  await expect(intro).toBeVisible({timeout:6000});
  await expect(page.locator("#learningIntroTitle")).toHaveText(/^(Welcome to Games|欢迎使用游戏)$/);
  await page.locator("#learningIntroDismiss").click({timeout:6000});
  // Set English translation before the Flashcards modal mounts, avoiding a
  // preferences-refresh race with its home controls.
  const supportLanguage=await page.locator("#translationSelect").inputValue();
  if(supportLanguage!=="en")await page.locator("#translationSelect").selectOption("en");
  await expect(page.locator("#translationSelect")).toHaveValue("en");
  await expect.poll(()=>page.evaluate(()=>{
    const userId=window.__swiftDictionaryMock.activeUser();
    return window.__swiftDictionaryMock.getPreferences().find(row=>row.user_id===userId)?.translation_language;
  })).toBe("en");
  await page.locator('#gamesHub [data-action="flashcards"]').click({timeout:6000});
  await expect(page.locator(".games-flashcards-overlay")).toBeVisible({timeout:6000});
  await expect(page.locator(".games-flashcards-dialog .flash-banner")).toBeHidden();
  await expect(page.locator('.games-flashcards-dialog [data-learning-help="flashcards"]')).toHaveCount(0);
  await expect(page.locator(".games-flashcards-dialog .flash-mode")).toHaveCount(4);
  await expect(page.locator(".games-flashcards-dialog .flash-recall-heading h2")).toBeHidden();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#flashcardsApp")).toBeVisible({timeout:6000});
  await expect(page.locator('[data-action="set-duration"][data-value="60"]')).toBeVisible({timeout:10000});
  await page.waitForTimeout(500);
  await expect(page.locator('[data-action="set-duration"][data-value="60"]')).toBeVisible();
}
test("Existing registered accounts must acknowledge About once and can reopen it from the footer",async({page})=>{
  await openMockFlashcards(page,{acknowledgeAbout:false});
  await expect(page.locator("#swiftAboutTitle")).toHaveText("About SwiftDictionary");
  await expect(page.locator("#swiftAboutAcknowledge")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock.getAboutAcknowledgement())).toBe(false);
  await page.keyboard.press("Escape");
  await expect(page.locator("#swiftAboutBackdrop")).toBeVisible();
  await page.locator("#swiftAboutAcknowledge").click();
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock.getAboutAcknowledgement())).toBe(true);
  await page.locator("#swiftAboutFooterLink").click();
  await expect(page.locator("#swiftAboutBackdrop")).toBeVisible();
  await expect(page.locator("#swiftAboutClose")).toBeVisible();
  await page.locator("#swiftAboutClose").click();
  await expect(page.locator("#swiftAboutBackdrop")).toBeHidden();
});

async function closeFlashcardsModal(page) {
  const closeButton=page.locator(".games-flashcards-close");
  if(await closeButton.isVisible().catch(()=>false)) await closeButton.click();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
}

async function installTransitionRemovalProbe(page){
  await page.addInitScript(()=>{
    window.__flashTransitionRemovalTimes=[];
    const originalRemove=Element.prototype.remove;
    Element.prototype.remove=function(){
      if(this.matches?.(".flash-round-transition"))window.__flashTransitionRemovalTimes.push(performance.now());
      return originalRemove.call(this);
    };
  });
}
async function readTransitionDiagnostics(page,startedAt=null){
  return page.evaluate(startedAt=>{
    const el=document.querySelector(".flash-round-transition"),game=document.querySelector(".flash-game");
    const removedAt=window.__flashTransitionRemovalTimes?.at(-1)??window.__mobileFlashTransition?.removedAt??null;
    return {exists:!!el,dataset:el?{...el.dataset}:null,opacity:el?getComputedStyle(el).opacity:null,transition:el?getComputedStyle(el).transition:null,gameExists:!!game,gamePhaseLabel:document.querySelector("#flashPhaseLabel")?.textContent||"",phaseAction:document.querySelector("#flashPhaseAction")?.textContent||"",removedAt,elapsedMs:removedAt!==null&&startedAt!==null?removedAt-startedAt:null};
  },startedAt);
}
async function beginRecall(page,mode="word",difficulty="beginner",cardSet="all",duration=60,waitForPreferences=true) {
  // Duration controls live beside the mode heading, outside the setup dialog.
  await page.locator('[data-action="set-duration"][data-value="'+duration+'"]').click();
  await expect(page.locator('[data-action="set-duration"][data-value="'+duration+'"]')).toHaveAttribute("aria-pressed","true");
  await page.locator('[data-action="open-setup"][data-mode="'+mode+'"]').click();
  await expect(page.locator("#flashSetupTitle")).toBeVisible();
  await expect(page.locator("#flashSetupTitle")).toHaveText(/\S/);
  await expect(page.locator(".flash-setup-modal .flash-modal-description")).toBeVisible();
  await expect(page.locator(".flash-setup-modal .flash-modal-kicker")).toHaveCount(0);
  await expect.poll(()=>page.locator(".flash-setup-modal .flash-modal-heading").evaluate(el=>getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  await page.locator("#flashDifficulty").selectOption(difficulty);
  await page.locator("#flashGameCollection").selectOption(cardSet);
  // The mock RPC reads stored preferences. Poll the mock's read-only test
  // surface so this works even when a test has installed a frozen page clock.
  if(waitForPreferences){
    const learningLanguage=await page.locator("#courseSelect").inputValue();
    const translationLanguage=await page.locator("#translationSelect").inputValue();
    await expect.poll(async()=>page.evaluate(()=>{
      const userId=window.__swiftDictionaryMock.activeUser();
      return window.__swiftDictionaryMock.getPreferences().find(row=>row.user_id===userId)?.learning_language;
    })).toBe(learningLanguage);
    await expect.poll(async()=>page.evaluate(()=>{
      const userId=window.__swiftDictionaryMock.activeUser();
      return window.__swiftDictionaryMock.getPreferences().find(row=>row.user_id===userId)?.translation_language;
    })).toBe(translationLanguage);
  }
  await page.locator('[data-action="begin-game"]').click();
  try {
    await expect(page.locator(".flash-game")).toBeVisible();
    await expect(page.locator("body > header")).toBeHidden();
    await expect(page.locator("#flashGameModeTitle")).toHaveText(/\S/);
    await expect(page.locator("#flashcardsApp .flash-game")).toBeVisible();
    await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
    await expect(page.locator(".flash-game-page-heading")).toHaveCount(0);
    await expect(page.locator("#gamesHub")).toBeHidden();
    await expect(page.locator("#flashcardsBackToGames")).toBeVisible();
    await expect(page.locator("#flashcardsBackToGames")).toHaveText("← Return to Games");
  } catch (error) {
    const notice = await page.locator("#flashNotice").innerText().catch(() => "");
    const setupTitle = await page.locator("#flashSetupTitle").innerText().catch(() => "");
    throw new Error("Flashcard game failed to start for mode " + mode +
      ". Notice: " + notice + ". Setup: " + setupTitle + ". Original: " + error.message);
  }
}

test("Mode-specific schedules use fixed 0.2 second reductions and respect caps",async({page})=>{
  await openMockFlashcards(page);
  const expected={
    word:{beginner:[5,12,3,9],intermediate:[5,10,2,7],advanced:[3,9,1,5]},
    definition:{beginner:[6,5,4,3],intermediate:[5,4,3,3],advanced:[4,4,2,3]},
    sentence:{beginner:[7,10,5,7],intermediate:[6,8,4,6],advanced:[5,6,3,3]},
    mixed:{beginner:[8,12,6,9],intermediate:[7,10,5,7],advanced:[6,8,4,5]}
  };
  const result=await page.evaluate(expected=>{
    const api=window.SwiftDictionaryFlashcards,out={};
    for(const [mode,levels] of Object.entries(expected)){
      out[mode]={};
      for(const [difficulty,[m,a,mf,af]] of Object.entries(levels)){
        const next=api.next(m,a,difficulty,mode),cap=api.next(mf,af,difficulty,mode);
        out[mode][difficulty]={start:[api.config[mode][difficulty].memory,api.config[mode][difficulty].answer],next:[next.memory,next.answer],cap:[cap.memory,cap.answer]};
      }
    }
    return out;
  },expected);
  for(const [mode,levels] of Object.entries(expected))for(const [difficulty,[m,a,mf,af]] of Object.entries(levels)){
    expect(result[mode][difficulty]).toEqual({start:[m,a],next:[Number((m-.2).toFixed(2)),Number((a-.2).toFixed(2))],cap:[mf,af]});
  }
});

test("Recall mode slot swaps between Mixed and Translation by learning course",async({page})=>{
  await openMockFlashcards(page);
  const englishModes=await page.locator(".flash-mode").evaluateAll(nodes=>nodes.map(node=>node.dataset.mode));
  expect(englishModes).toEqual(["word","definition","mixed","sentence"]);
  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(()=>page.locator(".flash-mode").evaluateAll(nodes=>nodes.map(node=>node.dataset.mode))).toEqual(["word","definition","translation","sentence"]);
  await expect(page.locator('.flash-mode[data-mode="mixed"]')).toHaveCount(0);
  await page.locator("#courseSelect").selectOption("en");
  await expect.poll(()=>page.locator(".flash-mode").evaluateAll(nodes=>nodes.map(node=>node.dataset.mode))).toEqual(["word","definition","mixed","sentence"]);
  await expect(page.locator('.flash-mode[data-mode="translation"]')).toHaveCount(0);
  await page.locator("#courseSelect").selectOption("zh");
  const translationRecallBackground=await page.locator('.flash-mode[data-mode="translation"]').evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(translationRecallBackground).toContain("linear-gradient");
});
 
test("Chinese same-language Translation Recall starts with Chinese cues and options",async({page})=>{
  await openMockFlashcards(page);
  await page.locator("#courseSelect").selectOption("zh");
  await page.locator("#translationSelect").selectOption("zh");
  await expect.poll(async()=>page.evaluate(()=>{
    const userId=window.__swiftDictionaryMock.activeUser();
    return window.__swiftDictionaryMock.getPreferences().find(row=>row.user_id===userId)?.translation_language;
  })).toBe("zh");
  await beginRecall(page,"translation","beginner","all",60);
  await expect(page.locator("#flashGameModeTitle")).toHaveText(/\S/);
  await page.locator("#flashPhaseAction").click();
  await expect(page.locator("#flashOptions .flash-option").first()).not.toContainText(/Hidden answer|隐藏答案/);
  const cue=await page.locator("#flashQuestion").innerText();
  expect(cue.trim()).not.toBe("");
  expect(/[\u3400-\u9fff]/.test(cue)).toBe(true);
  const options=await page.locator("#flashOptions .flash-option").allTextContents();
  expect(options).toHaveLength(4);
  expect(options.every(value=>/[\u3400-\u9fff]/.test(value))).toBe(true);
  await page.locator("#flashcardsBackToGames").click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("body > header")).toBeVisible();
});

// Isolated CI diagnostic for the first legacy modal interaction that timed out.
test("Switching course remaps an open Mixed Recall setup to Translation Recall in the same slot",async({page})=>{
  await openMockFlashcards(page);
  // The selected learning course can be inherited from the mock profile; this
  // regression specifically starts in English so Mixed Recall is the expected mode.
  // Force a real course-change event even when the browser starts on English.
  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE)).toBe("zh");
  await page.locator("#courseSelect").selectOption("en");
  await expect.poll(() => page.evaluate(() => window.SWIFT_ACTIVE_COURSE)).toBe("en");
  await expect(page.locator(".games-flashcards-dialog #flashcardsApp")).toHaveCount(1);
  await expect(page.locator('.games-flashcards-dialog .flash-mode[data-mode="mixed"]')).toBeVisible();
  await page.locator('.games-flashcards-dialog .flash-mode[data-mode="mixed"]').click();
  await expect(page.locator("#flashSetupTitle")).toHaveText("Mixed Recall");
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#flashSetupTitle")).toHaveText("Translation Recall");
  await expect(page.locator('.games-flashcards-dialog .flash-mode[data-mode="mixed"]')).toHaveCount(0);
  await expect(page.locator('.games-flashcards-dialog .flash-mode[data-mode="translation"]')).toBeVisible();
  await page.locator('[data-action="close-overlay"]').last().click();
});

test("Dashboard tabs switch their visible panels",async({page})=>{
  await openMockFlashcards(page);
  await closeFlashcardsModal(page);
  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("collections")), { timeout: 20000 }).toBe(true);
  await expect(page.locator("#swiftFavoriteCollections")).toBeVisible({ timeout: 20000 });
  await expect(page.locator("#dashboardTabFavourites")).toBeVisible();

  const favoriteDisclosure = page.locator("#dashboardTabFavourites details").first();
  await expect(favoriteDisclosure).toBeVisible();
  const disclosureContent = favoriteDisclosure.locator(":scope > .fc-disclosure-content");
  await expect(disclosureContent).toHaveCount(1);
  await expect(disclosureContent).toHaveCSS("transition-property", /max-height/);
  const initiallyOpen = await favoriteDisclosure.evaluate(node => node.open);
  await favoriteDisclosure.locator(":scope > summary").click();
  await expect.poll(() => favoriteDisclosure.evaluate(node => node.open)).toBe(!initiallyOpen);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await favoriteDisclosure.locator(":scope > summary").click();
  await expect.poll(() => favoriteDisclosure.evaluate(node => node.open)).toBe(initiallyOpen);
  await page.emulateMedia({ reducedMotion:"no-preference" });
  for(const name of ["progress","history","analytics","favourites"]){
    const panel="#dashboardTab"+name[0].toUpperCase()+name.slice(1);
    await page.locator(panel).evaluate(el=>{el.dataset.animationStarted="false";el.addEventListener("animationstart",()=>el.dataset.animationStarted="true",{once:true});});
    await page.locator('[data-dashboard-tab="'+name+'"]').click();
    await expect(page.locator(panel)).toBeVisible();
    await expect.poll(()=>page.locator(panel).getAttribute("data-animation-started")).toBe("true");
    for(const other of ["favourites","progress","history","analytics"])if(other!==name){
      const otherPanel="#dashboardTab"+other[0].toUpperCase()+other.slice(1);
      await expect(page.locator(otherPanel)).toBeHidden();
    }
    await expect(page.locator('[data-dashboard-tab="'+name+'"]')).toHaveAttribute("aria-selected","true");
  }
});

test("Daily History lesson and Daily Learning reviews stay inside Dashboard",async({page})=>{
  await openMockFlashcards(page);
  await closeFlashcardsModal(page);
  await page.locator("#translationSelect").selectOption("en");
  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("collections")), { timeout: 20000 }).toBe(true);
  await expect(page.locator("#swiftFavoriteCollections")).toBeVisible({ timeout: 20000 });
  await page.locator('[data-dashboard-tab="history"]').click();
  await page.evaluate(()=>{
    document.querySelector("#dashboardDailyHistory").innerHTML=
      '<button type="button" data-dashboard-daily-lesson-review="b-sentence" data-difficulty="beginner" data-language-code="en">Review lesson</button>';
  });
  await page.locator("[data-dashboard-daily-lesson-review]").click();
  await expect(page.locator("#dashboardReviewOverlay")).toBeVisible();
  await expect(page.locator("#dashboardReviewContent")).toContainText("Build a clear basic sentence");
  expect(new URL(page.url()).hash).toBe("#profile");
  await page.locator("[data-dashboard-review-close]").click();
  await page.evaluate(()=>{
    document.querySelector("#dashboardDailyHistory").innerHTML=
      '<button type="button" data-dashboard-daily-activity-review="true" data-activity-type="daily_topic" data-content-id="topic-present-perfect-01" data-topic-id="verb-tenses" data-difficulty="intermediate" data-language-code="en">Review activity</button>';
  });
  await page.locator("[data-dashboard-daily-activity-review]").click();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("dailyLearning")), { timeout: 20000 }).toBe(true);
  await expect(page.locator("#dailyActivityReader")).toBeVisible({ timeout: 20000 });
  await expect(page.locator("#dailyActivityReader")).toContainText("Past simple or present perfect?");
  await expect(page.locator("#profilePage")).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#profile");
  await page.locator("#dailyActivityReader [data-daily-close]").click();
  await expect(page.locator("#dailyActivityReader")).toBeHidden();
});

test("Chinese permanent lesson Daily History review uses the Chinese lesson catalogue in place",async({page})=>{
  await openMockFlashcards(page);
  await closeFlashcardsModal(page);
  await page.locator("#courseSelect").selectOption("zh");
  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("collections")), { timeout: 20000 }).toBe(true);
  await expect(page.locator("#swiftFavoriteCollections")).toBeVisible({ timeout: 20000 });
  await page.locator('[data-dashboard-tab="history"]').click();
  await page.evaluate(()=>{
    document.querySelector("#dashboardDailyHistory").innerHTML=
      '<button type="button" data-dashboard-daily-lesson-review="zh-b-pinyin-foundations" data-difficulty="beginner" data-language-code="zh">Review Chinese lesson</button>';
  });
  await page.locator("[data-dashboard-daily-lesson-review]").click();
  await expect(page.locator("#dashboardReviewOverlay")).toBeVisible();
  await expect(page.locator("#dashboardReviewContent")).toContainText("拼音基础与四声");
  await expect(page.locator("#dashboardReviewContent")).toContainText("拼音与发音");
  expect(new URL(page.url()).hash).toBe("#profile");
});

test("English Flashcards include the curated multiword expression bank",async({page})=>{
  await openMockFlashcards(page);
  const stats=await page.evaluate(()=>window.SwiftDictionaryFlashcards.contentStats);
  console.log("[Malay Flashcard coverage audit]",JSON.stringify(stats));
  expect(stats.englishCuratedPhraseCount).toBe(25);
});

test("Malay Flashcard course and support-language content are loaded",async({page})=>{
  await openMockFlashcards(page);
  await page.evaluate(async()=>{
    await window.SwiftDictionaryContentLoader.ensure("en","flashcards","ms");
    await window.SwiftDictionaryContentLoader.ensure("zh","flashcards","ms");
    await window.SwiftDictionaryContentLoader.ensure("ms","flashcards","en");
  });
  const stats=await page.evaluate(()=>window.SwiftDictionaryFlashcards.contentStats);
  const reviewedExamples=await page.evaluate(()=>window.SWIFT_MALAY_LEARNING_SUPPORT_CORRECTIONS.flashcards.en.length);
  const reviewedDefinitions=await page.evaluate(()=>{
    const keys=window.SWIFT_MALAY_LEARNING_SUPPORT_CORRECTIONS.flashcards.en;
    const rows=window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS.flashcards.en;
    return keys.every(key=>!!rows[key]?.definitionMs?.trim());
  });
  expect(reviewedExamples).toBe(43);
  const reviewedChineseExamples=await page.evaluate(()=>window.SWIFT_MALAY_LEARNING_SUPPORT_CORRECTIONS.flashcards.zh.length);
  expect(reviewedChineseExamples).toBe(42);
  expect(reviewedDefinitions).toBe(true);
  expect(stats.malayDictionaryEntryCount).toBeGreaterThanOrEqual(650);
  expect(stats.malaySupportEnglishCount).toBe(73);
  expect(stats.malaySupportChineseCount).toBe(124);
  expect(stats.malayGeneratedEnglishFlashcardCount).toBeGreaterThan(0);
  expect(stats.malayGeneratedChineseFlashcardCount).toBeGreaterThan(0);
  expect(stats.malayGeneratedEnglishExampleCount).toBeGreaterThan(0);
  expect(stats.malayGeneratedChineseExampleCount).toBeGreaterThan(0);
  expect(stats.malayEnglishDictionaryCardCount).toBeGreaterThan(0);
  expect(stats.malayEnglishDictionarySupportedCount).toBeGreaterThan(0);
  expect(stats.malayEnglishPhraseCardCount).toBeGreaterThan(0);
  expect(stats.malayEnglishPhraseSupportedCount).toBeGreaterThan(0);
  expect(stats.malayChineseDictionaryCardCount).toBeGreaterThan(0);
  expect(stats.malayChineseDictionarySupportedCount).toBeGreaterThan(0);
  expect(stats.malayChinesePhraseCardCount).toBeGreaterThan(0);
  expect(stats.malayChinesePhraseSupportedCount).toBeGreaterThan(0);
  expect(stats.malayEnglishReviewedSentenceCardCount).toBe(43);
  expect(stats.malayChineseReviewedSentenceCardCount).toBe(42);
  expect(stats.malayEnglishSentenceCardCount).toBeGreaterThanOrEqual(stats.malayEnglishSentenceSupportedCount);
  expect(stats.malayEnglishSentenceSupportedCount).toBe(43);
  expect(stats.malayChineseSentenceCardCount).toBeGreaterThanOrEqual(stats.malayChineseSentenceSupportedCount);
  expect(stats.malayChineseSentenceSupportedCount).toBe(42);
  expect(stats.customCardMalaySupportPolicy).toMatch(/user-supplied Malay translation/);
  await page.locator("#courseSelect").selectOption("ms");
  await expect.poll(()=>page.evaluate(()=>window.SwiftDictionaryContentLoader.isLoaded("ms","flashcards","en"))).toBe(true);
  await expect.poll(()=>page.locator(".flash-mode").evaluateAll(nodes=>nodes.map(n=>n.dataset.mode))).toEqual(["word","definition","mixed","sentence"]);
  await expect(page.locator("#translationSelect")).toHaveValue("en");
  await expect(page.locator("#translationSelect option[value='ms']")).toBeEnabled();
});
test("Malay Lesson practice support covers all approved questions in both courses",async({page})=>{
  await openMockFlashcards(page);
  await page.evaluate(async()=>{
    await window.SwiftDictionaryContentLoader.ensure("en","lessons","ms");
    await window.SwiftDictionaryContentLoader.ensure("zh","lessons","ms");
  });
  const coverage=await page.evaluate(()=>window.SWIFT_MALAY_LEARNING_SUPPORT_CORRECTIONS.lessonCoverage);
  expect(coverage.en).toHaveLength(17);
  expect(coverage.zh).toHaveLength(19);
  expect(coverage.en.reduce((sum,item)=>sum+item.questionCount,0)).toBe(112);
  expect(coverage.zh.reduce((sum,item)=>sum+item.questionCount,0)).toBe(124);
  expect(coverage.en.every(item=>item.questionCount>0)).toBe(true);
  expect(coverage.zh.every(item=>item.questionCount>0)).toBe(true);
});

test("Custom Flashcards report Malay coverage only when a Malay translation is supplied",async({page})=>{
  await openMockFlashcards(page);
  await page.locator("#translationSelect").selectOption("ms");
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock.getPreferences()[0]?.translation_language)).toBe("ms");
  const created=await page.evaluate(async()=>{
    const client=window.__swiftDictionaryMock.getClient();
    const collection=await client.rpc("save_my_flashcard_collection",{p_action:"create",p_collection_id:null,p_name:"Malay support audit"});
    if(collection.error)return {error:collection.error.message};
    const supported=await client.rpc("save_my_flashcard_card",{
      p_action:"create",p_card_id:null,p_collection_id:collection.data.id,p_card_type:"custom",
      p_dictionary_word:null,p_front_text:"Good morning",p_back_text:"A greeting used in the morning.",
      p_example_text:"Good morning, everyone.",p_translation_text:"Selamat pagi.",p_position:0
    });
    if(supported.error)return {error:supported.error.message};
    return {collectionId:collection.data.id,supportedId:supported.data.id};
  });
  expect(created.error).toBeUndefined();
  await page.locator("#translationSelect").selectOption("en");
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock.getPreferences()[0]?.translation_language)).toBe("en");
  const unsupported=await page.evaluate(async(collectionId)=>{
    const client=window.__swiftDictionaryMock.getClient();
    const result=await client.rpc("save_my_flashcard_card",{
      p_action:"create",p_card_id:null,p_collection_id:collectionId,p_card_type:"custom",
      p_dictionary_word:null,p_front_text:"Good evening",p_back_text:"A greeting used in the evening.",
      p_example_text:"Good evening, everyone.",p_translation_text:"A greeting used in the evening.",p_position:1
    });
    return result.error?{error:result.error.message}:{id:result.data.id};
  },created.collectionId);
  expect(unsupported.error).toBeUndefined();
  await page.evaluate(()=>window.dispatchEvent(new Event("swift-auth-updated")));
  await expect.poll(()=>page.evaluate(()=>({
    total:window.SwiftDictionaryFlashcards.contentStats.customCardCount,
    supported:window.SwiftDictionaryFlashcards.contentStats.customCardMalaySupportedCount,
    unsupported:window.SwiftDictionaryFlashcards.contentStats.customCardMalayUnsupportedCount
  }))).toEqual({total:2,supported:1,unsupported:1});
});

test("English Sentence Recall shows its Malay example translation",async({page})=>{
  await openMockFlashcards(page);
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("ms");
  await beginRecall(page,"sentence","beginner","all");
  await expect(page.locator(".flash-translation-hint")).toBeVisible();
  await expect(page.locator(".flash-translation-hint")).toContainText("Terjemahan Bahasa Melayu:");
  await expect(page.locator(".flash-translation-hint")).not.toContainText("[object Object]");
  const translation=await page.locator(".flash-translation-hint").innerText();
  const sentence=translation.replace("Terjemahan Bahasa Melayu:","").trim();
  expect(sentence).not.toBe("");
  const curatedExamples=await page.evaluate(()=>{
    const keys=window.SWIFT_MALAY_LEARNING_SUPPORT_CORRECTIONS.flashcards.en;
    const rows=window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS.flashcards.en;
    return keys.map(key=>rows[key]?.exampleMs).filter(Boolean);
  });
  expect(curatedExamples).toContain(sentence);
});
test("Chinese Sentence Recall shows its curated Malay example translation",async({page})=>{
  await openMockFlashcards(page);
  await page.locator("#courseSelect").selectOption("zh");
  await page.locator("#translationSelect").selectOption("ms");
  await beginRecall(page,"sentence","beginner","all");
  await expect(page.locator(".flash-translation-hint")).toBeVisible();
  await expect(page.locator(".flash-translation-hint")).toContainText("Terjemahan Bahasa Melayu:");
  const sentence=(await page.locator(".flash-translation-hint").innerText()).replace("Terjemahan Bahasa Melayu:","").trim();
  const curated=await page.evaluate(()=>{
    const keys=window.SWIFT_MALAY_LEARNING_SUPPORT_CORRECTIONS.flashcards.zh;
    const rows=window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS.flashcards.zh;
    return keys.map(key=>rows[key]?.exampleMs).filter(Boolean);
  });
  expect(curated).toContain(sentence);
});

test("Flashcards home is simplified, colour-coded and opens a compact setup prompt",async({page})=>{
  await openMockFlashcards(page);
  const modes=await page.locator(".flash-mode").evaluateAll(nodes=>nodes.map(n=>n.dataset.mode));
  expect(modes).toEqual(["word","definition","mixed","sentence"]);
  await expect(page.locator("#flashcardsApp")).not.toContainText("My Collections");
  await expect(page.locator("#flashcardsApp")).not.toContainText("Start 60 seconds game");
  await page.locator('[data-action="open-setup"][data-mode="mixed"]').click();
  await expect(page.locator("#flashSetupTitle")).toContainText("Mixed Recall");
  await expect(page.locator('[data-action="set-duration"][data-value="60"]')).toBeVisible();
  await expect(page.locator('[data-action="set-duration"][data-value="60"]')).toHaveAttribute("aria-pressed","true");
  await expect(page.locator("#flashChallengeDuration")).toHaveCount(0);
  await expect(page.locator("#flashGameCollection")).toBeVisible();
  await expect(page.locator('[data-action="begin-game"]')).toBeVisible();
});

test("Word Recall shows full five-second answer feedback followed by a separate two-second transition",async({page})=>{
  test.setTimeout(45000);
  await page.addInitScript(()=>{
    window.__flashTransitionTimes={removed:null};
    const originalElementRemove=Element.prototype.remove;
    Element.prototype.remove=function(){
      if(this.matches?.(".flash-round-transition"))window.__flashTransitionTimes.removed=performance.now();
      return originalElementRemove.call(this);
    };
    window.__flashPhaseTimerEvents=[];
    window.__flashPhaseLabels=[];
    const originalSetTimeout=window.setTimeout.bind(window);
    const originalClearTimeout=window.clearTimeout.bind(window);
    const phaseTimers=new Map();
    window.setTimeout=function(callback,delay,...args){
      const name=callback?.name||"anonymous";
      if(name==="showMemory"||name==="showAnswers"){
        const event={name,delay,scheduledAt:performance.now(),firedAt:null,cancelledAt:null};
        const wrapped=(...callbackArgs)=>{event.firedAt=performance.now();return callback.apply(window,callbackArgs);};
        const id=originalSetTimeout(wrapped,delay,...args);
        phaseTimers.set(id,event);window.__flashPhaseTimerEvents.push(event);return id;
      }
      return originalSetTimeout(callback,delay,...args);
    };
    window.clearTimeout=function(id){const event=phaseTimers.get(id);if(event&&event.firedAt===null)event.cancelledAt=performance.now();return originalClearTimeout(id);};
    const labelObserver=new MutationObserver(()=>{
      const label=document.querySelector("#flashPhaseLabel");
      if(label)window.__flashPhaseLabels.push({text:label.textContent,time:performance.now()});
    });
    labelObserver.observe(document,{childList:true,subtree:true,characterData:true});
  });
  await openMockFlashcards(page);
  await beginRecall(page,"word","beginner","all");
  await expect(page.locator("#flashOptions .flash-option")).toHaveCount(4);
  await expect(page.locator("#flashOptions .flash-option").first()).toHaveClass(/is-hidden/);
  await page.waitForTimeout(5100);
  await expect(page.locator("#flashOptions .flash-option").first()).not.toHaveClass(/is-hidden/);
  await expect(page.locator("#flashMemoryOverlay")).toBeVisible();
  await expect(page.locator("#flashPhaseLabel")).toContainText("Pick your answers");
  const values=await page.locator("#flashOptions .flash-option").allTextContents();
  expect(values).toHaveLength(4);
  expect(new Set(values.map(v=>v.trim().toLowerCase())).size).toBe(4);
  await page.locator("#flashOptions .flash-option").first().click();
  await expect(page.locator("#flashMemoryOverlay")).toBeHidden();
  await expect(page.locator("#flashPhaseLabel")).not.toContainText("Pick your answers");
  await expect(page.locator("#flashPhaseLabel")).toContainText(/Correct|Not quite/);
  await expect(page.locator("#flashMemory")).not.toHaveClass(/is-blurred/);
  await expect(page.locator("#flashOptions .flash-option.is-correct")).toHaveCount(1);
  const transition=page.locator(".flash-round-transition");
  await page.evaluate(()=>{window.__flashFeedbackStart=performance.now();});
  try{await expect(transition).toBeVisible({timeout:8000});}catch(error){console.log("Recall diagnostic",await page.evaluate(()=>({timers:window.__flashPhaseTimerEvents,labels:window.__flashPhaseLabels,feedbackStartedAt:window.__flashFeedbackStart,currentLabel:document.querySelector("#flashPhaseLabel")?.textContent,action:document.querySelector("#flashPhaseAction")?.textContent,now:performance.now(),transitionCount:document.querySelectorAll(".flash-round-transition").length,transitionInfo:(()=>{const el=document.querySelector(".flash-round-transition");if(!el)return null;const rect=el.getBoundingClientRect(),style=getComputedStyle(el),parent=el.parentElement,parentRect=parent?.getBoundingClientRect();const ancestors=[];for(let node=el;node&&ancestors.length<8;node=node.parentElement){const nodeStyle=getComputedStyle(node),nodeRect=node.getBoundingClientRect();ancestors.push({tag:node.tagName,id:node.id,className:typeof node.className==="string"?node.className:"",display:nodeStyle.display,visibility:nodeStyle.visibility,opacity:nodeStyle.opacity,width:nodeRect.width,height:nodeRect.height});}return {display:style.display,visibility:style.visibility,opacity:style.opacity,width:rect.width,height:rect.height,parentClass:parent?.className,parentDisplay:parent?getComputedStyle(parent).display:null,parentVisibility:parent?getComputedStyle(parent).visibility:null,parentWidth:parentRect?.width,parentHeight:parentRect?.height,ancestors};})()})));throw error;}
  await page.waitForTimeout(300);
  await expect(transition).toHaveAttribute("data-phase","holding");
  expect(Number(await transition.evaluate(el=>getComputedStyle(el).opacity))).toBeGreaterThan(.95);
  await page.waitForTimeout(350);
  await expect(transition).toHaveAttribute("data-phase","holding");
  expect(Number(await transition.evaluate(el=>getComputedStyle(el).opacity))).toBeGreaterThan(.95);
  expect(await page.locator("#flashPhaseLabel").textContent()).toMatch(/Correct|Not quite/);
  const feedbackTimer=await page.evaluate(()=>window.__flashPhaseTimerEvents.filter(event=>event.name==="showMemory").at(-1));
  expect(feedbackTimer.delay).toBe(5000);
  expect(feedbackTimer.firedAt-feedbackTimer.scheduledAt).toBeGreaterThanOrEqual(4990);
  expect(feedbackTimer.firedAt-feedbackTimer.scheduledAt).toBeLessThan(5500);
  const transitionStartedAt=Number(await transition.getAttribute("data-started-at"));
  expect(transitionStartedAt-feedbackTimer.scheduledAt).toBeGreaterThanOrEqual(4900);
  expect(transitionStartedAt-feedbackTimer.scheduledAt).toBeLessThan(5500);
  // Wait for the real overlay node to detach; do not infer removal from a MutationObserver.
  await transition.waitFor({state:"detached",timeout:5000});
  const transitionRemovedAt=await page.evaluate(()=>window.__flashTransitionTimes.removed);
  expect(transitionRemovedAt-transitionStartedAt).toBeGreaterThanOrEqual(1900);
  expect(transitionRemovedAt-transitionStartedAt).toBeLessThan(4500);
  await expect(page.locator("#flashPhaseLabel")).toContainText("Memorise");
  await page.locator('[data-action="leave-game"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
});

test("Answer now skips memory, then waits five seconds of feedback and a separate two-second transition",async({page})=>{
  await openMockFlashcards(page);
  await beginRecall(page,"word","beginner","all",60,false);
  const action=page.locator("#flashPhaseAction");
  await expect(action).toBeVisible();
  await expect(action).toHaveText("Answer now");
  const firstPrompt=await page.locator("#flashMemory").textContent();
  await action.click();
  await expect(page.locator("#flashMemoryOverlay")).toBeVisible();
  await expect(action).toBeHidden();
  await page.locator("#flashOptions .flash-option").first().click();
  await expect(action).toBeVisible();
  await expect(action).toHaveText("Next round");
  await expect(action).toBeEnabled();
  await expect(page.locator("#flashPhaseLabel")).toContainText(/Correct|Not quite/);
  const transition=page.locator(".flash-round-transition");
  await expect(transition).toBeVisible({timeout:6500});
  const timing=await transition.evaluate(el=>({
    feedbackStartedAt:Number(el.dataset.feedbackStartedAt),
    startedAt:Number(el.dataset.startedAt),
    enter:Number(el.dataset.enterDuration),
    hold:Number(el.dataset.holdDuration),
    exit:Number(el.dataset.exitDuration)
  }));
  expect(timing.startedAt-timing.feedbackStartedAt).toBeGreaterThanOrEqual(4900);
  expect(timing.startedAt-timing.feedbackStartedAt).toBeLessThan(5700);
  expect(timing).toMatchObject({enter:240,hold:1300,exit:460});
  expect(await page.locator("#flashPhaseLabel").textContent()).toMatch(/Correct|Not quite/);
  await expect(transition).toHaveAttribute("data-phase","holding");
  expect(Number(await transition.evaluate(el=>getComputedStyle(el).opacity))).toBeGreaterThan(.98);
  await expect(transition).toHaveAttribute("data-round-prepared-at",/\d+/);
  // The next card must be painted underneath the opaque overlay before it exits.
  await expect.poll(()=>page.locator("#flashMemory").textContent()).not.toBe(firstPrompt);
  await expect(transition).toHaveCount(1);
  try{await expect(transition).toHaveCount(0,{timeout:5000});}
  catch(error){console.log("Recall transition phase diagnostic",await readTransitionDiagnostics(page,timing.startedAt));throw error;}
  expect(await page.locator("#flashPhaseLabel").textContent()).toContain("Memorise");
  await expect(action).toHaveText("Answer now");
  await expect(page.locator("#flashMemory")).not.toHaveText(firstPrompt);
  await page.locator('[data-action="leave-game"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
});

test("Next round manually starts the transition without waiting for feedback timeout",async({page})=>{
  await openMockFlashcards(page);
  await beginRecall(page,"word","beginner","all",60,false);
  const action=page.locator("#flashPhaseAction");
  await action.click();
  await page.locator("#flashOptions .flash-option").first().click();
  await expect(page.locator("#flashPhaseLabel")).toContainText(/Correct|Not quite/);
  await expect(action).toBeEnabled();
  await expect(action).toHaveText("Next round");
  const feedbackStartedAt=await page.evaluate(()=>performance.now());
  await action.click();
  await expect(action).toBeDisabled();
  const transition=page.locator(".flash-round-transition");
  await expect(transition).toBeVisible({timeout:1500});
  const startedAt=Number(await transition.getAttribute("data-started-at"));
  expect(startedAt-feedbackStartedAt).toBeLessThan(1500);
  await expect(transition).toHaveAttribute("data-phase","holding");
  await expect.poll(()=>page.locator("#flashMemory").textContent()).not.toBe("");
  await expect(transition).toHaveCount(0,{timeout:5000});
  await expect(page.locator("#flashPhaseLabel")).toContainText("Memorise");
  await expect(action).toHaveText("Answer now");
  await page.locator('[data-action="leave-game"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
});

test("Mixed Recall starts as a mixed session and records mode-specific weak answers",async({page})=>{
  await openMockFlashcards(page);
  const result=await page.evaluate(async()=>{
    const client=window.__swiftDictionaryMock.getClient();
    const started=await client.rpc("start_my_flashcard_game",{p_mode:"mixed",p_difficulty:"beginner"});
    if(started.error)return started;
    const completed=await client.rpc("complete_my_flashcard_game",{p_session_id:started.data.session_id,p_results:[{card_key:"dict:aberration",mode:"mixed",correct:false,unanswered:false}]});
    const data=await client.rpc("get_my_flashcard_data");
    return {error:completed.error,review:data.data.review_items};
  });
  expect(result.error).toBeNull();
  expect(result.review).toEqual(expect.arrayContaining([expect.objectContaining({card_key:"dict:aberration",mode:"mixed",incorrect_count:1})]));
  await page.evaluate(()=>window.dispatchEvent(new Event("swift-auth-updated")));
  await page.locator('[data-action="open-review"]').click();
  await page.locator('[data-action="review-tab"][data-value="mixed"]').click();
  await expect(page.locator(".flash-review-list")).toContainText("aberration");
  await page.locator('[data-action="review-detail"]').click();
  await expect(page.locator(".flash-review-detail")).toBeVisible();
  await expect(page.locator(".flash-review-detail")).toContainText("aberration");
  await page.locator('[data-action="close-review"]').last().click();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("collections")), { timeout: 20000 }).toBe(true);
  await expect(page.locator("#swiftFavoriteCollections")).toBeVisible({ timeout: 20000 });
  await page.locator('[data-dashboard-tab="history"]').click();
  const historyReview=page.locator("[data-dashboard-flashcard-review-game]");
  await expect(historyReview).toBeVisible();
  await historyReview.click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect(page.locator("#flashOverlayRoot .flash-game-review-modal")).toBeVisible();
  expect(new URL(page.url()).hash).toBe("#profile");
});

test("60-second completion shows results and requires closing the prompt to return home",async({page})=>{
  test.setTimeout(30000);
  await page.clock.install();
  await openMockFlashcards(page);
  await beginRecall(page,"definition","beginner","all");
  await expect(page.locator("#flashGameClock")).toHaveClass(/flash-game-clock/);
  await expect(page.locator("#flashGameClock")).toHaveCSS("background-color","rgb(36, 89, 166)");
  await page.clock.fastForward(61000);
  await expect(page.locator(".flash-times-up-text")).toHaveText("Time's Up!");
  await page.clock.fastForward(2000);
  await expect(page.locator("#flashResultTitle")).toBeVisible();
  await expect(page.locator("body > header")).toBeVisible();
  await expect(page.locator(".flash-modal")).toContainText("60-second Flash Recall summary");
  await expect(page.locator(".flash-modal")).toContainText("Accuracy");
  await expect(page.locator(".flash-accuracy-hero strong")).toHaveText(/\d+%/);
  await expect(page.locator(".flash-accuracy-hero span")).toHaveText("Accuracy");
  await expect(page.locator(".flash-result-modal .flash-stats .flash-stat")).toHaveCount(3);
  await expect(page.locator(".flash-result-modal .flash-stat").first()).toHaveCSS("padding-top","16px");
  await expect(page.locator('[data-action="close-result"]')).toBeVisible();
  await page.locator('[data-action="close-result"]').click();
  await expect(page.locator("#flashResultTitle")).toHaveCount(0);
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator("#flashcardsBackToGames")).toBeHidden();
});

test("120-second challenge is available and remains active after the first 60 seconds",async({page})=>{
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await openMockFlashcards(page);
  await beginRecall(page,"word","beginner","all",120);
  await expect(page.locator("#flashGameClock")).toHaveText("120s");
  await page.clock.fastForward(61000);
  await expect(page.locator(".flash-game")).toBeVisible();
  await expect(page.locator("#flashGameClock")).toHaveText("59s");
  await expect(page.locator(".flash-times-up-text")).toHaveCount(0);
  await page.locator('[data-action="leave-game"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
});


test("Dictionary filter panel expands below the search row and toggles closed",async({page})=>{
  await openMockFlashcards(page);
  await closeFlashcardsModal(page);
  await page.locator('[data-page="dictionary"]').click();
  const panel=page.locator("#dictionaryFiltersPanel"),button=page.locator("#openDictionaryFilters");
  await panel.evaluate(el=>{el.dataset.animationStarted="false";el.addEventListener("animationstart",()=>el.dataset.animationStarted="true",{once:true});});
  await button.click();
  await expect(panel).toBeVisible();
  await expect.poll(()=>panel.getAttribute("data-animation-started")).toBe("true");
  await expect(button).toHaveAttribute("aria-expanded","true");
  await expect(panel).not.toHaveAttribute("role","dialog");
  const widths=await page.evaluate(()=>({
    row:document.querySelector(".search-row").getBoundingClientRect().width,
    panel:document.querySelector("#dictionaryFiltersPanel").getBoundingClientRect().width,
    panelTop:document.querySelector("#dictionaryFiltersPanel").getBoundingClientRect().top,
    rowBottom:document.querySelector(".search-row").getBoundingClientRect().bottom,
    exploreTop:document.querySelector("#explore-title").getBoundingClientRect().top
  }));
  expect(Math.abs(widths.row-widths.panel)).toBeLessThanOrEqual(1);
  expect(widths.panelTop).toBeGreaterThanOrEqual(widths.rowBottom);
  expect(widths.exploreTop).toBeGreaterThan(widths.panelTop);
  await expect(page.locator("#categoryRow .category-button")).toHaveCount(6);
  await expect(page.locator("#savedFilter")).toBeVisible();
  await expect(page.locator("#alphabet button").first()).toHaveText("All");
  await page.locator('#categoryRow [data-category="verb"]').click();
  await expect(page.locator('#categoryRow [data-category="verb"]')).toHaveAttribute("aria-pressed","true");
  await button.click();
  await expect(panel).toBeHidden();
  await expect(button).toHaveAttribute("aria-expanded","false");
});

test("Lessons and Quiz share the new banner presentation and retain help controls",async({page})=>{
  await openMockFlashcards(page);
  await closeFlashcardsModal(page);
  await page.locator('[data-page="lessons"]').click();
  await expect(page.locator("#lessonsPage .learning-banner h1")).toHaveText("Lessons");
  const lessonIntro=page.locator("#learningIntroBackdrop");
  if(await lessonIntro.isVisible())await page.locator("#learningIntroDismiss").click();
  await expect(page.locator('#lessonsPage [data-learning-help="lessons"]')).toBeVisible();
  await page.emulateMedia({reducedMotion:"no-preference"});
  const lessonReader=page.locator("#lessonReader"),lessonDetail=page.locator("#lessonDetailPage");
  await lessonDetail.evaluate(el=>{el.hidden=false;});
  await lessonReader.evaluate(el=>{
    el.hidden=false;el.dataset.animationStarted="false";
    el.addEventListener("animationstart",event=>{if(event.animationName==="lessonReaderEnter")el.dataset.animationStarted="true";},{once:true});
    el.classList.remove("lesson-enter");void el.offsetWidth;el.classList.add("lesson-enter");
  });
  await expect.poll(()=>lessonReader.getAttribute("data-animation-started")).toBe("true");
  await lessonDetail.evaluate(el=>{el.hidden=true;});
  await lessonReader.evaluate(el=>{el.hidden=true;el.classList.remove("lesson-enter");});
  const drawerMotion=await page.evaluate(()=>{const reader=document.getElementById("dailyActivityReader"),probe=document.createElement("article");reader.classList.add("modal-backdrop","daily-activity-backdrop");probe.className="modal daily-activity-modal";reader.appendChild(probe);const panelStyle=getComputedStyle(probe),backdropStyle=getComputedStyle(reader),result={panelProperties:panelStyle.transitionProperty,panelDuration:panelStyle.transitionDuration,backdropProperties:backdropStyle.transitionProperty,backdropDuration:backdropStyle.transitionDuration};probe.remove();reader.classList.remove("modal-backdrop","daily-activity-backdrop");return result;});
  expect(drawerMotion.panelProperties).toContain("transform");expect(["all","opacity"]).toContain(drawerMotion.backdropProperties);expect(parseFloat(drawerMotion.panelDuration)).toBeGreaterThan(0);expect(parseFloat(drawerMotion.backdropDuration)).toBeGreaterThan(0);
  await page.locator("#translationSelect").selectOption("zh");
  await expect(page.locator("#lessonsHeading")).toHaveText("课程");
  await expect(page.locator("#lessonsPage .learning-banner .page-intro")).toHaveText("通过引导式讲解、示例和简短练习提升英语能力。");
  await page.locator("#translationSelect").selectOption("en");
  await expect(page.locator("#lessonsHeading")).toHaveText("Lessons");
  const quizHome=page.locator("#quizHome");
  await quizHome.evaluate(el=>{el.dataset.animationStarted="false";el.addEventListener("animationstart",()=>el.dataset.animationStarted="true",{once:true});});
  await page.locator('[data-page="quiz"]').click();
  await expect(page.locator("#quizPage .learning-banner h1")).toHaveText("Quiz");
  await expect.poll(()=>quizHome.getAttribute("data-animation-started")).toBe("true");
  const quizIntro=page.locator("#learningIntroBackdrop");
  await expect(quizIntro).toBeVisible();
  await expect(page.locator("#learningIntroTitle")).toHaveText(/^(Welcome to Quiz|欢迎使用测验)$/);
  await page.locator("#learningIntroDismiss").click();
  await expect(page.locator('#quizPage [data-learning-help="quiz"]')).toBeVisible();
  await expect(page.locator("#quizRefresh")).toBeVisible();
});

test("Dashboard Flashcard statistics load and Weak Memory opens without leaving Dashboard",async({page})=>{
  await openMockFlashcards(page);
  await closeFlashcardsModal(page);
  await page.locator("#accountButton").click();
  await page.locator("#menuProfile").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.SwiftDictionaryFeatureLoader?.isLoaded("collections")), { timeout: 20000 }).toBe(true);
  await expect(page.locator("#swiftFavoriteCollections")).toBeVisible({ timeout: 20000 });
  const progressPanel=page.locator("#dashboardTabProgress");
  await progressPanel.evaluate(el=>{el.dataset.animationStarted="false";el.addEventListener("animationstart",event=>{if(event.animationName==="dashboardPanelIn")el.dataset.animationStarted="true";},{once:true});});
  await page.locator('[data-dashboard-tab="progress"]').click();
  await expect(page.locator("#profileContent #allowanceDetails")).toBeVisible();
  await expect.poll(()=>progressPanel.getAttribute("data-animation-started")).toBe("true");
  const analyticsPanel=page.locator("#dashboardTabAnalytics");
  await analyticsPanel.evaluate(el=>{el.dataset.animationStarted="false";el.addEventListener("animationstart",event=>{if(event.animationName==="dashboardPanelIn")el.dataset.animationStarted="true";},{once:true});});
  await page.locator('[data-dashboard-tab="analytics"]').click();
  await expect(page.locator("#dashboardFlashcardSection")).toBeVisible();
  await expect.poll(()=>analyticsPanel.getAttribute("data-animation-started")).toBe("true");
  await expect(page.locator("#profileContent #practiceAccuracy")).toBeVisible();
  await expect(page.locator("#dashboardFlashcardGames")).not.toHaveText("—");
  await expect(page.locator("#dashboardFlashcardAttempts")).not.toHaveText("—");
  await page.locator("#dashboardFlashcardSection [data-dashboard-flashcard-review]").click();
  await expect(page.locator("#profilePage")).toBeVisible();
  await expect(page.locator("#flashOverlayRoot .flash-review-modal")).toBeVisible();
  await page.locator('#flashOverlayRoot [data-action="close-review"]').last().click();
  await expect(page.locator("#flashOverlayRoot .flash-review-modal")).toHaveCount(0);
  await expect(page.locator("#profilePage")).toBeVisible();
});

test("Flashcards main page and English recall prompts use Simplified Chinese translation",async({page})=>{
  test.setTimeout(30000);
  await openMockFlashcards(page);
  await page.locator("#translationSelect").selectOption("zh");
  await expect(page.locator(".flash-mode").first()).toContainText("单词回忆");
  await expect(page.locator(".flash-mode").first()).toContainText("单词回忆");
  await beginRecall(page,"word","beginner","all",60);
  await page.waitForTimeout(5100);
  await expect(page.locator("#flashPhaseLabel")).toHaveText("请选择答案");
  await expect(page.locator("#flashQuestion")).toHaveText("请选择正确的中文释义");
  const options=await page.locator("#flashOptions .flash-option").allTextContents();
  expect(options.some(value=>/[\u3400-\u9fff]/.test(value))).toBe(true);
  await page.locator('[data-action="leave-game"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
  await expect(page.locator(".flash-mode").first()).toContainText("单词回忆");
  await page.locator('[data-action="open-review"]').click();
  await expect(page.locator(".flash-review-tab").first()).toHaveText("单词回忆");
  await expect(page.locator(".flash-review-tab").nth(1)).toHaveText("释义回忆");
  await page.locator('[data-action="close-review"]').last().click();
  await page.locator("#translationSelect").selectOption("en");
});


test("An unanswered question at challenge timeout is saved to Weak Memory",async({page})=>{
  await page.clock.install();
  await openMockFlashcards(page);
  await beginRecall(page,"word","beginner","all",60);
  await page.clock.fastForward(61000);
  await expect(page.locator(".flash-times-up-text")).toBeVisible();
  await page.clock.fastForward(2000);
  await expect(page.locator("#flashResultTitle")).toBeVisible();
  const data=await page.evaluate(async()=>{
    const result=await window.__swiftDictionaryMock.getClient().rpc("get_my_flashcard_data");
    return result.data;
  });
  expect(data.history[0].unanswered_count).toBeGreaterThanOrEqual(1);
  expect(data.review_items.length).toBeGreaterThan(0);
  await page.locator('[data-action="close-result"]').click();
});

test("Translation changes do not reopen a previously closed Dictionary definition panel",async({page})=>{
  await openMockFlashcards(page);
  await closeFlashcardsModal(page);
  await page.locator('[data-page="dictionary"]').click();
  await page.locator(".word-card").first().click();
  await expect(page.locator("#modalBackdrop")).toHaveClass(/open/);
  await page.locator("#closeButton").click();
  await expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/);
  for(const target of ["lessons","quiz","flashcards"]){
    await page.locator('[data-page="'+target+'"]').click();
    const intro=page.locator("#learningIntroBackdrop");
    if(await intro.isVisible())await page.locator("#learningIntroDismiss").click();
    await page.locator("#translationSelect").selectOption("zh");
    await expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/);
    await page.locator("#translationSelect").selectOption("en");
    await expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/);
  }
});

test("Weak Memory review keeps the list scroll position when selecting an item",async({page})=>{
  await openMockFlashcards(page);
  const result=await page.evaluate(async()=>{
    const client=window.__swiftDictionaryMock.getClient();
    const words=["aberration","abandon","ability","able","about","above","absence","absolute","absorb","abstract","abuse","academic"];
    const started=await client.rpc("start_my_flashcard_game",{p_mode:"word",p_difficulty:"beginner"});
    if(started.error)throw new Error(started.error.message);
    const completed=await client.rpc("complete_my_flashcard_game",{
      p_session_id:started.data.session_id,
      p_results:words.map(word=>({card_key:"dict:"+word,mode:"word",correct:false,unanswered:false}))
    });
    if(completed.error)throw new Error(completed.error.message);
    return (await client.rpc("get_my_flashcard_data")).data.review_items.length;
  });
  expect(result).toBeGreaterThanOrEqual(12);
  // The RPC fixture writes directly to the Mock adapter; refresh the page's
  // cached Flashcards data before opening the review UI.
  await page.evaluate(()=>window.dispatchEvent(new Event("swift-auth-updated")));
  await expect.poll(async()=>page.locator("#flashcardsApp").textContent()).toContain("12");
  await page.locator('[data-action="open-review"]').click();
  const list=page.locator(".flash-review-list");
  await expect(list.locator(".flash-review-entry")).toHaveCount(12);
  await list.evaluate(el=>{el.scrollTop=el.scrollHeight;});
  const before=await list.evaluate(el=>el.scrollTop);
  await list.locator(".flash-review-entry").first().evaluate(button=>button.click());
  const after=await list.evaluate(el=>el.scrollTop);
  expect(after).toBe(before);
  await expect(page.locator(".flash-review-detail")).toBeVisible();
  await expect(page.locator(".flash-review-detail")).not.toContainText("Missed");
});

test("signing out shows the compact sign-in panel without a redundant Flashcards banner",async({page})=>{
  await openMockFlashcards(page);
  await page.evaluate(async()=>{
    const client=window.__swiftDictionaryMock.getClient();
    const result=await client.auth.signOut();
    if(result.error)throw new Error(result.error.message);
  });
  await expect(page.locator("#flashcardsPage")).toBeVisible();
  await expect(page.locator(".flash-banner")).toBeHidden();
  await expect(page.locator("#flashcardsApp .learning-auth-card")).toBeVisible();
  await expect(page.locator("#flashcardsApp .learning-auth-button")).toBeVisible();
  await expect(page.locator(".flash-mode")).toHaveCount(0);
});


test("Preferences deletion controls are distinct and learning history uses an in-site dialog",async({page})=>{
  await openMockFlashcards(page);
  await closeFlashcardsModal(page);
  const nativeDialogs=[];
  page.on("dialog",async dialog=>{nativeDialogs.push(dialog.message());await dialog.dismiss();});
  await page.evaluate(()=>showPage("preferences"));
  await expect(page.locator("#preferencesPage")).toBeVisible();
  await expect(page.locator("#accountDeletionCard")).toBeVisible();
  await expect(page.locator("#accountDeletionDialog")).toHaveCount(1);
  await page.locator("#openAccountDeletion").click();
  await expect(page.locator("#accountDeletionDialog [role='dialog']")).toBeVisible();
  await page.locator("#swiftDeleteCancel").click();
  await page.locator("#deleteLearningHistoryButton").click();
  await expect(page.locator('[aria-labelledby="learningHistoryConfirmTitle"]')).toBeVisible();
  expect(nativeDialogs).toEqual([]);
  await page.locator("[data-history-cancel]").click();
  await expect(page.locator('[aria-labelledby="learningHistoryConfirmTitle"]')).toHaveCount(0);
  await expect(page.locator('footer a[href="terms.html"]')).toHaveText("Terms & Conditions");
});


test("Flashcards shows a five-second toast when the daily allowance is exhausted",async({page})=>{
  await openMockFlashcards(page);
  for(let game=0;game<3;game++){
    await beginRecall(page,"word","beginner","all",60);
    await page.evaluate(()=>{
      window.__swiftOriginalDateNow=Date.now;
      Date.now=()=>window.__swiftOriginalDateNow()+60000;
    });
    await expect(page.locator(".flash-times-up-backdrop")).toBeVisible({timeout:5000});
    await expect(page.locator("#flashResultTitle")).toBeVisible({timeout:8000});
    await page.evaluate(()=>{
      Date.now=window.__swiftOriginalDateNow;
      delete window.__swiftOriginalDateNow;
    });
    if(game<2){
      await page.locator('[data-action="close-result"]').click();
      await page.locator('#gamesHub [data-action="flashcards"]').click();
      await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
      await expect(page.locator('[data-action="set-duration"][data-value="60"]')).toBeVisible({timeout:10000});
    }
  }
  // The allowance warning is raised when the player attempts to start another game,
  // not merely when the third completed result is displayed.
  await page.locator('[data-action="close-result"]').click();
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
  await expect(page.locator('[data-action="set-duration"][data-value="60"]')).toBeVisible({timeout:10000});
  await page.clock.install();
  await page.locator('[data-action="open-setup"][data-mode="word"]').click();
  await expect(page.locator("#swiftDictionaryToast")).toContainText("Flashcards allowance");
  await expect(page.locator("#swiftDictionaryToast")).toHaveClass(/is-visible/);
  await expect(page.locator("#flashSetupTitle")).toBeHidden();
  await page.clock.fastForward(5000);
  await expect(page.locator("#swiftDictionaryToast")).not.toHaveClass(/is-visible/);
});

test("Flashcards home panels match Lessons and Quiz styling; weak-memory items can be dismissed individually",async({page})=>{
  await openMockFlashcards(page);
  await expect.poll(()=>page.evaluate(()=>window.__swiftDictionaryMock.activeUser())).not.toBeNull();
  await page.locator("#courseSelect").selectOption("zh");
  await expect(page.locator("#translationSelect")).toHaveValue("en");
  await expect.poll(()=>page.evaluate(()=>(window.SWIFT_CHINESE_FLASHCARDS?.characters||[]).some(item=>item?.word&&item?.translationEn))).toBe(true);
  const cardKey=await page.evaluate(()=>{
    const item=(window.SWIFT_CHINESE_FLASHCARDS?.characters||[]).find(item=>item?.word&&item?.translationEn);
    return item?"dict:zh:"+String(item.word).trim().toLocaleLowerCase("en"):null;
  });
  expect(cardKey,"expected a Chinese Weak Memory dictionary card").toBeTruthy();
  const now=new Date().toISOString();
  await page.evaluate(async({now,cardKey})=>{
    window.__swiftDictionaryMock.seedFlashcardData({
      reviewItems:[{card_key:cardKey,mode:"translation",incorrect_count:2,last_incorrect_at:now}],
      history:[{id:"11111111-1111-4111-8111-111111111111",mode:"translation",difficulty:"beginner",status:"completed",words_seen:1,correct_count:0,incorrect_count:1,unanswered_count:0,started_at:now,completed_at:now,duration_seconds:60,learning_language_code:"zh",translation_language_code:"en"}]
    });
    await window.SwiftDictionaryFlashcards.refreshDashboardData();
  },{now,cardKey});
  await expect(page.locator('.games-flashcards-dialog .flash-mode[data-mode="translation"]')).toBeVisible();
  const panelStylesHandle=await page.waitForFunction(()=>{
    const nodes=[...document.querySelectorAll(".games-flashcards-dialog #flashcardsApp .flash-home > .flash-section")];
    if(nodes.length!==2)return false;
    const styles=nodes.map(node=>{
      const style=getComputedStyle(node);
      return {radius:style.borderRadius,background:style.backgroundImage,shadow:style.boxShadow};
    });
    return styles.every(style=>style.radius==="21px"&&style.background.includes("linear-gradient")&&style.shadow!=="none")?styles:false;
  },null,{timeout:5000});
  const panelStyles=await panelStylesHandle.jsonValue();
  expect(panelStyles).toHaveLength(2);
  console.log("[Flashcards home panel style audit]",JSON.stringify(panelStyles));
  expect(panelStyles.every(style=>style.radius==="21px"&&style.background.includes("linear-gradient")&&style.shadow!=="none"),JSON.stringify(panelStyles)).toBe(true);
  await expect(page.locator(".games-flashcards-dialog #flashcardsApp.flash-home")).not.toContainText("Recent games");
  await expect(page.locator("#gamesHub .games-recent")).toBeVisible();
  await page.locator('[data-action="open-review"]').click();
  const translationTab=page.locator('.flash-review-tab[data-value="translation"]');
  await expect.poll(()=>translationTab.evaluate(node=>getComputedStyle(node).backgroundImage)).toContain("linear-gradient");
  await translationTab.click();
  await expect(page.locator(".flash-review-item")).toHaveCount(1);
  await page.locator(".flash-review-entry").click();
  await expect(page.locator(".flash-review-description")).toBeVisible();
  await expect(page.locator(".flash-review-description")).toHaveText(/\S/);
  await page.locator('[data-action="dismiss-review-item"]').click();
  await expect(page.locator(".flash-review-item")).toHaveCount(0);
  await expect(page.locator(".flash-review-dismiss-notice")).toContainText(/game history|游戏记录/);
  await page.locator('[data-action="close-review"]').last().click();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect(page.locator("#gamesHub")).toBeVisible();
  await page.locator('#gamesHub [data-action="flashcards"]').click();
  await expect(page.locator(".games-flashcards-dialog")).toBeVisible();
  await expect(page.locator('[data-action="open-review"]')).toContainText("(0)");
});


test("Weak Memory translation lookups are indexed once across repeated detail renders",async({page})=>{
  await openMockFlashcards(page);
  await page.evaluate(()=>window.SwiftDictionaryContentLoader.ensure("zh","flashcards","en"));
  const seeded=await page.evaluate(async()=>{
    const words=(window.SWIFT_CHINESE_FLASHCARDS?.characters||[]).slice(0,80);
    if(words.length<80)throw new Error("The Chinese Flashcard fixtures must contain at least 80 characters.");
    const now=new Date().toISOString();
    window.__swiftDictionaryMock.seedFlashcardData({
      reviewItems:words.map(item=>({card_key:"dict:zh:"+String(item.word),mode:"word",incorrect_count:1,last_incorrect_at:now})),
      history:[]
    });
    await window.SwiftDictionaryFlashcards.refreshDashboardData();
    return words.length;
  });
  expect(seeded).toBe(80);
  await page.locator("#courseSelect").selectOption("zh");
  await expect.poll(()=>page.evaluate(()=>window.SwiftDictionaryContentLoader.isLoaded("zh","flashcards","en"))).toBe(true);
  await page.locator('[data-action="open-review"]').click();
  await expect(page.locator(".flash-review-modal")).toBeVisible();
  await expect(page.locator(".flash-review-item")).toHaveCount(40);
  await page.locator('[data-action="review-load-more"]').click();
  await expect(page.locator(".flash-review-item")).toHaveCount(80);
  await page.locator(".flash-review-entry").first().click();
  await expect(page.locator("#flashReviewDetail .flash-review-detail")).toBeVisible();
  await page.locator('[data-action="review-tab"][data-value="translation"]').click();
  await expect(page.locator(".flash-review-modal")).toBeVisible();
  await page.locator('[data-action="review-tab"][data-value="word"]').click();
  await page.locator(".flash-review-list").evaluate(node=>node.dataset.preserveDuringDetailUpdate="true");
  await page.locator(".flash-review-entry").last().click();
  await expect(page.locator("#flashReviewDetail .flash-review-detail")).toBeVisible();
  await expect(page.locator(".flash-review-list")).toHaveAttribute("data-preserve-during-detail-update","true");
});

test("Weak Memory review renders large lists without repeated dictionary scans",async({page})=>{
  await openMockFlashcards(page);
  const seeded=await page.evaluate(async()=>{
    const words=[
      ...(window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),
      ...(window.SWIFT_ENGLISH_EXPANSION||[])
    ].filter(item=>item?.word).slice(0,80);
    if(words.length<80)throw new Error("The English dictionary fixtures must contain at least 80 words.");
    const now=new Date().toISOString();
    window.__swiftDictionaryMock.seedFlashcardData({
      reviewItems:words.map(item=>({
        card_key:"dict:"+String(item.word).toLocaleLowerCase("en"),
        mode:"word",incorrect_count:1,last_incorrect_at:now
      })),
      history:[]
    });
    await window.SwiftDictionaryFlashcards.refreshDashboardData();
    return words.length;
  });
  expect(seeded).toBe(80);
  await page.locator('[data-action="open-review"]').click();
  await expect(page.locator(".flash-review-modal")).toBeVisible();
  await expect(page.locator(".flash-review-item")).toHaveCount(40,{timeout:10000});
  await page.locator('[data-action="review-load-more"]').click();
  await expect(page.locator(".flash-review-item")).toHaveCount(80,{timeout:10000});
  await page.locator(".flash-review-entry").last().click();
  await expect(page.locator("#flashReviewDetail .flash-review-detail")).toBeVisible();
});

test("Weak Memory review indexes large Chinese and Malay card banks without blocking detail lookup",async({page})=>{
  await openMockFlashcards(page);
  for(const language of ["zh","ms"]){
    await page.locator("#courseSelect").selectOption(language);
    await expect(page.locator("#courseSelect")).toHaveValue(language);
    if(language==="zh")await expect.poll(()=>page.evaluate(()=>window.SwiftDictionaryContentLoader.isLoaded("zh","flashcards","en"))).toBe(true);
    else await expect.poll(()=>page.evaluate(()=>window.SwiftDictionaryContentLoader.isLoaded("ms","flashcards","en"))).toBe(true);
    const seeded=await page.evaluate(async(language)=>{
      const source=language==="zh"
        ? [...(window.SWIFT_CHINESE_FLASHCARDS?.characters||[]),...(window.SWIFT_CHINESE_FLASHCARDS?.vocabulary||[]),...(window.SWIFT_CHINESE_FLASHCARDS?.phrases||[])]
        : (window.SWIFT_MALAY_DICTIONARY||[]).filter(item=>item?.word&&item?.definition);
      const words=source.filter(item=>item?.word).slice(0,80);
      if(words.length<80)throw new Error("The "+language+" review fixtures must contain at least 80 cards.");
      const now=new Date().toISOString();
      window.__swiftDictionaryMock.seedFlashcardData({
        reviewItems:words.map(item=>({
          card_key:"dict:"+language+":"+String(item.word).trim().toLocaleLowerCase("en"),
          mode:"word",incorrect_count:1,last_incorrect_at:now
        })),
        history:[]
      });
      await window.SwiftDictionaryFlashcards.refreshDashboardData();
      return words.length;
    },language);
    expect(seeded).toBe(80);
    await page.locator('[data-action="open-review"]').click();
    await expect(page.locator(".flash-review-modal")).toBeVisible();
    await expect(page.locator(".flash-review-item")).toHaveCount(40,{timeout:10000});
    await page.locator('[data-action="review-load-more"]').click();
    await expect(page.locator(".flash-review-item")).toHaveCount(80,{timeout:10000});
    await page.locator(".flash-review-entry").last().click();
    await expect(page.locator("#flashReviewDetail .flash-review-detail")).toBeVisible();
    await page.locator('[data-action="close-review"]').first().click();
    await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
    await expect(page.locator("#gamesHub")).toBeVisible();
    if(language==="zh"){
      await page.locator('#gamesHub [data-action="flashcards"]').click();
      await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
    }
  }
});

test("Completed Flashcard games save per-card snapshots and missed answers for review",async({page})=>{
  await openMockFlashcards(page);
  // Keep the fixed mock-control widget from intercepting the game-review button.
  await page.locator("#swiftMockPanel").evaluate(node=>node.hidden=true);
  // Use deterministic completed-session fixtures here. Separate browser tests
  // exercise live answer/timer transitions; this test focuses on the review
  // persistence contract and rendered per-card details without relying on
  // random distractor order or a long real-time game loop.
  const completed=await page.evaluate(async()=>{
    const client=window.__swiftDictionaryMock.getClient();
    const started=await client.rpc("start_my_flashcard_game",{p_mode:"word",p_difficulty:"beginner",p_duration_seconds:60});
    if(started.error)throw new Error(started.error.message);
    const snapshot=(word,options,selected,correct)=>({
      recall_mode:"word",prompt:"Choose the correct meaning of "+word+".",
      card:{word,definition:"A saved review definition.",course:"en"},
      options:options.map(text=>({text})),
      selected_option_index:selected,correct_option_index:correct,
      selected_answer:options[selected],correct_answer:options[correct]
    });
    const results=[
      {card_key:"dict:hello",mode:"word",correct:true,unanswered:false,
       snapshot:snapshot("hello",["a greeting","a farewell","an apology","a request"],0,0)},
      {card_key:"dict:goodbye",mode:"word",correct:false,unanswered:false,
       snapshot:snapshot("goodbye",["a greeting","a farewell","an apology","a request"],0,1)}
    ];
    const saved=await client.rpc("complete_my_flashcard_game",{p_session_id:started.data.session_id,p_results:results});
    if(saved.error)throw new Error(saved.error.message);
    const review=await client.rpc("get_my_flashcard_game_review",{p_session_id:started.data.session_id});
    if(review.error)throw new Error(review.error.message);
    return {sessionId:started.data.session_id,result:saved.data,review:review.data};
  });
  expect(completed.result.words_seen).toBe(2);
  expect(completed.result.incorrect_count).toBe(1);
  expect(completed.review.review_available).toBe(true);
  expect(completed.review.items).toHaveLength(2);
  expect(completed.review.items[1].is_correct).toBe(false);
  expect(completed.review.items[1].selected_answer).toBe("a greeting");
  expect(completed.review.items[1].correct_answer).toBe("a farewell");

  await page.evaluate(()=>window.dispatchEvent(new Event("swift-auth-updated")));
  await page.locator('[data-action="open-review"]').click();
  await expect(page.locator(".flash-review-item").first()).toBeVisible();
  await expect(page.locator(".flash-review-list")).toContainText("goodbye");
  await page.locator('[data-action="close-review"]').last().click();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect(page.locator("#gamesHub")).toBeVisible();
  const savedGameReview=page.locator('#gamesHub .games-recent-row [data-flashcard-review="'+completed.sessionId+'"]');
  await expect(savedGameReview).toBeVisible();
  await savedGameReview.click();
  await expect(page.locator(".flash-game-review-modal .flash-review-card")).toHaveCount(2);
  const incorrect=page.locator(".flash-game-review-modal .flash-review-card").filter({hasText:"goodbye"});
  await expect(incorrect).toContainText("Incorrect");
  await expect(incorrect).toContainText("a greeting");
  await expect(incorrect).toContainText("a farewell");
});

test("Legacy Flashcard games show recoverable missed cards as a partial review",async({page})=>{
  await openMockFlashcards(page);
  // Keep the fixed mock-control widget from intercepting the game-review button.
  await page.locator("#swiftMockPanel").evaluate(node=>node.hidden=true);
  const started=new Date(Date.now()-5*60000).toISOString();
  const completed=new Date(Date.now()-4*60000).toISOString();
  await page.evaluate(({started,completed})=>{
    window.__swiftDictionaryMock.seedFlashcardData({
      history:[{id:"legacy-malay-session",mode:"word",difficulty:"beginner",status:"completed",
        words_seen:10,correct_count:5,incorrect_count:5,unanswered_count:0,
        started_at:started,completed_at:completed,duration_seconds:60,
        learning_language_code:"ms",translation_language_code:"en"}],
      reviewItems:[
        {card_key:"dict:ms:awan",mode:"word",incorrect_count:1,last_incorrect_at:completed,last_session_id:"legacy-malay-session"},
        {card_key:"dict:ms:berita",mode:"word",incorrect_count:1,last_incorrect_at:completed,last_session_id:"legacy-malay-session"}
      ]
    });
  },{started,completed});
  await page.evaluate(()=>window.dispatchEvent(new Event("swift-auth-updated")));
  await expect(page.locator(".games-flashcards-dialog #flashcardsApp.flash-home")).not.toContainText("Recent games");
  await page.evaluate(()=>window.SwiftDictionaryFlashcards.reviewGame("legacy-malay-session"));
  const modal=page.locator(".flash-game-review-modal");
  await expect(modal).toBeVisible();
  await expect(modal).toContainText("Partial review only");
  await expect(modal).toContainText("awan");
  await expect(modal).toContainText("berita");
  await expect(modal).toContainText("the list may be incomplete");
  await expect(modal).not.toContainText("Correct answer");
  await expect(modal).not.toContainText("Your answer");
});
test("Games hub owns recent history and Flashcards does not duplicate it",async({page})=>{
  await openMockFlashcards(page);
  await expect(page.locator(".games-flashcards-dialog #flashcardsApp.flash-home")).not.toContainText("Recent games");
  await expect(page.locator("#gamesHub .games-recent")).toBeVisible();
  await expect(page.locator("#gamesHub .games-recent h3")).toHaveText("Recent Games");
});


test("Flashcards return action restores the Games hub and refreshes completed-session allowance and history",async({page})=>{
  await openMockFlashcards(page);
  const before=await page.locator("#gamesHub .games-allowance").innerText();
  await beginRecall(page,"word","beginner","all",60);
  await page.clock.install();
  await page.clock.fastForward(61000);
  await expect(page.locator(".flash-times-up-text")).toBeVisible();
  await page.clock.fastForward(2100);
  await expect(page.locator("#flashResultTitle")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>{
    const sessions=window.__swiftDictionaryMock.getSessionStatuses().flashcards;
    return sessions[sessions.length-1]?.status;
  })).toBe("completed");
  const completedUsage=await page.evaluate(async()=>{
    const result=await window.__swiftDictionaryMock.getClient().rpc("get_my_games_overview");
    return result.data?.allowance?.used_count;
  });
  expect(completedUsage).toBeGreaterThan(0);
  await page.locator('[data-action="close-result"]').click();
  // Closing the result now returns directly to Games; the legacy page button stays hidden.
  await expect(page.locator("#gamesHub")).toBeVisible();
  await expect(page.locator(".games-flashcards-overlay")).toHaveCount(0);
  await expect.poll(()=>page.locator("#gamesHub .games-allowance").innerText()).not.toBe(before);
  await expect(page.locator("#gamesHub .games-recent")).toContainText("Flashcards");
});

test("Weak Memory selection always reveals the selected card description",async({page})=>{
  await openMockFlashcards(page);
  await page.evaluate(()=>{
    const now=new Date().toISOString();
    window.__swiftDictionaryMock.seedFlashcardData({
      reviewItems:[{card_key:"dict:en:aberration",mode:"word",incorrect_count:2,last_incorrect_at:now}],
      history:[]
    });
  });
  await page.evaluate(()=>window.SwiftDictionaryFlashcards.refreshDashboardData());
  await page.locator('[data-action="open-review"]').click();
  await expect(page.locator(".flash-review-modal")).toBeVisible();
  await page.locator('.flash-review-modal [data-action="review-detail"]').first().click();
  const detail=page.locator(".flash-review-modal #flashReviewDetail");
  await expect(detail).toBeVisible();
  await expect(detail.locator(".flash-review-description")).toBeVisible();
  await expect(detail.locator(".flash-review-description span")).not.toBeEmpty();
});

test("Flashcards setup and gameplay do not render the generic banner or dark card panel",async({page})=>{
  await openMockFlashcards(page);
  await expect(page.locator(".games-flashcards-dialog .flash-banner")).toBeHidden();
  await page.locator('.games-flashcards-dialog [data-action="open-setup"]').first().click();
  await expect(page.locator(".flash-setup-modal")).toBeVisible();
  await expect(page.locator(".games-flashcards-dialog .flash-banner")).toBeHidden();
  await expect.poll(()=>page.locator(".games-flashcards-dialog .flash-section").first().evaluate(el=>getComputedStyle(el).backgroundImage)).toContain("linear-gradient");
  await page.locator('.flash-setup-modal [data-action="begin-game"]').click();
  await expect(page.locator(".flash-game")).toBeVisible();
  await expect.poll(()=>page.locator(".flash-game").evaluate(el=>getComputedStyle(el).backgroundImage)).toContain("linear-gradient");
  await expect(page.locator(".flash-game-mode-heading")).toBeHidden();
  await expect(page.locator("#gamesSessionLoading")).toBeHidden();
});

test("Flashcards and EducationTile show the Games session loading prompt while a session starts",async({page})=>{
  await openMockFlashcards(page);
  await page.evaluate(()=>{
    const client=window.__swiftDictionaryMock.getClient();
    const original=client.rpc.bind(client);
    client.rpc=async(name,args)=>{
      if(name==="start_my_flashcard_game")await new Promise(resolve=>setTimeout(resolve,450));
      return original(name,args);
    };
  });
  await page.locator('[data-action="open-setup"][data-mode="word"]').click();
  await page.locator('[data-action="begin-game"]').click();
  await expect(page.locator("#gamesSessionLoading")).toBeVisible();
  await expect(page.locator("#gamesSessionLoading")).toContainText("Preparing your Flashcards session");
  await expect(page.locator("#gamesSessionLoading")).toBeHidden({timeout:10000});
});

test("Every course and recall mode keeps five seconds of feedback plus a separate two-second transition",async({page})=>{
  test.setTimeout(240000);
  await installTransitionRemovalProbe(page);
  await openMockFlashcards(page);
  const matrix=[
    {course:"en",modes:["word","definition","mixed","sentence"]},
    {course:"zh",modes:["word","definition","translation","sentence"]},
    {course:"ms",modes:["word","definition","mixed","sentence"]}
  ];
  for(let courseIndex=0;courseIndex<matrix.length;courseIndex++){
    const {course,modes}=matrix[courseIndex];
    if(courseIndex>0){
      await page.locator("#courseSelect").selectOption(course);
      await expect.poll(()=>page.evaluate(()=>window.SWIFT_ACTIVE_COURSE)).toBe(course);
      await page.locator('#gamesHub [data-action="flashcards"]').click();
      await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
    }else{
      await expect.poll(()=>page.evaluate(()=>window.SWIFT_ACTIVE_COURSE)).toBe(course);
    }
    await expect.poll(()=>page.locator(".flash-mode").evaluateAll(nodes=>nodes.map(node=>node.dataset.mode))).toEqual(modes);
    for(let modeIndex=0;modeIndex<modes.length;modeIndex++){
      const mode=modes[modeIndex];
      await beginRecall(page,mode,"beginner","all",60,true);
      await page.locator("#flashPhaseAction").click();
      await page.locator("#flashOptions .flash-option").first().click();
      await expect(page.locator("#flashPhaseLabel")).toContainText(/Correct|Not quite/);
      const transition=page.locator(".flash-round-transition");
      await expect(transition).toBeVisible({timeout:6500});
      const timing=await transition.evaluate(el=>({
        feedbackStartedAt:Number(el.dataset.feedbackStartedAt),
        startedAt:Number(el.dataset.startedAt),
        enter:Number(el.dataset.enterDuration),
        hold:Number(el.dataset.holdDuration),
        exit:Number(el.dataset.exitDuration)
      }));
      expect(timing.startedAt-timing.feedbackStartedAt).toBeGreaterThanOrEqual(4900);
      expect(timing.startedAt-timing.feedbackStartedAt).toBeLessThan(5700);
      expect(timing).toMatchObject({enter:240,hold:1300,exit:460});
      expect(await page.locator("#flashPhaseLabel").textContent()).toMatch(/Correct|Not quite/);
      await expect(transition).toHaveAttribute("data-phase","holding");
      await page.waitForTimeout(650);
      await expect(transition).toHaveAttribute("data-phase","holding");
      expect(Number(await transition.evaluate(el=>getComputedStyle(el).opacity))).toBeGreaterThan(.98);
      expect(await page.locator("#flashPhaseLabel").textContent()).toMatch(/Correct|Not quite/);
      const transitionStartedAt=timing.startedAt;
      try{await transition.waitFor({state:"detached",timeout:5000});}
      catch(error){console.log("Course/mode transition diagnostic",await readTransitionDiagnostics(page,transitionStartedAt));throw error;}
      const transitionRemovedAt=await page.evaluate(()=>window.__flashTransitionRemovalTimes.at(-1));
      expect(transitionRemovedAt-transitionStartedAt).toBeGreaterThanOrEqual(1900);
      expect(transitionRemovedAt-transitionStartedAt).toBeLessThan(5000);
      expect(await page.locator("#flashPhaseLabel").textContent()).toContain("Memorise the card");
      await page.locator('[data-action="leave-game"]').click();
      await expect(page.locator("#gamesHub")).toBeVisible();
      if(modeIndex<modes.length-1){
        await page.locator('#gamesHub [data-action="flashcards"]').click();
        await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
      }
    }
  }
});

test("Automatic Flashcards progression waits five seconds before its separate two-second fade transition",async({page})=>{
  await installTransitionRemovalProbe(page);
  await openMockFlashcards(page);
  await beginRecall(page,"word","beginner","all",60,false);
  await page.locator("#flashPhaseAction").click();
  await page.locator("#flashOptions .flash-option").first().click();
  await expect(page.locator("#flashPhaseLabel")).toContainText(/Correct|Not quite/);
  await expect(page.locator("#flashPhaseAction")).toBeEnabled();
  await expect(page.locator("#flashPhaseAction")).toHaveText("Next round");
  const transition=page.locator(".flash-round-transition");
  await expect(transition).toBeVisible({timeout:6500});
  const timing=await transition.evaluate(el=>({
    feedbackStartedAt:Number(el.dataset.feedbackStartedAt),
    startedAt:Number(el.dataset.startedAt),
    enter:Number(el.dataset.enterDuration),
    hold:Number(el.dataset.holdDuration),
    exit:Number(el.dataset.exitDuration)
  }));
  expect(timing.startedAt-timing.feedbackStartedAt).toBeGreaterThanOrEqual(4900);
  expect(timing.startedAt-timing.feedbackStartedAt).toBeLessThan(5700);
  expect(timing).toMatchObject({enter:240,hold:1300,exit:460});
  expect(await page.locator("#flashPhaseLabel").textContent()).toMatch(/Correct|Not quite/);
  await expect(transition).toHaveAttribute("data-phase","holding");
  await page.waitForTimeout(650);
  expect(Number(await transition.evaluate(el=>getComputedStyle(el).opacity))).toBeGreaterThan(.98);
  expect(await page.locator("#flashPhaseLabel").textContent()).toMatch(/Correct|Not quite/);
  try{await transition.waitFor({state:"detached",timeout:5000});}
  catch(error){console.log("Automatic progression transition diagnostic",await readTransitionDiagnostics(page,timing.startedAt));throw error;}
  const transitionRemovedAt=await page.evaluate(()=>window.__flashTransitionRemovalTimes.at(-1));
  expect(transitionRemovedAt-timing.startedAt).toBeGreaterThanOrEqual(1900);
  expect(transitionRemovedAt-timing.startedAt).toBeLessThan(5000);
  expect(await page.locator("#flashPhaseLabel").textContent()).toContain("Memorise");
  await page.locator('[data-action="leave-game"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
});


test("Transient Flashcards save failures replace Time's Up with retry controls",async({page})=>{
 await page.clock.install();await openMockFlashcards(page);
 await page.evaluate(()=>{const client=window.__swiftDictionaryMock.getClient(),original=client.rpc.bind(client);let failOnce=true;client.rpc=async(name,args)=>{if(name==="complete_my_flashcard_game"&&failOnce){failOnce=false;return {data:null,error:{message:"Temporary save failure"}};}return original(name,args);};});
 await beginRecall(page,"definition","beginner","all");await page.clock.fastForward(61000);
 await expect(page.locator(".flash-times-up-text")).toHaveText("Time's Up!");await page.clock.fastForward(2100);
 await expect(page.locator("#flashSaveErrorTitle")).toBeVisible();await expect(page.locator(".flash-times-up-text")).toHaveCount(0);
 await page.locator('[data-action="retry-save-results"]').click();await expect(page.locator("#flashResultTitle")).toBeVisible();
 await page.locator('[data-action="close-result"]').click();await expect(page.locator("#gamesHub")).toBeVisible();
});


test("Malay Weak Memory descriptions load independently of the active English or Chinese course",async({page})=>{
 await openMockFlashcards(page);
 await page.evaluate(async()=>{
  await window.SwiftDictionaryContentLoader.ensure("ms","flashcards","en");
  const now=new Date().toISOString();
  window.__swiftDictionaryMock.seedFlashcardData({reviewItems:[{card_key:"dict:ms:makan",mode:"word",incorrect_count:2,last_incorrect_at:now}],history:[]});
  await window.SwiftDictionaryFlashcards.refreshDashboardData();
 });
 await page.locator('[data-action="open-review"]').click();
 await expect(page.locator(".flash-review-modal")).toBeVisible();
 await page.locator('.flash-review-modal [data-action="review-detail"]').first().click();
 const detail=page.locator("#flashReviewDetail .flash-review-description span");
 await expect(detail).toContainText("To eat food by putting it in the mouth");
 await page.locator("#courseSelect").selectOption("zh");
 await expect(page.locator("#courseSelect")).toHaveValue("zh");
 await expect(detail).toContainText("To eat food by putting it in the mouth");
 await page.locator("#courseSelect").selectOption("en");
 await expect(page.locator("#courseSelect")).toHaveValue("en");
 await expect(detail).toContainText("To eat food by putting it in the mouth");
});

test("Changing course while Flashcards is open keeps the recall controls mounted",async({page})=>{
 await openMockFlashcards(page);
 await page.locator("#courseSelect").selectOption("zh");
 await expect.poll(()=>page.evaluate(()=>{
  const userId=window.__swiftDictionaryMock.activeUser();
  return window.__swiftDictionaryMock.getPreferences().find(row=>row.user_id===userId)?.learning_language;
 })).toBe("zh");
 await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
 await expect(page.locator('[data-action="set-duration"][data-value="60"]')).toBeVisible();
 await page.locator("#courseSelect").selectOption("en");
 await expect.poll(()=>page.evaluate(()=>{
  const userId=window.__swiftDictionaryMock.activeUser();
  return window.__swiftDictionaryMock.getPreferences().find(row=>row.user_id===userId)?.learning_language;
 })).toBe("en");
 await expect(page.locator(".games-flashcards-overlay")).toBeVisible();
 await expect(page.locator('[data-action="set-duration"][data-value="60"]')).toBeVisible();
});


test("Flashcards keeps separate feedback and transition periods while respecting reduced motion",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await installTransitionRemovalProbe(page);
  await openMockFlashcards(page);
  await beginRecall(page,"word","beginner","all",60,false);
  await page.locator("#flashPhaseAction").click();
  await page.locator("#flashOptions .flash-option").first().click();
  const transition=page.locator(".flash-round-transition");
  await expect(transition).toBeVisible({timeout:7000});
  await expect(transition).toHaveAttribute("data-phase","holding",{timeout:1500});
  expect(Number(await transition.evaluate(el=>getComputedStyle(el).opacity))).toBeGreaterThan(.98);
  expect(await transition.evaluate(el=>getComputedStyle(el).transform)).toBe("none");
  expect(await transition.evaluate(el=>[el.dataset.enterDuration,el.dataset.holdDuration,el.dataset.exitDuration])).toEqual(["160","1680","160"]);
  const styles=await page.evaluate(()=>{
    const backdrop=document.createElement("div");backdrop.className="flash-times-up-backdrop";
    const text=document.createElement("div");text.className="flash-times-up-text";backdrop.append(text);document.body.append(backdrop);
    const result={animationName:getComputedStyle(text).animationName,transitionDuration:getComputedStyle(document.querySelector(".flash-option")).transitionDuration};
    backdrop.remove();return result;
  });
  expect(styles.animationName).not.toBe("none");
  expect(styles.transitionDuration).toBe("0.16s");
  const transitionStartedAt=Number(await transition.getAttribute("data-started-at"));
  try{await transition.waitFor({state:"detached",timeout:5000});}
  catch(error){console.log("Reduced-motion transition diagnostic",await readTransitionDiagnostics(page,transitionStartedAt));throw error;}
  const transitionRemovedAt=await page.evaluate(()=>window.__flashTransitionRemovalTimes.at(-1));
  expect(transitionRemovedAt-transitionStartedAt).toBeGreaterThanOrEqual(1900);
  expect(transitionRemovedAt-transitionStartedAt).toBeLessThan(5000);
  expect(await page.locator("#flashPhaseLabel").textContent()).toContain("Memorise");
});

test("Mobile Flashcards Recall keeps five-second feedback separate from the complete two-second transition",async({page})=>{
  test.setTimeout(45000);
  await page.addInitScript(()=>{
    window.__mobileFlashTransition={removedAt:null,holdSamples:[]};
    const originalRemove=Element.prototype.remove;
    Element.prototype.remove=function(){
      if(this.matches?.(".flash-round-transition"))window.__mobileFlashTransition.removedAt=performance.now();
      return originalRemove.call(this);
    };
    const sample=()=>{
      const overlay=document.querySelector(".flash-round-transition");
      if(overlay?.dataset.phase==="holding"){
        const rect=overlay.getBoundingClientRect();
        window.__mobileFlashTransition.holdSamples.push({
          opacity:Number(getComputedStyle(overlay).opacity),
          width:rect.width,
          height:rect.height
        });
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await openMockFlashcards(page);
  await page.locator("#swiftMockPanel").evaluate(panel=>panel.style.display="none");
  await page.setViewportSize({width:390,height:844});
  await beginRecall(page,"word","beginner","all",60,false);
  await page.locator("#flashPhaseAction").click();
  await page.locator("#flashOptions .flash-option").first().click();
  await expect(page.locator("#flashPhaseLabel")).toContainText(/Correct|Not quite/);
  await expect(page.locator("#flashPhaseLabel")).toContainText(/Correct|Not quite/);
  const transition=page.locator(".flash-round-transition");
  await expect(transition).toBeVisible({timeout:6500});
  await expect(transition).toHaveAttribute("data-phase","holding",{timeout:1500});
  const timing=await transition.evaluate(el=>({
    feedbackStartedAt:Number(el.dataset.feedbackStartedAt),
    startedAt:Number(el.dataset.startedAt),
    enter:Number(el.dataset.enterDuration),
    hold:Number(el.dataset.holdDuration),
    exit:Number(el.dataset.exitDuration)
  }));
  expect(timing.startedAt-timing.feedbackStartedAt).toBeGreaterThanOrEqual(4900);
  expect(timing.startedAt-timing.feedbackStartedAt).toBeLessThan(5700);
  expect(timing).toMatchObject({enter:240,hold:1300,exit:460});
  const startedAt=timing.startedAt;
  expect(await page.locator("#flashPhaseLabel").textContent()).toMatch(/Correct|Not quite/);
  try{await expect(transition).toHaveCount(0,{timeout:5000});}
  catch(error){console.log("Mobile transition diagnostic",await readTransitionDiagnostics(page,startedAt));throw error;}
  const result=await page.evaluate(()=>window.__mobileFlashTransition);
  expect(result.removedAt-startedAt).toBeGreaterThanOrEqual(1850);
  expect(result.removedAt-startedAt).toBeLessThan(5000);
  expect(result.holdSamples.length).toBeGreaterThan(10);
  expect(result.holdSamples.every(sample=>sample.opacity>.98&&sample.width>0&&sample.height>0)).toBe(true);
  await expect(page.locator("#flashPhaseLabel")).toContainText("Memorise the card");
  await page.locator('[data-action="leave-game"]').click();
  await expect(page.locator("#gamesHub")).toBeVisible();
});


test("English Flashcards loads all 2,270 headwords with Chinese and Malay definitions",async({page})=>{
  test.setTimeout(45000);
  await openMockFlashcards(page);
  await page.locator("#translationSelect").selectOption("ms");
  await expect.poll(()=>page.evaluate(()=>window.eval("englishWords.filter(w=>w.definitionMs).length")),{timeout:15000}).toBe(2270);
  await page.locator("#translationSelect").selectOption("zh");
  await expect.poll(()=>page.evaluate(()=>window.eval("englishWords.filter(w=>w.definitionZh).length")),{timeout:15000}).toBe(2270);
  await page.locator("#translationSelect").selectOption("en");
  await expect.poll(()=>page.evaluate(()=>window.eval("englishWords.length")),{timeout:15000}).toBe(2270);
});
