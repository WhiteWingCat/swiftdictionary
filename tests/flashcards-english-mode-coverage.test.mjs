import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const flashSource=fs.readFileSync("flashcards.js","utf8");
const extractFunction=(name,nextName)=>{
 const start=flashSource.indexOf("function "+name+"(");
 const end=flashSource.indexOf("\n  function "+nextName+"(",start+20);
 assert.ok(start>=0&&end>start,"Could not extract "+name);
 return flashSource.slice(start,end);
};
const blankFunction=extractFunction("blankAllOccurrences","buildRoundPools");
const poolFunction=extractFunction("buildRoundPools","makeRound");
const questionKey=card=>String(card.word||card.dictionary_word||card.front_text||"").normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("en");
const cardKey=card=>"dict:en:"+String(card.word||"").toLocaleLowerCase("en");
const createBuilder=({learningLanguage="en",translationLanguage="en",mode="definition"}={})=>{
 const context={window:{},course:learningLanguage,translationLanguage,
  state:{game:{learningLanguage,translationLanguage},mode,weakOnly:false,weakKeys:new Set()},
  questionKey,cardKey,
  translationFor:card=>translationLanguage==="zh"?card.definitionZh||"":translationLanguage==="ms"?card.definitionMs||"":card.definition||""
 };
 vm.createContext(context);
 vm.runInContext(blankFunction+"\nwindow.__blankAllOccurrences=blankAllOccurrences;",context);
 context.blankAllOccurrences=context.window.__blankAllOccurrences;
 const build=vm.runInContext("("+poolFunction+")",context);
 return {build,context};
};
const normalise=value=>String(value||"").normalize("NFKC").replace(/[\s\p{P}\p{S}]+/gu,"").toLocaleLowerCase();
const synthetic=[
 {word:"alpha",definition:"shared definition",definitionMs:"definisi bersama",examples:["The alpha item appears first."],exampleMs:"Item alpha muncul dahulu.",exampleMsReviewed:true},
 {word:"beta",definition:"shared definition",definitionMs:"definisi bersama",examples:["The beta item appears first."],exampleMs:"Item beta muncul dahulu.",exampleMsReviewed:true},
 {word:"gamma",definition:"third definition",definitionMs:"definisi ketiga",examples:["The gamma item appears third."],exampleMs:"Item gamma muncul ketiga.",exampleMsReviewed:true},
 {word:"delta",definition:"fourth definition",definitionMs:"definisi keempat",examples:["The delta item appears fourth."],exampleMs:"Item delta muncul keempat.",exampleMsReviewed:true},
 {word:"epsilon",definition:"fifth definition",definitionMs:"definisi kelima",examples:["The epsilon item appears fifth."],exampleMs:"Item epsilon muncul kelima.",exampleMsReviewed:false}
];

test("English Recall excludes duplicate prompt cues and duplicate answer values",()=>{
 for(const mode of ["word","definition","sentence"]){
  const {build,context}=createBuilder({mode});
  const pool=build(synthetic).pools[0];
  const cue=card=>mode==="word"?card.word:mode==="definition"?card.definition:context.blankAllOccurrences(card.examples[0],card.word,false);
  const answer=card=>mode==="word"?card.definition:card.word;
  const cues=pool.candidates.map(card=>normalise(cue(card)));
  const answers=pool.candidates.map(card=>normalise(answer(card)));
  assert.equal(new Set(cues).size,cues.length,mode+" contains duplicate displayed cues");
  assert.equal(new Set(answers).size,answers.length,mode+" contains duplicate correct answers");
  assert.equal(pool.candidates.some(card=>card.word==="alpha"||card.word==="beta"),false,mode+" kept an ambiguous duplicate");
  assert.ok(pool.optionEntries.length>=4,mode+" does not have four distinct choices");
 }
});

test("Malay Sentence Recall still requires a reviewed translated example",()=>{
 const {build}=createBuilder({translationLanguage:"ms",mode:"sentence"});
 const reviewedDeck=synthetic.map((card,index)=>({...card,examples:["The "+card.word+" item has marker "+index+"."]}));
 const pool=build(reviewedDeck).pools[0];
 assert.deepEqual(pool.candidates.map(card=>card.word).sort(),["alpha","beta","delta","gamma"]);
 assert.equal(pool.candidates.some(card=>card.word==="epsilon"),false);
});

