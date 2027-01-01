const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");

const html=fs.readFileSync(path.resolve(__dirname,"../index.html"),"utf8");
const registrySource=fs.readFileSync(path.resolve(__dirname,"../js/core/language-registry.js"),"utf8");

function optionValues(id){
  const match=html.match(new RegExp('<select id="'+id+'"[^>]*>([\\s\\S]*?)</select>'));
  assert.ok(match,"selector exists: "+id);
  return [...match[1].matchAll(/<option value="([^"]+)"/g)].map(item=>item[1]);
}

function registryFor(hostname,search){
  const window={location:{hostname,search}};
  vm.runInNewContext(registrySource,{window,URLSearchParams,Map,Object,String,TypeError,RangeError});
  return window.SWIFT_LANGUAGE_REGISTRY.get("ja");
}

test("Japanese is offered in translation selectors but never in learning-course selectors",()=>{
  assert.deepEqual(optionValues("courseSelect"),["en","zh","ms"]);
  assert.deepEqual(optionValues("preferenceLearning"),["en","zh","ms"]);
  assert.deepEqual(optionValues("translationSelect"),["en","zh","ms","ja"]);
  assert.deepEqual(optionValues("preferenceTranslation"),["en","zh","ms","ja"]);
});

test("the main app accepts Japanese as a translation target and only enables the course in an explicit branch preview",()=>{
  assert.match(html,/activeTranslationLanguage = code => activeLanguage\(code\) \|\| window\.SWIFT_LANGUAGE_REGISTRY\?\.supports\(code,"translationTarget"\) === true/);
  assert.match(html,/activeTranslationLanguage\(storedCoursePreferences\.translation_language\)/);
  assert.match(html,/activeTranslationLanguage\(prefs\.translation_language\)/);
  assert.match(html,/!activeLanguage\(learning\)\|\|!activeTranslationLanguage\(translation\)/);
  assert.match(registrySource,/learningCourse:japaneseLessonsPreview, translationTarget:true/);
  assert.equal(registryFor("swiftdictionary.pages.dev","?swiftJapaneseLessonsPreview=1").status,"inactive");
  assert.equal(registryFor("u4-0-japanese-expansion.swiftdictionary.pages.dev","").status,"inactive");
  const preview=registryFor("u4-0-japanese-expansion.swiftdictionary.pages.dev","?swiftJapaneseLessonsPreview=1");
  assert.equal(preview.status,"active");
  assert.equal(preview.capabilities.learningCourse,true);
  assert.equal(preview.capabilities.lessons,true);
  assert.equal(preview.capabilities.translationTarget,true);
});

test("Japanese remains rejected by the normal learning-course loader outside the explicit preview",()=>{
  assert.match(registrySource,/if \(language\.status !== "active"\) throw new RangeError/);
  assert.match(registrySource,/code:"ja"[\s\S]*?status:japaneseLessonsPreview \? "active" : "inactive"/);
  assert.equal(registryFor("swiftdictionary.pages.dev","?swiftJapaneseLessonsPreview=1").capabilities.learningCourse,false);
});
