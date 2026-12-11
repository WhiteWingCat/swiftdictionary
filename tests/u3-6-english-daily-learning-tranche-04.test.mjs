import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

test("U3.6 English Daily Learning tranche 04 completes catalogue targets", () => {
  const context={window:{SWIFT_DAILY_LEARNING_CONTENT:{en:{topics:[],applications:[],discovery:[]}}}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("data/english-daily-learning-u3-6-tranche-04.js","utf8"),context);
  const en=context.window.SWIFT_DAILY_LEARNING_CONTENT.en;
  assert.equal(en.topics.length,3);
  assert.equal(en.applications.length,0);
  assert.equal(en.discovery.length,42);
  for(const x of en.topics)assert.ok(x.topicId&&x.titleZh&&x.titleMs&&x.bodyZh&&x.bodyMs&&x.exampleZh&&x.exampleMs,x.id+" topic translations");
  for(const x of en.discovery)assert.ok(x.word&&x.phonetic&&x.definitionZh&&x.definitionMs&&x.bodyZh&&x.bodyMs&&x.tipZh&&x.tipMs&&x.exampleZh&&x.exampleMs&&x.partZh&&x.partMs,x.word+" Discovery translations");
});
