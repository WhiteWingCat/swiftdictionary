import test from "node:test";
import vm from "node:vm";
import assert from "node:assert/strict";
import fs from "node:fs";
import {validateJapaneseLessons} from "../scripts/japanese/validate-japanese-lessons.mjs";
import {buildJapaneseLessonsCatalogue,renderJapaneseLessonsAsset} from "../scripts/japanese/export-japanese-lessons.mjs";

const pkg=JSON.parse(fs.readFileSync("content/languages/ja/lessons/source-content.json","utf8"));
const manifest=JSON.parse(fs.readFileSync("content/languages/ja/manifest.json","utf8"));
test("Japanese lesson package has valid source-only records",()=>{
 const result=validateJapaneseLessons(pkg,{minLessons:10});
 assert.equal(result.valid,true,JSON.stringify(result.errors,null,2));
 assert.equal(result.lessonsChecked,76);
 assert.equal(result.bandCounts.N5,15);
 assert.equal(result.bandCounts.N4,15);
 assert.equal(result.bandCounts.N3,16);
 assert.equal(result.bandCounts.N2,20);
 assert.equal(result.bandCounts.N1,10);
});
test("validator rejects an invalid practice answer index",()=>{
 const copy=structuredClone(pkg);
 copy.lessons[0].practices[0].answerIndex=99;
 assert.ok(validateJapaneseLessons(copy).errors.some(x=>x.includes("answerIndex")));
});
test("validator rejects duplicate practice choices",()=>{
 const copy=structuredClone(pkg);
 copy.lessons[0].practices[0].options[1]=copy.lessons[0].practices[0].options[0];
 assert.ok(validateJapaneseLessons(copy).errors.some(x=>x.includes("duplicate choices")));
});
test("validator requires at least three practice choices",()=>{
 const copy=structuredClone(pkg);
 copy.lessons[0].practices[0].options=copy.lessons[0].practices[0].options.slice(0,2);
 copy.lessons[0].practices[0].answerIndex=0;
 assert.ok(validateJapaneseLessons(copy).errors.some(x=>x.includes("at least three choices")));
});
test("validator rejects embedded reviewer translations",()=>{
 const copy=structuredClone(pkg);
 copy.lessons[0].translation={en:"translation"};
 assert.ok(validateJapaneseLessons(copy).errors.some(x=>x.includes("must remain outside")));
});
test("validator rejects a non-kana reading",()=>{
 const copy=structuredClone(pkg);
 copy.lessons[0].examples[0].reading="ohayou";
 assert.ok(validateJapaneseLessons(copy).errors.some(x=>x.includes("must be kana")));
});

test("Japanese lesson manifest counts and activation state match source package",()=>{
 const bands=["N5","N4","N3","N2","N1"];
 const counts=Object.fromEntries(bands.map(b=>[b,pkg.lessons.filter(l=>l.jlpt.level===b).length]));
 assert.deepEqual(manifest.packages.lessons.lessonCounts,counts);
 assert.equal(manifest.packages.lessons.totalLessons,pkg.lessons.length);
 assert.equal(manifest.packages.lessons.contentVersion,pkg.contentVersion);
 assert.equal(manifest.packages.lessons.runtimeEnabled,false);
});

test("runtime exporter maps JLPT bands to existing Lessons tabs",()=>{
 const groups=buildJapaneseLessonsCatalogue(pkg);
 assert.equal(groups.beginner.length,30);
 assert.equal(groups.intermediate.length,16);
 assert.equal(groups.advanced.length,30);
 assert.equal(groups.beginner.filter(x=>x.jlpt.level==="N5").length,15);
 assert.equal(groups.beginner.filter(x=>x.jlpt.level==="N4").length,15);
 assert.equal(groups.intermediate.filter(x=>x.jlpt.level==="N3").length,16);
 assert.equal(groups.advanced.filter(x=>x.jlpt.level==="N2").length,20);
 assert.equal(groups.advanced.filter(x=>x.jlpt.level==="N1").length,10);
});
test("runtime exporter preserves Japanese readings and adapts practice answer fields",()=>{
 const groups=buildJapaneseLessonsCatalogue(pkg);
 const lesson=groups.beginner.find(x=>x.id==="ja.lesson.n5.greetings");
 assert.ok(lesson);
 assert.equal(lesson.examples[0].phrase,"おはようございます。");
 assert.equal(lesson.examples[0].reading,"おはようございます。");
 assert.equal(typeof lesson.examples[0].pronunciation,"string");
 assert.equal(typeof lesson.practices[0].q,"string");
 assert.ok(Array.isArray(lesson.practices[0].options));
 assert.equal(Number.isInteger(lesson.practices[0].answer),true);
 assert.equal(lesson.revision,1);
 assert.equal(lesson.sourceMetadata.languageCode,"ja");
});
test("generated Japanese Lessons runtime asset matches the canonical source package",()=>{
 const actual=fs.readFileSync("data/japanese-lessons-u4.0.js","utf8");
 assert.equal(actual,renderJapaneseLessonsAsset(pkg),"Regenerate the runtime asset after changing Japanese lesson source content.");
});

