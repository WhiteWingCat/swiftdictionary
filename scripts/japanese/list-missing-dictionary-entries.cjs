const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");

const read=relative=>fs.readFileSync(path.resolve(__dirname,"../..",relative),"utf8");
const window={};
const sandbox={window};
for(const file of [
  "data/languages/english-dictionary.js",
  "data/languages/chinese-dictionary.js",
  "data/languages/malay-dictionary.js",
  "data/languages/japanese-dictionary-translations.js",
  "js/core/dictionary-translation-overlay.js"
]) vm.runInNewContext(read(file),sandbox,{filename:file});

const courses=[
  {code:"en",entries:window.SWIFT_ENGLISH_BASE_DICTIONARY},
  {code:"zh",entries:window.SWIFT_CHINESE_BASE_DICTIONARY},
  {code:"ms",entries:window.SWIFT_MALAY_DICTIONARY}
];
const showAll=process.argv.includes("--all");
const limitArg=process.argv.find(arg=>arg.startsWith("--limit="));
const limit=showAll?Infinity:Math.max(0,Number(limitArg?.split("=")[1]??20));
for(const course of courses){
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(course.entries,course.code);
  const missing=course.entries.filter(entry=>!entry.headwordTranslations?.ja).map(entry=>entry.word);
  console.log(JSON.stringify({
    course:course.code,
    total:course.entries.length,
    translated:coverage.translatedEntries,
    missing:missing.length,
    sample:missing.slice(0,limit)
  }));
}
