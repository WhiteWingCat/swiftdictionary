#!/usr/bin/env node
/** Build the runtime Japanese Daily Learning catalogue from its canonical source package. */
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {validateJapaneseDailyLearning} from "./validate-japanese-daily-learning.mjs";

const here=path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_INPUT=path.resolve(here,"../../content/languages/ja/daily-learning/source-content.json");
const DEFAULT_OUTPUT=path.resolve(here,"../../data/japanese-daily-learning.js");

export function buildJapaneseDailyLearning(pkg){
 const result=validateJapaneseDailyLearning(pkg);
 if(!result.valid)throw new Error("Japanese Daily Learning source package is invalid: "+result.errors.join(" | "));
 return {contentVersion:pkg.contentVersion,revision:{...pkg.revision},topics:pkg.topics.map(x=>({...x})),
  applications:pkg.applications.map(x=>({...x,questions:x.questions.map(q=>({...q,options:q.options.slice()}))})),
  discovery:pkg.discovery.map(x=>({...x,examples:x.examples.slice()}))};
}
export function renderJapaneseDailyLearningAsset(pkg){
 const runtime=buildJapaneseDailyLearning(pkg);
 return "/* Generated from content/languages/ja/daily-learning/source-content.json. Do not edit by hand. */\n"+
  "window.SWIFT_JAPANESE_DAILY_LEARNING = "+JSON.stringify(runtime,null,2)+";\n"+
  "window.SWIFT_DAILY_LEARNING_CONTENT = window.SWIFT_DAILY_LEARNING_CONTENT || {};\n"+
  "window.SWIFT_DAILY_LEARNING_CONTENT.ja = window.SWIFT_JAPANESE_DAILY_LEARNING;\n";
}
function main(argv){
 const args=argv.slice(2),value=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
 const input=value("--input")||DEFAULT_INPUT,output=value("--output")||DEFAULT_OUTPUT,check=args.includes("--check");
 const pkg=JSON.parse(fs.readFileSync(input,"utf8")),generated=renderJapaneseDailyLearningAsset(pkg);
 if(check){
  if(!fs.existsSync(output))throw new Error("Generated Japanese Daily Learning asset is missing: "+output);
  if(fs.readFileSync(output,"utf8")!==generated)throw new Error("Generated Japanese Daily Learning asset is stale.");
  console.log(JSON.stringify({valid:true,topics:pkg.topics.length,applications:pkg.applications.length,discovery:pkg.discovery.length,output}));
  return;
 }
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,generated,"utf8");
 console.log(JSON.stringify({generated:true,topics:pkg.topics.length,applications:pkg.applications.length,discovery:pkg.discovery.length,output}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main(process.argv);
