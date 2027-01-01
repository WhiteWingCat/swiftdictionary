import assert from "node:assert/strict";
import { chromium } from "playwright";

const target = process.env.TARGET_URL || "http://127.0.0.1:4173/?swiftJapaneseLessonsPreview=1#lessons";
const browser = await chromium.launch({ headless:true, channel:"chrome" });
const context = await browser.newContext({ viewport:{width:1440,height:1000} });
const page = await context.newPage();
const supabaseWrites = [];
const supabaseReadRpcCalls = [];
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
  const url=request.url();
  const readOnlyTranslationLookup=url.includes("/rest/v1/rpc/u311_get_published_translations");
  if(readOnlyTranslationLookup)supabaseReadRpcCalls.push({method:request.method(),url});
  else if(!["GET","HEAD","OPTIONS"].includes(request.method()))supabaseWrites.push({method:request.method(),url});
  // Abort every request so this browser smoke never touches either database.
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
  await page.waitForFunction(() => window.SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET?.en && window.SWIFT_JAPANESE_LESSON_CARD_TRANSLATIONS_BY_TARGET?.ms, null, {timeout:30000});
  await page.locator("#translationSelect").selectOption("ms");
  await page.waitForFunction(()=>window.SWIFT_ACTIVE_TRANSLATION==="ms",null,{timeout:10000});
  for(const target of ["en","zh","ms"]){
    await page.locator("#translationSelect").selectOption(target);
    await page.waitForFunction(code=>window.SWIFT_ACTIVE_TRANSLATION===code,target,{timeout:10000});
    const expected=target==="en"?"Give advice with ほうがいい":target==="zh"?"用「ほうがいい」委婉地提出建议":"Memberi nasihat dengan ほうがいい";
    try{
      await page.waitForFunction(({id,text})=>{
        const card=document.querySelector('#lessonCards .lesson-card[data-lesson-id="'+id+'"]');
        return card?.querySelector("h3")?.textContent.includes(text);
      },{id:"ja.lesson.n4.advice",text:expected},{timeout:15000});
    }catch(error){
      const diagnostic=await page.evaluate(()=>({
        course:window.SWIFT_ACTIVE_COURSE,
        target:window.SWIFT_ACTIVE_TRANSLATION,
        selected:document.getElementById("translationSelect")?.value,
        card:document.querySelector('#lessonCards .lesson-card[data-lesson-id="ja.lesson.n4.advice"]')?.querySelector("h3")?.textContent,
        detail:window.SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET?.[window.SWIFT_ACTIVE_TRANSLATION]?.["ja.lesson.n4.advice"]?.title,
        cardTranslation:window.SWIFT_JAPANESE_LESSON_CARD_TRANSLATIONS_BY_TARGET?.[window.SWIFT_ACTIVE_TRANSLATION]?.["ja.lesson.n4.advice"]?.title
      }));
      throw new Error("Japanese card translation did not render: "+JSON.stringify(diagnostic)+"; "+error.message);
    }
  }
  await page.locator("#translationSelect").selectOption("en");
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

  await dismissReleaseNotes();
  await dismissLearningIntro();
  const firstCard=page.locator('#lessonCards .lesson-card[data-lesson-id="ja.lesson.n4.ability"]');
  assert.equal(await firstCard.isEnabled(),true,"A Japanese preview lesson should be openable without an account");
  await firstCard.scrollIntoViewIfNeeded();
  await firstCard.click();
  await page.waitForFunction(() =>
    window.SwiftDictionaryLessons?.hasActiveLesson?.()===true &&
    !document.getElementById("lessonDetailPage").hidden &&
    !document.getElementById("lessonReader").hidden,
    null,{timeout:15000}
  );
  assert.equal(await page.locator(".lesson-start-confirm-backdrop").count(),0,"Read-only Japanese preview must not show an allowance confirmation dialog");
  const detailExpectations={
    en:{title:"Describe what you can do",example:"I can have a simple conversation in Japanese.",question:"How do you say that you can swim?"},
    zh:{title:"说明自己能够做的事情",example:"我能用日语进行简单的对话。",question:"如何表达自己会游泳？"},
    ms:{title:"Menerangkan perkara yang boleh dilakukan",example:"Saya boleh berbual ringkas dalam bahasa Jepun.",question:"Bagaimanakah hendak menyatakan bahawa anda boleh berenang?"}
  };
  for(const target of ["en","zh","ms"]){
    await page.locator("#translationSelect").selectOption(target);
    await page.waitForFunction(code=>window.SWIFT_ACTIVE_TRANSLATION===code,target,{timeout:10000});
    await page.evaluate(()=>window.SwiftDictionaryLessons?.refreshTranslation?.());
    const expected=detailExpectations[target];
    try{
      await page.waitForFunction(title=>document.getElementById("lessonDetailHeading")?.textContent.includes(title),expected.title,{timeout:15000});
    }catch(error){
      const diagnostic=await page.evaluate(()=>({
        course:window.SWIFT_ACTIVE_COURSE,
        target:window.SWIFT_ACTIVE_TRANSLATION,
        selected:document.getElementById("translationSelect")?.value,
        activeLesson:ls.active?.id,
        translated:window.SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET?.[window.SWIFT_ACTIVE_TRANSLATION]?.[ls.active?.id]?.title,
        heading:document.getElementById("lessonDetailHeading")?.textContent
      }));
      throw new Error("Japanese detail translation did not render: "+JSON.stringify(diagnostic)+"; "+error.message);
    }
    assert.ok((await page.locator(".lesson-example").first().innerText()).includes(expected.example),target+" example sentence should be translated");
    assert.ok((await page.locator(".lesson-question-title").first().innerText()).includes(expected.question),target+" practice question should be translated");
  }
  await page.locator("#translationSelect").selectOption("en");

  const questionCount=await page.locator(".check-lesson-answer").count();
  assert.equal(questionCount,3,"The first Japanese lesson should expose three practice questions");
  for(let question=0;question<questionCount;question++){
    let answeredCorrectly=false;
    const optionValues=await page.locator(`input[name="lessonAnswer${question}"]`).evaluateAll(inputs=>inputs.map(input=>input.value));
    assert.ok(optionValues.length>=3,`Question ${question+1} should have at least three choices`);
    const attempts=[];
    for(const option of optionValues){
      await page.locator(`input[name="lessonAnswer${question}"][value="${option}"]`).check({force:true});
      await page.locator(`.check-lesson-answer[data-question="${question}"]`).click({force:true});
      const feedback=((await page.locator(`#lessonAnswerFeedback${question}`).textContent())||"").trim();
      const answerState=await page.evaluate(index=>({
        passed:ls.practicePassed?.[index]===true,
        completed:document.getElementById("lessonStatus")?.textContent.includes("Preview completed locally")===true
      }),question);
      attempts.push({option,feedback,answerState});
      if(answerState.passed||answerState.completed||feedback.startsWith("Correct")||feedback.includes("正解")||feedback.includes("正确")){answeredCorrectly=true;break;}
    }
    if(!answeredCorrectly){
      const runtime=await page.evaluate(index=>{
        const id=ls.active?.id;
        const record=window.SWIFT_CONTENT_PACKAGES?.get("ja")?.lessons?.permanent?.find(item=>item.id===id);
        const source=record?.legacySource||record;
        const practice=source?.practices?.[index];
        const order=ls.practiceOptionOrders?.[id]?.[index];
        return {lessonId:id,sourceAnswer:practice?.answer,sourceOptions:practice?.options,order,mappedAnswer:order?.indexOf(practice?.answer),practicePassed:ls.practicePassed?.[index],practiceFirstTry:ls.practiceFirstTry?.[index],practiceLastChecked:ls.practiceLastChecked?.[index]};
      },question);
      assert.equal(answeredCorrectly,true,`Question ${question+1} did not accept any choice: ${JSON.stringify({attempts,runtime})}`);
    }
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
    readOnlyTranslationLookups:supabaseReadRpcCalls.length,
    uncaughtErrors:pageErrors.length
  },null,2));
} finally {
  await browser.close();
}
