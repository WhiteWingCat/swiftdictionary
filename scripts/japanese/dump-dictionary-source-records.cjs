#!/usr/bin/env node
"use strict";

const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const read=relative=>fs.readFileSync(path.join(root,relative),"utf8");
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
const files=[
  "data/languages/english-dictionary.js","data/english-expansion.js",...englishBatches,
  "data/english-baseline-categories.js","data/languages/chinese-dictionary.js",
  "data/chinese-characters.js",...chineseTranches,"data/languages/malay-dictionary.js",
  "data/malay-word-families-u3-7.js"
];
for(const file of files)vm.runInNewContext(read(file),sandbox,{filename:file});
const english=[
  ...(window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),
  ...(window.SWIFT_ENGLISH_EXPANSION||[]),
  ...Array.from({length:17},(_,index)=>
    window[`SWIFT_ENGLISH_U36_BATCH_${String(index+1).padStart(2,"0")}`]||[]
  ).flat()
];
const chineseSource=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
const chinese=[...new Map(chineseSource.filter(entry=>entry?.word).map(entry=>[String(entry.word),entry])).values()];
const malay=window.SWIFT_MALAY_DICTIONARY||[];
const sources={en:english,zh:chinese,ms:malay};
const selections={};
for(const arg of process.argv.slice(2)){
  const split=arg.indexOf("=");
  if(split<1)continue;
  selections[arg.slice(0,split)]=(arg.slice(split+1)||"").split(",").filter(Boolean);
}
for(const [course,words] of Object.entries(selections)){
  const records=(sources[course]||[]).filter(entry=>words.includes(entry.word));
  console.log(JSON.stringify({course,requested:words.length,found:records.length,records}));
}
