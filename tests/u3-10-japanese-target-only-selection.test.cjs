const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const html=fs.readFileSync(path.resolve(__dirname,"../index.html"),"utf8");
const registrySource=fs.readFileSync(path.resolve(__dirname,"../js/core/language-registry.js"),"utf8");

function optionValues(id){
  const match=html.match(new RegExp('<select id="'+id+'"[^>]*>([\\s\\S]*?)</select>'));
  assert.ok(match,"selector exists: "+id);
  return [...match[1].matchAll(/<option value="([^"]+)"/g)].map(item=>item[1]);
}

test("Japanese is offered in translation selectors but never in learning-course selectors",()=>{
  assert.deepEqual(optionValues("courseSelect"),["en","zh","ms"]);
  assert.deepEqual(optionValues("preferenceLearning"),["en","zh","ms"]);
  assert.deepEqual(optionValues("translationSelect"),["en","zh","ms","ja"]);
  assert.deepEqual(optionValues("preferenceTranslation"),["en","zh","ms","ja"]);
});

test("the main app accepts Japanese only through the translation-target capability",()=>{
  assert.match(html,/activeTranslationLanguage = code => activeLanguage\(code\) \|\| window\.SWIFT_LANGUAGE_REGISTRY\?\.supports\(code,"translationTarget"\) === true/);
  assert.match(html,/activeTranslationLanguage\(storedCoursePreferences\.translation_language\)/);
  assert.match(html,/activeTranslationLanguage\(prefs\.translation_language\)/);
  assert.match(html,/!activeLanguage\(learning\)\|\|!activeTranslationLanguage\(translation\)/);
  assert.match(registrySource,/learningCourse:false, translationTarget:true/);
  assert.match(registrySource,/status:"inactive"/);
});

test("Japanese remains rejected by the learning-course loader contract",()=>{
  assert.match(registrySource,/if \(language\.status !== "active"\) throw new RangeError/);
  assert.match(registrySource,/code:"ja"[\\s\\S]*?status:"inactive"/);
});
