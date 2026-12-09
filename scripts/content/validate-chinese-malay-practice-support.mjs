import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
function readAssigned(file,variable){
 const source=fs.readFileSync(path.join(root,file),"utf8");
 const marker="window."+variable+" = ";
 const start=source.indexOf(marker);
 if(start<0)throw new Error("Missing "+variable+" in "+file);
 const from=start+marker.length;
 return JSON.parse(source.slice(from,source.lastIndexOf(";")).trim());
}
const lessons=readAssigned("tmp/chinese-lessons-phase3.js","SWIFT_CHINESE_LESSONS");
const support=readAssigned("data/languages/malay-learning-support-translations.js","SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS");
const runtimeSource=fs.readFileSync(path.join(root,"data/languages/malay-learning-support-lessons.js"),"utf8");
const marker="current.lessons = ";
const start=runtimeSource.indexOf(marker);
const from=start+marker.length;
const end=runtimeSource.indexOf(";\n  window.SWIFT_MALAY",from);
const runtime=JSON.parse(runtimeSource.slice(from,end));
const sourceLessons=Object.values(lessons).flat();
const translated=support.lessons?.zh||{};
const runtimeTranslated=runtime.zh||{};
const errors=[];
let practiceCount=0,optionCount=0;
if(sourceLessons.length!==72)errors.push("Phase 3 source must contain 72 Chinese lessons; found "+sourceLessons.length);
if(Object.keys(translated).length!==72)errors.push("Malay source support must contain 72 Chinese lesson IDs; found "+Object.keys(translated).length);
if(Object.keys(runtimeTranslated).length!==72)errors.push("Generated runtime slice must contain 72 Chinese lesson IDs; found "+Object.keys(runtimeTranslated).length);
for(const lesson of sourceLessons){
 const items=translated[lesson.id],runtimeItems=runtimeTranslated[lesson.id];
 const practices=lesson.practices||[];
 if(!Array.isArray(items)||items.length!==practices.length){errors.push(lesson.id+" has "+(items?.length??0)+" Malay practice items for "+practices.length+" source questions");continue;}
 if(!Array.isArray(runtimeItems)||runtimeItems.length!==practices.length)errors.push(lesson.id+" is incomplete in generated runtime slice");
 for(let i=0;i<practices.length;i++){
  const item=items[i],runtimeItem=runtimeItems?.[i];
  if(!item||typeof item.q!=="string"||!item.q.trim())errors.push(lesson.id+" practice "+i+" has no Malay prompt");
  if(!Array.isArray(item?.options)||item.options.length!==practices[i].options.length)errors.push(lesson.id+" practice "+i+" has the wrong option count");
  else for(let j=0;j<item.options.length;j++){
   if(typeof item.options[j]!=="string"||!item.options[j].trim())errors.push(lesson.id+" practice "+i+" option "+j+" has no Malay translation");
  }
  if(!runtimeItem||runtimeItem.q!==item?.q||JSON.stringify(runtimeItem.options)!==JSON.stringify(item?.options))errors.push(lesson.id+" practice "+i+" differs from the generated runtime slice");
  practiceCount++;optionCount+=item?.options?.length||0;
 }
}
// Apply the same curated corrections that the browser runtime applies, then
// validate every lesson (including the 55 expansion lessons) for duplicate
// answer labels and obvious Indonesian-only wording.
const overrideContext={window:{SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS:support}};
vm.runInNewContext(fs.readFileSync(path.join(root,"data/languages/malay-learning-support-overrides.js"),"utf8"),overrideContext);
overrideContext.window.applySwiftMalayLearningSupportOverrides();
const correctedLessons=overrideContext.window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS.lessons?.zh||{};
const IndonesianOnly=/\\b(?:aku|kamu|kau|khawatir|halo|ayolah|ayo|teman|ketemu|karena|bahwa|berbeda|coba|kapan|silakan|aktivitas|kualitas|universitas|berpikir|pikir|ngomong|membutuhkan|butuh|kalian|dulu|kantor|kalimat|bis|nggak|enggak|banget|apotek|bahasan|kakakku|pertanyaan|kursi|kebijakan|menaruh|film|dimana|saja|mengirimkan|mengirim|meskipun|terjadi|saat|berbicara|mengerti|jadwal|dosing|memyakinkan|wourna|jawaban|keripik|keriput|hukuman\\s+mana|enak\\s+sekali|apa\\s+dia|di\\s+hari|semua\\s+kata(?!\\s+(?:nama|kerja|ganda|adjektif))|mural\\s+a)\\b/i;
for(const lesson of sourceLessons){
 const rows=correctedLessons[lesson.id]||[];
 for(let i=0;i<rows.length;i++){
  const row=rows[i];
  if(new Set(row.options||[]).size!==(row.options||[]).length)errors.push(lesson.id+" practice "+i+" has duplicate Malay options after runtime overrides");
  for(const [field,value] of [["prompt",row.q],...(row.options||[]).map((value,index)=>["option "+index,value])]){
   if(typeof value==="string"&&IndonesianOnly.test(value))errors.push(lesson.id+" practice "+i+" "+field+" contains possible Indonesian-only wording: "+value);
  }
 }
}
if(errors.length){console.error("Chinese Lesson Malay practice validation failed:");for(const e of errors)console.error(" - "+e);process.exit(1);}
console.log("Chinese Lesson Malay practice validation passed: "+sourceLessons.length+" lessons, "+practiceCount+" prompts and "+optionCount+" answer-option translations.");
console.log("All 72 lessons also pass duplicate-option and basic Malaysian-Malay lexical checks after the same overrides used by the runtime.");
console.log("This does not replace independent human/native-speaker review.");