test("Japanese runtime asset is wired with Production activation disabled",()=>{
 const loader=fs.readFileSync("js/core/content-loader.js","utf8");
 const runtime=fs.readFileSync("lessons.js","utf8");
 const registry=fs.readFileSync("js/core/language-registry.js","utf8");
 const html=fs.readFileSync("index.html","utf8");
 assert.ok(html.includes('id="lessonJlptFilter"'));
 assert.ok(runtime.includes("const availableLevels=jlptOrder.filter"));
 assert.ok(runtime.includes("item.jlpt?.level===ls.jlptLevel"));
 const featureLoader=fs.readFileSync("js/core/feature-loader.js","utf8");
 assert.ok(featureLoader.includes("lessons.js?v=4.0.0-ja-preview2"));
 assert.ok(featureLoader.includes("lessons-ui.css?v=4.0.0-ja1"));
 assert.ok(html.includes("js/core/content-loader.js?v=4.0.0-ja3"));
 assert.ok(html.includes("js/core/feature-loader.js?v=4.0.0-ja-preview2"));
 assert.ok(loader.includes("data/japanese-lessons-u4.0.js?v=4.0.0-ja1"));
 assert.ok(loader.includes("data/japanese-lessons-u4.0-translations.js?v=4.0.0-ja-outbound2"));
 assert.equal((loader.match(/japanese-lessons-outbound-translations\.js/g)||[]).length,1,"Legacy Japanese outbound translations must not load a second time after the merged runtime overlay.");
 assert.equal(manifest.packages.lessons.runtimeAsset,"data/japanese-lessons-u4.0.js");
 assert.equal(manifest.packages.lessons.runtimeEnabled,false);
 assert.ok(loader.includes('code === "ja" ? window.SWIFT_JAPANESE_LESSONS'));
 assert.ok(runtime.includes('course==="ja"&&value&&typeof value==="object"&&typeof value.phrase==="string"'));
 assert.ok(runtime.includes('return x.examples.map((example,index)=>'));
 assert.ok(registry.includes('learningCourse:japaneseLessonsPreview, translationTarget:true'));
 assert.ok(registry.includes('lessons:japaneseLessonsPreview, dailyLearning:false, quiz:false, flashcards:false'));
});

test("Japanese source lessons preserve the corrected grammar distinctions",()=>{
 const self=pkg.lessons.find(x=>x.id==="ja.lesson.n5.self-introduction");
 const plans=pkg.lessons.find(x=>x.id==="ja.lesson.n5.plans");
 const causative=pkg.lessons.find(x=>x.id==="ja.lesson.n3.causative");
 const honorific=pkg.lessons.find(x=>x.id==="ja.lesson.n3.honorifics");
 const result=pkg.lessons.find(x=>x.id==="ja.lesson.n3.purpose-result");
 const ue=pkg.lessons.find(x=>x.id==="ja.lesson.n2.in-doing");
 const itaru=pkg.lessons.find(x=>x.id==="ja.lesson.n1.to-the-point");
 assert.ok(self.points.some(x=>x.includes("わたしは田中です")));
 assert.ok(!self.points.some(x=>x==="「わたしは名前です」は名前を伝える基本の形です。"));
 assert.ok(self.practices[1].options.includes("マレーシア出身です。"));
 assert.ok(plans.title.includes("つもりです")&&plans.title.includes("予定です"));
 assert.ok(plans.explanation.includes("動詞の辞書形に「つもりです」"));
 assert.ok(!plans.summary.includes("たいです"));
 assert.ok(causative.explanation.includes("他動詞では「に」")&&causative.explanation.includes("自動詞では「を」"));
 assert.ok(honorific.explanation.includes("謙譲語I"));
 assert.equal(result.topic,"原因・結果");
 assert.ok(ue.examples[2].phrase.includes("仕事のうえで"));
 assert.ok(!ue.examples[2].phrase.includes("費用のうえで"));
 assert.ok(itaru.explanation.includes("動詞の辞書形＋「に至る」"));
});

