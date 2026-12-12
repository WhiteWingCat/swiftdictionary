import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const detailContext={window:{},document:{}};
vm.runInNewContext(fs.readFileSync("js/languages/english-dictionary-detail.js","utf8"),detailContext);
const detail=detailContext.window.SwiftEnglishDictionaryDetail;

test("English verb forms distinguish -ing participles from future constructions",()=>{
  assert.deepEqual(Array.from(detail.verbForms("admit"),row=>Array.from(row)),[
    ["Base form","admit"],
    ["Third-person singular","admits"],
    ["Past simple","admitted"],
    ["Past participle","admitted"],
    ["Present participle / gerund","admitting"],
    ["Present continuous construction","am/is/are admitting"],
    ["Past continuous construction","was/were admitting"],
    ["Future simple construction","will admit"],
    ["Future continuous construction","will be admitting"]
  ]);
  assert.equal(detail.verbForms("access")[4][1],"accessing");
  assert.equal(detail.verbForms("analyze")[4][1],"analyzing");
  assert.equal(detail.verbForms("go")[2][1],"went");
  assert.equal(detail.verbForms("panic")[4][1],"panicking");
  assert.equal(detail.verbForms("arc")[2][1],"arced");
  assert.equal(detail.verbForms("arc")[4][1],"arcing");
  assert.equal(detail.verbForms("panic")[2][1],"panicked");;
  assert.equal(detail.verbForms("go")[3][1],"gone");
  assert.equal(detail.verbForms("take off")[1][1],"takes off");
  assert.equal(detail.verbForms("take off")[2][1],"took off");
  assert.equal(detail.verbForms("take off")[4][1],"taking off");
  assert.equal(detail.verbForms("travel")[4][1],"traveling (US) / travelling (UK)");
  assert.equal(detail.verbForms("stop")[2][1],"stopped");
  assert.equal(detail.verbForms("stop")[4][1],"stopping");
  assert.equal(detail.verbForms("plan")[4][1],"planning");
  assert.equal(detail.verbForms("open")[4][1],"opening");
  assert.equal(detail.verbForms("panic")[2][1],"panicked");
  assert.equal(detail.verbForms("panic")[4][1],"panicking");
  assert.match(detail.verbForms("lie")[2][1],/lay.*lied/);
  assert.equal(detail.verbForms("arise")[2][1],"arose");
  assert.equal(detail.verbForms("arise")[3][1],"arisen");
  assert.equal(detail.verbForms("withdraw")[2][1],"withdrew");
  assert.equal(detail.verbForms("broadcast")[2][1],"broadcast");
  assert.equal(detail.verbForms("know")[4][1],"knowing");
  assert.equal(detail.verbForms("know").some(row=>row[0]==="Future continuous construction"),false);
  assert.equal(detail.verbForms("admit","ms"),null);
  assert.equal(detail.verbForms("admit","en","zh")[0][0],"动词原形");
  assert.equal(detail.verbForms("admit","en","ms")[0][0],"Kata dasar");
});

test("curated English word families resolve to dictionary entries or complete family detail records",()=>{
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync("data/english-word-families-u3-6.js","utf8"),context);
  const families=context.window.SWIFT_ENGLISH_WORD_FAMILIES_U36.families;
  assert.ok(families.length>=12);
  const sources=[
    "data/languages/english-dictionary.js",
    "data/english-expansion.js",
    ...Array.from({length:15},(_,i)=>`data/english-expansion-u3-6-batch-${String(i+1).padStart(2,"0")}.js`)
  ];
  const dictionaryWords=new Set();
  for(const source of sources){
    const text=fs.readFileSync(source,"utf8");
    for(const match of text.matchAll(/"word"\s*:\s*"([^"]+)"/g))dictionaryWords.add(match[1].toLowerCase());
  }
  for(const family of families){
    assert.ok(family.members.length>=2,family.id);
    const words=new Set();
    for(const member of family.members){
      const word=member.word.toLowerCase();
      assert.ok(!words.has(word),`${family.id} repeats ${word}`);
      words.add(word);
      if(member.entry){
        assert.ok(member.entry.definition,word+" definition");
        assert.ok(member.entry.definitionZh,word+" Chinese definition");
        assert.ok(member.entry.definitionMs,word+" Malay definition");
        assert.equal(member.entry.examples.length,2,word+" English examples");
        assert.equal(member.entry.examplesZh.length,2,word+" Chinese examples");
        assert.equal(member.entry.examplesMs.length,2,word+" Malay examples");
      }else{
        assert.ok(dictionaryWords.has(word),`${family.id} references missing dictionary headword ${word}`);
      }
    }
  }
  const byId=Object.fromEntries(families.map(family=>[family.id,family]));
  assert.ok(byId.fortune.members.some(member=>member.word==="unfortunate"&&member.morpheme==="un- prefix"));
  assert.ok(byId.stable.members.some(member=>member.word==="unstable"&&member.morpheme==="un- prefix"));
  assert.ok(byId.activate.members.some(member=>member.word==="deactivate"&&member.morpheme==="de- prefix"));
  assert.ok(byId.analyze.members.some(member=>member.word==="analysis"));
});
