import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function loadFiles(paths) {
  const context={window:{}};
  vm.createContext(context);
  for(const path of paths) vm.runInContext(fs.readFileSync(path,"utf8"),context);
  return context.window.SWIFT_MALAY_DAILY_LEARNING;
}
function loadMalayDailyLearning() {
  return loadFiles([
    "data/malay-daily-learning.js",
    "data/malay-daily-learning-u3-7-tranche-01.js",
    "data/malay-daily-learning-u3-7-tranche-02.js"
  ]);
}

const difficultyCounts=items=>items.reduce((counts,item)=>{
  counts[item.difficulty]=(counts[item.difficulty]||0)+1;
  return counts;
},{});
const duplicateValues=(items,key)=>{
  const counts=new Map();
  for(const item of items){
    const value=String(item[key]||"").normalize("NFKC").toLocaleLowerCase("ms-MY").replace(/[^a-z0-9]+/g," ").trim();
    counts.set(value,(counts.get(value)||0)+1);
  }
  return [...counts].filter(([,count])=>count>1).map(([value])=>value);
};

test("U3.7 Malay Daily Learning doubles unique topic and application pools",()=>{
  const data=loadMalayDailyLearning();
  assert.equal(data.contentVersion,"u3-ms-daily-0.6.0");
  assert.equal(data.topics.length,120);
  assert.equal(data.applications.length,120);
  assert.deepEqual(difficultyCounts(data.topics),{beginner:40,intermediate:40,advanced:40});
  assert.deepEqual(difficultyCounts(data.applications),{beginner:40,intermediate:40,advanced:40});
  for(const key of ["topics","applications"]){
    const ids=data[key].map(item=>item.id);
    assert.equal(new Set(ids).size,ids.length,key+" IDs must be unique");
    assert.deepEqual(duplicateValues(data[key],"title"),[],key+" titles must be distinct");
  }
  const newTopics=data.topics.filter(item=>item.id.startsWith("ms-topic-u37-"));
  const newApplications=data.applications.filter(item=>item.id.startsWith("ms-application-u37-"));
  assert.equal(newTopics.length,60);
  assert.equal(newApplications.length,60);
  const newTopicGroups=new Set(newTopics.map(item=>item.topicId));
  for(const item of newApplications) assert.ok(newTopicGroups.has(item.topicId),item.id+" must reference a new tranche topic group");
});

test("Malay topics and applications have complete Malay, English and Chinese content",()=>{
  const data=loadMalayDailyLearning();
  for(const item of data.topics){
    for(const key of ["id","topicId","title","titleEn","titleZh","body","en","zh","example","exampleEn","exampleZh"]){
      assert.ok(typeof item[key]==="string"&&item[key].trim(),item.id+" missing "+key);
    }
    assert.ok(["beginner","intermediate","advanced"].includes(item.difficulty),item.id+" has invalid difficulty");
  }
  for(const item of data.applications){
    for(const key of ["id","topicId","title","titleEn","titleZh","body","en","zh","example","exampleEn","exampleZh"]){
      assert.ok(typeof item[key]==="string"&&item[key].trim(),item.id+" missing "+key);
    }
    assert.ok(Array.isArray(item.questions)&&item.questions.length>0,item.id+" needs questions");
    for(const [index,question] of item.questions.entries()){
      for(const language of ["ms","en","zh"]){
        assert.ok(typeof question.q?.[language]==="string"&&question.q[language].trim(),item.id+" question "+index+" missing "+language+" prompt");
      }
      assert.equal(question.options.length,4,item.id+" question "+index+" must have four options");
      for(const [optionIndex,option] of question.options.entries()){
        for(const language of ["ms","en","zh"]){
          assert.ok(typeof option[language]==="string"&&option[language].trim(),item.id+" question "+index+" option "+optionIndex+" missing "+language);
        }
      }
      assert.ok(Number.isInteger(question.answer)&&question.answer>=0&&question.answer<4,item.id+" question "+index+" has an invalid answer index");
    }
  }
});

