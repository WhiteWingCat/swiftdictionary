import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {validateJapaneseDailyLearning} from "../scripts/japanese/validate-japanese-daily-learning.mjs";
import {buildJapaneseDailyLearning,renderJapaneseDailyLearningAsset} from "../scripts/japanese/export-japanese-daily-learning.mjs";

const pkg=JSON.parse(fs.readFileSync("content/languages/ja/daily-learning/source-content.json","utf8"));
const manifest=JSON.parse(fs.readFileSync("content/languages/ja/manifest.json","utf8"));

test("Japanese Daily Learning has a complete source-only catalogue",()=>{
 const result=validateJapaneseDailyLearning(pkg);
 assert.equal(result.valid,true,JSON.stringify(result.errors,null,2));
 assert.deepEqual(result.counts,{topics:20,applications:20,questions:60,discovery:93,revisionTopics:20});
});
test("every Japanese Topic has exactly one matching Application and revision source",()=>{
 const topicIds=new Set(pkg.topics.map(x=>x.topicId));
 const appIds=pkg.applications.map(x=>x.topicId);
 assert.equal(new Set(appIds).size,appIds.length);
 assert.equal(appIds.length,topicIds.size);
 for(const id of topicIds)assert.ok(appIds.includes(id),id);
});
test("Daily Discovery preserves the server's exact 93-entry three-per-day rotation",()=>{
 assert.equal(pkg.discovery.length,93);
 assert.equal(pkg.discovery.filter((x,i)=>x.id==="ja-discovery-"+String(i+1).padStart(3,"0")).length,93);
 assert.equal(pkg.discovery.length%3,0);
 assert.equal(new Set(pkg.discovery.map(x=>x.word)).size,93);
});
test("all Application answer indexes point to a valid Japanese option",()=>{
 for(const app of pkg.applications)for(const [i,q] of app.questions.entries()){
  assert.ok(q.answer>=0&&q.answer<q.options.length,app.id+" question "+i);
  assert.equal(q.options.length,3);
 }
});
test("runtime exporter preserves content and builds the Japanese language package",()=>{
 const runtime=buildJapaneseDailyLearning(pkg);
 assert.equal(runtime.topics.length,20);
 assert.equal(runtime.applications.length,20);
 assert.equal(runtime.discovery.length,93);
 assert.equal(runtime.revision.topicCount,20);
 assert.equal(runtime.applications[0].questions[0].answer,pkg.applications[0].questions[0].answer);
 assert.equal(renderJapaneseDailyLearningAsset(pkg),fs.readFileSync("data/japanese-daily-learning.js","utf8"));
});
test("Japanese Daily Learning is registered but remains inactive and non-runtime",()=>{
 assert.equal(manifest.status,"inactive");
 assert.equal(manifest.capabilities.dailyLearning,false);
 assert.equal(manifest.packages.dailyLearning.runtimeEnabled,false);
 assert.equal(manifest.packages.dailyLearning.catalogueCounts.dailyTopic,20);
 assert.equal(manifest.packages.dailyLearning.catalogueCounts.dailyApplication,20);
 assert.equal(manifest.packages.dailyLearning.catalogueCounts.dailyDiscovery,93);
 assert.equal(manifest.packages.dailyLearning.catalogueCounts.dailyRevision,20);
 const loader=fs.readFileSync("js/core/content-loader.js","utf8");
 assert.ok(loader.includes("data/japanese-daily-learning.js?v=4.0.0-ja-dl1"));
 assert.ok(loader.includes('code === "ja" ? window.SWIFT_JAPANESE_DAILY_LEARNING'));
});
test("Japanese Daily Revision has a source-backed question pool for every adaptive topic",()=>{
 const runtime=fs.readFileSync("daily-learning.js","utf8");
 assert.match(runtime,/if\s*\(isJapaneseLearningCourse\(\)\)/);
 const packageRuntime=fs.readFileSync("data/japanese-daily-learning.js","utf8");
 assert.match(packageRuntime,/ja-topic-/);
 assert.match(runtime,/const id = \["revision",candidate\.topicId,source\.id,day,String\(slot \+ 1\)\]\.join\(":"\)/);
});

test("Japanese Daily Revision uses the active Japanese application catalogue and keeps its source ID approved",()=>{
  const source=fs.readFileSync("daily-learning.js","utf8");
  const start=source.indexOf("function chooseContent");
  const end=source.indexOf("function resolveSessionContent",start);
  const chooser=source.slice(start,end);
  const revision=source.slice(source.indexOf("function makeRevisionContent"),source.indexOf("function revisionCandidates"));
  assert.match(chooser,/const applicationPool = dailyApplicationPool\(\)/);
  assert.match(chooser,/const topicPool = applicationPool\.filter\(item => item\.topicId === candidate\.topicId\)/);
  assert.match(revision,/if\(isJapaneseLearningCourse\(\)\)/);
  assert.match(revision,/dailyApplicationPool\(\)\.find\(item=>item\.id===sourceId && item\.topicId===topicId\)/);
  assert.match(source,/if \(\(isChineseLearningCourse\(\) \|\| isMalayLearningCourse\(\) \|\| isJapaneseLearningCourse\(\)\)/);
});

test("Japanese Daily Learning database allowlist matches the 20/20/93 source catalogue without activating the course",()=>{
 const sql=fs.readFileSync("supabase/migrations/20270101100000_u40_japanese_daily_learning_catalogue.sql","utf8");
 assert.match(sql,/language_code = any\(array\['en'::text,'zh'::text,'ms'::text,'ja'::text\]\)/);
 assert.match(sql,/p_language_code not in \('en','zh','ms','ja'\)/);
 assert.match(sql,/v_expected_pool_size:=case when p_language_code='en' then 186 else 93 end/);
 assert.match(sql,/daily_topic' and is_active\)<>20/);
 assert.match(sql,/daily_application' and is_active\)<>20/);
 assert.match(sql,/daily_discovery' and is_active[\s\S]{0,100}<>93/);
 assert.match(sql,/where code='ja' and is_active/);
 assert.doesNotMatch(sql,/update public\.languages[\s\S]{0,200}is_active=true/);
});
