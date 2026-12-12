import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

test("U3.6 English Daily Learning tranche 02 adds translated and valid content", () => {
  const context = { window: { SWIFT_DAILY_LEARNING_CONTENT: {
    en: { topics:[], applications:[], discovery:[] }
  }}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("data/english-daily-learning-u3-6-tranche-02.js","utf8"),context);
  const en=context.window.SWIFT_DAILY_LEARNING_CONTENT.en;
  assert.equal(en.topics.length,10);
  assert.equal(en.applications.length,10);
  assert.equal(en.discovery.length,21);
  for(const key of ["topics","applications","discovery"]){
    const ids=en[key].map(x=>x.id);
    assert.equal(new Set(ids).size,ids.length,key+" IDs must be unique");
  }
  for(const item of en.topics){
    assert.ok(item.id && item.topicId && item.title && item.titleZh && item.titleMs);
    assert.ok(item.body && item.bodyZh && item.bodyMs && item.exampleZh && item.exampleMs);
  }
  for(const item of en.applications){
    assert.ok(item.id && item.topicId && item.title && item.titleZh && item.titleMs);
    assert.ok(item.questions.length>=2);
    for(const q of item.questions){
      assert.ok(q.q && q.options.length===3);
      assert.ok(Number.isInteger(q.answer) && q.answer>=0 && q.answer<q.options.length);
      assert.ok(q.explanation && q.qZh && q.qMs && q.explanationZh && q.explanationMs);
    }
  }
  for(const item of en.discovery){
    assert.ok(item.word && item.part && item.phonetic && item.definition && item.definitionZh && item.definitionMs);
    assert.ok(item.body && item.bodyZh && item.bodyMs && item.examples.length>=2);
    assert.ok(item.tip && item.tipZh && item.tipMs && item.exampleZh && item.exampleMs && item.partZh && item.partMs);
  }
});