test("U3.7 fixes legacy Malay Daily Learning duplication, localization and catalogue alignment",()=>{
  const data=loadMalayDailyLearning();
  assert.deepEqual(duplicateValues(data.topics,"title"),[]);
  assert.deepEqual(duplicateValues(data.applications,"title"),[]);
  assert.equal(data.topics.find(item=>item.id==="ms-topic-ms-keluarga-04").title,"Panggilan ahli keluarga mengikut hubungan");
  assert.equal(data.topics.find(item=>item.id==="ms-topic-ms-makanan-04").title,"Menyatakan rasa dan tekstur makanan");
  assert.equal(data.applications.find(item=>item.id==="ms-application-plan-day-03").title,"Utamakan tugasan harian");
  assert.equal(data.topics.find(item=>item.id==="ms-topic-time-duration-02").difficulty,"beginner");

  const catalogueTopicIds={
    "ms-application-ambiguous-edit-03":"ms-ambiguous-edit",
    "ms-application-choose-clothing-03":"ms-choose-clothing",
    "ms-application-classifier-01":"ms-classifiers",
    "ms-application-compare-viewpoints-02":"ms-compare-viewpoints",
    "ms-application-comparison-03":"ms-comparison",
    "ms-application-condition-03":"ms-condition",
    "ms-application-counterargument-response-03":"ms-counterargument-response",
    "ms-application-daily-plan-02":"ms-daily-plan",
    "ms-application-data-limits-03":"ms-data-limits",
    "ms-application-describe-home-02":"ms-describe-home",
    "ms-application-edit-affixes-02":"ms-edit-affixes",
    "ms-application-evaluate-source-02":"ms-evaluate-source",
    "ms-application-food-order-02":"ms-food-order",
    "ms-application-formal-email-02":"ms-formal-email",
    "ms-application-generalisation-check-03":"ms-generalisation-check",
    "ms-application-give-directions-02":"ms-give-directions",
    "ms-application-health-habit-03":"ms-health-habit",
    "ms-application-introduce-01":"ms-personal-information",
    "ms-application-paraphrase-03":"ms-paraphrase",
    "ms-application-plan-day-03":"ms-plan-day",
    "ms-application-public-service-03":"ms-public-service",
    "ms-application-quantity-measure-03":"ms-quantity-measure",
    "ms-application-recommendation-03":"ms-recommendation",
    "ms-application-register-01":"ms-register",
    "ms-application-register-rewrite-03":"ms-register-rewrite",
    "ms-application-revise-argument-02":"ms-revise-argument",
    "ms-application-school-request-03":"ms-school-request",
    "ms-application-source-synthesis-03":"ms-source-synthesis",
    "ms-application-summarise-notice-02":"ms-summarise-notice",
    "ms-application-transition-03":"ms-transition"
  };
  for(const [id,topicId] of Object.entries(catalogueTopicIds)){
    assert.equal(data.applications.find(item=>item.id===id)?.topicId,topicId,id+" must match its approved catalogue topic_id");
  }
  for(const id of ["ms-application-introduce-01","ms-application-classifier-01","ms-application-register-01"]){
    const question=data.applications.find(item=>item.id===id).questions[0];
    assert.ok(question.q.ms&&question.q.en&&question.q.zh,id+" question must be localized");
    assert.ok(question.options.every(option=>option.ms&&option.en&&option.zh),id+" options must be localized");
  }
  const dailyPlan=data.applications.find(item=>item.id==="ms-application-daily-plan-02").questions[0];
  assert.equal(Array.from(dailyPlan.options,option=>option.en).join("|"),"After that|Even so|On the contrary|In conclusion");
});

test("both Malay Daily Learning catalogue migrations are additive and match their source tranches",()=>{
  const base=loadFiles(["data/malay-daily-learning.js"]);
  const first=loadFiles(["data/malay-daily-learning.js","data/malay-daily-learning-u3-7-tranche-01.js"]);
  const final=loadMalayDailyLearning();
  const baseTopicIds=new Set(base.topics.map(item=>item.id));
  const baseApplicationIds=new Set(base.applications.map(item=>item.id));
  const firstTopicIds=new Set(first.topics.map(item=>item.id));
  const firstApplicationIds=new Set(first.applications.map(item=>item.id));
  const tranche01=[
    ...first.topics.filter(item=>!baseTopicIds.has(item.id)).map(item=>["daily_topic",item]),
    ...first.applications.filter(item=>!baseApplicationIds.has(item.id)).map(item=>["daily_application",item])
  ];
  const tranche02=[
    ...final.topics.filter(item=>!firstTopicIds.has(item.id)).map(item=>["daily_topic",item]),
    ...final.applications.filter(item=>!firstApplicationIds.has(item.id)).map(item=>["daily_application",item])
  ];
  assert.equal(tranche01.length,60);
  assert.equal(tranche02.length,60);

  const assertMigration=(path,expected)=>{
    const migration=fs.readFileSync(path,"utf8");
    const insertSection=migration.split(/on conflict do nothing/i)[0];
    assert.equal((insertSection.match(/\('daily_(?:topic|application)'/g)||[]).length,60,path+" must insert 60 catalogue rows");
    for(const [activityType,item] of expected){
      const sqlQuote=value=>"'" + String(value).replace(/'/g,"''") + "'";
      const row="("+[activityType,item.id,item.topicId,item.difficulty].map(sqlQuote).join(", ")+", 'ms', true)";
      assert.ok(insertSection.includes(row),item.id+" catalogue row must match source metadata");
    }
    assert.match(migration,/insert into private\.learning_content_catalog/i);
    assert.match(migration,/on conflict do nothing/i);
    assert.match(migration,/v_mismatches <> 0/i);
    assert.doesNotMatch(migration,/^\s*(?:update|delete|truncate|alter)\b/im,"migration must not mutate existing catalogue or session data");
  };
  assertMigration("supabase/migrations/20261212100000_u37_malay_daily_learning_tranche_01.sql",tranche01);
  assertMigration("supabase/migrations/20261212110000_u37_malay_daily_learning_tranche_02.sql",tranche02);

  const loader=fs.readFileSync("js/core/content-loader.js","utf8");
  const baseIndex=loader.indexOf("data/malay-daily-learning.js");
  const firstIndex=loader.indexOf("data/malay-daily-learning-u3-7-tranche-01.js");
  const secondIndex=loader.indexOf("data/malay-daily-learning-u3-7-tranche-02.js");
  assert.ok(baseIndex>=0&&firstIndex>baseIndex&&secondIndex>firstIndex,"Malay Daily Learning tranches must load in order");
  assert.match(loader,/u3-ms-daily-0\.6\.0/);
});
