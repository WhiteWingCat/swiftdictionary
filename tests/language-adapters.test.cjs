const test=require("node:test");
const assert=require("node:assert/strict");
global.window={};
require("../js/core/language-registry.js");
require("../js/languages/adapters.js");
const adapters=window.SWIFT_LANGUAGE_ADAPTERS;

test("English adapter searches whole words and retains IPA semantics",()=>{
 const a=adapters.get("en");
 assert.equal(a.gridMode,"word");
 assert.equal(a.matchesGridEntry({word:"hello"}),true);
 assert.equal(a.matchesSearch({word:"Hello"},"hell"),true);
 assert.equal(a.matchesSearch({word:"hello"},"greeting"),false);
 assert.equal(a.displayPronunciation({phonetic:"/həˈləʊ/"}),"/həˈləʊ/");
});
test("Chinese adapter retains single-Han grid and Pinyin search",()=>{
 const a=adapters.get("zh");
 assert.equal(a.gridMode,"single-han");
 assert.equal(a.matchesGridEntry({word:"学"}),true);
 assert.equal(a.matchesGridEntry({word:"学习"}),false);
 assert.equal(a.matchesSearch({word:"学",phonetic:"xué"},"xue"),true);
});
test("Malay adapter has independent Malay locale and affix-aware search forms",()=>{
 const a=adapters.get("ms");
 assert.equal(a.locale,"ms-MY");
 assert.equal(a.morphology,"malay-affixation");
 assert.deepEqual(a.flashcardModes,["word","definition","mixed","sentence"]);
 assert.ok(a.flashcardCardSets.includes("common"));
 assert.equal(a.matchesSearch({word:"berjalan",searchForms:["jalan","berjalan"]},"jalan"),true);
 assert.equal(a.matchesGridEntry({word:"berjalan"}),true);
});

test("Japanese adapter preserves authored NFC text and applies compatibility folding only to search",()=>{
 const a=adapters.get("ja");
 assert.equal(a.locale,"ja-JP");
 assert.equal(a.gridMode,"word");
 assert.equal(a.morphology,"japanese-inflection");
 assert.equal(a.normaliseSource("か"+String.fromCharCode(0x3099)),"が");
 assert.equal(a.normaliseSearch("ｶﾀｶﾅ"),a.normaliseSearch("カタカナ"));
 assert.equal(a.normaliseSearch("日本 語"),a.normaliseSearch("日本語"));
 assert.equal(a.matchesSearch({word:"日本語",reading:"にほんご",romaji:"nihongo"},"にほん"),true);
 assert.equal(a.matchesSearch({word:"食べる",reading:"たべる"},"たべ"),true);
 assert.equal(a.matchesSearch({word:"今日",pronunciation:"きょう"},"きょう"),true);
 assert.equal(a.matchesSearch({word:"日本語",phonetic:"にほんご"},"にほんご"),true);
 assert.equal(a.matchesSearch({word:"食べる",searchForms:["食べます","食べた"]},"食べます"),true);
 assert.equal(a.matchesSearch({word:"食べる",forms:[{surface:"食べました",reading:"たべました",formType:"polite-past"}]},"たべました"),true);
 assert.equal(a.matchesSearch({word:"食べる",morphology:{forms:[{surface:"食べない",reading:"たべない"}]}},"食べない"),true);
 assert.equal(a.matchesGridEntry({word:"食べる"}),true);
 assert.equal(a.displayPronunciation({reading:"たべる"}),"たべる");
 assert.equal(a.getLabel(),"日本語");
 assert.equal(a.normaliseSource("ｶﾀｶﾅ"),"ｶﾀｶﾅ","source text must not be compatibility-folded");
});

test("Japanese adapter exposes Unicode-aware word segmentation without external dictionaries",()=>{
 const a=adapters.get("ja");
 const tokens=a.tokenize("私は日本語を勉強します。");
 assert.ok(Array.isArray(tokens),"the current runtime should provide Intl.Segmenter");
 assert.deepEqual(tokens.filter(token=>token.isWordLike).map(token=>token.segment),
  ["私","は","日本語","を","勉強","し","ます"]);
 assert.equal(tokens.find(token=>token.segment==="日本語").index,2);
 assert.equal(tokens.at(-1).segment,"。");
});
