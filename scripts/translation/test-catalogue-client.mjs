#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=fs.readFileSync("js/core/translation-catalogue-client.js","utf8");
const window={};vm.runInNewContext(source,{window,Date,Map,Set,Promise,Object,String,TypeError,Error});
const api=window.SWIFT_TRANSLATION_CATALOGUE_CLIENT;
assert.ok(api,"client API is registered");
await assert.rejects(()=>api.fetch("dictionary_entry","en","ja",["a"]),/not been configured/);
let calls=0;
api.configure({async rpc(name,args){
 assert.equal(name,"u311_get_published_translations");
 assert.equal(args.p_content_type,"dictionary_entry");
 assert.equal(args.p_source_language,"en");
 assert.equal(args.p_target_language,"ja");
 calls++;
 return {data:args.p_source_ids.map(id=>({content_type:"dictionary_entry",source_id:id,source_language:"en",target_language:"ja",automated_qa_status:"passed",translated_payload:{headword:"語"}})),error:null};
}});
const ids=Array.from({length:201},(_,i)=>"entry-"+i);
const first=await api.fetch("dictionary_entry","EN","JA",ids);
assert.equal(first.size,201);
assert.equal(calls,2,"IDs must be fetched in bounded batches of at most 200");
await api.fetch("dictionary_entry","en","ja",ids);
assert.equal(calls,2,"identical request must use the short-lived cache");
api.invalidate("dictionary_entry","en","ja","entry-0");
await api.fetch("dictionary_entry","en","ja",ids);
assert.equal(calls,3,"only the invalidated 200-ID batch must be fetched again");
await assert.rejects(()=>api.fetch("dictionary_entry","ja","ja",["x"]),/Distinct supported/);
api.configure({async rpc(){return {data:[{content_type:"quiz_question",source_id:"bad",source_language:"en",target_language:"ja",automated_qa_status:"passed",translated_payload:{}}],error:null};}});
await assert.rejects(()=>api.fetch("dictionary_entry","en","ja",["bad"]),/scope validation/);
const sourceEntry={word:"newword",part:"noun",definition:"A newly added word.",examples:["A new example."],senses:[{part:"noun",definition:"A new sense.",examples:["A sense example."]}]};
api.configure({async rpc(name,args){
 return {data:[{content_type:"dictionary_entry",source_id:"legacy.en.dictionary.newword.noun",source_revision:"1",source_language:"en",target_language:"ja",automated_qa_status:"passed",translated_payload:{
  headword:"新語",part_of_speech:"名詞",definition:"新しく追加された語。",examples:["新しい例文。"],
  senses:[{id:"1",part:"名詞",definition:"新しい意味。",examples:["意味の例文。"]}]
 }}],error:null};
}});
const applied=await api.applyDictionary([sourceEntry],"en","ja");
assert.equal(applied.applied,1);
assert.equal(sourceEntry.headwordJa,"新語");
assert.equal(sourceEntry.definitionJa,"新しく追加された語。");
assert.equal(sourceEntry.senses[0].definitionJa,"新しい意味。");
const manual={word:"newword",part:"noun",definition:"A newly added word.",definitionJa:"既存の手動翻訳。",examples:["A new example."],examplesJa:["既存の例文。"],headwordJa:"既存"};
const preserved=await api.applyDictionary([manual],"en","ja");
assert.equal(preserved.requested,0,"existing translations must not be overwritten");
const staleEntry={word:"newword",part:"noun",definition:"A newer source revision.",revision:2};
const stale=await api.applyDictionary([staleEntry],"en","ja");
assert.equal(stale.stale,1,"stale catalogue revisions must not be applied");
window.SWIFT_LESSON_TRANSLATIONS_JA={en:{"lesson-manual":{title:"既存の手動タイトル。"}}};
api.configure({async rpc(name,args){
 return {data:args.p_source_ids.map(id=>({
  content_type:"lesson",source_id:id,source_revision:"1",source_language:"en",target_language:"ja",
  automated_qa_status:"passed",translated_payload:{id,title:"自動翻訳タイトル。",summary:"自動翻訳の概要。"}
 })),error:null};
}});
const lessonAuto={id:"lesson-auto",title:"Source title",summary:"Source summary"};
const lessonManual={id:"lesson-manual",title:"Manual source title",summary:"Manual source summary"};
const lessonResult=await api.applyLessons([lessonAuto,lessonManual],"en","ja");
assert.equal(lessonResult.applied,2);
assert.equal(window.SWIFT_LESSON_TRANSLATIONS_BY_PAIR.en.ja["lesson-auto"].title,"自動翻訳タイトル。");
assert.equal(window.SWIFT_LESSON_TRANSLATIONS_BY_PAIR.en.ja["lesson-manual"].title,"既存の手動タイトル。","existing static lesson translations must win");
assert.equal(window.SWIFT_LESSON_TRANSLATIONS_BY_PAIR.en.ja["lesson-manual"].summary,"自動翻訳の概要。","automatic Lesson translation may fill missing fields");
const staleLesson={id:"lesson-stale",title:"New source title",revision:2};
const staleLessonResult=await api.applyLessons([staleLesson],"en","ja");
assert.equal(staleLessonResult.stale,1,"stale Lesson source revisions must be rejected");

