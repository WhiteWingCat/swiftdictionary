const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const helper = fs.readFileSync(path.join(root,"lesson-typing-practice.js"),"utf8");
const content = fs.readFileSync(path.join(root,"data/typing/lesson-typed-practices.js"),"utf8");
const translations = fs.readFileSync(path.join(root,"data/typing/lesson-typed-translations.js"),"utf8");

function loadPack(language, lessons) {
  const window = {
    SWIFT_ENGLISH_LESSONS: language==="en" ? lessons : undefined,
    SWIFT_CHINESE_LESSONS: language==="zh" ? lessons : undefined,
    SWIFT_MALAY_LESSONS: language==="ms" ? lessons : undefined
  };
  const context = {window};
  vm.runInNewContext(helper,context,{filename:"lesson-typing-practice.js"});
  vm.runInNewContext(content,context,{filename:"lesson-typed-practices.js"});
  vm.runInNewContext(translations,context,{filename:"lesson-typed-translations.js"});
  return {window,api:window.SwiftLessonTyping};
}

test("U3.1 Lesson typing content reaches the approved per-language readiness threshold",()=>{
  const fixtures = {
    en: {
      beginner:[
        {id:"b-sentence"},{id:"b-present"},{id:"b-articles"}
      ]
    },
    zh: {
      beginner:[
        {id:"zh-b-greetings-introductions"},
        {id:"zh-b-numbers-dates-time"},
        {id:"zh-b-pronouns-basic-sentences"}
      ]
    },
    ms: {
      beginner:[
        {id:"ms-b-greetings"},
        {id:"ms-b-personal-information"},
        {id:"ms-b-basic-sentence-order"}
      ]
    }
  };
  for(const language of ["en","zh","ms"]) {
    const {window,api}=loadPack(language,fixtures[language]);
    const rows=fixtures[language].beginner;
    const result=api.readiness(rows,language);
    assert.equal(result.ready,true,language+" readiness");
    assert.equal(result.count,language==="en"?11:10,language+" item count");
    assert.equal(result.lessonCount,3,language+" lesson-unit count");
    for(const lesson of rows) {
      assert.ok(api.approvedForLesson(lesson,language).length>=3,lesson.id);
      for(const item of lesson.typedPractices) assert.equal(api.validateItem(item,language),true,item.id);
    }
    assert.ok(window.SwiftLessonTyping);
  }
});

test("Lesson typed content uses independent language-owned prompts and exact single blanks",()=>{
  const packages = {
    en: {beginner:[{id:"b-sentence"},{id:"b-present"},{id:"b-articles"}]},
    zh: {beginner:[{id:"zh-b-greetings-introductions"},{id:"zh-b-numbers-dates-time"},{id:"zh-b-pronouns-basic-sentences"}]},
    ms: {beginner:[{id:"ms-b-greetings"},{id:"ms-b-personal-information"},{id:"ms-b-basic-sentence-order"}]}
  };
  for(const language of ["en","zh","ms"]) {
    const {api}=loadPack(language,packages[language]);
    for(const lesson of packages[language].beginner) {
      for(const item of lesson.typedPractices) {
        assert.equal((item.prompt.match(/\{\{blank\}\}/g)||[]).length,1,item.id);
        assert.equal(item.language,language,item.id);
        assert.equal(item.reviewStatus,"approved",item.id);
        assert.ok(item.promptTranslations && Object.keys(item.promptTranslations).length===2,item.id);
        assert.ok(item.hintTranslations && Object.keys(item.hintTranslations).length===2,item.id);
        assert.ok(item.provenance.includes("Original SwiftDictionary"),item.id);
        assert.equal(api.evaluate(item.answer,item.answer,item.acceptedAnswers,language).correct,true,item.id);
      }
    }
  }
});


test("typed Lesson content attaches to real language package lesson IDs",()=>{
  const window={};
  const context={window};
  for(const file of [
    "data/languages/english-lessons.js",
    "data/chinese-lessons.js",
    "data/malay-lessons.js"
  ]) vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),context,{filename:file});
  vm.runInNewContext(helper,context,{filename:"lesson-typing-practice.js"});
  vm.runInNewContext(content,context,{filename:"lesson-typed-practices.js"});
  vm.runInNewContext(translations,context,{filename:"lesson-typed-translations.js"});
  const catalogues=[
    ["en",window.SWIFT_ENGLISH_LESSONS],
    ["zh",window.SWIFT_CHINESE_LESSONS],
    ["ms",window.SWIFT_MALAY_LESSONS]
  ];
  for(const [language,pack] of catalogues) {
    const lessons=["beginner","intermediate","advanced"].flatMap(level=>pack[level]||[]);
    const result=window.SwiftLessonTyping.readiness(lessons,language);
    assert.equal(result.ready,true,language+" real package readiness");
    assert.ok(result.count>=10,language+" real package count");
    assert.ok(result.lessonCount>=3,language+" real package units");
  }
});
