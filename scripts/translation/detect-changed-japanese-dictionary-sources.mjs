#!/usr/bin/env node
/**
 * Compare revision-pinned Japanese Dictionary source envelopes across Git refs.
 * Emits changed JSONL and withdrawal records; it never enqueues either output.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync,execFileSync} from "node:child_process";
import {compareSourceRecords,jsonl} from "./source-diff-utils.mjs";

const args=process.argv.slice(2);
const arg=name=>{const index=args.indexOf(name);return index<0?null:args[index+1];};
const baseRef=arg("--base"),headRef=arg("--head")||"HEAD",output=arg("--out"),removedOutput=arg("--removed-out")||output+".removed";
if(!baseRef||!output||!removedOutput)throw new Error("Usage: node scripts/translation/detect-changed-japanese-dictionary-sources.mjs --base <git-ref> [--head <git-ref>] --out <changed.jsonl>");
const root=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u40-ja-diff-"));
const baseDir=path.join(temp,"base"),headDir=path.join(temp,"head");
function git(args){return execFileSync("git",args,{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"]});}
function exportAt(worktree,destination){
 const exporter=path.join(worktree,"scripts/translation/export-japanese-dictionary-sources.mjs");
 const run=spawnSync(process.execPath,[exporter,"--all-ids","--out",destination],{
  cwd:worktree,encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"1"}
 });
 if(run.status!==0)throw new Error("Could not export Japanese Dictionary at "+worktree+": "+(run.stderr||run.stdout).trim());
 return fs.readFileSync(destination,"utf8").split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
}
try{
 git(["worktree","add","--detach",baseDir,baseRef]);
 git(["worktree","add","--detach",headDir,headRef]);
 const baseFile=path.join(temp,"base.jsonl"),headFile=path.join(temp,"head.jsonl");
 const base=exportAt(baseDir,baseFile),head=exportAt(headDir,headFile);
 const {changed,removed}=compareSourceRecords(base,head,"dictionary_entry","ja");
 fs.writeFileSync(output,jsonl(changed),"utf8");
 fs.writeFileSync(removedOutput,jsonl(removed),"utf8");
 process.stdout.write(JSON.stringify({sourceLanguage:"ja",baseRef,headRef,baseEntries:base.length,headEntries:head.length,changedEntries:changed.length,removedEntries:removed.length,output})+"\n");
}finally{
 try{git(["worktree","remove","--force",baseDir]);}catch{}
 try{git(["worktree","remove","--force",headDir]);}catch{}
 fs.rmSync(temp,{recursive:true,force:true});
}
