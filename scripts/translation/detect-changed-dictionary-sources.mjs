#!/usr/bin/env node
/**
 * Compare Dictionary source envelopes across two Git refs and emit only new or
 * changed records. Existing records must bump their source revision when their
 * translatable payload changes; otherwise this script fails closed.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync,execFileSync} from "node:child_process";

const args=process.argv.slice(2);
const arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const language=arg("--language"),baseRef=arg("--base"),headRef=arg("--head")||"HEAD",output=arg("--out");
if(!["en","zh","ms"].includes(language||"")||!baseRef||!output){
 throw new Error("Usage: node scripts/translation/detect-changed-dictionary-sources.mjs --language <en|zh|ms> --base <git-ref> [--head <git-ref>] --out <changed.jsonl>");
}
const root=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-diff-"));
const baseDir=path.join(temp,"base"),headDir=path.join(temp,"head");
const exporter=path.join(root,"scripts/translation/export-dictionary-sources.mjs");
function git(args){return execFileSync("git",args,{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"]});}
function exportAt(worktree,destination){
 const run=spawnSync(process.execPath,[exporter,"--language",language,"--all-ids","--out",destination],{
  cwd:worktree,encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"1"}
 });
 if(run.status!==0)throw new Error("Could not export "+language+" Dictionary at "+worktree+": "+(run.stderr||run.stdout).trim());
 return fs.readFileSync(destination,"utf8").split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
}
try{
 git(["worktree","add","--detach",baseDir,baseRef]);
 git(["worktree","add","--detach",headDir,headRef]);
 const baseFile=path.join(temp,"base.jsonl"),headFile=path.join(temp,"head.jsonl");
 const base=exportAt(baseDir,baseFile),head=exportAt(headDir,headFile);
 const prior=new Map(base.map(row=>[row.sourceId,row]));
 const changed=[];
 for(const row of head){
  const old=prior.get(row.sourceId);
  if(!old){changed.push(row);continue;}
  const samePayload=JSON.stringify(old.payload)===JSON.stringify(row.payload);
  if(!samePayload&&old.sourceRevision===row.sourceRevision){
   throw new Error("Translatable source changed without a revision bump: "+row.sourceId+" (revision "+row.sourceRevision+"). Increment sourceMetadata.revision or the equivalent revision field.");
  }
  if(!samePayload)changed.push(row);
 }
 fs.writeFileSync(output,changed.map(row=>JSON.stringify(row)).join("\n")+(changed.length?"\n":""),"utf8");
 process.stdout.write(JSON.stringify({language,baseRef,headRef,baseEntries:base.length,headEntries:head.length,changedEntries:changed.length,output})+"\n");
}finally{
 try{git(["worktree","remove","--force",baseDir]);}catch{}
 try{git(["worktree","remove","--force",headDir]);}catch{}
 fs.rmSync(temp,{recursive:true,force:true});
}
