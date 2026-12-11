import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function load(files) {
  const context = { window: {} };
  vm.createContext(context);
  for (const file of files) vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return context.window;
}

const english = load([
  "data/languages/english-lessons.js",
  "data/english-lessons-expansion.js",
  "data/english-lessons-u3-6-tranche-01.js",
  "data/english-lessons-u3-6-tranche-02.js",
  "data/english-lessons-u3-6-tranche-03.js",
  "data/english-lessons-u3-6-tranche-04.js",
  "data/english-lessons-u3-6-tranche-05.js",
  "data/english-lessons-u3-6-tranche-06.js"
]);
const malay = load([
  "data/languages/english-lessons.js",
  "data/english-lessons-expansion.js",
  "data/english-lessons-u3-6-tranche-01.js",
  "data/english-lessons-u3-6-tranche-02.js",
  "data/english-lessons-u3-6-tranche-03.js",
  "data/english-lessons-u3-6-tranche-04.js",
  "data/english-lessons-u3-6-tranche-05.js",
  "data/english-lessons-u3-6-tranche-06.js",
  "data/languages/malay-lesson-translations.js",
  "data/languages/english-u3-6-lessons-ms-tranche-01.js",
  "data/languages/english-u3-6-lessons-ms-tranche-02.js",
  "data/languages/english-u3-6-lessons-ms-tranche-03.js",
  "data/languages/english-u3-6-lessons-ms-tranche-04.js",
  "data/languages/english-u3-6-lessons-ms-tranche-05.js",
  "data/languages/english-u3-6-lessons-ms-tranche-06.js"
]);

test("U3.6 English lesson tranches add 52 new lessons with the planned level distribution", () => {
  const ids = Object.values(english.SWIFT_ENGLISH_LESSONS).flat().map(x => x.id);
  assert.equal(ids.length, 72);
  assert.equal(new Set(ids).size, 72);
  for (const id of ["b-adjectives-adverbs","b-comparatives-superlatives","b-prepositions-time-place","b-future-forms","i-relative-clauses","i-gerunds-infinitives","a-paraphrase-synthesis","a-argument-evidence","b-adverbs-frequency","b-modal-can-could","b-imperatives-instructions","b-basic-connectors","b-countable-uncountable","b-articles-a-an-the","b-past-continuous","b-possessives-pronouns","i-present-perfect-experience","i-past-perfect","i-conditionals-zero-first","i-passive-present-past","i-reported-speech-statements","i-gerund-after-prepositions","a-inversion-emphasis","a-subjunctive-formal","a-cleft-sentences","a-hedging-academic","a-parallel-structure","b-subject-object-pronouns","b-there-is-are","i-future-perfect-continuous","i-modal-deduction","i-question-tags","i-relative-pronoun-omission","i-participle-adjectives","i-used-to-would","i-causative-have-get","a-nominalisation","a-advanced-conditionals","a-concession-although-despite","a-participle-clauses","a-argument-counterargument","a-register-genre","b-demonstratives","b-possessive-determiners-pronouns","i-indirect-questions","i-narrative-past-perfect","i-adjective-preposition-patterns","a-ellipsis-substitution","a-stance-reporting-verbs","a-metadiscourse-signposting","a-evidence-qualification","a-lexical-precision-colligation"]) {
    assert.ok(ids.includes(id), "missing " + id);
  }
  assert.equal(english.SWIFT_ENGLISH_LESSONS.beginner.length, 24);
  assert.equal(english.SWIFT_ENGLISH_LESSONS.intermediate.length, 24);
  assert.equal(english.SWIFT_ENGLISH_LESSONS.advanced.length, 24);
});

