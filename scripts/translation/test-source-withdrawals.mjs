import assert from "node:assert/strict";
import {compareSourceRecords,jsonl} from "./source-diff-utils.mjs";
import {validateWithdrawal,withdraw} from "./withdraw-via-oidc.mjs";

const row=(id,revision,payload)=>({sourceId:id,sourceRevision:revision,payload});
const diff=compareSourceRecords(
 [row("kept","1",{definition:"old"}),row("revision-only","1",{definition:"same"}),row("removed","1",{definition:"gone"})],
 [row("kept","2",{definition:"new"}),row("revision-only","2",{definition:"same"}),row("added","1",{definition:"new"})],
 "dictionary_entry","en"
);
assert.deepEqual(diff.changed.map(x=>x.sourceId),["kept","revision-only","added"]);
assert.deepEqual(diff.removed,[{content_type:"dictionary_entry",source_id:"removed",source_language:"en"}]);
assert.throws(()=>compareSourceRecords([row("bad","1",{definition:"a"})],[row("bad","1",{definition:"b"})],"dictionary_entry","en"),/without a revision bump/);
assert.throws(()=>compareSourceRecords([row("dup","1",{}),row("dup","2",{})],[],"dictionary_entry","en"),/Duplicate source ID/);
assert.match(jsonl(diff.removed),/"source_id":"removed"/);
assert.throws(()=>validateWithdrawal({content_type:"quiz_question",source_id:"x",source_language:"en"}),/Invalid static/);
const batches=[];
const rows=Array.from({length:41},(_,i)=>({content_type:"dictionary_entry",source_id:"id-"+i,source_language:"en"}));
const result=await withdraw(rows,"https://example.invalid",async(body,url)=>{batches.push(body);return {ok:true,withdrawn:0};});
assert.deepEqual(result,{records:41,batches:3});
assert.deepEqual(batches.map(x=>x.sources.length),[20,20,1]);
assert.throws(()=>validateWithdrawal({content_type:"dictionary_entry",source_id:" ",source_language:"en"}),/Invalid static/);
console.log("Source diff and withdrawal tests passed.");
