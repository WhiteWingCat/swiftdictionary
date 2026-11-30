const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
global.window={};
require("../js/core/language-registry.js");
require("../js/core/content-packages.js");
const packages=window.SWIFT_CONTENT_PACKAGES;

test("content packages preserve language-owned source arrays without mutating them",()=>{
 const entries=[{word:"hello",course:"en",definition:"A greeting."}];
 const p=packages.createPackage({languageCode:"en",contentVersion:"legacy-u2.9.1",content:{dictionary:{entries}}});
 assert.equal(p.dictionary.entries.length,1);
 assert.equal(p.dictionary.entries[0].headword,"hello");
 assert.equal(p.dictionary.entries[0].languageCode,"en");
 assert.equal(p.dictionary.entries[0].senses[0].definition,"A greeting.");
 assert.equal(p.dictionary.entries[0].legacySource,entries[0]);
 assert.equal(p.languageCode,"en");
 assert.equal(entries[0].word,"hello");
});
test("Phase 3 Malay content package inherits the feature-build active status",()=>{
 const p=packages.createPackage({languageCode:"ms",contentVersion:"3.0.0-draft"});
 assert.equal(p.status,"active");
 assert.deepEqual(p.dictionary.entries,[]);
});
test("unknown language package is rejected",()=>{
 assert.throws(()=>packages.createPackage({languageCode:"xx",contentVersion:"1"}),/Unknown language/);
});

test("lesson and Daily Learning records retain source identity and difficulty metadata",()=>{
 const lesson={id:"en.lesson.basics",difficulty:"beginner",title:"Basics"};
 const daily={id:"en.daily.topic.1",title:"Daily topic"};
 const p=packages.createPackage({languageCode:"en",contentVersion:"1.0.0",content:{lessons:{permanent:[{...lesson,legacySource:lesson}]},dailyLearning:{topics:[daily]}}});
 assert.equal(p.lessons.permanent[0].difficulty,"beginner");
 assert.equal(p.lessons.permanent[0].legacySource,lesson);
 assert.equal(p.dailyLearning.topics[0].legacySource,daily);
});

test("incremental package merges reuse unchanged feature records to limit allocations",()=>{
 packages.remove("en");
 const first=packages.createPackage({
  languageCode:"en",contentVersion:"u3.2-test",
  content:{
   dictionary:{entries:[{word:"water",definition:"A clear liquid."}]},
   lessons:{permanent:[{id:"en.lesson.1",title:"Basics"}]},
   dailyLearning:{topics:[{id:"en.daily.1",title:"Daily"}]}
  }
 });
 const second=packages.mergePackage({
  languageCode:"en",contentVersion:"u3.2-test",
  content:{flashcards:{source:{type:"test"},cards:[{id:"card-1"}]}}
 });
 assert.strictEqual(second.dictionary,first.dictionary);
 assert.strictEqual(second.lessons,first.lessons);
 assert.strictEqual(second.dailyLearning,first.dailyLearning);
 assert.notStrictEqual(second.flashcards,first.flashcards);
 assert.equal(second.flashcards.cards.length,1);

 const third=packages.mergePackage({
  languageCode:"en",contentVersion:"u3.2-test",
  content:{lessons:{permanent:[{id:"en.lesson.2",title:"More"}]}}
 });
 assert.strictEqual(third.dictionary,second.dictionary);
 assert.strictEqual(third.flashcards,second.flashcards);
 assert.notStrictEqual(third.lessons,second.lessons);
 assert.equal(third.lessons.permanent[0].id,"en.lesson.2");
});

test("legacy bootstrap assigns Chinese lesson difficulty when wrapping the language package",()=>{
 const chineseLessons={
  beginner:[{id:"zh-b-001",title:"Beginner lesson"}],
  intermediate:[],
  advanced:[{id:"zh-a-001",title:"Advanced lesson"}]
 };
 const records=[];
 const window={
  SWIFT_LEGACY_CONTENT_DATA:{en:{},zh:{lessons:[]}},
  SWIFT_CHINESE_LESSONS:chineseLessons,
  SWIFT_CONTENT_PACKAGES:{
   createPackage(input){records.push(input);},
   list(){return records.map(item=>({languageCode:item.languageCode}));}
  },
  dispatchEvent(event){this.lastEvent=event;}
 };
 class CustomEvent{constructor(type,init){this.type=type;this.detail=init?.detail;}}
 vm.runInNewContext(fs.readFileSync("js/core/legacy-content-bootstrap.js","utf8"),{window,CustomEvent});
 const zh=records.find(item=>item.languageCode==="zh");
 const lessons=zh.content.lessons.permanent;
 assert.equal(lessons.length,2);
 assert.deepEqual([...lessons].map(item=>item.difficulty),["beginner","advanced"]);
 assert.equal(lessons[0].legacySource,chineseLessons.beginner[0]);
 assert.equal(lessons[1].legacySource,chineseLessons.advanced[0]);
 assert.equal(window.lastEvent.type,"swiftdictionary:content-packages-ready");
});