test("all added lessons have English, Simplified Chinese and Malay body and practice coverage", () => {
  const ids = ["b-adjectives-adverbs","b-comparatives-superlatives","b-prepositions-time-place","b-future-forms","i-relative-clauses","i-gerunds-infinitives","a-paraphrase-synthesis","a-argument-evidence","b-adverbs-frequency","b-modal-can-could","b-imperatives-instructions","b-basic-connectors","b-countable-uncountable","b-articles-a-an-the","b-past-continuous","b-possessives-pronouns","i-present-perfect-experience","i-past-perfect","i-conditionals-zero-first","i-passive-present-past","i-reported-speech-statements","i-gerund-after-prepositions","a-inversion-emphasis","a-subjunctive-formal","a-cleft-sentences","a-hedging-academic","a-parallel-structure","b-subject-object-pronouns","b-there-is-are","i-future-perfect-continuous","i-modal-deduction","i-question-tags","i-relative-pronoun-omission","i-participle-adjectives","i-used-to-would","i-causative-have-get","a-nominalisation","a-advanced-conditionals","a-concession-although-despite","a-participle-clauses","a-argument-counterargument","a-register-genre","b-demonstratives","b-possessive-determiners-pronouns","i-indirect-questions","i-narrative-past-perfect","i-adjective-preposition-patterns","a-ellipsis-substitution","a-stance-reporting-verbs","a-metadiscourse-signposting","a-evidence-qualification","a-lexical-precision-colligation"];
  for (const id of ids) {
    const lesson = Object.values(english.SWIFT_ENGLISH_LESSONS).flat().find(x => x.id === id);
    const zh = english.SWIFT_ENGLISH_LESSON_TRANSLATIONS[id];
    const ms = malay.SWIFT_LESSON_TRANSLATIONS_MS.en[id];
    for (const field of ["topic","title","summary","explanation"]) {
      assert.ok(typeof lesson[field] === "string" && lesson[field].trim(), id + " English " + field);
      assert.ok(typeof zh[field] === "string" && zh[field].trim(), id + " Chinese " + field);
      assert.ok(typeof ms[field] === "string" && ms[field].trim(), id + " Malay " + field);
    }
    for (const field of ["points","examples","mistakes"]) {
      assert.ok(Array.isArray(lesson[field]) && lesson[field].length >= (field === "mistakes" ? 2 : 3), id + " English " + field);
      assert.ok(Array.isArray(zh[field]) && zh[field].length === lesson[field].length, id + " Chinese " + field);
      assert.ok(Array.isArray(ms[field]) && ms[field].length === lesson[field].length, id + " Malay " + field);
      for (const [language, values] of [["Chinese",zh[field]],["Malay",ms[field]]]) {
        assert.ok(values.every(value => typeof value === "string" && value.trim()), id + " " + language + " " + field);
      }
    }
    assert.ok(lesson.practices.length >= 5, id + " English practice count");
    assert.ok(lesson.practices.every(p => Array.isArray(p.options) && Number.isInteger(p.answer)), id + " practice option and answer shape");
    for (const [language, translated] of [["Chinese",zh.practices],["Malay",ms.practices]]) {
      assert.equal(translated.length, lesson.practices.length, id + " " + language + " practice count");
      const finalTranche = ["b-demonstratives","b-possessive-determiners-pronouns","i-indirect-questions","i-narrative-past-perfect","i-adjective-preposition-patterns","a-ellipsis-substitution","a-stance-reporting-verbs","a-metadiscourse-signposting","a-evidence-qualification","a-lexical-precision-colligation"].includes(id);
      if (finalTranche) {
        for (let i=0;i<lesson.practices.length;i++) {
          assert.ok(typeof translated[i]?.q === "string" && translated[i].q.trim(), id + " " + language + " prompt " + i);
          assert.equal(translated[i].options.length, lesson.practices[i].options.length, id + " " + language + " options " + i);
          assert.ok(translated[i].options.every(x => typeof x === "string" && x.trim()), id + " " + language + " option text " + i);
        }
      }
    }
    assert.ok(lesson.practices.every(p => Number.isInteger(p.answer) && p.answer >= 0 && p.answer < p.options.length), id + " answer index");
    if (["b-demonstratives","b-possessive-determiners-pronouns","i-indirect-questions","i-narrative-past-perfect","i-adjective-preposition-patterns","a-ellipsis-substitution","a-stance-reporting-verbs","a-metadiscourse-signposting","a-evidence-qualification","a-lexical-precision-colligation"].includes(id)) {
      assert.equal(lesson.points.length,5,id+" final tranche points");
      assert.equal(lesson.examples.length,5,id+" final tranche examples");
      assert.equal(lesson.mistakes.length,3,id+" final tranche mistakes");
    }
  }
});

test("English-to-English lesson packages skip self-translation registration", () => {
  const context = { window: {} };
  vm.createContext(context);
  for (const file of [
    "js/core/language-registry.js",
    "js/core/content-contracts.js",
    "js/core/translation-registry.js",
    "js/core/content-packages.js"
  ]) vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  const pack = context.window.SWIFT_CONTENT_PACKAGES.createPackage({
    languageCode: "en",
    translationLanguageCode: "en",
    contentVersion: "u3.6-test",
    content: { lessons: { permanent: [], translations: english.SWIFT_ENGLISH_LESSON_TRANSLATIONS } }
  });
  assert.equal(pack.lessons.translations.length, 0);
  assert.ok(pack.lessons.legacyTranslations["b-future-forms"]);
});
