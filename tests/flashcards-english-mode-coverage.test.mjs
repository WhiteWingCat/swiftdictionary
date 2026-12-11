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

test("English dictionary-derived pools remain large and cue-unique for English and Chinese support",()=>{
 const dataContext={window:{}};
 vm.createContext(dataContext);
 for(const file of ["data/languages/english-dictionary.js","data/english-expansion.js"])vm.runInContext(fs.readFileSync(file,"utf8"),dataContext);
 const dictionary=[...(dataContext.window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),...(dataContext.window.SWIFT_ENGLISH_EXPANSION||[])];
 const phraseStart=flashSource.indexOf("const curatedEnglishPhrases = [");
 const arrayStart=flashSource.indexOf("[",phraseStart);
 const arrayEnd=flashSource.indexOf("\n  ];",arrayStart);
 const phrases=vm.runInNewContext(flashSource.slice(arrayStart,arrayEnd+4));
 const existing=new Set(dictionary.map(card=>String(card.word).trim().toLowerCase()));
 const deck=[...dictionary,...phrases.filter(card=>!existing.has(String(card.word).trim().toLowerCase()))];
 assert.equal(dictionary.length,1316);
 assert.equal(deck.length,1341);
 for(const language of ["en","zh"]){
  for(const mode of ["word","definition","sentence"]){
   const {build,context}=createBuilder({translationLanguage:language,mode});
   const pool=build(deck).pools[0];
   const cue=card=>mode==="word"?card.word:mode==="definition"?card.definition:context.blankAllOccurrences(card.examples?.[0]||"",card.word,false);
   const answer=card=>mode==="word"?(language==="zh"?card.definitionZh:card.definition):card.word;
   const cues=pool.candidates.map(card=>normalise(cue(card)));
   const answers=pool.candidates.map(card=>normalise(answer(card)));
   assert.equal(new Set(cues).size,cues.length,language+"/"+mode+" contains duplicate cues");
   assert.equal(new Set(answers).size,answers.length,language+"/"+mode+" contains duplicate answers");
   assert.ok(pool.candidates.length>1200,language+"/"+mode+" lost too much usable content");
   assert.ok(pool.optionEntries.length>=4,language+"/"+mode+" has fewer than four choices");
  }
 }
});

test("Recall refuses a deck with fewer than four distinct answer choices",()=>{
 const {build}=createBuilder({mode:"definition"});
 assert.throws(()=>build(synthetic.slice(0,3)),/four distinct choices/);
});
