import assert from "node:assert/strict";
import { chromium } from "playwright";

const target = process.env.TARGET_URL || "http://127.0.0.1:4173/?swiftJapaneseLessonsPreview=1#lessons";
const browser = await chromium.launch({ headless:true, channel:"chrome" });
const context = await browser.newContext({ viewport:{width:1440,height:1000} });
const page = await context.newPage();
const supabaseWrites = [];
const pageErrors = [];
async function dismissReleaseNotes(){
  const done=page.locator("#swiftReleaseBackdrop .swift-release-done");
  if(await done.count()&&await done.isVisible())await done.click();
}
async function dismissLearningIntro(){
  const dismiss=page.locator("#learningIntroDismiss");
  if(await dismiss.count()&&await dismiss.isVisible())await dismiss.click();
}

page.on("pageerror", error => pageErrors.push(error.message));
await page.route(/https:\/\/[^/]+\.supabase\.co\//, async route => {
  const request = route.request();
  if (!["GET","HEAD","OPTIONS"].includes(request.method())) {
    supabaseWrites.push({method:request.method(),url:request.url()});
  }
  await route.abort();
});

try {
  const response = await page.goto(target,{waitUntil:"domcontentloaded",timeout:60000});
  assert.equal(response?.status(),200,"Preview page should load successfully");
  await page.locator("#lessonsPage").waitFor({state:"visible",timeout:60000});
  await page.waitForFunction(() => window.SWIFT_JAPANESE_LESSONS_PREVIEW === true, null, {timeout:15000});
  await page.waitForTimeout(1500);
  await dismissReleaseNotes();
  await dismissLearningIntro();
  assert.equal(await page.locator('#courseSelect option[value="ja"]').count(),1,"Japanese course option should be exposed only in preview");

  await page.evaluate(() => {
    const select=document.getElementById("courseSelect");
    select.value="ja";
    select.dispatchEvent(new Event("change",{bubbles:true}));
  });
  await page.waitForFunction(() =>
    window.SWIFT_ACTIVE_COURSE==="ja" &&
    document.querySelectorAll("#lessonCards .lesson-card").length===30 &&
    !document.getElementById("lessonLibrary").hidden,
    null,{timeout:90000}
  );
  await dismissReleaseNotes();
  await dismissLearningIntro();

  assert.equal(await page.locator("#lessonsSignedOut").isVisible(),false,"Preview must not require sign-in");
  assert.equal(await page.locator("#lessonLibrary").isVisible(),true,"Japanese lesson library should be visible signed out");
  assert.equal(await page.locator("#dailyLearningPage").isVisible(),false,"Daily Learning must remain disabled");
  assert.equal(await page.locator("#lessonJlptFilterWrap").isVisible(),true,"JLPT filter should be visible");
  assert.match(await page.locator("#lessonProgressSummary").innerText(),/Preview only · progress is not saved/);
  assert.match(await page.locator("#lessonAllowanceCount").innerText(),/Preview/);

  const expectedCounts={beginner:{N5:15,N4:15,total:30},intermediate:{N3:16,total:16},advanced:{N2:20,N1:10,total:30}};
  for (const [difficulty,levels] of Object.entries(expectedCounts)) {
    await dismissReleaseNotes();
    await dismissLearningIntro();
    if(difficulty!=="beginner"){
      await page.locator(`button[data-difficulty="${difficulty}"]`).click();
      await page.waitForFunction(expected =>
        document.querySelectorAll("#lessonCards .lesson-card").length===expected,
        levels.total,{timeout:15000}
      );
    }
    for(const [level,count] of Object.entries(levels)){
      if(level==="total")continue;
      await page.locator("#lessonJlptFilter").selectOption(level);
      await page.waitForFunction(expected =>
        document.querySelectorAll("#lessonCards .lesson-card").length===expected,
        count,{timeout:10000}
      );
    }
  }
  await page.locator('button[data-difficulty="beginner"]').click();
  await page.waitForFunction(() => document.querySelectorAll("#lessonCards .lesson-card").length===30);
  await page.locator("#lessonJlptFilter").selectOption("all");
  await dismissReleaseNotes();
  await dismissLearningIntro();

  const firstCard=page.locator("#lessonCards .lesson-card").first();
  assert.equal(await firstCard.isEnabled(),true,"A Japanese preview lesson should be openable without an account");
  await firstCard.scrollIntoViewIfNeeded();
  const firstCardInfo=await firstCard.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
    const style=getComputedStyle(el);
    window.__swiftPreviewCard=el;
    window.__swiftPreviewClickTrace=[];
    window.addEventListener("click",event=>window.__swiftPreviewClickTrace.push({type:"window-capture-click",target:event.target?.tagName}),true);
    document.addEventListener("click",event=>window.__swiftPreviewClickTrace.push({type:"document-capture-click",target:event.target?.tagName}),true);
    ["pointerdown","mousedown","pointerup","mouseup","pointercancel","click"].forEach(type=>{
      el.addEventListener(type,event=>window.__swiftPreviewClickTrace.push({type,defaultPrevented:event.defaultPrevented}),true);
      document.addEventListener(type,event=>{if(el.contains(event.target))window.__swiftPreviewClickTrace.push({type:"document-"+type,defaultPrevented:event.defaultPrevented});},false);
    });
    window.__swiftPreviewCardClick=false;
    el.addEventListener("click",()=>window.__swiftPreviewCardClick=true,{once:true});
    return {id:el.dataset.lessonId,title:el.querySelector("h3")?.textContent,tag:el.tagName,disabled:el.disabled,matchesDisabled:el.matches(":disabled"),fieldsetDisabled:el.closest("fieldset:disabled")?.id||null,inertAncestor:el.closest("[inert]")?.id||null,clickMethod:String(el.click).slice(0,120),onclick:typeof el.onclick,onmousedown:typeof el.onmousedown,onpointerdown:typeof el.onpointerdown,draggable:el.draggable,form:el.closest("form")?.id||null,pointerEvents:style.pointerEvents,hitTag:hit?.tagName,hitId:hit?.id,hitClass:hit?.className,hitInside:!!hit&&el.contains(hit),rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},outerHTML:el.outerHTML.slice(0,900)};
  });
  await firstCard.click();
  await page.waitForTimeout(300);
  const physicalClickFired=await page.evaluate(()=>window.__swiftPreviewCardClick===true);
  if(!physicalClickFired)await page.evaluate(()=>window.__swiftPreviewCard?.click());
  await page.waitForTimeout(700);
  const openState=await page.evaluate(()=>({
    course:window.SWIFT_ACTIVE_COURSE,
    courseBinding:typeof course==="undefined"?"unbound":course,
    preview:window.SWIFT_JAPANESE_LESSONS_PREVIEW,
    lessonBusy:typeof ls==="undefined"?"unbound":ls.busy,
    signedIn:typeof currentUser==="undefined"?"unbound":Boolean(currentUser),
    supabaseReady:typeof supabaseClient==="undefined"?"unbound":Boolean(supabaseClient),
    activeLessonId:typeof ls==="undefined"?null:ls.active?.id,
    lessonDifficulty:typeof ls==="undefined"?null:ls.difficulty,
    detailHidden:document.getElementById("lessonDetailPage").hidden,
    readerHidden:document.getElementById("lessonReader").hidden,
    activeLesson:window.SwiftDictionaryLessons?.hasActiveLesson?.()||false,
    accountDialogOpen:document.getElementById("accountDialog").classList.contains("open"),
    learningIntroVisible:!document.getElementById("learningIntroBackdrop").hidden,
    releaseNotesVisible:!document.getElementById("swiftReleaseBackdrop").hidden,
    lessonStatus:document.getElementById("lessonStatus").textContent,
    clickEventFired:window.__swiftPreviewCardClick===true,
    clickTrace:window.__swiftPreviewClickTrace,
    cardConnected:window.__swiftPreviewCard?.isConnected
  }));
  openState.firstCard=firstCardInfo;
  openState.physicalClickFired=physicalClickFired;
  openState.pageErrors=pageErrors;
  assert.equal(openState.activeLesson,true,"Japanese lesson should open in preview: "+JSON.stringify(openState));
  assert.equal(openState.detailHidden,false,"Lesson detail page should be visible: "+JSON.stringify(openState));
  assert.equal(openState.readerHidden,false,"Lesson reader should be visible: "+JSON.stringify(openState));
  assert.equal(physicalClickFired,true,"Native pointer click must dispatch a click event; programmatic click is diagnostic only: "+JSON.stringify(openState));
  assert.match(await page.locator("#lessonReaderContent").innerText(),/[ぁ-んァ-ン一-龯]/,"Lesson reader should render Japanese text");

  const questionCount=await page.locator(".check-lesson-answer").count();
  assert.equal(questionCount,3,"The first Japanese lesson should expose three practice questions");
  for(let question=0;question<questionCount;question++){
    let answeredCorrectly=false;
    for(let option=0;option<3;option++){
      await page.locator(`input[name="lessonAnswer${question}"][value="${option}"]`).check({force:true});
      await page.locator(`.check-lesson-answer[data-question="${question}"]`).click({force:true});
      const feedback=(await page.locator(`#lessonAnswerFeedback${question}`).innerText()).trim();
      if(feedback.startsWith("Correct")){answeredCorrectly=true;break;}
    }
    assert.equal(answeredCorrectly,true,`Question ${question+1} should accept one of its three choices`);
  }
  await page.waitForFunction(() =>
    document.getElementById("lessonStatus")?.textContent.includes("Preview completed locally"),
    null,{timeout:10000}
  );
  assert.match(await page.locator("#lessonFinishNote").innerText(),/Preview completed · progress is not saved/);
  assert.match(await page.locator("#lessonProgressSummary").textContent(),/Preview only · progress is not saved/);
  assert.deepEqual(supabaseWrites,[],"Japanese preview must not issue Supabase write requests");
  assert.deepEqual(pageErrors,[],"Browser should not report uncaught JavaScript errors");

  console.log(JSON.stringify({
    passed:true,
    lessons:76,
    jlptCounts:expectedCounts,
    signedOutBrowse:true,
    localPracticeCompletion:true,
    supabaseWrites:supabaseWrites.length,
    uncaughtErrors:pageErrors.length
  },null,2));
} finally {
  await browser.close();
}
