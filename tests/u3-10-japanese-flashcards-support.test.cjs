const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const read=name=>fs.readFileSync(path.resolve(__dirname,"..",name),"utf8");
const flashcards=read("flashcards.js");
const start=flashcards.indexOf("function translationFor(word)");
const end=flashcards.indexOf("function weakMemoryDescription",start);
assert.ok(start>=0&&end>start,"Flashcards translation resolver exists");
const resolver=flashcards.slice(start,end)+"window.__translationFor=translationFor;";
const window={};
const state={game:{translationLanguage:"ja",learningLanguage:"en"},reviewSession:null};
const sandbox={window,state,translationLanguage:"ja",course:"en"};
vm.runInNewContext(resolver,sandbox);
const translationFor=window.__translationFor;

test("Japanese Dictionary translations are selected for English, Chinese and Malay Flashcards",()=>{
 const cases=[
  ["en",{course:"en",definitionJa:"正確な説明",translationJa:"正確な",headwordTranslations:{ja:"正確な"}}],
  ["zh",{course:"zh",definitionJa:"猫についての説明",translationJa:"猫",headwordTranslations:{ja:"猫"}}],
  ["ms",{course:"ms",definitionJa:"存在することの説明",translationJa:"ある",headwordTranslations:{ja:"ある"}}]
 ];
 for(const [learning,word] of cases){
  state.game={translationLanguage:"ja",learningLanguage:learning};
  assert.ok(translationFor(word),learning+" course returns Japanese support");
  assert.equal(translationFor(word),word.definitionJa,learning+" prefers the Japanese definition");
 }
});

test("Flashcards Japanese fallback supports headword and custom-card translations",()=>{
 state.game={translationLanguage:"ja",learningLanguage:"en"};
 assert.equal(translationFor({course:"en",headwordTranslations:{ja:"達成する"}}),"達成する");
 assert.equal(translationFor({_flashCard:{translation_language_code:"ja",translation_text:"独自の日本語訳"}}),"独自の日本語訳");
});

test("Flashcards and EducationTile use Japanese localization hooks and labels",()=>{
 assert.match(flashcards,/language==="ja"\?\(window\.SwiftUILocalization\?\.translateCopy\(en\)\|\|en\)/);
 const games=read("games.js");
 assert.match(games,/selected==="ja"\?"日本語訳："/);
 assert.match(games,/state\.session\?\.translation_language_code==="ja"\?"日本語の解説："/);
 assert.match(games,/translationLanguage==="ja"\?"初級"/);
});
