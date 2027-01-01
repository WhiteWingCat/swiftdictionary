import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const BANDS=new Set(["N5","N4","N3","N2","N1"]);
const LEVELS=new Set(["beginner","intermediate","advanced"]);
const PARTS=new Set(["noun","verb","adjective","adverb","conjunction","pronoun","interjection"]);
const KANA=/^[\\p{Script=Hiragana}\\p{Script=Katakana}ーゝゞヽヾ・。、！？「」『』（）\\s]+$/u;
const TRANSLATION_KEYS=new Set(["translation","translations","translationprovenance","translationstatus","headwordtranslations"]);
const JAPANESE=/[\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Han}]/u;
const REQUIRED_COUNTS={topics:20,applications:20,discovery:93};

function nonEmpty(value){return typeof value==="string"&&value.trim().length>0;}
function text(value,field,errors){
 if(!nonEmpty(value)){errors.push(field+" must be non-empty Japanese source text.");return;}
 if(value.normalize("NFC")!==value)errors.push(field+" must be NFC-normalized.");
 if(!JAPANESE.test(value))errors.push(field+" must contain Japanese script.");
}
function scanTranslations(value,field,errors){
 if(!value||typeof value!=="object")return;
 if(Array.isArray(value)){value.forEach((x,i)=>scanTranslations(x,field+"["+i+"]",errors));return;}
 for(const [key,child] of Object.entries(value)){
  if(TRANSLATION_KEYS.has(key.toLowerCase()))errors.push(field+"."+key+" must remain outside the Japanese source package.");
  scanTranslations(child,field+"."+key,errors);
 }
}
export function validateJapaneseDailyLearning(pkg){
 const errors=[];
 if(!pkg||typeof pkg!=="object"||Array.isArray(pkg))return {valid:false,errors:["Package must be an object."]};
 if(pkg.schemaVersion!==1)errors.push("schemaVersion must be 1.");
 if(pkg.languageCode!=="ja")errors.push("languageCode must be ja.");
 if(!nonEmpty(pkg.contentVersion))errors.push("contentVersion is required.");
 if(pkg.releaseStatus!=="in-progress")errors.push("releaseStatus must remain in-progress until course activation.");
 if(pkg.curriculum?.organization!=="JLPT-aligned everyday Japanese"||pkg.curriculum?.classification!=="estimated")errors.push("JLPT curriculum metadata is invalid.");
 if(!pkg.provenance||pkg.provenance.sourceType!=="model-assisted"||pkg.provenance.licenseStatus!=="verified"||!nonEmpty(pkg.provenance.sourceName)||!nonEmpty(pkg.provenance.license)||!nonEmpty(pkg.provenance.modelName)||!nonEmpty(pkg.provenance.modelVersion)||!Number.isFinite(Date.parse(pkg.provenance.generatedAt||"")))errors.push("Verified original-content provenance is required.");
 scanTranslations(pkg,"dailyLearning",errors);
 for(const key of Object.keys(REQUIRED_COUNTS)){
  if(!Array.isArray(pkg[key]))errors.push(key+" must be an array.");
  else if(pkg[key].length!==REQUIRED_COUNTS[key])errors.push(key+" must contain exactly "+REQUIRED_COUNTS[key]+" records.");
 }
 const ids=new Set(),topics=new Set();
 for(const [i,item] of (Array.isArray(pkg.topics)?pkg.topics:[]).entries()){
  const f="topics["+i+"]";
  if(!/^ja-topic-[a-z0-9-]+$/.test(item?.id||""))errors.push(f+".id is invalid.");
  if(ids.has(item?.id))errors.push(f+".id is duplicated.");ids.add(item?.id);
  if(item?.topicId!==item?.id)errors.push(f+".topicId must match its stable topic ID.");
  topics.add(item?.topicId);
  if(!LEVELS.has(item?.difficulty)||!BANDS.has(item?.jlpt))errors.push(f+" has invalid difficulty/JLPT metadata.");
  for(const key of ["title","body","example"])text(item?.[key],f+"."+key,errors);
  if(!Number.isInteger(item?.revision)||item.revision<1)errors.push(f+".revision must be positive.");
 }
 const applicationTopics=new Set();
 for(const [i,item] of (Array.isArray(pkg.applications)?pkg.applications:[]).entries()){
  const f="applications["+i+"]";
  if(!/^ja-application-[a-z0-9-]+$/.test(item?.id||""))errors.push(f+".id is invalid.");
  if(ids.has(item?.id))errors.push(f+".id is duplicated.");ids.add(item?.id);
  if(!topics.has(item?.topicId))errors.push(f+".topicId has no matching Daily Topic.");
  if(applicationTopics.has(item?.topicId))errors.push(f+".topicId duplicates another application topic.");applicationTopics.add(item?.topicId);
  if(!LEVELS.has(item?.difficulty))errors.push(f+".difficulty is invalid.");
  for(const key of ["title","body"])text(item?.[key],f+"."+key,errors);
  if(!Array.isArray(item?.questions)||item.questions.length!==3)errors.push(f+".questions must contain exactly three questions.");
  for(const [j,q] of (Array.isArray(item?.questions)?item.questions:[]).entries()){
   const qf=f+".questions["+j+"]";
   text(q?.q,qf+".q",errors);
   if(!Array.isArray(q?.options)||q.options.length!==3)errors.push(qf+".options must contain exactly three choices.");
   else q.options.forEach((option,k)=>text(option,qf+".options["+k+"]",errors));
   if(!Number.isInteger(q?.answer)||q.answer<0||q.answer>=3)errors.push(qf+".answer must be an index from 0 to 2.");
   text(q?.explanation,qf+".explanation",errors);
  }
  if(!Number.isInteger(item?.revision)||item.revision<1)errors.push(f+".revision must be positive.");
 }
 if(applicationTopics.size!==topics.size||[...topics].some(id=>!applicationTopics.has(id)))errors.push("Every Daily Topic must have exactly one matching Daily Application for adaptive Revision.");
 const discoveryIds=new Set(),words=new Set();
 for(const [i,item] of (Array.isArray(pkg.discovery)?pkg.discovery:[]).entries()){
  const f="discovery["+i+"]";
  if(!/^ja-discovery-[0-9]{3}$/.test(item?.id||""))errors.push(f+".id must be a stable ordered Japanese Discovery ID.");
  if(discoveryIds.has(item?.id))errors.push(f+".id is duplicated.");discoveryIds.add(item?.id);
  if(words.has(item?.word))errors.push(f+".word is duplicated.");words.add(item?.word);
  if(!PARTS.has(item?.part))errors.push(f+".part is unsupported.");
  if(!BANDS.has(item?.jlpt)||!LEVELS.has(item?.difficulty))errors.push(f+" has invalid JLPT/difficulty metadata.");
  text(item?.word,f+".word",errors);
  if(!nonEmpty(item?.phonetic)||!KANA.test(item.phonetic))errors.push(f+".phonetic must be a kana reading.");
  for(const key of ["definition","tip"])text(item?.[key],f+"."+key,errors);
  if(!Array.isArray(item?.examples)||item.examples.length!==2)errors.push(f+".examples must contain exactly two contextual examples.");
  else item.examples.forEach((example,j)=>text(example,f+".examples["+j+"]",errors));
  if(!Number.isInteger(item?.revision)||item.revision<1)errors.push(f+".revision must be positive.");
 }
 if(pkg.discovery?.length!==93||pkg.discovery?.some((item,i)=>item.id!=="ja-discovery-"+String(i+1).padStart(3,"0")))errors.push("Discovery IDs must preserve the exact ordered 1..93 rotation.");
 if(pkg.revision?.status!=="adaptive-from-application-catalogue"||pkg.revision.topicCount!==pkg.applications?.length)errors.push("Revision must be derived from the full approved Application catalogue.");
 return {valid:errors.length===0,counts:{topics:pkg.topics?.length||0,applications:pkg.applications?.length||0,questions:(pkg.applications||[]).reduce((n,x)=>n+(x.questions?.length||0),0),discovery:pkg.discovery?.length||0,revisionTopics:pkg.revision?.topicCount||0},errors};
}
const here=path.dirname(fileURLToPath(import.meta.url));
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const file=process.argv.slice(2).find(x=>!x.startsWith("--"))||path.resolve(here,"../../content/languages/ja/daily-learning/source-content.json");
 const pkg=JSON.parse(fs.readFileSync(file,"utf8"));
 const result=validateJapaneseDailyLearning(pkg);
 console.log(JSON.stringify(result,null,2));
 if(!result.valid)process.exitCode=1;
}
