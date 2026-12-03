const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("lesson-typing-practice.js", "utf8");
const context = { window:{} };
vm.runInNewContext(source, context, { filename:"lesson-typing-practice.js" });
const typing = context.window.SwiftLessonTyping;

test("normalises NFC and whitespace without compatibility folding", () => {
  assert.equal(typing.normalizeAnswer("  cafe\u0301   latte  ","en").value, "café latte");
  assert.equal(typing.normalizeAnswer("ＡＢＣ","en").value, "ａｂｃ");
  assert.equal(typing.normalizeAnswer(" 你好  ","zh").value, "你好");
});

test("uses Unicode default case folding for English and Malay but keeps Chinese case-sensitive", () => {
  assert.equal(typing.normalizeAnswer("Straße","en").value, "strasse");
  assert.equal(typing.normalizeAnswer("ẞ","ms").value, "ss");
  assert.equal(typing.normalizeAnswer("ΟΣ","en").value, "οσ");
  assert.equal(typing.normalizeAnswer("ΟΣ","zh").value, "ΟΣ");
  assert.equal(typing.normalizeAnswer("MALAYSIA","ms").value, "malaysia");
});

test("rejects non-string, empty and overlength answers by Unicode code points", () => {
  assert.equal(typing.normalizeAnswer(42,"en").valid, false);
  assert.equal(typing.normalizeAnswer("   ","en").reason, "empty");
  assert.equal(typing.normalizeAnswer("😀".repeat(129),"en").reason, "too-long");
  assert.equal(typing.normalizeAnswer("😀".repeat(128),"en").valid, true);
});

test("matches only the canonical answer and curated alternatives", () => {
  assert.equal(typing.evaluate("colour","color",["colour"],"en").correct, true);
  assert.equal(typing.evaluate("colors","color",["colour"],"en").correct, false);
  assert.equal(typing.evaluate("red apple","apple",[],"en").correct, false);
  assert.equal(typing.evaluate("  好  ","好",[],"zh").correct, true);
});

test("validates one blank and rejects duplicate alternatives after normalisation", () => {
  const valid = {id:"en-b-001",language:"en",prompt:"She {{blank}} every day.",answer:"walks",acceptedAnswers:["goes walking"],hint:"Third-person singular.",provenance:"U3.1 authored source",reviewStatus:"approved"};
  assert.equal(typing.validateItem(valid,"en"), true);
  assert.equal(typing.validateItem({...valid,prompt:"{{blank}} and {{blank}}"}, "en"), false);
  assert.equal(typing.validateItem({...valid,acceptedAnswers:["WALKS"]}, "en"), false);
  assert.equal(typing.validateItem({...valid,reviewStatus:"draft"}, "en"), false);
});

test("enables typed practice only after 10 approved items across 3 lesson units", () => {
  const lessons = Array.from({length:3},(_,index)=>({
    id:"lesson-"+index,
    typedPractices:Array.from({length:index===0?4:3},(_,n)=>({
      id:"en-"+index+"-"+n,language:"en",prompt:"I {{blank}} now.",answer:"learn",
      provenance:"authored",reviewStatus:"approved"
    }))
  }));
  assert.deepEqual({...typing.readiness(lessons,"en")},{ready:true,count:10,lessonCount:3,reason:null});
  assert.equal(typing.readiness(lessons.slice(0,2),"en").ready,false);
  assert.equal(typing.readiness(lessons,"zh").ready,false);
});

test("rejects a duplicate typed-question ID across lesson units", () => {
  const item = {id:"en-shared-001",language:"en",prompt:"A {{blank}} day.",answer:"sunny",provenance:"authored",reviewStatus:"approved"};
  const lessons = [
    {id:"lesson-a",typedPractices:[item]},
    {id:"lesson-b",typedPractices:[{...item}]},
    {id:"lesson-c",typedPractices:Array.from({length:8},(_,i)=>({...item,id:"en-unique-"+i}))}
  ];
  const result = typing.readiness(lessons,"en");
  assert.equal(result.ready,false);
  assert.equal(result.reason,"duplicate-question-id");
});

