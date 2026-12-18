#!/usr/bin/env node
"use strict";

const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");

const root=path.resolve(__dirname,"../..");
const window={};
const sandbox={window};
const englishBatches=Array.from({length:17},(_,index)=>
  `data/english-expansion-u3-6-batch-${String(index+1).padStart(2,"0")}.js`
);
const chineseTranches=[
  "data/chinese-dictionary-u3-5.js",
  ...Array.from({length:8},(_,index)=>`data/chinese-dictionary-u3-5-tranche${index+6}.js`),
  "data/chinese-dictionary-u3-5-reading-overrides.js"
];
const sourceFiles=[
  "data/languages/english-dictionary.js",
  "data/english-expansion.js",
  ...englishBatches,
  "data/english-baseline-categories.js",
  "data/languages/chinese-dictionary.js",
  "data/chinese-characters.js",
  ...chineseTranches,
  "data/languages/malay-dictionary.js",
  "data/malay-word-families-u3-7.js",
  "data/languages/japanese-dictionary-translations.js",
  "data/languages/japanese-chinese-dictionary-tranche-01.js",
  "data/languages/japanese-chinese-dictionary-tranche-02.js",
  "data/languages/japanese-chinese-dictionary-tranche-03.js",
  "data/languages/japanese-chinese-dictionary-tranche-04.js",
  "data/languages/japanese-chinese-dictionary-tranche-05.js",
  "data/languages/japanese-chinese-dictionary-tranche-06.js",
  "data/languages/japanese-chinese-dictionary-tranche-07.js",
  "data/languages/japanese-chinese-dictionary-tranche-08.js",
  "data/languages/japanese-chinese-dictionary-tranche-09.js",
  "data/languages/japanese-chinese-dictionary-tranche-10.js",
  "data/languages/japanese-chinese-dictionary-tranche-11.js",
  "data/languages/japanese-malay-dictionary-tranche-01.js",
  "data/languages/japanese-malay-dictionary-tranche-02.js",
  "data/languages/japanese-malay-dictionary-tranche-03.js",
  "data/languages/japanese-malay-dictionary-tranche-04.js",
  "data/languages/japanese-malay-dictionary-tranche-05.js",
  "data/languages/japanese-malay-dictionary-tranche-06.js",
  "data/languages/japanese-malay-dictionary-tranche-07.js",
  "data/languages/japanese-malay-dictionary-tranche-08.js",
  "data/languages/japanese-malay-dictionary-tranche-09.js",
  "data/languages/japanese-malay-dictionary-tranche-10.js",
  "data/languages/japanese-malay-dictionary-tranche-11.js",
  "data/languages/japanese-malay-dictionary-tranche-12.js",
  "data/languages/japanese-malay-dictionary-tranche-13.js",
  "data/languages/japanese-malay-dictionary-tranche-14.js",
  "data/languages/japanese-malay-dictionary-tranche-15.js",
  "data/languages/japanese-malay-dictionary-tranche-16.js",
  "data/languages/japanese-malay-dictionary-tranche-17.js",
  "data/languages/japanese-malay-dictionary-tranche-18.js",
  "data/languages/japanese-malay-dictionary-tranche-19.js",
  "data/languages/japanese-malay-dictionary-tranche-20.js",
  "data/languages/japanese-malay-dictionary-tranche-21.js",
  "data/languages/japanese-malay-dictionary-tranche-22.js",
  "data/languages/japanese-malay-dictionary-tranche-23.js",
  "data/languages/japanese-malay-dictionary-tranche-24.js",
  "data/languages/japanese-malay-dictionary-tranche-25.js",
  "data/languages/japanese-malay-dictionary-tranche-26.js",
  "data/languages/japanese-malay-dictionary-tranche-27.js",
  "data/languages/japanese-malay-dictionary-tranche-28.js",
  "data/languages/japanese-malay-dictionary-tranche-29.js",
  "data/languages/japanese-malay-dictionary-tranche-30.js",
  "data/languages/japanese-malay-dictionary-tranche-31.js",
  "data/languages/japanese-malay-dictionary-tranche-32.js",
  "data/languages/japanese-malay-dictionary-tranche-33.js",
  "data/languages/japanese-malay-dictionary-tranche-34.js",
  "data/languages/japanese-malay-dictionary-tranche-35.js",
  "data/languages/japanese-malay-dictionary-tranche-36.js",
  "data/languages/japanese-malay-dictionary-tranche-37.js",
  "data/languages/japanese-malay-dictionary-tranche-38.js",
  "data/languages/japanese-malay-dictionary-tranche-39.js",
  "data/languages/japanese-malay-dictionary-tranche-40.js",
  "data/languages/japanese-malay-dictionary-tranche-41.js",
  "data/languages/japanese-malay-dictionary-tranche-42.js",
  "data/languages/japanese-malay-dictionary-tranche-43.js",
  "data/languages/japanese-malay-dictionary-tranche-44.js",
  "data/languages/japanese-malay-dictionary-tranche-45.js",
  "data/languages/japanese-malay-dictionary-tranche-46.js",
  "data/languages/japanese-malay-dictionary-tranche-47.js",
  "data/languages/japanese-malay-dictionary-tranche-48.js",
  "data/languages/japanese-malay-dictionary-tranche-49.js",
  "data/languages/japanese-malay-dictionary-tranche-50.js",
  "data/languages/japanese-malay-dictionary-tranche-51.js",
  "data/languages/japanese-malay-dictionary-tranche-52.js",
  "data/languages/japanese-malay-dictionary-tranche-53.js",
  "data/languages/japanese-malay-dictionary-tranche-54.js",
  "js/core/dictionary-translation-overlay.js"
];
for(const relative of sourceFiles){
  const filename=path.join(root,relative);
  if(!fs.existsSync(filename))throw new Error("Missing runtime Dictionary asset: "+relative);
  vm.runInNewContext(fs.readFileSync(filename,"utf8"),sandbox,{filename:relative});
}

const english=[
  ...(window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),
  ...(window.SWIFT_ENGLISH_EXPANSION||[]),
  ...Array.from({length:17},(_,index)=>
    window[`SWIFT_ENGLISH_U36_BATCH_${String(index+1).padStart(2,"0")}`]||[]
  ).flat()
];
const chineseSource=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
const chinese=[...new Map(chineseSource.filter(entry=>entry?.word).map(entry=>[String(entry.word),entry])).values()];
const malay=Array.isArray(window.SWIFT_MALAY_DICTIONARY)?window.SWIFT_MALAY_DICTIONARY:[];
const courses=[{code:"en",entries:english},{code:"zh",entries:chinese},{code:"ms",entries:malay}];
const showAll=process.argv.includes("--all");
const limitArg=process.argv.find(arg=>arg.startsWith("--limit="));
const limit=showAll?Infinity:Math.max(0,Number(limitArg?.split("=")[1]??20));
for(const course of courses){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(course.entries,course.code);
  const missing=course.entries.filter(entry=>!entry.definitionJa||!entry.headwordTranslations?.ja);
  console.log(JSON.stringify({
    course:course.code,
    total:course.entries.length,
    translated:coverage.translatedEntries,
    missing:missing.length,
    missingSenses:coverage.missingSenses,
    sample:missing.slice(0,limit).map(entry=>entry.word)
  }));
}
