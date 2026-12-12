import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

test("Daily Learning runtime loads before language content batches register",async()=>{
  const events=[];
  const window={
    SWIFT_ACTIVE_COURSE:"en",
    SWIFT_ACTIVE_TRANSLATION:"ms",
    SwiftDictionaryContentLoader:{
      async ensure(language,feature,translation){
        events.push("content");
        assert.ok(window.SwiftDictionaryDailyLearning,"Daily Learning runtime must exist before content batches load");
        assert.deepEqual([language,feature,translation],["en","dailyLearning","ms"]);
      }
    }
  };
  const document={
    createElement(tag){
      return {tagName:tag,dataset:{},remove(){},rel:"",href:"",src:"",onload:null,onerror:null};
    },
    head:{
      appendChild(element){
        if(element.tagName==="link"){
          events.push("style");
          element.onload?.();
          return;
        }
        if(element.tagName==="script"){
          events.push("runtime");
          window.SwiftDictionaryDailyLearning={initialise(){}};
          element.onload?.();
        }
      }
    }
  };
  const context={window,document};
  vm.runInNewContext(fs.readFileSync("js/core/feature-loader.js","utf8"),context);
  await window.SwiftDictionaryFeatureLoader.load("dailyLearning");
  assert.ok(events.indexOf("runtime")>=0);
  assert.ok(events.indexOf("content")>=0);
  assert.ok(events.indexOf("runtime")<events.indexOf("content"),events.join(" -> "));
  assert.equal(window.SwiftDictionaryFeatureLoader.isLoaded("dailyLearning"),true);
});
