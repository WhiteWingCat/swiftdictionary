import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateJapaneseSourceContent } from "../scripts/japanese/validate-japanese-source-content.mjs";

const source=JSON.parse(fs.readFileSync("content/languages/ja/dictionary/source-content.json","utf8"));
const clone=()=>structuredClone(source);

test("U4.0 Japanese source catalogue validates without target-language translations",()=>{
  const result=validateJapaneseSourceContent(source);
  assert.deepEqual(result,{valid:true,charactersChecked:82,wordsChecked:1794,lexicalHeadwordsChecked:1794,minimumHeadwords:0,errors:[]});
  assert.equal(source.releaseStatus,"in-progress");
  assert.equal(source.contentVersion,"u4.0-ja-source-batch-04-family-01-quality-batch-47");
  assert.ok(source.words.some(item=>item.id==="ja.word.getsuyoubi"&&item.reading==="げつようび"));
  assert.ok(source.words.some(item=>item.id==="ja.word.kazoku"&&item.characterComponents.includes("ja.kanji.ie")));
  assert.equal(source.words.find(item=>item.id==="ja.word.seikaku").senses[0].examples[0].romaji,"kensanokekkahakirokutoseikakuniitchishimashita");
  assert.equal(source.characters.find(item=>item.character==="学").readings.length,3);
  assert.ok(source.characters.find(item=>item.character==="学").readings.some(item=>item.kana==="がっ"&&item.contextWordId==="ja.word.gakkou"));
});

test("batch 02 includes contextual readings for reused kanji and new character relationships",()=>{
  const day=source.characters.find(item=>item.character==="日");
  assert.ok(day.readings.some(item=>item.kana==="び"&&item.contextWordId==="ja.word.getsuyoubi"));
  assert.ok(day.relatedWordIds.includes("ja.word.mainichi"));
  const home=source.characters.find(item=>item.character==="家");
  assert.ok(home.readings.some(item=>item.kana==="いえ"&&item.contextWordId==="ja.word.ie"));
  assert.ok(home.readings.some(item=>item.kana==="か"&&item.contextWordId==="ja.word.kazoku"));
});

test("Japanese source records keep Translation Bus outputs separate",()=>{
  const candidate=clone();
  candidate.words[0].senses[0].translations={en:"mountain",zh:"山",ms:"gunung"};
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("translations must be stored separately")));
});

test("the 1,000 lexical-headword release target passes at the current source count",()=>{
  assert.equal(validateJapaneseSourceContent(source).valid,true);
  const result=validateJapaneseSourceContent(source,{minimumHeadwords:1000});
  assert.equal(result.valid,true);
  assert.equal(result.lexicalHeadwordsChecked,1794);
});

test("kanji in a lexical headword must have character records and reciprocal relationships",()=>{
  const candidate=clone();
  candidate.words.find(item=>item.id==="ja.word.gakkou").characterComponents=["ja.kanji.gaku"];
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(!result.errors.some(error=>error.includes("writtenForm contains kanji 校 without a character record")));
  assert.ok(result.errors.some(error=>error.includes("characterComponents is missing ja.kanji.kou")));
});

test("character readings must resolve to a real word context containing that character",()=>{
  const candidate=clone();
  candidate.characters.find(item=>item.id==="ja.kanji.gaku").readings[0].contextWordId="ja.word.missing";
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("contextWordId references unknown word ja.word.missing")));
});

test("furigana segments must align to the exact written form and kana reading",()=>{
  const candidate=clone();
  candidate.words.find(item=>item.id==="ja.word.gakkou").furigana[0].reading="がく";
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("furigana readings must concatenate")));
});

test("kanji-bearing headwords require aligned furigana for expanded learning panels",()=>{
  const candidate=clone();
  delete candidate.words.find(item=>item.id==="ja.word.gakkou").furigana;
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("furigana is required for kanji-bearing headwords")));
});

test("Japanese readings require kana and romaji is kept as a separate Latin-script aid",()=>{
  const candidate=clone();
  candidate.words[0].reading="yama";
  candidate.words[0].romaji="やま";
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("words[0].reading must contain a kana reading")));
  assert.ok(result.errors.some(error=>error.includes("words[0].romaji must contain a Latin-script romaji reading")));
});

