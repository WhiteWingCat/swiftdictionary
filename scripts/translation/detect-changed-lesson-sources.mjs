#!/usr/bin/env node
/* Revision-guarded Git diff detector for permanent Lesson source records. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync,execFileSync} from "node:child_process";
import {compareSourceRecords,jsonl} from "./source-diff-utils.mjs";
const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const language=arg("--language"),baseRef=arg("--base"),headRef=arg("--head")||"HEAD",output=arg("--out"),removedOutput=arg("--removed-out")||output+".removed";
if(!["en","zh","ms","ja"].includes(language||"")||!baseRef||!output||!removedOutput)throw new Error("Usage: node scripts/translation/detect-changed-lesson-sources.mjs --language <en|zh|ms|ja> --base <git-ref> [--head <git-ref>] --out <changed.jsonl>");
const root=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-lesson-diff-"));
const baseDir=path.join(temp,"base"),headDir=path.join(temp,"head");
const exporter=path.join(root,"scripts/translation/export-lesson-sources.mjs");
function git(args){return execFileSync("git",args,{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"]});}
function exportAt(worktree,destination){
 const run=spawnSync(process.execPath,[exporter,"--language",language,"--all-ids","--out",destination],{
  cwd:worktree,encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"1"}
 });
 if(run.status!==0)throw new Error("Could not export "+language+" Lessons at "+worktree+": "+(run.stderr||run.stdout).trim());
 return fs.readFileSync(destination,"utf8").split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
}
try{
 git(["worktree","add","--detach",baseDir,baseRef]);
 git(["worktree","add","--detach",headDir,headRef]);
 const base=exportAt(baseDir,path.join(temp,"base.jsonl"));
 const head=exportAt(headDir,path.join(temp,"head.jsonl"));
 const {changed,removed}=compareSourceRecords(base,head,"lesson",language);
 fs.writeFileSync(output,jsonl(changed),"utf8");
 fs.writeFileSync(removedOutput,jsonl(removed),"utf8");
 process.stdout.write(JSON.stringify({language,baseRef,headRef,baseLessons:base.length,headLessons:head.length,changedLessons:changed.length,removedLessons:removed.length,output})+"\n");
}finally{
 try{git(["worktree","remove","--force",baseDir]);}catch{}
 try{git(["worktree","remove","--force",headDir]);}catch{}
 fs.rmSync(temp,{recursive:true,force:true});
}
