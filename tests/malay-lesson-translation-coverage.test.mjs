import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function load(path){
 const context={window:{}};
 vm.runInNewContext(fs.readFileSync(path,"utf8"),context);
 return context.window;
}

test("Every English and Simplified Chinese permanent lesson has a Malay title, summary and explanation",()=>{
 const english=load("data/languages/english-lessons.js").SWIFT_ENGLISH_LESSONS;
 const chinese=load("data/chinese-lessons.js").SWIFT_CHINESE_LESSONS;
 const translations=load("data/languages/malay-lesson-translations.js").SWIFT_LESSON_TRANSLATIONS_MS;
 for(const [language,source] of [["en",english],["zh",chinese]]){
  for(const lessons of Object.values(source)){
   for(const lesson of lessons){
    const translated=translations[language]?.[lesson.id];
    assert.ok(translated,language+":"+lesson.id+" is missing a Malay translation record");
    for(const field of ["topic","title","summary","explanation"]){
     assert.ok(translated[field],language+":"+lesson.id+"."+field+" is missing");
     assert.equal(typeof translated[field],"string",language+":"+lesson.id+"."+field+" must be a string");
     assert.doesNotMatch(translated[field],/\b(?:aku|bisa|kantor|nggak|enggak|banget|apotek|kalimat|bis|bahasan|wournia|ana)\b/i,language+":"+lesson.id+"."+field+" contains an Indonesian-only lexical form");
    }
   }
  }
 }
});

test("Lesson renderer selects Malay translations for English and Chinese learning courses",()=>{
 const lessons=fs.readFileSync("lessons.js","utf8");
 assert.match(lessons,/const lessonMs=\(\)=>window\.SWIFT_LESSON_TRANSLATIONS_MS/);
 assert.match(lessons,/if\(isChineseCourse\(\)&&ms&&ms\[key\]!==undefined\)return ms\[key\]/);
 assert.match(lessons,/function lessonTopicText\(x\)/);
 assert.match(lessons,/lessonMsTextLookup\.get\(value\.zh\)/);
});


test("Malay Lesson and support assets use refreshed cache revisions",()=>{
 const loader=fs.readFileSync("js/core/content-loader.js","utf8");
 assert.match(loader,/malay-lesson-translations\.js\?v=3\.0\.0-ms2/);
 assert.match(loader,/malay-learning-support-lessons\.js\?v=3\.2\.0-p2/);
 assert.match(loader,/malay-learning-support-quiz\.js\?v=3\.2\.0-p2/);
 assert.match(loader,/malay-learning-support-flashcards\.js\?v=3\.2\.0-p2/);
 assert.match(loader,/malay-learning-support-overrides\.js\?v=3\.0\.0-ms6/);
});