test("JLPT levels are explicitly estimated with a rationale",()=>{
  const candidate=clone();
  candidate.words[0].jlpt.band="N6";
  candidate.words[0].jlpt.classification="official";
  candidate.words[0].jlpt.rationale="TODO";
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("band must be N5")));
  assert.ok(result.errors.some(error=>error.includes("classification must be estimated")));
  assert.ok(result.errors.some(error=>error.includes("rationale must explain")));
});

test("verbs and adjectives require a matching Japanese conjugation class",()=>{
  const candidate=clone();
  delete candidate.words.find(item=>item.id==="ja.word.manabu").conjugationClass;
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("conjugationClass is required")));
});

test("source provenance is mandatory and model-assisted material must be traceable",()=>{
  const candidate=clone();
  delete candidate.words[0].provenance.modelVersion;
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("modelVersion is required")));
});

test("kanji readings must match the furigana in their stated context word",()=>{
  const candidate=clone();
  candidate.characters.find(item=>item.id==="ja.kanji.yama").readings[0].kana="さん";
  candidate.characters.find(item=>item.id==="ja.kanji.yama").readings[0].romaji="san";
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("contextual kana must match an aligned furigana segment")));
});

test("character grid reading is an explicitly selected contextual reading",()=>{
  const candidate=clone();
  candidate.characters.find(item=>item.id==="ja.kanji.gaku").gridReadingId="ja.reading.not-owned";
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("gridReadingId must reference one of this character's readings")));
});

test("standalone character word links must point to the exact standalone lexical entry",()=>{
  const candidate=clone();
  candidate.characters.find(item=>item.id==="ja.kanji.yama").standaloneWordId="ja.word.gakkou";
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("standaloneWordId must reference the standalone lexical entry")));
});


test("batch 04 adds 1,144 tagged entries and source filter metadata",()=>{
  const batch=source.words.filter(item=>item.provenance?.sourceName==="SwiftDictionary U4.0 original Japanese vocabulary batch 04");
  assert.equal(batch.length,1144);
  assert.ok(source.words.every(item=>Array.isArray(item.categories)&&item.categories.length>0));
  assert.ok(batch.some(item=>item.partOfSpeech.includes("verb")));
  assert.ok(batch.some(item=>item.partOfSpeech.includes("i-adjective")));
  assert.ok(batch.some(item=>item.partOfSpeech.includes("na-adjective")));
  assert.ok(batch.some(item=>item.partOfSpeech.includes("adverb")));
  assert.ok(batch.some(item=>item.partOfSpeech.includes("conjunction")));
  assert.ok(batch.some(item=>item.partOfSpeech.includes("interjection")));
  assert.ok(batch.every(item=>item.categories.every(category=>typeof category==="string")));
});


test("Japanese Dictionary topic IDs and part-of-speech tags are validated",()=>{
  const candidate=clone();
  candidate.words[0].categories=["not-a-japanese-topic"];
  candidate.words[0].partOfSpeech=["unknown-class"];
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("unsupported topic filter ID")));
  assert.ok(result.errors.some(error=>error.includes("unsupported Japanese word-class tag")));
});

test("curated Japanese word families connect real headwords through explicit shared-kanji relationships",()=>{
  assert.equal(source.wordFamilies.length,9);
  const byId=new Map(source.words.map(word=>[word.id,word]));
  for(const family of source.wordFamilies){
    assert.ok(family.memberWordIds.length>=2);
    assert.ok(family.memberWordIds.includes(family.representativeWordId));
    assert.ok(family.relationships.length>0);
    for(const wordId of family.memberWordIds){
      const word=byId.get(wordId);
      assert.ok(word, "missing family member "+wordId);
      assert.ok(word.wordFamilyIds.includes(family.id));
      assert.ok(word.relatedWordIds.some(id=>family.memberWordIds.includes(id)&&id!==wordId));
      assert.ok(word.characterComponents.includes(family.characterId));
    }
  }
});

test("Japanese word-family validator rejects unknown members and invalid shared-kanji edges",()=>{
  const candidate=clone();
  candidate.wordFamilies[0].memberWordIds.push("ja.word.not-present");
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("memberWordIds references unknown word")));
});

test("Japanese word-family validator rejects a member that does not contain the declared kanji",()=>{
  const candidate=clone();
  candidate.wordFamilies[0].memberWordIds.push("ja.word.umareru");
  candidate.words.find(word=>word.id==="ja.word.umareru").wordFamilyIds.push(candidate.wordFamilies[0].id);
  const result=validateJapaneseSourceContent(candidate);
  assert.ok(result.errors.some(error=>error.includes("does not contain the declared shared character")));
});
