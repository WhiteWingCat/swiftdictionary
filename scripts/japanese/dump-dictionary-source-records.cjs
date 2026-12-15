const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const read=relative=>fs.readFileSync(path.resolve(__dirname,"../..",relative),"utf8");
const window={};
const sandbox={window};
for(const file of ["data/languages/english-dictionary.js","data/languages/chinese-dictionary.js","data/languages/malay-dictionary.js"])
  vm.runInNewContext(read(file),sandbox,{filename:file});
const sources={en:window.SWIFT_ENGLISH_BASE_DICTIONARY,zh:window.SWIFT_CHINESE_BASE_DICTIONARY,ms:window.SWIFT_MALAY_DICTIONARY};
const selections={};
for(const arg of process.argv.slice(2)){
  const split=arg.indexOf("=");
  if(split<1)continue;
  const code=arg.slice(0,split);
  selections[code]=(arg.slice(split+1)||"").split(",").filter(Boolean);
}
for(const [code,words] of Object.entries(selections)){
  const records=(sources[code]||[]).filter(entry=>words.includes(entry.word));
  console.log(JSON.stringify({course:code,requested:words.length,found:records.length,records}));
}