test("English dictionary-derived pools remain large and cue-unique across English, Chinese and Malay support",()=>{
 const dataContext={window:{}};
 vm.createContext(dataContext);
 const load=path=>vm.runInContext(fs.readFileSync(path,"utf8"),dataContext);
 for(const file of [
  "data/languages/english-dictionary.js",
  "data/english-expansion.js",
  ...Array.from({length:15},(_,i)=>"data/english-expansion-u3-6-batch-"+String(i+1).padStart(2,"0")+".js"),
  "data/languages/chinese-dictionary.js",
  "data/chinese-characters.js",
  "data/chinese-flashcards.js",
  "data/languages/malay-dictionary.js",
  "data/languages/malay-dictionary-manual-overrides.js",
  "data/languages/malay-dictionary-translations.js",
  "data/languages/english-u3-6-malay-translations.js",
  ...Array.from({length:8},(_,i)=>"data/languages/english-u3-6-malay-translations-"+String(i+8).padStart(2,"0")+".js"),
  "data/languages/malay-learning-support-translations.js",
  "data/languages/malay-learning-support-flashcards.js",
  "data/languages/malay-learning-support-overrides.js",
  "data/languages/malay-flashcard-translations.js",
  "js/core/dictionary-translation-overlay.js"
 ])load(file);
 const dictionary=[...(dataContext.window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),...(dataContext.window.SWIFT_ENGLISH_EXPANSION||[]),...Array.from({length:15},(_,i)=>dataContext.window["SWIFT_ENGLISH_U36_BATCH_"+String(i+1).padStart(2,"0")]||[]).flat()];
 const overlay=dataContext.window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.apply(dictionary,"en");
 const translationRecords=dataContext.window.SWIFT_DICTIONARY_MS_TRANSLATIONS?.languages?.en||{};
 const missingMalay=dictionary.filter(card=>!translationRecords[String(card.word||"").trim().toLowerCase()]?.senses?.some(s=>s.definitionMs));
 console.log("English Dictionary Malay overlay audit:",JSON.stringify({overlay,missingMalayCount:missingMalay.length,missingMalay:missingMalay.slice(0,40).map(card=>card.word)}));
 assert.equal(overlay.complete,true);
 const helperStart=flashSource.indexOf("const reviewWordIndexCache=new Map();");
 const helperEnd=flashSource.indexOf("function words(",helperStart);
 assert.ok(helperStart>=0&&helperEnd>helperStart,"Malay Flashcard support helper block must exist");
 vm.runInContext("let malayGlossLookupCache=null; "+flashSource.slice(helperStart,helperEnd)+"; window.__addMalayFlashcardSupport=addMalayFlashcardSupport;",dataContext);
 const add=dataContext.window.__addMalayFlashcardSupport;
 const malayDictionary=add(dictionary,"en");
 const phraseMatch=flashSource.match(/const curatedEnglishPhrases = (\[[\s\S]*?\n  \]);/);
 assert.ok(phraseMatch,"Curated English phrase bank must be available");
 vm.runInContext("window.__curatedEnglishPhrases = "+phraseMatch[1]+";",dataContext);
 const existing=new Set(dictionary.map(card=>String(card.word).trim().toLowerCase()));
 const phrases=dataContext.window.__curatedEnglishPhrases.filter(card=>!existing.has(String(card.word).trim().toLowerCase()));
 const malayPhrases=add(phrases,"en");
 const englishDeck=[...dictionary,...phrases];
 const malayDeck=[...malayDictionary,...malayPhrases];
 assert.equal(dictionary.length,2270);
 assert.equal(englishDeck.length,2295);
 assert.equal(malayDeck.filter(card=>card.exampleMsReviewed&&card.exampleMs).length,43);
 const counts={};
 const minimumCounts={en:{word:2200,definition:2200,sentence:1},zh:{word:2200,definition:2200,sentence:2200},ms:{word:2200,definition:2200,sentence:1}};
 for(const language of ["en","zh","ms"]){
  counts[language]={};
  const deck=language==="ms"?malayDeck:englishDeck;
  for(const mode of ["word","definition","sentence"]){
   const {build,context}=createBuilder({translationLanguage:language,mode});
   const pool=build(deck).pools[0];
   const cue=card=>mode==="word"?card.word:mode==="definition"?card.definition:context.blankAllOccurrences(card.examples?.[0]||"",card.word,false);
   const answer=card=>mode==="word"?(language==="zh"?card.definitionZh:language==="ms"?card.definitionMs:card.definition):card.word;
   const cues=pool.candidates.map(card=>normalise(cue(card)));
   const answers=pool.candidates.map(card=>normalise(answer(card)));
   console.log("English Recall integrated pool",language,mode,pool.candidates.length);
   assert.equal(new Set(cues).size,cues.length,language+"/"+mode+" contains duplicate cues");
   assert.equal(new Set(answers).size,answers.length,language+"/"+mode+" contains duplicate answers");
   assert.ok(pool.optionEntries.length>=4,language+"/"+mode+" has fewer than four choices");
   if(language==="ms"&&mode==="sentence")assert.ok(pool.candidates.length>30,"Malay Sentence Recall should retain its reviewed eligible pool");
   else assert.ok(pool.candidates.length>=minimumCounts[language][mode],language+"/"+mode+" lost too much usable content after 2,270-word integration");
   counts[language][mode]=pool.candidates.length;
   
  }
 }
 console.log("English Flashcard eligible unique-cue pools:",JSON.stringify(counts));
});
test("Recall refuses a deck with fewer than four distinct answer choices",()=>{
 const {build}=createBuilder({mode:"definition"});
 assert.throws(()=>build(synthetic.slice(0,3)),/four distinct choices/);
});


test("The application English dictionary handle exposes all 2,270 headwords to Flashcards",()=>{
 const indexSource=fs.readFileSync("index.html","utf8");
 const start=indexSource.indexOf("function updateLegacyDictionaryHandles(code) {");
 const end=indexSource.indexOf("\n    async function ensureDictionaryPackage",start);
 assert.ok(start>=0&&end>start,"Could not extract the live dictionary-handle function");
 const source=indexSource.slice(start,end);
 const context={window:dataContextForEnglishHandle(),englishWords:[]};
 vm.createContext(context);
 vm.runInContext(source+"\nupdateLegacyDictionaryHandles('en');",context);
 assert.equal(context.englishWords.length,2270);
 assert.equal(new Set(context.englishWords.map(card=>String(card.word).toLowerCase())).size,2270);
 function dataContextForEnglishHandle(){
  const sandbox={window:{}};
  vm.createContext(sandbox);
  for(const file of ["data/languages/english-dictionary.js","data/english-expansion.js",...Array.from({length:15},(_,i)=>"data/english-expansion-u3-6-batch-"+String(i+1).padStart(2,"0")+".js")])vm.runInContext(fs.readFileSync(file,"utf8"),sandbox);
  return sandbox.window;
 }
});