const dailyTopic={id:"topic-dynamic",title:"Source title",body:"Source body",questions:[{q:"Source question",explanation:"Source explanation",options:["A","B"],answer:0}]};
api.configure({async rpc(name,args){
 assert.equal(args.p_content_type,"daily_learning_item");
 return {data:args.p_source_ids.map(id=>({
  content_type:"daily_learning_item",source_id:id,source_revision:"1",source_language:"en",target_language:"ja",
  automated_qa_status:"passed",translated_payload:{id:"topic-dynamic",category:"topics",text:{
   title:"動的なタイトル",body:"動的な本文",questions:[{q:"動的な質問",explanation:"動的な解説",options:["選択肢A","選択肢B"]}]
  }}
 })),error:null};
}});
const dailyResult=await api.applyDailyLearning({topics:[dailyTopic],applications:[],discovery:[]},"en","ja");
assert.equal(dailyResult.applied,1);
assert.equal(window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en["topic-dynamic"].title,"動的なタイトル");
assert.equal(window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en["topic-dynamic"].questions[0].q,"動的な質問");
assert.deepEqual(dailyTopic.questions[0].options,["A","B"],"Daily Learning answer options must remain untouched");
const dailyStale={id:"topic-dynamic",revision:2,title:"New source"};
const dailyStaleResult=await api.applyDailyLearning({topics:[dailyStale],applications:[],discovery:[]},"en","ja");
assert.equal(dailyStaleResult.stale,1,"stale Daily Learning translations must be rejected");

const englishPhrase={word:"make a decision",definition:"to choose what you will do",examples:["We made a decision."]};
api.configure({async rpc(name,args){
 assert.equal(args.p_content_type,"flashcard_item");
 return {data:args.p_source_ids.map(id=>({content_type:"flashcard_item",source_id:id,source_revision:"1",source_language:"en",target_language:"ja",
  automated_qa_status:"passed",translated_payload:{id:"phrase-make-a-decision",word:"make a decision",text:{definition:"決定する",examples:["私たちは決定しました。"]}}})) ,error:null};
}});
const phraseResult=await api.applyFlashcards([englishPhrase],"en","ja");
assert.equal(phraseResult.applied,1);
assert.equal(englishPhrase.definitionJa,"決定する");
assert.equal(JSON.stringify(englishPhrase.examplesJa),JSON.stringify(["私たちは決定しました。"]));
const chineseCard={id:"zh-char-516b",word:"八",pinyin:"bā",definitionZh:"数字8。"};
api.configure({async rpc(name,args){
 return {data:args.p_source_ids.map(id=>({content_type:"flashcard_item",source_id:id,source_revision:"1",source_language:"zh",target_language:"ms",
  automated_qa_status:"passed",translated_payload:{id:"zh-char-516b",word:"八",pinyin:"bā",text:{definition:"Nombor lapan.",example:"Kami bertolak pada pukul lapan."}}})) ,error:null};
}});
const chineseCardResult=await api.applyFlashcards([chineseCard],"zh","ms");
assert.equal(chineseCardResult.applied,1);
assert.equal(chineseCard.definitionMs,"Nombor lapan.");
assert.equal(chineseCard.word,"八","Flashcard learning headwords must remain unchanged");

const quizQuestion={question_id:"quiz-source-1",question_revision:"3",prompt_learning:"Choose the correct word."};
const educationTileQuestion={question_id:"tile-source-1",question_revision:"2",prompt:"Choose a word.",hint:"Read carefully."};
api.configure({async rpc(name,args){
 const payload=args.p_content_type==="quiz_question"
  ?{prompt:"選択してください。",explanation:"説明です。"}
  :{prompt:"Pilih perkataan.",hint:"Baca dengan teliti.",explanation:"Ini penerangan."};
 const rev=args.p_content_type==="quiz_question"?"3":"2";
 return {data:args.p_source_ids.map(id=>({content_type:args.p_content_type,source_id:id,source_revision:rev,
  source_language:"en",target_language:args.p_target_language,automated_qa_status:"passed",translated_payload:payload})),error:null};
}});
const quizOverlay=await api.applyQuizQuestions([quizQuestion],"en","ja");
assert.equal(quizOverlay.applied,1);
assert.equal(quizQuestion.prompt_translation,"選択してください。");
assert.equal(quizQuestion.explanation_translation,"説明です。");
assert.equal(quizOverlay.available,1,"Quiz reader must report published rows for the selected target");
const protectedOptions=[{id:"option-a",learning_text:"source option",translation_text:"existing option text"}];
const protectedQuiz={question_id:"quiz-source-1",question_revision:"3",prompt_translation:"Owner-approved prompt",explanation_translation:"Owner-approved explanation",options:protectedOptions};
const protectedQuizResult=await api.applyQuizQuestions([protectedQuiz],"en","ms");
assert.equal(protectedQuizResult.available,1);
assert.equal(protectedQuiz.prompt_translation,"Owner-approved prompt","published translations must not overwrite existing manual prompt text");
assert.equal(protectedQuiz.explanation_translation,"Owner-approved explanation","published translations must not overwrite existing manual explanation text");
assert.equal(protectedQuiz.options,protectedOptions,"Quiz option identity and object references must remain untouched");

const tileOverlay=await api.applyEducationTileQuestion(educationTileQuestion,"en","ms");
assert.equal(tileOverlay.applied,1);
assert.equal(educationTileQuestion.translation_prompt,"Pilih perkataan.");
assert.equal(educationTileQuestion.translation_hint,"Baca dengan teliti.");
const staleTile={question_id:"tile-source-1",question_revision:"1"};
const staleTileResult=await api.applyEducationTileQuestion(staleTile,"en","ms");
assert.equal(staleTileResult.stale,1,"stale EducationTile source revisions must never be applied");

process.stdout.write("U3.11 catalogue client batching, cache, invalidation and scope tests passed.\n");
