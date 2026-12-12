import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

test("U3.6 English Daily Learning tranche 03 adds complete translated content", () => {
  const context={window:{SWIFT_DAILY_LEARNING_CONTENT:{en:{topics:[],applications:[],discovery:[]}}}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("data/english-daily-learning-u3-6-tranche-03.js","utf8"),context);
  const en=context.window.SWIFT_DAILY_LEARNING_CONTENT.en;
  assert.equal(en.topics.length,10);
  assert.equal(en.applications.length,10);
  assert.equal(en.discovery.length,20);
  for(const key of ["topics","applications","discovery"]){const ids=en[key].map(x=>x.id);assert.equal(new Set(ids).size,ids.length,key+" IDs unique");}
  for(const x of en.topics)assert.ok(x.topicId&&x.titleZh&&x.titleMs&&x.bodyZh&&x.bodyMs&&x.exampleZh&&x.exampleMs,x.id+" topic translations");
  for(const x of en.applications){assert.ok(x.titleZh&&x.titleMs&&x.questions.length>=2,x.id+" application translations");for(const q of x.questions){assert.ok(q.options.length===3&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length,x.id+" answer key");assert.ok(q.qZh&&q.qMs&&q.explanationZh&&q.explanationMs,x.id+" question translations");}}
  for(const x of en.discovery)assert.ok(x.definitionZh&&x.definitionMs&&x.bodyZh&&x.bodyMs&&x.tipZh&&x.tipMs&&x.exampleZh&&x.exampleMs&&x.partZh&&x.partMs,x.word+" Discovery translations");
});
