import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const files = [
  "data/languages/english-lessons.js",
  "data/english-lessons-expansion.js",
  "data/english-lessons-u3-6-tranche-01.js",
  "data/english-lessons-u3-6-tranche-02.js",
  "data/english-lessons-u3-6-tranche-03.js",
  "data/english-lessons-u3-6-tranche-04.js",
  "data/english-lessons-u3-6-tranche-05.js",
  "data/english-lessons-u3-6-tranche-06.js"
];
const supportFiles = [
  "data/languages/malay-lesson-translations.js",
  "data/languages/english-lessons-ms-legacy-detail.js",
  "data/languages/english-lessons-ms-expansion.js",
  "data/languages/english-u3-6-lessons-ms-tranche-01.js",
  "data/languages/english-u3-6-lessons-ms-tranche-02.js",
  "data/languages/english-u3-6-lessons-ms-tranche-03.js",
  "data/languages/english-u3-6-lessons-ms-tranche-04.js",
  "data/languages/english-u3-6-lessons-ms-tranche-05.js",
  "data/languages/english-u3-6-lessons-ms-tranche-06.js",
  "data/languages/malay-learning-support-lessons.js"
];

function load(sources) {
  const context = { window: {} };
  vm.createContext(context);
  for (const file of sources) {
    vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  }
  return context.window;
}

test("all 72 permanent English lessons have Chinese and Malay lesson/practice translations", () => {
  const english = load(files);
  const malay = load([...files, ...supportFiles]);
  const catalogue = english.SWIFT_ENGLISH_LESSONS;
  const lessons = Object.values(catalogue).flat();
  assert.equal(lessons.length, 72);
  assert.equal(new Set(lessons.map(item => item.id)).size, 72);

  const zh = english.SWIFT_ENGLISH_LESSON_TRANSLATIONS;
  const ms = malay.SWIFT_LESSON_TRANSLATIONS_MS.en;
  const legacyPractice = malay.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS.lessons.en;

  for (const lesson of lessons) {
    const zhRecord = zh[lesson.id];
    const msRecord = ms[lesson.id];
    assert.ok(zhRecord, lesson.id + " Chinese translation record");
    assert.ok(msRecord, lesson.id + " Malay translation record");

    for (const field of ["topic", "title", "summary", "explanation"]) {
      assert.ok(typeof zhRecord[field] === "string" && zhRecord[field].trim(), lesson.id + " Chinese " + field);
      assert.ok(typeof msRecord[field] === "string" && msRecord[field].trim(), lesson.id + " Malay " + field);
    }
    for (const field of ["points", "mistakes"]) {
      assert.ok(Array.isArray(zhRecord[field]), lesson.id + " Chinese " + field);
      assert.ok(Array.isArray(msRecord[field]), lesson.id + " Malay " + field);
      assert.equal(zhRecord[field].length, lesson[field].length, lesson.id + " Chinese " + field + " count");
      assert.equal(msRecord[field].length, lesson[field].length, lesson.id + " Malay " + field + " count");
    }
    if (lesson.breakdown) {
      for (const [language, translated] of [["Chinese", zhRecord.breakdown], ["Malay", msRecord.breakdown]]) {
        assert.ok(translated?.title && translated?.intro, lesson.id + " " + language + " breakdown heading");
        assert.equal(translated.parts?.length, lesson.breakdown.parts?.length, lesson.id + " " + language + " breakdown parts");
        assert.ok(translated.parts.every(part => part.label?.trim()), lesson.id + " " + language + " breakdown labels");
      }
    }

    const zhPractice = zhRecord.practices;
    const msPractice = msRecord.practices || legacyPractice[lesson.id];
    assert.ok(Array.isArray(zhPractice), lesson.id + " Chinese practice translations");
    assert.ok(Array.isArray(msPractice), lesson.id + " Malay practice translations");
    assert.equal(zhPractice.length, lesson.practices.length, lesson.id + " Chinese practice count");
    assert.equal(msPractice.length, lesson.practices.length, lesson.id + " Malay practice count");

    for (let index = 0; index < lesson.practices.length; index++) {
      for (const [language, translated] of [["Chinese", zhPractice[index]], ["Malay", msPractice[index]]]) {
        assert.ok(typeof translated?.q === "string" && translated.q.trim(), lesson.id + " " + language + " prompt " + index);
        assert.ok(Array.isArray(translated.options), lesson.id + " " + language + " options " + index);
        assert.equal(translated.options.length, lesson.practices[index].options.length, lesson.id + " " + language + " option count " + index);
        assert.ok(translated.options.every(option => typeof option === "string" && option.trim()), lesson.id + " " + language + " option text " + index);
      }
    }
  }
});

test("the three legacy U2.9 English expansion lessons are covered by the new Malay asset", () => {
  const malay = load([...files, ...supportFiles]);
  const records = malay.SWIFT_LESSON_TRANSLATIONS_MS.en;
  for (const id of ["b-question-forms-negatives", "i-passive-voice", "a-reported-speech"]) {
    assert.ok(records[id]?.points?.length >= 5, id + " Malay key points");
    assert.ok(records[id]?.mistakes?.length >= 2, id + " Malay mistakes");
    assert.ok(records[id]?.practices?.length >= 5, id + " Malay practice prompts/options");
  }
});
