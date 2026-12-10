import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = JSON.parse(fs.readFileSync("content/flashcards/chinese-cards.draft.json", "utf8"));
const generatedText = fs.readFileSync("data/chinese-flashcards.js", "utf8");
const generated = JSON.parse(generatedText.slice(generatedText.indexOf("=") + 1).trim().replace(/;$/, ""));
const all = [...source.characters, ...source.vocabulary, ...source.phrases];
const normalize = value => String(value || "").normalize("NFKC").replace(/[\\s\\p{P}\\p{S}]+/gu, "").toLocaleLowerCase();
const blank = (sentence, word) => String(sentence || "").split(String(word || "")).join("_____").replace(/(?:_____){2,}/g, "_____");

test("Chinese Flashcard mode expansion preserves the 1,483-card bank and audited coverage", () => {
  assert.equal(all.length, 1483);
  assert.equal(source.phrases.length, 60);
  assert.equal(source.status, "draft");
  assert.equal(all.filter(card => card.availableModes.includes("word")).length, 1483);
  assert.equal(all.filter(card => card.availableModes.includes("definition")).length, 201);
  assert.equal(all.filter(card => card.availableModes.includes("translation") && card.translationLanguages.includes("en") && card.translationEn).length, 1451);
  assert.equal(all.filter(card => card.availableModes.includes("translation") && card.translationLanguages.includes("zh") && card.translationZh && !normalize(card.translationZh).includes(normalize(card.word)) && normalize(card.translationZh) !== normalize(card.definitionCueZh || card.definitionZh)).length, 227);
  assert.equal(all.filter(card => card.availableModes.includes("sentence")).length, 697);
});

test("Definition Recall cues are distinct from their Chinese answer", () => {
  const cards = all.filter(card => card.availableModes.includes("definition"));
  assert.equal(cards.length, 201);
  for (const card of cards) {
    const cue = card.definitionCueZh || card.definitionZh;
    assert.ok(cue, card.word + " has no definition cue");
    assert.equal(normalize(cue).includes(normalize(card.word)), false, card.word + " leaks into its definition cue");
  }
  assert.equal(new Set(cards.map(card => normalize(card.definitionCueZh || card.definitionZh))).size, cards.length);
});

test("Sentence Recall blanks each target and keeps every cue unique", () => {
  const cards = all.filter(card => card.availableModes.includes("sentence"));
  const cues = cards.map(card => {
    const sentence = card.sentenceExampleZh || card.exampleZh;
    assert.ok(sentence && sentence.includes(card.word), card.word + " has no target-bearing sentence");
    return normalize(blank(sentence, card.word));
  });
  assert.equal(new Set(cues).size, cues.length);
});

test("Chinese same-language Translation Recall cues are non-empty and do not expose the answer", () => {
  const cards = all.filter(card => card.availableModes.includes("translation") && card.translationLanguages.includes("zh"));
  assert.equal(cards.length, 227);
  assert.equal(new Set(cards.map(card => normalize(card.translationZh))).size, cards.length);
  for (const card of cards) {
    assert.ok(card.translationZh, card.word + " has no Chinese cue");
    assert.equal(normalize(card.translationZh).includes(normalize(card.word)), false, card.word + " appears in its Chinese cue");
    assert.notEqual(normalize(card.translationZh), normalize(card.definitionCueZh || card.definitionZh), card.word + " duplicates its definition cue");
  }
});

test("Generated runtime bank exactly matches the draft source and remains draft-only", () => {
  assert.equal(generated.status, "draft");
  assert.deepEqual(generated.characters, source.characters);
  assert.deepEqual(generated.vocabulary, source.vocabulary);
  assert.deepEqual(generated.phrases, source.phrases);
});

test("Malay Sentence Recall remains gated by reviewed Malay example metadata", () => {
  const runtime = fs.readFileSync("flashcards.js", "utf8");
  assert.match(runtime, /mode==="sentence"&&language==="ms"\)return !!\(w\.exampleMsReviewed&&w\.exampleMs&&cueFor\(w,mode\)\)/);
});
