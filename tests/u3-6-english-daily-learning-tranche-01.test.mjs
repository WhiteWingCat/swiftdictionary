import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

test("U3.6 English Daily Learning tranche 01 appends unique translated content", () => {
  const context = { window: { SWIFT_DAILY_LEARNING_CONTENT: {
    en: { topics:[{id:"existing-topic"}], applications:[{id:"existing-application"}], discovery:[{id:"existing-discovery"}] }
  }}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("data/english-daily-learning-u3-6-tranche-01.js","utf8"),context);
  const en=context.window.SWIFT_DAILY_LEARNING_CONTENT.en;
  assert.equal(en.topics.length,6);
  assert.equal(en.applications.length,6);
  assert.equal(en.discovery.length,11);
  for(const key of ["topics","applications","discovery"]){
    const ids=en[key].map(x=>x.id);
    assert.equal(new Set(ids).size,ids.length,key+" IDs must be unique");
  }
  for(const item of en.topics.slice(1)){
    assert.ok(item.title && item.titleZh && item.titleMs && item.body && item.bodyZh && item.bodyMs && item.exampleZh && item.exampleMs);
    assert.notEqual(item.titleMs,item.titleZh,item.id+" Malay title must not contain Chinese title text");
  }
  for(const item of en.applications.slice(1)){
    assert.ok(item.title && item.titleZh && item.titleMs && item.questions.length>=2);
    for(const q of item.questions){
      assert.ok(Number.isInteger(q.answer) && q.answer>=0 && q.answer<q.options.length);
      assert.ok(q.qZh && q.qMs && q.explanationZh && q.explanationMs);
    }
  }
  for(const item of en.discovery.slice(1)){
    assert.ok(item.definition && item.definitionZh && item.definitionMs && item.partZh && item.partMs);
    assert.ok(item.body && item.bodyZh && item.bodyMs);
    assert.ok(item.examples.length>=2 && item.exampleZh && item.exampleMs && item.tip && item.tipZh && item.tipMs);
    assert.notEqual(item.bodyZh,item.body,item.id+" Chinese Discovery explanation must be localized");
  }
});
