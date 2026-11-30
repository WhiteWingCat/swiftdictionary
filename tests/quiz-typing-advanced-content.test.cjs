const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const migrationDirectory = path.join(root, "supabase", "migrations");
const migrationFileNames = fs.readdirSync(migrationDirectory);
function readMigration(stableName) {
  const fileName = migrationFileNames.find(name => name.endsWith("_" + stableName + ".sql"));
  assert.ok(fileName, "Missing migration source: " + stableName);
  return fs.readFileSync(path.join(migrationDirectory, fileName), "utf8");
}
const migration = readMigration("swiftdictionary_update_3_1_quiz_typing_advanced_content");

test("Advanced Quiz typing content reaches 20 distinct questions per supported language", () => {
  const expectedSources = {
    en: new Set(["a-inversion", "a-idioms", "a-hedging", "a-near-synonyms", "a-mixed-conditionals"]),
    zh: new Set(["zh-a-complex-sentences", "zh-a-connectors", "zh-a-idioms-proverbs", "zh-a-nuanced-vocabulary", "zh-a-natural-expression-literature"]),
    ms: new Set(["ms-a-ragam-bahasa", "ms-a-wacana-penanda", "ms-a-penyuntingan", "ms-a-hujah-berasas", "ms-a-kohesi-wacana"])
  };
  const bankRows = [];
  const keyRows = [];
  let cursor = 0;
  while ((cursor = migration.indexOf("insert into private.quiz_question_bank", cursor)) >= 0) {
    const keyStart = migration.indexOf("insert into private.quiz_typed_answer_keys", cursor);
    assert.ok(keyStart > cursor);
    const bankText = migration.slice(cursor, keyStart);
    const keyEnd = migration.indexOf("update private.quiz_question_bank", keyStart);
    assert.ok(keyEnd > keyStart);
    bankRows.push(...bankText.split("\n").filter(line => /^\('u31-(?:en|zh|ms)-adv-\d{3}'/.test(line)));
    keyRows.push(...migration.slice(keyStart, keyEnd).split("\n").filter(line => /^\('u31-(?:en|zh|ms)-adv-\d{3}'/.test(line)));
    cursor = keyEnd + 1;
  }
  assert.equal(bankRows.length, 60);
  assert.equal(keyRows.length, 60);
  const parsed = bankRows.map(line => {
    const match = line.match(/^\('([^']+)',1,'(en|zh|ms)','(en|zh|ms)','([^']+)','([^']+)','advanced'/);
    assert.ok(match, "invalid Advanced bank row: " + line);
    const [, id, language, translation, source, topic] = match;
    assert.equal((line.match(/\{\{blank\}\}/g) || []).length, 2, id + " needs one blank in each prompt");
    assert.ok(expectedSources[language].has(source), id + " must reference a real Advanced lesson");
    assert.ok(topic.length > 0);
    assert.notEqual(language, translation);
    return {id, language};
  });
  assert.equal(new Set(parsed.map(row => row.id)).size, 60);
  for (const language of ["en", "zh", "ms"]) {
    assert.equal(parsed.filter(row => row.language === language).length, 20, language);
  }
  const keys = new Map(keyRows.map(line => {
    const match = line.match(/^\('([^']+)',1,'(en|zh|ms)','([^']+)'/);
    assert.ok(match, "invalid private key row: " + line);
    return [match[1], {language:match[2],answer:match[3]}];
  }));
  assert.equal(keys.size, 60);
  for (const row of parsed) {
    const key = keys.get(row.id);
    assert.ok(key, row.id + " needs a private answer key");
    assert.equal(key.language, row.language);
    assert.ok(key.answer.trim());
  }
  assert.equal((migration.match(/set status='approved'/g) || []).length, 3);
});

test("Advanced Quiz answer seeds are absent from browser-loaded files", () => {
  for (const file of ["index.html", "quiz.js", "quiz-typing-practice.js", "data/typing/lesson-typed-practices.js"]) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(!source.includes("u31-en-adv-"));
    assert.ok(!source.includes("u31-zh-adv-"));
    assert.ok(!source.includes("u31-ms-adv-"));
  }
});