test("Japanese preview activation is blocked on Production and opt-in on branch previews",()=>{
 const source=fs.readFileSync("js/core/language-registry.js","utf8");
 const snapshot=(hostname,search)=>{
  const window={location:{hostname,search}};
  vm.runInNewContext(source,{window,URLSearchParams,Map,Object,String,TypeError,RangeError});
  return window.SWIFT_LANGUAGE_REGISTRY.get("ja");
 };
 const production=snapshot("swiftdictionary.pages.dev","?swiftJapaneseLessonsPreview=1");
 const branchWithoutOptIn=snapshot("u4-0-japanese-expansion.swiftdictionary.pages.dev","");
 const preview=snapshot("u4-0-japanese-expansion.swiftdictionary.pages.dev","?swiftJapaneseLessonsPreview=1");
 assert.equal(production.status,"inactive");
 assert.equal(production.capabilities.lessons,false);
 assert.equal(branchWithoutOptIn.status,"inactive");
 assert.equal(preview.status,"active");
 assert.equal(preview.capabilities.learningCourse,true);
 assert.equal(preview.capabilities.lessons,true);
 assert.equal(preview.capabilities.dictionary,false);
 assert.equal(preview.capabilities.dailyLearning,false);
 assert.equal(preview.capabilities.quiz,false);
 assert.equal(manifest.packages.lessons.stagingPreview.mode,"read-only");
 assert.equal(manifest.packages.lessons.stagingPreview.accountProgressWrites,false);
 assert.equal(manifest.packages.lessons.stagingPreview.translationsIncluded,true);
 assert.deepEqual(manifest.packages.lessons.stagingPreview.translationTargetsPartial,[]);
 assert.deepEqual(manifest.packages.lessons.stagingPreview.translationTargetsPending,[]);
 assert.deepEqual(manifest.packages.lessons.stagingPreview.translationTargetsPending,["en","zh","ms"]);
});

test("Japanese preview bypasses allowance confirmation only for its read-only course",()=>{
 const confirmation=fs.readFileSync("permanent-lesson-confirmation.js","utf8");
 assert.match(confirmation,/window\.SWIFT_JAPANESE_LESSONS_PREVIEW === true && window\.SWIFT_ACTIVE_COURSE === "ja"\) return;/);
 assert.match(confirmation,/event\.stopImmediatePropagation\(\);\s*showDialog\(button\);/);
 const featureLoader=fs.readFileSync("js/core/feature-loader.js","utf8");
 const build=fs.readFileSync("build.sh","utf8");
 assert.match(featureLoader,/permanent-lesson-confirmation\.js\?v=2\.8\.0-r5/);
 assert.match(build,/permanent-lesson-confirmation\[\.\]js\).*2\.8\.0-r5/);
});
test("Japanese Lessons preview is explicit, non-production and read-only",()=>{
 const registry=fs.readFileSync("js/core/language-registry.js","utf8");
 const runtime=fs.readFileSync("lessons.js","utf8");
 const html=fs.readFileSync("index.html","utf8");
 assert.ok(registry.includes('host.endsWith(".swiftdictionary.pages.dev") && host !== "swiftdictionary.pages.dev"'));
 assert.ok(registry.includes('get("swiftJapaneseLessonsPreview") === "1"'));
 assert.ok(registry.includes('status:japaneseLessonsPreview ? "active" : "inactive"'));
 assert.ok(registry.includes('lessons:japaneseLessonsPreview'));
 assert.ok(html.includes("日本語 · Lessons preview"));
 assert.ok(html.includes('e.target.value==="ja"&&window.SWIFT_JAPANESE_LESSONS_PREVIEW===true'));
 assert.ok(html.includes('["dictionary","quiz","flashcards"].includes(page)'));
 assert.ok(html.includes('quizEl("lessonsSignedOut").hidden=lessonsSignedIn||japaneseLessonsPreview'));
 assert.ok(html.includes('quizEl("lessonLibrary").hidden=!lessonsSignedIn&&!japaneseLessonsPreview'));
 assert.ok(html.includes('page === "lessonDetail" && !currentUser && !japaneseLessonsPreview'));
 assert.ok(html.includes('if(!(window.SWIFT_JAPANESE_LESSONS_PREVIEW===true&&course==="ja"))lessonLoads.push'));
 assert.ok(runtime.includes('if(dailyLearningSection)dailyLearningSection.hidden=isJapaneseLessonsPreview();'));
 assert.ok(runtime.includes('const isJapaneseLessonsPreview=()=>course==="ja"'));
 assert.ok(runtime.includes("if(isJapaneseLessonsPreview()||!currentUser||!supabaseClient){ls.progress=[];return;}"));
 assert.ok(runtime.includes('if(isJapaneseLessonsPreview()){\n        p.status="completed";'));
 assert.ok(runtime.includes("if(isJapaneseLessonsPreview()||ls.completing)return;"));
});