test("Lesson renderer wires the typed mode behind the language readiness gate", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const loader = fs.readFileSync("js/core/feature-loader.js", "utf8");
  const contentLoader = fs.readFileSync("js/core/content-loader.js", "utf8");
  const lessons = fs.readFileSync("lessons.js", "utf8");
  const css = fs.readFileSync("lessons-ui.css", "utf8");
  const build = fs.readFileSync("build.sh", "utf8");
  assert.ok(loader.indexOf("lesson-typing-practice.js?v=") < loader.indexOf("lessons.js?v="), "typing matcher must load before the lazy Lessons runtime");
  assert.ok(lessons.includes("function lessonTypedPractice(x)"));
  assert.ok(lessons.includes("typing.readiness(allLessonsForTypedReadiness(),course)"));
  assert.ok(lessons.includes('class="lesson-typed-answer"'));
  assert.ok(lessons.includes("check-lesson-typed-answer"));
  assert.ok(lessons.includes('lessonTypedText(q,"prompt").split("{{blank}}")'));
  assert.ok(contentLoader.includes("data/typing/lesson-typed-translations.js?v="));
  assert.ok(!html.includes("data/typing/lesson-typed-translations.js"), "typing translations must remain lazy-loaded outside the initial shell");
  assert.ok(lessons.includes("function lessonTypedText(q,field)"));
  assert.ok(lessons.includes("lessonRenderText(hintText)"));
  assert.ok(lessons.includes('questionCount=practice.length+typedPractice.length'));
  assert.ok(lessons.includes('p_question_count:questionCount'));
  assert.ok(css.includes(".lesson-typed-answer:focus-visible"));
  assert.ok(css.includes(".lesson-typed-hint"));
  assert.ok(css.includes("prefers-reduced-motion:reduce"));
  assert.ok(loader.includes('lesson-typing-practice.js?v=3.1.0-p4'));
});

test("permanent Lesson typing reveals the answer after three failed checks", () => {
  const lessons=fs.readFileSync("lessons.js","utf8");
  assert.ok(lessons.includes("typedFailedAttempts"));
  assert.ok(lessons.includes("ls.typedFailedAttempts[i]>=3"));
  assert.ok(lessons.includes("Correct answer: "));
  assert.ok(lessons.includes("正确答案是："));
});
test("Lesson typing prompts use distinct contextual examples", () => {
  const content=fs.readFileSync("data/typing/lesson-typed-practices.js","utf8");
  assert.ok(content.includes("Before bed, Isabella borrows a story {{blank}}"));
  assert.ok(content.includes("主持人介绍两位新同事认识时"));
  assert.ok(content.includes("Apabila tiba di pejabat pada awal hari"));
});


test("Chinese Lessons and Quiz descriptions recommend a Chinese keyboard", () => {
  const lessons=fs.readFileSync("lessons.js","utf8");
  const quiz=fs.readFileSync("quiz.js","utf8");
  assert.ok(lessons.includes("通过讲解、例句和练习学习中文。建议使用中文键盘。"));
  assert.ok(lessons.includes("Build Chinese skills through guided explanations, examples and practice. A Chinese keyboard is recommended."));
  assert.ok(quiz.includes("通过不同主题的问题练习中文。建议使用中文键盘。"));
  assert.ok(quiz.includes("Practise Chinese with mixed-topic questions. A Chinese keyboard is recommended."));
});


test("Chinese multi-character typing questions require complete expressions", () => {
  const content=fs.readFileSync("data/typing/lesson-typed-practices.js","utf8");
  assert.ok(content.includes('日历上，一年有{{blank}}。","十二个月"'));
  assert.ok(content.includes('星期一的下一天是{{blank}}。","星期二"'));
  assert.ok(!content.includes('一年有十{{blank}}个月'));
  assert.ok(!content.includes('星期{{blank}}。","二"'));
});


test("accepts complete multi-character Chinese expressions instead of partial single characters",()=>{
  assert.equal(typing.evaluate("十二个月","十二个月",[],"zh").correct,true);
  assert.equal(typing.evaluate("星期二","星期二",[],"zh").correct,true);
  assert.equal(typing.evaluate("二","十二个月",[],"zh").correct,false);
  assert.equal(typing.evaluate("二","星期二",[],"zh").correct,false);
});
