const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const migrationFiles = [
  "swiftdictionary_update_3_1_quiz_typing_runtime",
  "swiftdictionary_update_3_1_quiz_typing_intermediate_content",
  "swiftdictionary_update_3_1_quiz_typing_advanced_content",
  "swiftdictionary_update_3_1_quiz_typing_alternate_translation_content",
  "swiftdictionary_update_3_1_quiz_typing_english_support_snapshot"
];
const migrationDirectory = path.join(root, "supabase", "migrations");
const migrationFileNames = fs.readdirSync(migrationDirectory);

function parseSqlValues(line) {
  let source = line.trim().replace(/,$/, "").replace(/^\(/, "").replace(/\)$/, "");
  const values = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === "'") {
      if (quoted && source[i + 1] === "'") { current += "'"; i++; }
      else quoted = !quoted;
    } else if (char === "," && !quoted) {
      values.push(current); current = "";
    } else current += char;
  }
  values.push(current);
  return values;
}

function readMigration(stableName) {
  const fileName = migrationFileNames.find(name => name.endsWith("_" + stableName + ".sql"));
  assert.ok(fileName, "Missing migration source: " + stableName);
  const source = fs.readFileSync(path.join(migrationDirectory, fileName), "utf8");
  const bank = [];
  const keys = [];
  let cursor = 0;
  while ((cursor = source.indexOf("insert into private.quiz_question_bank", cursor)) >= 0) {
    const keyStart = source.indexOf("insert into private.quiz_typed_answer_keys", cursor);
    assert.ok(keyStart > cursor, stableName + " question rows must be followed by private keys");
    const bankText = source.slice(cursor, keyStart);
    for (const line of bankText.split("\n")) {
      if (!/^\('u31-(?:en|zh|ms)-/.test(line) || !line.includes("'fill_blank'")) continue;
      const v = parseSqlValues(line);
      bank.push({id:v[0],language:v[2],translation:v[3],lesson:v[4],topic:v[5],difficulty:v[6],promptLearning:v[7],promptTranslation:v[8]});
    }
    const keyEnd = source.indexOf("update private.quiz_question_bank", keyStart);
    assert.ok(keyEnd > keyStart, stableName + " private keys must be followed by approval update");
    for (const line of source.slice(keyStart, keyEnd).split("\n")) {
      if (!/^\('u31-(?:en|zh|ms)-/.test(line) || !line.includes("'{}'::text[]")) continue;
      const v = parseSqlValues(line);
      keys.push({id:v[0],language:v[2],answer:v[3]});
    }
    cursor = keyEnd + 1;
  }
  return {bank,keys};
}

test("Every supported learning/translation pair has 20 approved typed questions at each difficulty", () => {
  const allBank = [];
  const allKeys = [];
  for (const file of migrationFiles) {
    const result = readMigration(file);
    allBank.push(...result.bank);
    allKeys.push(...result.keys);
  }
  assert.equal(allBank.length, 420, "seven session translation pairs × three difficulties × twenty questions");
  assert.equal(allKeys.length, 420, "every Quiz typing question has one private key");
  assert.equal(new Set(allBank.map(row => row.id)).size, 420, "question IDs are globally unique");
  assert.equal(new Set(allKeys.map(row => row.id)).size, 420, "private key IDs are globally unique");

  const pairs = [["en","zh"],["en","ms"],["en","en"],["zh","en"],["zh","ms"],["ms","en"],["ms","zh"]];
  for (const [learning,translation] of pairs) {
    for (const difficulty of ["beginner","intermediate","advanced"]) {
      const rows = allBank.filter(row => row.language === learning && row.translation === translation && row.difficulty === difficulty);
      assert.equal(rows.length, 20, learning + "-" + translation + "-" + difficulty);
      for (const row of rows) {
        assert.equal((row.promptLearning.match(/\{\{blank\}\}/g)||[]).length, 1, row.id + " learning prompt");
        assert.equal((row.promptTranslation.match(/\{\{blank\}\}/g)||[]).length, 1, row.id + " translation prompt");
        assert.ok(row.lesson && row.topic, row.id + " must link to a lesson and topic");
      }
    }
  }

  const keyMap = new Map(allKeys.map(row => [row.id,row]));
  for (const row of allBank) {
    const key = keyMap.get(row.id);
    assert.ok(key, row.id + " missing private key");
    assert.equal(key.language, row.language, row.id + " answer language mismatch");
    assert.ok(typeof key.answer === "string" && key.answer.trim(), row.id + " empty answer");
    if (row.language === "en") assert.ok(!/\s/u.test(key.answer), row.id + " must contain only one English word");
  }
});

test("All 360 Quiz typed answer keys stay out of browser-loaded assets", () => {
  for (const file of ["index.html","quiz.js","quiz-typing-practice.js","data/typing/lesson-typed-practices.js","data/typing/lesson-typed-translations.js"]) {
    const source = fs.readFileSync(path.join(root,file),"utf8");
    assert.ok(!source.includes("u31-en-"),file);
    assert.ok(!source.includes("u31-zh-"),file);
    assert.ok(!source.includes("u31-ms-"),file);
  }
});


test("Malay Quiz support translations cover every English and Chinese typed question", () => {
  const vm = require("node:vm");
  const source = fs.readFileSync(path.join(root, "data/languages/malay-learning-support-translations.js"), "utf8");
  const window = {};
  vm.runInNewContext(source, {window});
  const support = window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS.quiz;
  for (const language of ["en","zh"]) {
    for (const difficulty of ["beg","int","adv"]) {
      for (let index=1; index<=20; index++) {
        const suffix = String(index).padStart(3,"0");
        const ids = language === "en"
          ? ["u31-en-" + difficulty + "-" + suffix, "u31-en-" + difficulty + "-en-" + suffix]
          : ["u31-zh-" + difficulty + "-" + suffix];
        for (const id of ids) {
          const row = support[language][id];
          assert.ok(row, id + " needs a Malay Quiz support translation");
          assert.equal((row.promptLearning.match(/\{\{blank\}\}/g)||[]).length, 1, id + " Malay prompt");
          assert.ok(row.explanationLearning && row.explanationLearning.trim(), id + " Malay explanation");
        }
      }
    }
  }
});
