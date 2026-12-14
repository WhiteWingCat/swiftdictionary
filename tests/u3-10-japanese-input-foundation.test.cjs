const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("let dictionarySearchComposing = false;");
const end=html.indexOf("categoryButtons.forEach",start);
const handler=html.slice(start,end);

test("Dictionary search ignores intermediate Japanese IME composition input",()=>{
 assert.ok(start>=0,"composition-aware Dictionary input handler must exist");
 assert.ok(end>start,"composition handler must end before category filter handlers");
 const compositionStart=handler.indexOf('search.addEventListener("compositionstart"');
 const compositionEnd=handler.indexOf('search.addEventListener("compositionend"');
 const input=handler.indexOf('search.addEventListener("input"');
 assert.ok(compositionStart>=0&&compositionEnd>compositionStart&&input>compositionEnd,
  "composition lifecycle listeners must be installed before normal input filtering");
 assert.match(handler,/dictionarySearchComposing\s*\|\|\s*event\.isComposing/);
 assert.match(handler,/currentPage\s*=\s*1/);
 assert.match(handler,/updateDictionaryFilterSummary\(\)/);
});

test("IME composition renders only the committed Japanese query across browser event orders",()=>{
 const listeners=Object.create(null);
 const search={value:"",addEventListener(type,callback){listeners[type]=callback;}};
 const state={search,currentPage:8,renders:0,summaries:0};
 state.render=()=>{state.renders+=1;};
 state.updateDictionaryFilterSummary=()=>{state.summaries+=1;};
 vm.runInNewContext(handler,state);

 listeners.compositionstart();
 search.value="に";
 listeners.input({isComposing:true});
 assert.equal(state.renders,0,"intermediate IME candidates must not filter the Dictionary");
 search.value="日本語";
 listeners.compositionend();
 assert.equal(state.renders,1,"compositionend must render the committed value");
 assert.equal(state.summaries,1);
 assert.equal(state.currentPage,1);

 // Chromium/Edge may dispatch a final input after compositionend. It must not
 // cause a duplicate render for the same committed value.
 listeners.input({isComposing:false});
 assert.equal(state.renders,1,"post-composition duplicate input must be ignored");

 // Also tolerate the final input arriving before compositionend.
 listeners.compositionstart();
 search.value="日本語辞書";
 listeners.input({isComposing:false});
 assert.equal(state.renders,1,"input must remain suppressed while composition is active");
 listeners.compositionend();
 assert.equal(state.renders,2,"compositionend must commit the final value exactly once");
 assert.equal(state.summaries,2);
});

test("inactive Japanese cannot load a user-facing content package",async()=>{
 const source=fs.readFileSync("js/core/content-loader.js","utf8");
 const scripts=[];
 const window={
  SWIFT_LANGUAGE_REGISTRY:{
   normaliseCode:value=>String(value||"").trim().toLowerCase(),
   get:code=>code==="ja"?{code,status:"inactive",capabilities:{dictionary:false}}:null,
   assertSupported(code){if(code==="ja")throw new RangeError("Language is inactive or unsupported");}
  }
 };
 const document={head:{appendChild(script){scripts.push(script);}},createElement(){return {remove(){}};}};
 vm.runInNewContext(source,{window,document});
 await assert.rejects(window.SwiftDictionaryContentLoader.ensure("ja","dictionary","en"),/inactive/);
 assert.equal(scripts.length,0,"inactive Japanese must be rejected before any content asset is requested");
});
