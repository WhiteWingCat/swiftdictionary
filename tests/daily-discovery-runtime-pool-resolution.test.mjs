import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const runtime = readFileSync("daily-learning.js","utf8");

function createResolver(language, {packagePool=[],featurePool=[],livePool=[],rebuiltPool=[]}={}) {
  const start=runtime.indexOf("const dailyDiscoveryPool = ");
  const end=runtime.indexOf("window.SWIFT_DAILY_LEARNING_CONTENT",start);
  assert.ok(start>=0&&end>start,"Daily Discovery resolver must exist");
  const expression=runtime.slice(start,end).trim()
    .replace(/^const dailyDiscoveryPool = /,"")
    .replace(/;$/,"");
  const window={
    SWIFT_CONTENT_PACKAGES:{get:code=>code===language?{dailyLearning:{discovery:packagePool}}:null},
    SWIFT_DAILY_LEARNING_CONTENT:{[language]:{discovery:featurePool}},
    SWIFT_CHINESE_DAILY_LEARNING:{discovery:livePool},
    SWIFT_MALAY_DAILY_LEARNING:{discovery:livePool}
  };
  const resolver=vm.runInNewContext("("+expression+")",{
    snapshot:{learningLanguage:language},
    window,
    chineseDailyLearning:{discovery:[]},
    buildMalayDailyDiscoveryPool:()=>rebuiltPool
  });
  return resolver();
}

const entries=count=>Array.from({length:count},(_,i)=>({id:"entry-"+i,word:"word-"+i}));

test("Chinese Discovery resolves the live approved catalogue when the package snapshot is partial",()=>{
  const pool=createResolver("zh",{packagePool:entries(7),featurePool:[],livePool:entries(93)});
  assert.equal(pool.length,93);
});

test("Malay Discovery rebuilds from the dictionary-backed approved catalogue when the package snapshot is partial",()=>{
  const pool=createResolver("ms",{packagePool:entries(12),featurePool:entries(12),livePool:entries(12),rebuiltPool:entries(93)});
  assert.equal(pool.length,93);
});

test("A complete language package remains eligible for Discovery scheduling",()=>{
  const pool=createResolver("zh",{packagePool:entries(93),livePool:entries(93)});
  assert.equal(pool.length,93);
});
