import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const source=fs.readFileSync(path.join(root,"japanese-category-filters.js"),"utf8");
const catalog=JSON.parse(fs.readFileSync(path.join(root,"content/languages/ja/dictionary/source-content.json"),"utf8"));
const context={window:{},Set,Array,String};
vm.createContext(context);
vm.runInContext(source,context);
const filters=context.window.SWIFT_JAPANESE_DICTIONARY_FILTERS;

test("Japanese Dictionary publishes topic, word-class, JLPT and writing-system filters",()=>{
  assert.ok(filters);
  assert.ok(filters.categories.length>=18);
  assert.ok(filters.wordClasses.some(x=>x.id==="noun"));
  assert.ok(filters.wordClasses.some(x=>x.id==="verb"));
  assert.ok(filters.wordClasses.some(x=>x.id==="conjunction"));
  assert.deepEqual([...filters.jlptBands],["all","N5","N4","N3","N2","N1"]);
  assert.ok(filters.writingSystems.some(x=>x.id==="kanji"));
});

test("Japanese topic, part-of-speech, JLPT and script filters compose together",()=>{
  const item={writtenForm:"カメラ",categories:["technology"],partOfSpeech:["noun"],jlpt:{band:"N3"}};
  assert.equal(filters.matches(item,{topic:"technology",part:"noun",jlpt:"N3",writing:"katakana"}),true);
  assert.equal(filters.matches(item,{topic:"food"}),false);
  assert.equal(filters.matches(item,{part:"verb"}),false);
  assert.equal(filters.matches(item,{jlpt:"N5"}),false);
  assert.equal(filters.matches(item,{writing:"kanji"}),false);
});

test("Japanese filter categories and word classes are stable and unique",()=>{
  assert.equal(new Set(filters.categories.map(x=>x.id)).size,filters.categories.length);
  assert.equal(new Set(filters.wordClasses.map(x=>x.id)).size,filters.wordClasses.length);
  assert.equal(filters.scriptMatches({writtenForm:"学校"},"kanji"),true);
  assert.equal(filters.scriptMatches({writtenForm:"ねこ"},"kana"),true);
  assert.equal(filters.scriptMatches({writtenForm:"テレビ"},"katakana"),true);
});

test("every source topic tag has a Japanese filter definition",()=>{
  const sourceTopics=[...new Set(catalog.words.flatMap(item=>item.categories||[]))];
  const filterTopics=[...filters.categories].map(item=>item.id);
  assert.deepEqual(sourceTopics.filter(id=>!filterTopics.includes(id)),[]);
});
