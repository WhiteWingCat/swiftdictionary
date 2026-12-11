import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

test("Curated Malay Flashcard glosses provide a non-empty fallback vocabulary set",()=>{
 const context={window:{}};
 vm.runInNewContext(fs.readFileSync("data/languages/malay-flashcard-translations.js","utf8"),context);
 const pack=context.window.SWIFT_FLASHCARD_MALAY_SUPPORT;
 assert.equal(Object.keys(pack.en).length,73);
 assert.equal(Object.keys(pack.zh).length,124);
 assert.equal(pack.metadata.status,"machine_assisted_draft");
 assert.ok(Object.values(pack.en).every(value=>typeof value==="string"&&value.length>0));
 assert.ok(Object.values(pack.zh).every(value=>typeof value==="string"&&value.length>0));
});

test("Malay support exporter includes source definitions for every English and Chinese Flashcard",()=>{
 const exporter=fs.readFileSync("scripts/content/export-malay-learning-support-input.cjs","utf8");
 assert.match(exporter,/definition:item\.definition\|\|item\.definitionEn/);
 assert.match(exporter,/definitionSource:chineseDefinition\?"zh":"en"/);
 assert.match(exporter,/expectedChineseFlashcards/);
});
 
test("Flashcard decks exclude untranslated words when Malay is the selected support language",()=>{
 const flashcards=fs.readFileSync("flashcards.js","utf8");
 assert.match(flashcards,/function addMalayFlashcardSupport\(items,language,\{allowDictionaryFallback=true\}=\{\}\)/);
 assert.match(flashcards,/SWIFT_FLASHCARD_MALAY_SUPPORT/);
 assert.match(flashcards,/SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS\?\.flashcards/);
 assert.match(flashcards,/row\.definitionMs\|\|\(allowDictionaryFallback\?dictionaryDerivedMalaySupport/);
 assert.match(flashcards,/const customSupport=word\._flashCard\?\.translation_language_code===language/);
 assert.match(flashcards,/SWIFT_DICTIONARY_MS_TRANSLATIONS\?\.languages\?\.\[language\]/);
 assert.match(flashcards,/generatedEntry\?\.senses\?\.find\(sense=>sense\.definitionMs\)/);
 assert.equal(flashcards.includes("\\\\s"),false,"Malay glossary tokenisation must use real whitespace regexes, not literal backslash-s");
 // Chinese cards may have curated sentence examples while their original
 // availableModes metadata lists only word/translation. The runtime must
 // explicitly allow Sentence Recall only for reviewed Malay sentence pairs.
 assert.match(flashcards,/mode===\"sentence\"[\s\S]{0,260}exampleMsReviewed&&w\.exampleMs&&cueFor\(w,mode\)/);
 assert.match(flashcards,/all=all\.filter\(word=>Boolean\(translationFor\(word\)\)\)/);
 assert.match(flashcards,/customCards=customCards\.filter\(word=>Boolean\(translationFor\(word\)\)\)/);
 assert.match(flashcards,/malaySupportEnglishCount/);
 assert.match(flashcards,/malaySupportChineseCount/);
});


test("Malay Flashcard coverage is measured across dictionary, phrase and sentence card banks",()=>{
 const context={window:{}};
 vm.createContext(context);
 const load=path=>vm.runInContext(fs.readFileSync(path,"utf8"),context);
 for(const path of [
  "data/languages/english-dictionary.js",
  "data/english-expansion.js",
  "data/english-expansion-u3-6-batch-01.js",
  "data/english-expansion-u3-6-batch-02.js",
  "data/english-expansion-u3-6-batch-03.js",
  "data/english-expansion-u3-6-batch-04.js",
  "data/english-expansion-u3-6-batch-05.js",
  "data/english-expansion-u3-6-batch-06.js",
  "data/english-expansion-u3-6-batch-07.js",
  "data/english-expansion-u3-6-batch-08.js",
  "data/english-expansion-u3-6-batch-09.js",
  "data/english-expansion-u3-6-batch-10.js",
  "data/english-expansion-u3-6-batch-11.js",
  "data/english-expansion-u3-6-batch-12.js",
  "data/english-expansion-u3-6-batch-13.js",
  "data/english-expansion-u3-6-batch-14.js",
  "data/english-expansion-u3-6-batch-15.js",
  "data/languages/english-u3-6-malay-translations.js",
  "data/languages/english-u3-6-malay-translations-08.js",
  "data/languages/english-u3-6-malay-translations-09.js",
  "data/languages/english-u3-6-malay-translations-10.js",
  "data/languages/english-u3-6-malay-translations-11.js",
  "data/languages/english-u3-6-malay-translations-12.js",
  "data/languages/english-u3-6-malay-translations-13.js",
  "data/languages/english-u3-6-malay-translations-14.js",
  "data/languages/english-u3-6-malay-translations-15.js",
  "data/languages/chinese-dictionary.js",
  "data/chinese-characters.js",
  "data/chinese-flashcards.js",
  "data/languages/malay-dictionary.js",
  "data/languages/malay-dictionary-manual-overrides.js",
  "data/languages/malay-dictionary-translations.js",
  "data/languages/malay-learning-support-translations.js",
  "data/languages/malay-learning-support-flashcards.js",
  "data/languages/malay-learning-support-overrides.js",
  "data/languages/malay-flashcard-translations.js",
  "js/core/dictionary-translation-overlay.js"
 ]) load(path);

 const englishBatches=Array.from({length:15},(_,index)=>context.window["SWIFT_ENGLISH_U36_BATCH_"+String(index+1).padStart(2,"0")]||[]);
 const english=[
  ...(context.window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),
  ...(context.window.SWIFT_ENGLISH_EXPANSION||[]),
  ...englishBatches.flat()
 ].filter(word=>word&&word.course==="en"&&word.word&&word.definition);
 const chinese=[...new Map([
  ...(context.window.SWIFT_CHINESE_BASE_DICTIONARY||[]),
  ...(context.window.SWIFT_CHINESE_WORDS||[])
 ].filter(word=>word&&word.word).map(word=>[String(word.word),word])).values()];
 const englishOverlay=context.window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.apply(english,"en");
 const chineseOverlay=context.window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.apply(chinese,"zh");
 if(!englishOverlay.complete)console.log("English overlay gaps",JSON.stringify({summary:englishOverlay,missingWords:english.filter(word=>!word.definitionMs).map(word=>word.word).slice(0,200)}));
 assert.equal(englishOverlay.complete,true);
 assert.equal(chineseOverlay.complete,true);

 const flashcards=fs.readFileSync("flashcards.js","utf8");
 const helperStart=flashcards.indexOf("const reviewWordIndexCache=new Map();");
 const helperEnd=flashcards.indexOf("function words(",helperStart);
 assert.ok(helperStart>=0&&helperEnd>helperStart,"Malay Flashcard support/index helper block must exist");
 vm.runInContext(
  "let malayGlossLookupCache=null; "+flashcards.slice(helperStart,helperEnd)+"; window.__addMalayFlashcardSupport=addMalayFlashcardSupport;",
  context
 );
 const add=context.window.__addMalayFlashcardSupport;
 const englishDictionary=add(english,"en");
 const phraseMatch=flashcards.match(/const curatedEnglishPhrases = (\[[\s\S]*?\n  \]);/);
 assert.ok(phraseMatch,"Curated English phrase bank must be available");
 vm.runInContext("window.__curatedEnglishPhrases = "+phraseMatch[1]+";",context);
 const existing=new Set(english.map(word=>String(word.word).trim().toLowerCase()));
 const englishPhrases=add(context.window.__curatedEnglishPhrases.filter(word=>!existing.has(word.word.toLowerCase())),"en");
 const bank=context.window.SWIFT_CHINESE_FLASHCARDS||{};
 const chineseCards=[
  ...(bank.characters||[]).map(word=>({...word,course:"zh",cardKind:"characters",definition:word.translationEn||"",examples:(word.sentenceExampleZh||word.exampleZh)?[word.sentenceExampleZh||word.exampleZh]:[],phonetic:word.pinyin||""})),
  ...(bank.vocabulary||[]).map(word=>({...word,course:"zh",cardKind:"vocabulary",definition:word.translationEn||"",examples:(word.sentenceExampleZh||word.exampleZh)?[word.sentenceExampleZh||word.exampleZh]:[],phonetic:word.pinyin||""})),
  ...(bank.phrases||[]).map(word=>({...word,course:"zh",cardKind:"phrases",definition:word.translationEn||"",examples:(word.sentenceExampleZh||word.exampleZh)?[word.sentenceExampleZh||word.exampleZh]:[],phonetic:word.pinyin||""}))
 ].filter(word=>word.word);
 const chineseFlashcards=add(chineseCards,"zh");
 const count=(items,predicate)=>items.filter(predicate).length;

 assert.equal(englishDictionary.length,2270);
 assert.equal(count(englishDictionary,word=>!!word.definitionMs),2270);
 assert.equal(englishPhrases.length,25);
 assert.equal(count(englishPhrases,word=>!!word.definitionMs),25);
 assert.equal(count(englishDictionary,word=>word.examples?.length>0),2270);
 assert.equal(count(englishDictionary,word=>word.exampleMsReviewed&&!!word.exampleMs),18);
 assert.equal(count(englishPhrases,word=>word.examples?.length>0),25);
 assert.equal(count(englishPhrases,word=>word.exampleMsReviewed&&!!word.exampleMs),25);
 assert.equal(englishDictionary.length+englishPhrases.length,2295);
 assert.equal(count([...englishDictionary,...englishPhrases],word=>word.exampleMsReviewed&&!!word.exampleMs),43);

 // Execute the same runtime pool builder against the selected English pairs.
 // This measures cards that can actually produce four distinct answer choices,
 // rather than counting raw dictionary records.
 const translationForSource=flashcards.match(/function translationFor\(word\)\{[\s\S]*?\n  \}/)?.[0];
 const questionKeySource=flashcards.match(/function questionKey\(card\)\{[^\n]+/)?.[0];
 const poolBuilderSource=flashcards.match(/function buildRoundPools\(deck\)\{[\s\S]*?\n  \}/)?.[0];
 const eligibilitySource=flashcards.match(/function englishModeEligibilityStats\(deck=words\("en"\)\)\{[\s\S]*?\n  \}/)?.[0];
 assert.ok(translationForSource&&questionKeySource&&poolBuilderSource&&eligibilitySource,"runtime eligibility helpers must be present");
 vm.runInContext(
  'const state={game:{learningLanguage:"en",translationLanguage:"en"},mode:"word",weakOnly:false,weakKeys:new Set()}; const course="en"; const translationLanguage="en"; '+questionKeySource+' '+translationForSource+' '+poolBuilderSource+' '+eligibilitySource+'; window.__englishModeEligibility=englishModeEligibilityStats;',
  context
 );
 context.window.__englishFlashcardDeck=[...englishDictionary,...englishPhrases];
 const modeEligibility=context.window.__englishModeEligibility(context.window.__englishFlashcardDeck);
 console.log("U3.6 English Flashcard runtime eligibility",JSON.stringify(modeEligibility));
 for(const language of ["en","zh","ms"]){
  assert.ok(modeEligibility[language].word>0,language+" Word Recall must have four-choice candidates");
  assert.ok(modeEligibility[language].definition>0,language+" Definition Recall must have four-choice candidates");
  assert.ok(modeEligibility[language].mixed.total>0,language+" Mixed Recall must have eligible candidates");
 }
 assert.equal(modeEligibility.en.sentence,2295);
 assert.equal(modeEligibility.zh.sentence,2295);
 assert.equal(modeEligibility.ms.sentence,43,"Malay Sentence Recall must remain restricted to reviewed examples");
 assert.equal(modeEligibility.ms.mixed.sentence,43);


 assert.equal(chineseFlashcards.length,1483);
 assert.equal(count(chineseFlashcards,word=>!!word.definitionMs),1483);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="characters"),519);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="characters"&&!!word.definitionMs),519);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="characters"&&word.examples?.length>0),519);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="characters"&&word.exampleMsReviewed&&!!word.exampleMs),0);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="vocabulary"),904);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="vocabulary"&&!!word.definitionMs),904);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="vocabulary"&&word.examples?.length>0),119); // Phase 5 exposes the existing authored Chinese examples to Sentence Recall.
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="vocabulary"&&word.exampleMsReviewed&&!!word.exampleMs),18);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="phrases"),60);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="phrases"&&!!word.definitionMs),60);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="phrases"&&word.examples?.length>0),60);
 assert.equal(count(chineseFlashcards,word=>word.cardKind==="phrases"&&word.exampleMsReviewed&&!!word.exampleMs),24);
 assert.equal(count(chineseFlashcards,word=>!!word.exampleMs),639);
 assert.equal(count(chineseFlashcards,word=>word.examples?.length>0),698); // Phase 5 exposes the full authored Chinese sentence inventory.
 assert.equal(count(chineseFlashcards,word=>word.exampleMsReviewed&&!!word.exampleMs),42);
 assert.equal(count(chineseFlashcards,word=>!word.definitionMs),0);
});


test("Phase 5 Chinese phrase batch has Malay support but keeps generated examples unreviewed",()=>{
 const source=JSON.parse(fs.readFileSync("content/flashcards/chinese-cards.draft.json","utf8"));
 const batch=source.phrases.filter(card=>(card.sourceIds||[]).includes("u3.5-phase5-phrase-expansion"));
 assert.equal(batch.length,36);
 const context={window:{}};
 vm.runInNewContext(fs.readFileSync("data/languages/malay-learning-support-flashcards.js","utf8"),context);
 const overlay=context.window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.flashcards?.zh||{};
 for(const card of batch){
  const row=overlay[card.word];
  assert.ok(row?.definitionMs,card.word+" has no Malay definition");
  assert.ok(row?.exampleMs,card.word+" has no Malay example translation");
  assert.equal(row.exampleMsReviewed,false,card.word+" must not enter Malay Sentence Recall before human review");
  assert.equal(row.reviewStatus,"pending",card.word+" must remain pending human review");
 }
});
