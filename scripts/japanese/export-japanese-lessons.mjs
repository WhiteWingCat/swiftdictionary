#!/usr/bin/env node
/**
 * Build the runtime-compatible Japanese Lessons catalogue from the canonical
 * source-only package. JLPT estimates map to the existing three-tab Lessons
 * difficulty contract without changing the source package or answer keys.
 */
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {validateJapaneseLessons} from "./validate-japanese-lessons.mjs";

const here=path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_INPUT=path.resolve(here,"../../content/languages/ja/lessons/source-content.json");
const DEFAULT_OUTPUT=path.resolve(here,"../../data/japanese-lessons-u4.0.js");

export function buildJapaneseLessonsCatalogue(pkg){
 const validation=validateJapaneseLessons(pkg);
 if(!validation.valid)throw new Error("Japanese Lessons source package is invalid: "+validation.errors.join(" | "));
 const groups={beginner:[],intermediate:[],advanced:[]};
 const difficultyFor={N5:"beginner",N4:"beginner",N3:"intermediate",N2:"advanced",N1:"advanced"};
 for(const source of pkg.lessons){
  const difficulty=difficultyFor[source.jlpt.level];
  const record={
   id:source.id,
   topic:source.topic,
   title:source.title,
   summary:source.summary,
   explanation:source.explanation,
   points:source.points.slice(),
   examples:source.examples.map(example=>({
    phrase:example.phrase,
    reading:example.reading,
    pronunciation:example.romaji,
    usageNote:example.usageNote
   })),
   mistakes:source.mistakes.slice(),
   practices:source.practices.map(practice=>({
    q:practice.question,
    options:practice.options.slice(),
    answer:practice.answerIndex
   })),
   difficulty,
   jlpt:{...source.jlpt},
   category_id:source.category_id,
   revision:source.revision,
   sourceMetadata:{
    revision:source.revision,
    contentVersion:pkg.contentVersion,
    languageCode:"ja",
    sourceType:pkg.provenance.sourceType,
    sourceName:pkg.provenance.sourceName,
    generatedAt:pkg.provenance.generatedAt
   }
  };
  groups[difficulty].push(record);
 }
 for(const key of Object.keys(groups))groups[key].sort((a,b)=>a.id.localeCompare(b.id));
 return groups;
}

export function renderJapaneseLessonsAsset(pkg){
 const groups=buildJapaneseLessonsCatalogue(pkg);
 const metadata={languageCode:"ja",contentVersion:pkg.contentVersion,lessonCount:pkg.lessons.length,
  jlptCounts:Object.fromEntries(["N5","N4","N3","N2","N1"].map(level=>[level,validationCount(pkg,level)]))};
 return "/* Generated from content/languages/ja/lessons/source-content.json. Do not edit by hand. */\n"+
  "window.SWIFT_JAPANESE_LESSONS = "+JSON.stringify(groups,null,2)+";\n"+
  "window.SWIFT_JAPANESE_LESSONS_META = "+JSON.stringify(metadata,null,2)+";\n";
}
function validationCount(pkg,level){return pkg.lessons.filter(item=>item.jlpt.level===level).length;}

function main(argv){
 const args=argv.slice(2),value=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
 const input=value("--input")||DEFAULT_INPUT,output=value("--output")||DEFAULT_OUTPUT;
 const check=args.includes("--check");
 const pkg=JSON.parse(fs.readFileSync(input,"utf8"));
 const generated=renderJapaneseLessonsAsset(pkg);
 if(check){
  if(!fs.existsSync(output))throw new Error("Generated Japanese Lessons asset is missing: "+output);
  const existing=fs.readFileSync(output,"utf8");
  if(existing!==generated)throw new Error("Generated Japanese Lessons asset is stale; regenerate it from the canonical source package.");
  process.stdout.write(JSON.stringify({valid:true,lessons:pkg.lessons.length,output})+"\n");
  return;
 }
 fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,generated,"utf8");
 process.stdout.write(JSON.stringify({generated:true,lessons:pkg.lessons.length,output})+"\n");
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main(process.argv);
