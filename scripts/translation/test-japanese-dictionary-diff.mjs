#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {compareSourceRecords} from "./source-diff-utils.mjs";

const row=(sourceRevision,definition)=>({
 contentType:"dictionary_entry",sourceId:"ja.word.test",sourceRevision,sourceLanguage:"ja",
 payload:{headword:"テスト",definition}
});
assert.deepEqual(compareSourceRecords([row("1","最初の定義")],[row("2","変更した定義")],"dictionary_entry","ja").changed,[row("2","変更した定義")]);
assert.throws(()=>compareSourceRecords([row("1","最初の定義")],[row("1","変更した定義")],"dictionary_entry","ja"),/without a revision bump/);
const diffWorkflow=fs.readFileSync(".github/workflows/u4-0-japanese-source-diff.yml","utf8");
assert.ok(diffWorkflow.includes("detect-changed-japanese-dictionary-sources.mjs") && diffWorkflow.includes("upload-artifact@v4"),"Japanese source diff workflow must publish a downloadable diff artifact");
assert.equal(diffWorkflow.includes("id-token: write"),false,"Japanese source diff workflow must not request OIDC");
assert.equal(diffWorkflow.includes("SUPABASE_URL"),false,"Japanese source diff workflow must not connect to Supabase");
assert.equal(diffWorkflow.includes("enqueue-content.mjs"),false,"Japanese source diff workflow must not enqueue content");
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u40-ja-diff-test-"));
try{
 const out=path.join(temp,"changed.jsonl"),removed=path.join(temp,"removed.jsonl");
 const run=spawnSync(process.execPath,["scripts/translation/detect-changed-japanese-dictionary-sources.mjs","--base","HEAD","--head","HEAD","--out",out,"--removed-out",removed],{encoding:"utf8"});
 assert.equal(run.status,0,run.stderr||run.stdout);
 const summary=JSON.parse(run.stdout.trim());
 assert.equal(summary.sourceLanguage,"ja");
 assert.equal(summary.baseEntries,1794);
 assert.equal(summary.headEntries,1794);
 assert.equal(summary.changedEntries,0);
 assert.equal(summary.removedEntries,0);
 assert.equal(fs.readFileSync(out,"utf8"),"");
 assert.equal(fs.readFileSync(removed,"utf8"),"");
 process.stdout.write("Japanese Dictionary source diff passed: revision-bump enforcement and same-ref no-op.\n");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
