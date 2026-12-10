import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const buildScript=fs.readFileSync(path.join(root,"build.sh"),"utf8");

test("Cloudflare Pages preview builds remove draft Quiz content and answer keys",()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-pages-preview-"));
 try{
  fs.writeFileSync(path.join(temp,"build.sh"),buildScript);
  fs.writeFileSync(path.join(temp,"index.html"),"<!doctype html><title>fixture</title>");
  fs.writeFileSync(path.join(temp,"supabase-config.js"),'window.SWIFT_SUPABASE_CONFIG = { url: "https://ivatvkfrtifgfheeaelj.supabase.co", anonKey: "sb_publishable_test" };');
  fs.mkdirSync(path.join(temp,"content/quiz"),{recursive:true});
  fs.mkdirSync(path.join(temp,"content/educationtile"),{recursive:true});
  fs.mkdirSync(path.join(temp,"ops"),{recursive:true});
  fs.writeFileSync(path.join(temp,"content/quiz/answers.json"),'{"correct_option_id":"o2"}');
  fs.writeFileSync(path.join(temp,"content/educationtile/draft.json"),"{}");
  fs.writeFileSync(path.join(temp,"ops/staging.sql"),"select 1;");
  execFileSync("bash",["build.sh"],{cwd:temp,env:{...process.env,CF_PAGES:"1",CF_PAGES_BRANCH:"feature-preview"}});
  assert.equal(fs.existsSync(path.join(temp,"content/quiz")),false);
  assert.equal(fs.existsSync(path.join(temp,"content/educationtile")),false);
  assert.equal(fs.existsSync(path.join(temp,"ops")),false);
  assert.equal(fs.existsSync(path.join(temp,"index.html")),true);
 }finally{
  fs.rmSync(temp,{recursive:true,force:true});
 }
});
