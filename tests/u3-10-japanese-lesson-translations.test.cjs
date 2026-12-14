const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const read = relative => fs.readFileSync(path.resolve(__dirname,"..",relative),"utf8");
function loadLessonSources() {
  const window={};
  const sandbox={window};
  vm.runInNewContext(read("data/languages/english-lessons.js"),sandbox,{filename:"english-lessons.js"});
  vm.runInNewContext(read("data/languages/japanese-lesson-translations.js"),sandbox,{filename:"japanese-lesson-translations.js"});
  return window;
}

test("Japanese Lesson tranche covers its declared English source lessons",()=>{
  const window=loadLessonSources();
  const source=Object.values(window.SWIFT_ENGLISH_LESSONS).flat();
  const translated=window.SWIFT_LESSON_TRANSLATIONS_JA.en;
  for(const id of ["b-sentence","b-present","b-articles"]){
    const original=source.find(item=>item.id===id);
    const target=translated[id];
    assert.ok(original,id+" source lesson exists");
    assert.ok(target,id+" Japanese translation exists");
    for(const field of ["topic","title","summary","explanation","points","examples","mistakes"])
      assert.ok(target[field]!==undefined&&target[field]!==null,id+" has "+field);
    assert.equal(target.practices?.length,original.practices?.length,id+" preserves practice count");
    target.practices.forEach((practice,index)=>{
      assert.equal(practice.options.length,original.practices[index].options.length,id+" preserves option count "+index);
      assert.equal(practice.answer,original.practices[index].answer,id+" preserves answer index "+index);
      assert.match(practice.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" practice prompt is Japanese");
    });
    assert.match(target.title,/[ぁ-ゖァ-ヺ一-龯]/u,id+" title is Japanese");
    assert.match(target.explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation is Japanese");
  }
});

test("Japanese Lesson translations are explicitly routed for all three existing courses",()=>{
  const loader=read("js/core/content-loader.js");
  const lessons=read("lessons.js");
  for(const pair of ["en|ja","zh|ja","ms|ja"])assert.match(loader,new RegExp(pair.replace("|","\\|")));
  assert.match(loader,/SWIFT_LESSON_TRANSLATIONS_JA\?\.en/);
  assert.match(loader,/SWIFT_LESSON_TRANSLATIONS_JA\?\.zh/);
  assert.match(loader,/SWIFT_LESSON_TRANSLATIONS_JA\?\.ms/);
  assert.match(lessons,/function lessonJaRecord\(x\)/);
  assert.match(lessons,/translationLanguage==="ja"\\s*\\?\\s*lessonJaRecord\\(x\\)/);
});
