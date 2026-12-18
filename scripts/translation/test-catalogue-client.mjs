#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=fs.readFileSync("js/core/translation-catalogue-client.js","utf8");
const window={};vm.runInNewContext(source,{window,Date,Map,Set,Promise,Object,String,TypeError,Error});
const api=window.SWIFT_TRANSLATION_CATALOGUE_CLIENT;
assert.ok(api,"client API is registered");
await assert.rejects(()=>api.fetch("dictionary_entry","en","ja",["a"]),/not been configured/);
let calls=0;
api.configure({async rpc(name,args){
 assert.equal(name,"u311_get_published_translations");
 assert.equal(args.p_content_type,"dictionary_entry");
 assert.equal(args.p_source_language,"en");
 assert.equal(args.p_target_language,"ja");
 calls++;
 return {data:args.p_source_ids.map(id=>({content_type:"dictionary_entry",source_id:id,source_language:"en",target_language:"ja",automated_qa_status:"passed",translated_payload:{headword:"語"}})),error:null};
}});
const ids=Array.from({length:201},(_,i)=>"entry-"+i);
const first=await api.fetch("dictionary_entry","EN","JA",ids);
assert.equal(first.size,201);
assert.equal(calls,2,"IDs must be fetched in bounded batches of at most 200");
await api.fetch("dictionary_entry","en","ja",ids);
assert.equal(calls,2,"identical request must use the short-lived cache");
api.invalidate("dictionary_entry","en","ja","entry-0");
await api.fetch("dictionary_entry","en","ja",ids);
assert.equal(calls,4,"invalidated batches must be fetched again");
await assert.rejects(()=>api.fetch("dictionary_entry","ja","ja",["x"]),/Distinct supported/);
api.configure({async rpc(){return {data:[{content_type:"quiz_question",source_id:"bad",source_language:"en",target_language:"ja",automated_qa_status:"passed",translated_payload:{}}],error:null};}});
await assert.rejects(()=>api.fetch("dictionary_entry","en","ja",["bad"]),/scope validation/);
process.stdout.write("U3.11 catalogue client batching, cache, invalidation and scope tests passed.\n");
