/* U3.11 — bounded read-only client for QA-published translation catalogue rows. */
(() => {
 "use strict";
 const MAX_IDS=200,TTL_MS=5*60*1000;
 let client=null;
 const cache=new Map(),inflight=new Map();
 const normalise=value=>String(value||"").trim().toLowerCase();
 const validCode=value=>/^[a-z]{2,3}$/.test(value);
 const text=value=>typeof value==="string"&&value.trim()?value.trim():null;
 function legacySlug(value,language){
  const valueText=String(value||"").trim();
  if(language==="zh"||language==="ja")return [...valueText].map(character=>character.codePointAt(0).toString(16)).join("-");
  return valueText.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"entry";
 }
 function sourceId(entry,language){
  const pos=String(entry.part||"entry").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"entry";
  return text(entry.id)||"legacy."+normalise(language)+".dictionary."+legacySlug(entry.word,language)+"."+pos;
 }
 function sourceRevision(entry){
  return String(entry.sourceMetadata?.revision??entry.revision??1);
 }
 function configure(supabaseClient){
  if(!supabaseClient||typeof supabaseClient.rpc!=="function") throw new TypeError("A Supabase client with rpc() is required.");
  client=supabaseClient;
 }
 function keyFor(type,source,target,ids){return [type,source,target,[...ids].sort().join(",")].join("|");}
 async function fetchBatch(contentType,sourceLanguage,targetLanguage,sourceIds){
  if(!client) throw new Error("Translation catalogue client has not been configured.");
  if(!/^[a-z][a-z0-9_]{1,63}$/.test(contentType)) throw new TypeError("Invalid translation content type.");
  const source=normalise(sourceLanguage),target=normalise(targetLanguage);
  if(!validCode(source)||!validCode(target)||source===target) throw new TypeError("Distinct supported source and target language codes are required.");
  const ids=[...new Set((sourceIds||[]).map(x=>String(x||"").trim()).filter(Boolean))];
  if(!ids.length) return new Map();
  const result=new Map();
  for(let offset=0;offset<ids.length;offset+=MAX_IDS){
   const batch=ids.slice(offset,offset+MAX_IDS),key=keyFor(contentType,source,target,batch);
   const cached=cache.get(key);
   if(cached&&cached.expiresAt>Date.now()){for(const row of cached.rows)result.set(row.source_id,row);continue;}
   let pending=inflight.get(key);
   if(!pending){
    pending=(async()=>{
     const {data,error}=await client.rpc("u311_get_published_translations",{
      p_content_type:contentType,p_source_language:source,p_target_language:target,p_source_ids:batch
     });
     if(error) throw new Error("Published translation lookup failed: "+(error.message||"unknown error"));
     const rows=Array.isArray(data)?data:[];
     for(const row of rows){
      if(!row||row.content_type!==contentType||row.source_language!==source||row.target_language!==target
       ||!batch.includes(row.source_id)||!row.translated_payload||row.automated_qa_status!=="passed")
       throw new Error("Published translation response failed client-side scope validation.");
     }
     cache.set(key,{rows,expiresAt:Date.now()+(rows.length?TTL_MS:30000)});
     return rows;
    })().finally(()=>inflight.delete(key));
    inflight.set(key,pending);
   }
   for(const row of await pending)result.set(row.source_id,row);
  }
  return result;
 }
 function needsTranslation(entry,language){
  const suffix={en:"En",zh:"Zh",ms:"Ms",ja:"Ja"}[language];
  if(!suffix) return false;
  const senses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
  if(!text(entry["definition"+suffix])) return true;
  if((language==="ja"||language==="ms")&&!text(entry["headword"+suffix])) return true;
  if((entry.examples||[]).length&&(!Array.isArray(entry["examples"+suffix])||entry["examples"+suffix].length<(entry.examples||[]).length)) return true;
  return senses.some(s=>!text(s["definition"+suffix])||((s.examples||[]).length&&(!Array.isArray(s["examples"+suffix])||s["examples"+suffix].length<(s.examples||[]).length)));
 }
 function setMissing(object,key,value){
  if(value===undefined||value===null||value===""||object[key]!==undefined&&object[key]!==null&&object[key]!=="") return false;
  object[key]=Array.isArray(value)?[...value]:value;return true;
 }
 function mergeMissingArray(object,key,value){
  if(!Array.isArray(value)||!value.length)return 0;
  const current=Array.isArray(object[key])?[...object[key]]:[];let changed=0;
  for(let i=0;i<value.length;i++)if((current[i]===undefined||current[i]===null||current[i]==="")&&value[i]!==undefined&&value[i]!==null&&value[i]!==""){current[i]=value[i];changed++;}
  if(changed)object[key]=current;return changed;
 }
 function applyPayload(entry,payload,target){
  const suffix={en:"En",zh:"Zh",ms:"Ms",ja:"Ja"}[target];
  const lang=target;
  let changed=0;
  changed+=Number(setMissing(entry,"headword"+suffix,payload.headword));
  changed+=Number(setMissing(entry,"part"+suffix,payload.part_of_speech));
  changed+=Number(setMissing(entry,"definition"+suffix,payload.definition));
  changed+=mergeMissingArray(entry,"examples"+suffix,payload.examples);
  changed+=Number(setMissing(entry,"related"+suffix,payload.related));
  const senses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
  for(let i=0;i<Math.min(senses.length,payload.senses?.length||0);i++){
   const source=senses[i],translated=payload.senses[i];
   changed+=Number(setMissing(source,"definition"+suffix,translated.definition));
   changed+=mergeMissingArray(source,"examples"+suffix,translated.examples);
   if(target==="ja"){
    source.translations={...(source.translations||{})};
    if(!source.translations.ja&&translated.definition){source.translations.ja=translated.definition;changed++;}
   }
  }
  if(target==="ja"&&payload.headword){
   entry.headwordTranslations={...(entry.headwordTranslations||{})};
   if(!entry.headwordTranslations.ja){entry.headwordTranslations.ja=payload.headword;changed++;}
  }
  const priorStatus=entry.translationStatus&&typeof entry.translationStatus==="object"&&!Array.isArray(entry.translationStatus)?entry.translationStatus:{};
  entry.translationStatus={...priorStatus,[lang]:priorStatus[lang]||"automated_qa_passed"};
  const priorProvenance=entry.translationProvenance&&typeof entry.translationProvenance==="object"&&!Array.isArray(entry.translationProvenance)
   ? {...entry.translationProvenance}
   : entry.translationProvenance ? {legacy:entry.translationProvenance} : {};
  if(!priorProvenance[lang]||typeof priorProvenance[lang]!=="object"||Array.isArray(priorProvenance[lang])) priorProvenance[lang]={sourceType:"swift-translation-bus",qaStatus:"passed",promptVersion:"u3.11-dictionary-1"};
  entry.translationProvenance=priorProvenance;
  return changed;
 }
 async function applyDictionary(entries,sourceLanguage,targetLanguage){
  const source=normalise(sourceLanguage),target=normalise(targetLanguage);
  if(source===target||!Array.isArray(entries)||!entries.length) return {requested:0,applied:0,stale:0};
  if(!validCode(source)||!validCode(target)) throw new TypeError("Invalid Dictionary language pair.");
  const candidates=entries.filter(entry=>entry&&typeof entry==="object"&&needsTranslation(entry,target));
  if(!candidates.length) return {requested:0,applied:0,stale:0};
  const ids=candidates.map(entry=>sourceId(entry,source));
  const rows=await fetchBatch("dictionary_entry",source,target,ids);
  let applied=0,stale=0;
  for(const entry of candidates){
   const row=rows.get(sourceId(entry,source));
   if(!row) continue;
   if(String(row.source_revision)!==sourceRevision(entry)){stale++;continue;}
   applied+=Number(applyPayload(entry,row.translated_payload,target)>0);
  }
  return {requested:candidates.length,applied,stale};
 }
 function mergeMissingDeep(target,source){
  if(source===null||source===undefined)return target;
  if(Array.isArray(source)){
   if(!Array.isArray(target))return source.map(value=>mergeMissingDeep(undefined,value));
   const result=[...target];
   for(let i=0;i<source.length;i++)result[i]=mergeMissingDeep(result[i],source[i]);
   return result;
  }
  if(source&&typeof source==="object"){
   const result=target&&typeof target==="object"&&!Array.isArray(target)?{...target}:{};
   for(const [key,value] of Object.entries(source))result[key]=mergeMissingDeep(result[key],value);
   return result;
  }
  return target===undefined||target===null||target===""?source:target;
 }
 function staticLessonTranslations(source,target){
  if(target==="zh"&&source==="en")return window.SWIFT_ENGLISH_LESSON_TRANSLATIONS||{};
  if(target==="ms")return window.SWIFT_LESSON_TRANSLATIONS_MS?.[source]||{};
  if(target==="ja")return window.SWIFT_LESSON_TRANSLATIONS_JA?.[source]||{};
  return {};
 }
 async function applyLessons(records,sourceLanguage,targetLanguage){
  const source=normalise(sourceLanguage),target=normalise(targetLanguage);
  if(source===target||!Array.isArray(records)||!records.length)return {requested:0,applied:0,stale:0};
  if(!validCode(source)||!validCode(target))throw new TypeError("Invalid Lessons language pair.");
  const lessons=records.filter(record=>record&&typeof record==="object"&&text(record.id));
  if(!lessons.length)return {requested:0,applied:0,stale:0};
  const rows=await fetchBatch("lesson",source,target,lessons.map(record=>record.id));
  const root=window.SWIFT_LESSON_TRANSLATIONS_BY_PAIR||(window.SWIFT_LESSON_TRANSLATIONS_BY_PAIR={});
  const sourceMap=root[source]||(root[source]={});
  const targetMap=sourceMap[target]||(sourceMap[target]={});
  const staticMap=staticLessonTranslations(source,target);
  let applied=0,stale=0;
  for(const record of lessons){
   const row=rows.get(record.id);if(!row)continue;
   if(String(row.source_revision)!==sourceRevision(record)){stale++;continue;}
   const base=mergeMissingDeep({},staticMap[record.id]||{});
   targetMap[record.id]=mergeMissingDeep(base,row.translated_payload);
   applied++;
  }
  return {requested:lessons.length,applied,stale};
 }

 function applyDailyPayload(record,payload,target){
  const suffix={en:"En",zh:"Zh",ms:"Ms",ja:"Ja"}[target],textPayload=payload?.text||{};
  if(!suffix||!textPayload||typeof textPayload!=="object")return 0;
  let changed=0;
  for(const key of ["title","body","example","definition","tip","category","summary","instruction","prompt"])
   changed+=Number(setMissing(record,key+suffix,textPayload[key]));
  changed+=mergeMissingArray(record,"examples"+suffix,textPayload.examples);
  if(Array.isArray(record.questions)&&Array.isArray(textPayload.questions)){
   for(let index=0;index<Math.min(record.questions.length,textPayload.questions.length);index++){
    const question=record.questions[index],translated=textPayload.questions[index];
    if(!question||!translated)continue;
    changed+=Number(setMissing(question,"q"+suffix,translated.q));
    changed+=Number(setMissing(question,"explanation"+suffix,translated.explanation));
   }
  }
  return changed;
 }
 async function applyDailyLearning(content,sourceLanguage,targetLanguage){
  const source=normalise(sourceLanguage),target=normalise(targetLanguage);
  if(source===target||!content||typeof content!=="object")return {requested:0,applied:0,stale:0};
  if(!validCode(source)||!validCode(target))throw new TypeError("Invalid Daily Learning language pair.");
  const categories=["topics","applications","discovery"];
  const records=categories.flatMap(category=>(Array.isArray(content[category])?content[category]:[])
   .filter(record=>record&&typeof record==="object"&&text(record.id))
   .map(record=>({category,record,sourceId:"daily-learning."+category+"."+record.id})));
  const revisionRecords=content.revision&&typeof content.revision==="object"
   ?Object.entries(content.revision).filter(([,record])=>record&&typeof record==="object").map(([topicId,record])=>({category:"revision",record,topicId,sourceId:"daily-learning.revision.revision-"+topicId}))
   :[];
  const all=[...records,...revisionRecords];
  if(!all.length)return {requested:0,applied:0,stale:0};
  const rows=await fetchBatch("daily_learning_item",source,target,all.map(item=>item.sourceId));
  const jaRoot=target==="ja"?(window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS||(window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS={})):null;
  const jaLanguage=jaRoot?(jaRoot[source]||(jaRoot[source]={})):null;
  let applied=0,stale=0;
  for(const item of all){
   const row=rows.get(item.sourceId);if(!row)continue;
   if(String(row.source_revision)!==sourceRevision(item.record)){stale++;continue;}
   const translated=row.translated_payload?.text;
   if(!translated||typeof translated!=="object")continue;
   if(target==="ja"){
    if(item.category==="revision"){
     const revision=jaLanguage.revision||(jaLanguage.revision={});
     revision[item.topicId]=mergeMissingDeep(translated,revision[item.topicId]||{});
    }else jaLanguage[item.record.id]=mergeMissingDeep(translated,jaLanguage[item.record.id]||{});
    applied++;
   }else applied+=Number(applyDailyPayload(item.record,row.translated_payload,target)>0);
  }
  return {requested:all.length,applied,stale};
 }

 async function applyFlashcards(records,sourceLanguage,targetLanguage){
  const source=normalise(sourceLanguage),target=normalise(targetLanguage);
  if(source===target||!Array.isArray(records)||!records.length)return {requested:0,applied:0,stale:0};
  if(!validCode(source)||!validCode(target))throw new TypeError("Invalid Flashcards language pair.");
  const suffix={en:"En",zh:"Zh",ms:"Ms",ja:"Ja"}[target];
  if(!suffix)return {requested:0,applied:0,stale:0};
  const cards=records.filter(record=>record&&typeof record==="object"&&text(record.word));
  const sourceId=record=>{
   if(source==="zh")return "flashcards.zh.card."+String(record.id||"");
   const slug=String(record.word).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
   return "flashcards.en.phrase."+slug;
  };
  const rows=await fetchBatch("flashcard_item",source,target,cards.map(sourceId));
  let applied=0,stale=0;
  for(const record of cards){
   const row=rows.get(sourceId(record));if(!row)continue;
   if(String(row.source_revision)!==sourceRevision(record)){stale++;continue;}
   const translated=row.translated_payload?.text;if(!translated||typeof translated!=="object")continue;
   let changed=0;
   changed+=Number(setMissing(record,"definition"+suffix,translated.definition));
   changed+=Number(setMissing(record,"example"+suffix,translated.example));
   changed+=mergeMissingArray(record,"examples"+suffix,translated.examples);
   applied+=Number(changed>0);
  }
  return {requested:cards.length,applied,stale};
 }

 async function applyQuizQuestions(questions,sourceLanguage,targetLanguage){
  const source=normalise(sourceLanguage),target=normalise(targetLanguage);
  if(source===target||!Array.isArray(questions)||!questions.length)return {requested:0,applied:0,stale:0};
  if(!validCode(source)||!validCode(target))throw new TypeError("Invalid Quiz language pair.");
  const records=questions.filter(q=>q&&typeof q==="object"&&text(q.question_id)&&text(q.question_revision));
  if(!records.length)return {requested:0,applied:0,stale:0};
  const rows=await fetchBatch("quiz_question",source,target,records.map(q=>q.question_id));
  let applied=0,stale=0;
  for(const q of records){
   const row=rows.get(q.question_id);if(!row)continue;
   if(String(row.source_revision)!==String(q.question_revision)){stale++;continue;}
   const translated=row.translated_payload||{};
   let changed=0;
   changed+=Number(setMissing(q,"prompt_translation",translated.prompt));
   changed+=Number(setMissing(q,"explanation_translation",translated.explanation));
   applied+=Number(changed>0);
  }
  return {requested:records.length,available:rows.size,applied,stale};
 }
 async function applyEducationTileQuestion(question,sourceLanguage,targetLanguage){
  const source=normalise(sourceLanguage),target=normalise(targetLanguage);
  if(source===target||!question||typeof question!=="object")return {requested:0,applied:0,stale:0};
  if(!validCode(source)||!validCode(target))throw new TypeError("Invalid EducationTile language pair.");
  if(!text(question.question_id)||!text(question.question_revision))return {requested:0,applied:0,stale:0};
  const rows=await fetchBatch("educationtile_question",source,target,[question.question_id]);
  const row=rows.get(question.question_id);if(!row)return {requested:1,applied:0,stale:0};
  if(String(row.source_revision)!==String(question.question_revision))return {requested:1,applied:0,stale:1};
  const translated=row.translated_payload||{};let changed=0;
  changed+=Number(setMissing(question,"translation_prompt",translated.prompt));
  changed+=Number(setMissing(question,"translation_hint",translated.hint));
  changed+=Number(setMissing(question,"translation_explanation",translated.explanation));
  return {requested:1,applied:Number(changed>0),stale:0};
 }
 function invalidate(contentType,sourceLanguage,targetLanguage,sourceIdValue){
  const prefix=[contentType,normalise(sourceLanguage),normalise(targetLanguage)].join("|")+"|";
  for(const key of cache.keys()) if(key.startsWith(prefix)&&(!sourceIdValue||key.split("|").at(-1).split(",").includes(sourceIdValue))) cache.delete(key);
 }
 const api=Object.freeze({configure,fetch:fetchBatch,applyDictionary,applyLessons,applyDailyLearning,applyFlashcards,applyQuizQuestions,applyEducationTileQuestion,invalidate,clear(){cache.clear();}});
 window.SWIFT_TRANSLATION_CATALOGUE_CLIENT=api;
})();