#!/usr/bin/env node
/* Revision-guarded Git diff detector for Daily Learning source records. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync,execFileSync} from "node:child_process";
const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const language=arg("--language"),baseRef=arg("--base"),headRef=arg("--head")||"HEAD",output=arg("--out");
if(!["en","zh","ms"].includes(language||"")||!baseRef||!output)throw new Error("Usage: node scripts/translation/detect-changed-daily-learning-sources.mjs --language <en|zh|ms> --base <git-ref> [--head <git-ref>] --out <changed.jsonl>");
const root=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-daily-diff-"));
const baseDir=path.join(temp,"base"),headDir=path.join(temp,"head"),exporter=path.join(root,"scripts/translation/export-daily-learning-sources.mjs");
function git(args){return execFileSync("git",args,{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"]});}
function exportAt(worktree,destination){
 const run=spawnSync(process.execPath,[exporter,"--language",language,"--all-ids","--out",destination],{cwd:worktree,encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"1"}});
 if(run.status!==0)throw new Error("Could not export "+language+" Daily Learning at "+worktree+": "+(run.stderr||run.stdout).trim());
 return fs.readFileSync(destination,"utf8").split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
}
try{
 git(["worktree","add","--detach",baseDir,baseRef]);git(["worktree","add","--detach",headDir,headRef]);
 const base=exportAt(baseDir,path.join(temp,"base.jsonl")),head=exportAt(headDir,path.join(temp,"head.jsonl"));
 const prior=new Map(base.map(row=>[row.sourceId,row])),changed=[];
 for(const row of head){
  const old=prior.get(row.sourceId);
  if(!old){changed.push(row);continue;}
  const same=JSON.stringify(old.payload)===JSON.stringify(row.payload);
  if(!same&&old.sourceRevision===row.sourceRevision)throw new Error("Daily Learning source changed without a revision bump: "+row.sourceId+". Increment sourceMetadata.revision, revision, or the catalogue contentVersion.");
  if(!same)changed.push(row);
 }
 fs.writeFileSync(output,changed.map(row=>JSON.stringify(row)).join("\n")+(changed.length?"\n":""),"utf8");
 process.stdout.write(JSON.stringify({language,baseRef,headRef,baseRecords:base.length,headRecords:head.length,changedRecords:changed.length,output})+"\n");
}finally{
 try{git(["worktree","remove","--force",baseDir]);}catch{}
 try{git(["worktree","remove","--force",headDir]);}catch{}
 fs.rmSync(temp,{recursive:true,force:true});
}
