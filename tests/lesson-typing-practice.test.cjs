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
