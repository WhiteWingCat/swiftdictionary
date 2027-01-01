import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BANDS = new Set(["N5","N4","N3","N2","N1"]);
const KANA = /^[\p{Script=Hiragana}\p{Script=Katakana}ーゝゞヽヾ・。、！？「」『』（）\s]+$/u;
const ROMAJI = /^[\p{Script=Latin}\p{M}\s,'’.-]+$/u;
const TRANSLATION_KEYS = new Set(["translation","translations","translationprovenance","translationstatus","headwordtranslations"]);
const REQUIRED_TEXT = ["topic","title","summary","explanation"];

function nonEmpty(value){return typeof value==="string"&&value.trim().length>0;}
function checkText(value,field,errors){
  if(!nonEmpty(value)){errors.push(field+" must be non-empty Japanese source text.");return;}
  if(value.normalize("NFC")!==value)errors.push(field+" must be NFC-normalized.");
  if(!/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(value))errors.push(field+" must contain Japanese script.");
}
function validateProvenance(p,field,errors){
  if(!p||typeof p!=="object"){errors.push(field+" is required.");return;}
  if(!["owner-authored","third-party","model-assisted"].includes(p.sourceType))errors.push(field+".sourceType is invalid.");
  if(!nonEmpty(p.sourceName)||!nonEmpty(p.license))errors.push(field+" requires sourceName and license.");
  if(p.sourceType==="model-assisted"&&(p.licenseStatus!=="verified"||!nonEmpty(p.modelName)||!nonEmpty(p.modelVersion)||!nonEmpty(p.generatedAt)||Number.isNaN(Date.parse(p.generatedAt))))errors.push(field+" requires verified model provenance.");
  if(p.sourceType==="owner-authored"&&p.licenseStatus!=="owner-original")errors.push(field+" owner-authored material must use owner-original status.");
  if(p.sourceType==="third-party"&&(p.licenseStatus!=="verified"||!nonEmpty(p.sourceUrl)||!nonEmpty(p.attribution)))errors.push(field+" third-party material requires verified rights and attribution.");
}
function scanTranslations(value,field,errors){
  if(!value||typeof value!=="object")return;
  if(Array.isArray(value)){value.forEach((x,i)=>scanTranslations(x,field+"["+i+"]",errors));return;}
  for(const [key,child] of Object.entries(value)){
    if(TRANSLATION_KEYS.has(key.toLowerCase()))errors.push(field+"."+key+" must remain outside the Japanese source package.");
    scanTranslations(child,field+"."+key,errors);
  }
}
export function validateJapaneseLessons(pkg,options={}){
  const errors=[];
  if(!pkg||typeof pkg!=="object"||Array.isArray(pkg))return {valid:false,lessonsChecked:0,errors:["Package must be an object."]};
  if(pkg.schemaVersion!==1)errors.push("schemaVersion must be 1.");
  if(pkg.languageCode!=="ja")errors.push("languageCode must be ja.");
  if(!nonEmpty(pkg.contentVersion))errors.push("contentVersion is required.");
  if(!["in-progress","release-candidate"].includes(pkg.releaseStatus))errors.push("releaseStatus must be in-progress or release-candidate.");
  if(pkg.curriculum?.organization!=="JLPT-aligned everyday Japanese")errors.push("curriculum.organization is invalid.");
  if(pkg.curriculum?.classification!=="estimated")errors.push("JLPT classification must be estimated.");
  validateProvenance(pkg.provenance,"provenance",errors);
  scanTranslations(pkg,"lessons",errors);
  const lessons=Array.isArray(pkg.lessons)?pkg.lessons:[];
  if(!Array.isArray(pkg.lessons))errors.push("lessons must be an array.");
  const ids=new Set();
  for(const [i,l] of lessons.entries()){
    const f="lessons["+i+"]";
    if(!l||typeof l!=="object"||Array.isArray(l)){errors.push(f+" must be an object.");continue;}
    if(!/^ja\.lesson\.n[1-5]\.[a-z0-9][a-z0-9-]*$/.test(l.id||""))errors.push(f+".id must be a stable JLPT-prefixed Japanese lesson ID.");
    if(ids.has(l.id))errors.push(f+".id duplicates "+l.id+".");ids.add(l.id);
    if(!Number.isInteger(l.revision)||l.revision<1)errors.push(f+".revision must be a positive integer.");
    if(!l.jlpt||!BANDS.has(l.jlpt.level)||l.jlpt.classification!=="estimated"||!["low","medium","high"].includes(l.jlpt.confidence)||!nonEmpty(l.jlpt.rationale))errors.push(f+".jlpt must contain an estimated N5-N1 band, confidence and rationale.");
    for(const key of REQUIRED_TEXT)checkText(l[key],f+"."+key,errors);
    if(!nonEmpty(l.category_id))errors.push(f+".category_id is required.");
    if(!Array.isArray(l.points)||l.points.length<3)errors.push(f+".points must contain at least three learning points.");
    else l.points.forEach((v,j)=>checkText(v,f+".points["+j+"]",errors));
    if(!Array.isArray(l.examples)||l.examples.length<2)errors.push(f+".examples must contain at least two examples.");
    else for(const [j,e] of l.examples.entries()){
      if(!e||typeof e!=="object"||Array.isArray(e)){errors.push(f+".examples["+j+"] must be an object.");continue;}
      checkText(e.phrase,f+".examples["+j+"].phrase",errors);
      if(!nonEmpty(e.reading)||!KANA.test(e.reading))errors.push(f+".examples["+j+"].reading must be kana with Japanese punctuation only.");
      if(!nonEmpty(e.romaji)||!ROMAJI.test(e.romaji)||!/[A-Za-z]/.test(e.romaji))errors.push(f+".examples["+j+"].romaji must be Latin-script pronunciation support.");
      checkText(e.usageNote,f+".examples["+j+"].usageNote",errors);
    }
    if(!Array.isArray(l.mistakes)||l.mistakes.length<1)errors.push(f+".mistakes must contain at least one common mistake.");
    else l.mistakes.forEach((v,j)=>checkText(v,f+".mistakes["+j+"]",errors));
    if(!Array.isArray(l.practices)||l.practices.length<3)errors.push(f+".practices must contain at least three questions.");
    else for(const [j,q] of l.practices.entries()){
      if(!q||typeof q!=="object"||Array.isArray(q)){errors.push(f+".practices["+j+"] must be an object.");continue;}
      checkText(q.question,f+".practices["+j+"].question",errors);
      const options=Array.isArray(q.options)?q.options:[];
      if(options.length<3)errors.push(f+".practices["+j+"].options must contain at least three choices.");
      else {
        options.forEach((v,k)=>checkText(v,f+".practices["+j+"].options["+k+"]",errors));
        const normalizedOptions=options.filter(nonEmpty).map(v=>v.normalize("NFC").trim());
        if(new Set(normalizedOptions).size!==normalizedOptions.length)errors.push(f+".practices["+j+"].options must not contain duplicate choices.");
      }
      if(!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>=options.length)errors.push(f+".practices["+j+"].answerIndex is outside the option list.");
      checkText(q.explanation,f+".practices["+j+"].explanation",errors);
    }
  }
  if(options.minLessons&&lessons.length<options.minLessons)errors.push("Expected at least "+options.minLessons+" lessons.");
  return {valid:errors.length===0,lessonsChecked:lessons.length,bandCounts:Object.fromEntries([...BANDS].map(b=>[b,lessons.filter(l=>l.jlpt?.level===b).length])),errors};
}
const here=path.dirname(fileURLToPath(import.meta.url));
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const fileArg=process.argv.slice(2).find(x=>!x.startsWith("--"));
  const file=fileArg||path.resolve(here,"../../content/languages/ja/lessons/source-content.json");
  const minArg=process.argv.find(x=>x.startsWith("--min-lessons="));
  const minLessons=minArg?Number(minArg.split("=")[1]):0;
  const pkg=JSON.parse(fs.readFileSync(file,"utf8"));
  const result=validateJapaneseLessons(pkg,{minLessons});
  console.log(JSON.stringify(result,null,2));
  if(!result.valid)process.exitCode=1;
}
