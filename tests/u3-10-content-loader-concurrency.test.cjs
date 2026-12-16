const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const source=fs.readFileSync("js/core/content-loader.js","utf8");
const tick=()=>new Promise(resolve=>setImmediate(resolve));

function createHarness(languageCode="en"){
 const scripts=[];
 const packages=[];
 const window={
  SWIFT_LANGUAGE_REGISTRY:{
   normaliseCode:value=>String(value||"").trim().toLowerCase(),
   get:code=>code===languageCode?{code,status:"active"}:null,
   assertSupported(code){if(code!==languageCode)throw new RangeError("unsupported");}
  },
  SWIFT_CONTENT_PACKAGES:{mergePackage(input){packages.push(input);return input;}},
  dispatchEvent(){}
 };
 const document={
  head:{appendChild(script){scripts.push(script);}},
  createElement(){return {dataset:{},remove(){this.removed=true;}};}
 };
 class CustomEvent{constructor(type,init={}){this.type=type;this.detail=init.detail;}}
 vm.runInNewContext(source,{window,document,CustomEvent});
 return {window,scripts,packages};
}

test("English Dictionary fetches independent assets concurrently while preserving script order",async()=>{
 const h=createHarness();
 const pending=h.window.SwiftDictionaryContentLoader.ensure("en","dictionary","en");
 await tick();
 assert.equal(h.scripts.length,1,"the base dictionary remains the first dependency");
 assert.equal(h.scripts[0].src,"data/languages/english-dictionary.js?v=3.0.1");
 h.scripts[0].onload();
 await tick();
 assert.equal(h.scripts.length,4,"only the first three independent assets should be in flight");
 assert.equal(h.scripts[1].src,"data/english-expansion.js?v=2.9.0-u2");
 assert.ok(h.scripts.slice(1).every(script=>script.async===false),
  "dynamic scripts must retain ordered execution while downloading concurrently");
 assert.equal(h.packages.length,0,"the package must not merge before all assets finish");
 let cursor=1;
 while(h.packages.length===0){
  await tick();
  if(h.packages.length>0) break;
  const batch=h.scripts.slice(cursor);
  assert.ok(batch.length>0,"the next bounded batch should be appended after the prior batch completes");
  assert.ok(batch.length<=3,"no more than three independent assets may be in flight");
  assert.ok(batch.every(script=>script.async===false),"every batch must preserve ordered script execution");
  for(const script of batch.reverse()) script.onload();
  cursor+=batch.length;
 }
 assert.equal(h.packages.length,1,"the package merges after every data asset has loaded");
 const categoryFilter=h.scripts.at(-1);
 assert.equal(categoryFilter.src,"english-category-filters.js?v=2.9.0-p3");
 categoryFilter.onload();
 await pending;
 assert.equal(h.packages[0].languageCode,"en");
});

test("supplemental Dictionary assets are loaded only for declared directed pairs",async()=>{
 const h=createHarness("zh");
 const pending=h.window.SwiftDictionaryContentLoader.ensure("zh","dictionary","ms");
 let cursor=0;
 let idle=0;
 while(idle<5){
  await tick();
  if(cursor<h.scripts.length){
   const script=h.scripts[cursor++];
   script.onload();
   idle=0;
  }else idle++;
 }
 await pending;
 const sources=h.scripts.map(script=>script.src);
 assert.ok(sources.includes("data/languages/malay-dictionary-translations-zh.js?v=3.2.0-p2"));
 assert.ok(sources.includes("data/languages/malay-dictionary-manual-overrides.js?v=3.0.0-ms2"));
 assert.ok(!sources.some(src=>src.includes("english-u3-6-malay-translations")));
 assert.ok(!sources.some(src=>src.includes("translations-ja")));
});
