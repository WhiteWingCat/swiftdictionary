const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const migration = fs.readFileSync(path.join(root, "supabase/migrations/20261129130000_swiftdictionary_update_3_1_quiz_typing_intermediate_content.sql"), "utf8");

function readSeedSections() {
  const sections = [];
  let cursor = 0;
  while ((cursor = migration.indexOf("insert into private.quiz_question_bank", cursor)) >= 0) {
    const keysStart = migration.indexOf("insert into private.quiz_typed_answer_keys", cursor);
    assert.ok(keysStart > cursor, "each question bank insert must be followed by private answer keys");
    const bankText = migration.slice(cursor, keysStart);
    const keysEnd = migration.indexOf("update private.quiz_question_bank", keysStart);
    assert.ok(keysEnd > keysStart, "each private answer-key insert must be followed by approval update");
    const keyText = migration.slice(keysStart, keysEnd);
    const bankRows = bankText.split("\n").filter(line => /^\('u31-(?:en|zh|ms)-int-\d{3}'/.test(line));
    const keyRows = keyText.split("\n").filter(line => /^\('u31-(?:en|zh|ms)-int-\d{3}'/.test(line));
    sections.push({bankRows, keyRows, approvalText: migration.slice(keysEnd, migration.indexOf("insert into private.quiz_question_bank", keysEnd) < 0 ? migration.length : migration.indexOf("insert into private.quiz_question_bank", keysEnd))});
    cursor = keysEnd + 1;
  }
  return sections;
}

test("Intermediate Quiz typing content has 20 distinct questions per supported learning language", () => {
  const sections = readSeedSections();
  assert.equal(sections.length, 3);
  const allBank = sections.flatMap(section => section.bankRows);
  const allKeys = sections.flatMap(section => section.keyRows);
  assert.equal(allBank.length, 60);
  assert.equal(allKeys.length, 60);

  const allowedSources = {
    en: new Set(["i-perfect", "i-phrasal", "i-collocations", "i-word-families", "i-conditionals"]),
    zh: new Set(["zh-i-measure-words", "zh-i-grammar-particles", "zh-i-time-expressions", "zh-i-comparisons", "zh-i-sentence-expansion"]),
    ms: new Set(["ms-i-imbuhan-meN", "ms-i-penjodoh-bilangan", "ms-i-kata-ganda"])
  };
  const bank = allBank.map(line => {
    const match = line.match(/^\('([^']+)',\d+,'(en|zh|ms)','(en|zh|ms)','([^']+)','([^']+)','intermediate'/);
    assert.ok(match, "malformed Intermediate Quiz bank row: " + line);
    const [, id, language, translation, sourceLesson, topic] = match;
    assert.equal((line.match(/\{\{blank\}\}/g) || []).length, 2, id + " must have one blank in both language prompts");
    assert.ok(allowedSources[language].has(sourceLesson), id + " must reference an active permanent lesson unit");
    assert.ok(topic.length > 0, id + " must have a topic");
    assert.notEqual(language, translation, id + " must use a distinct translation language");
    return {id, language};
  });
  for (const language of ["en", "zh", "ms"]) {
    assert.equal(bank.filter(row => row.language === language).length, 20, language + " question count");
  }
  const ids = bank.map(row => row.id);
  assert.equal(new Set(ids).size, ids.length, "question IDs must be unique");

  const keys = allKeys.map(line => {
    const match = line.match(/^\('([^']+)',1,'(en|zh|ms)','([^']+)'/);
    assert.ok(match, "malformed private answer-key row: " + line);
    return {id: match[1], language: match[2], answer: match[3]};
  });
  assert.equal(new Set(keys.map(row => row.id)).size, 60, "private answer-key IDs must be unique");
  for (const row of bank) {
    const key = keys.find(item => item.id === row.id);
    assert.ok(key, row.id + " must have a private answer key");
    assert.equal(key.language, row.language, row.id + " answer language must match the learning language");
    assert.ok(key.answer.trim().length > 0, row.id + " answer must not be empty");
  }
  for (const section of sections) {
    assert.ok(section.approvalText.includes("set status='approved'"), "seed rows should only be approved after private keys are inserted");
  }
});

test("Intermediate Quiz answer keys remain server-side and are not copied into client assets", () => {
  for (const file of ["index.html", "quiz-typing-practice.js", "data/typing/lesson-typed-practices.js"]) {
    const content = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(!content.includes("u31-en-int-"), file + " must not contain Quiz answer seed IDs");
    assert.ok(!content.includes("u31-zh-int-"), file + " must not contain Quiz answer seed IDs");
    assert.ok(!content.includes("u31-ms-int-"), file + " must not contain Quiz answer seed IDs");
  }
  assert.ok(migration.includes("private.quiz_typed_answer_keys"));
  assert.ok(migration.includes("private.quiz_question_bank"));
});

test("Chinese Quiz feedback migration provides complete pinyin and sentence-typing sets", () => {
  const migration = fs.readFileSync(path.join(root,"supabase/migrations/20261129180000_swiftdictionary_update_3_1_chinese_typing_feedback.sql"),"utf8");
  assert.equal((migration.match(/\('u31-zh-(?:beg|int|adv)-\d{3}'/g)||[]).length,60);
  assert.equal((migration.match(/'u31-zh-sentence-(?:en|ms)-00[123]'/g)||[]).length,12);
  assert.ok(migration.includes("prompt_pinyin"));
  assert.ok(migration.includes("A year has ten plus {{blank}} months."));
  assert.ok(migration.includes("Setahun mempunyai sepuluh tambah {{blank}} bulan."));
  assert.ok(migration.includes("We are going to the library to study tomorrow."));
});
test("Chinese sentence typing prompt uses full-sentence placeholder guidance", () => {
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  assert.ok(html.includes("isFullSentenceQuestion(q)"));
  assert.ok(html.includes("Type the complete Chinese sentence"));
});

test("duplicate Quiz typing examples are replaced with distinct contexts", () => {
  const migration=fs.readFileSync(path.join(root,"supabase/migrations/20261129190000_swiftdictionary_update_3_1_duplicate_quiz_content_replacements.sql"),"utf8");
  assert.ok(migration.includes("u31-ms-beg-001"));
  assert.ok(migration.includes("Pada pukul 1.00 tengah hari"));
  assert.ok(migration.includes("u31-zh-beg-001"));
  assert.ok(migration.includes("在走廊不小心撞到同学时"));
  assert.ok(migration.includes("accepted_alternatives"));
});

test("all previously missing Chinese Quiz knowledge prompts receive pinyin", () => {
  const migration=fs.readFileSync(path.join(root,"supabase/migrations/20261129200000_swiftdictionary_update_3_1_complete_chinese_quiz_pinyin.sql"),"utf8");
  assert.equal((migration.match(/\('zh-en-/g)||[]).length,69);
  const fixes=fs.readFileSync(path.join(root,"supabase/migrations/20261129210000_swiftdictionary_update_3_1_chinese_pinyin_quality_fix.sql"),"utf8");
  assert.ok(fixes.includes("gǎndào gāo ______"));
  assert.ok(fixes.includes("fùchū de rènkě"));
  assert.ok(fixes.includes("fāshēng de bǐ yùqī wǎn"));
});
test("Quiz translation and answer contexts are tightened across English and Malay", () => {
  const migration=fs.readFileSync(path.join(root,"supabase/migrations/20261129203000_swiftdictionary_update_3_1_translation_context_and_ambiguity.sql"),"utf8");
  assert.ok(migration.includes("indefinite article before the vowel-sound word"));
  assert.ok(migration.includes("fixed English expression “pay attention”"));
  assert.ok(migration.includes("Aina menyiram pokok di halaman"));
  assert.ok(migration.includes("At night, my younger sibling reads a few pages"));
  const restore=fs.readFileSync(path.join(root,"supabase/migrations/20261129204500_swiftdictionary_update_3_1_malay_prompt_restore.sql"),"utf8");
  assert.ok(restore.includes("Untuk meminta izin masuk ke sebuah bilik"));
});

test("Chinese sentence Quiz questions have Malay support overlays", () => {
  const overlay=fs.readFileSync(path.join(root,"data/languages/malay-learning-support-translations.js"),"utf8");
  for(const id of ["u31-zh-sentence-en-001","u31-zh-sentence-en-002","u31-zh-sentence-en-003"]) assert.ok(overlay.includes(id));
  assert.ok(overlay.includes("Saya seorang pelajar universiti. Tulis keseluruhan ayat dalam bahasa Cina"));
  assert.ok(overlay.includes("Esok, kami akan pergi ke perpustakaan untuk belajar"));
  assert.ok(overlay.includes("Oleh sebab hujan turun hari ini, saya membawa payung"));
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  assert.ok(html.includes("malay-learning-support-translations.js?v=3.1.0-p3"));
});
test("typed Quiz snapshots preserve pinyin and include three Chinese Beginner sentence items", () => {
  const migration=fs.readFileSync(path.join(root,"supabase/migrations/20261129230000_swiftdictionary_update_3_1_typed_quiz_pinyin_and_sentence_mix.sql"),"utf8");
  assert.ok(migration.includes("v_candidate.prompt_pinyin"));
  assert.ok(migration.includes("v_candidate.explanation_pinyin"));
  assert.ok(migration.includes("then 3"));
  assert.ok(migration.includes("请完整写出这句话：%"));
});


test("full-sentence Quiz typing has at least three approved items per course and supported translation", () => {
  const chinese=fs.readFileSync(path.join(root,"supabase/migrations/20261129180000_swiftdictionary_update_3_1_chinese_typing_feedback.sql"),"utf8");
  const englishMalay=fs.readFileSync(path.join(root,"supabase/migrations/20261129240000_swiftdictionary_update_3_1_english_malay_sentence_typing.sql"),"utf8");
  const selector=fs.readFileSync(path.join(root,"supabase/migrations/20261129232000_swiftdictionary_update_3_1_all_course_sentence_typing.sql"),"utf8");
  for(const language of ["en","zh","ms"]) {
    assert.ok(selector.includes(language==="en"?"Write the complete English sentence:%":language==="zh"?"请完整写出这句话：%":"Tulis keseluruhan ayat bahasa Melayu:%"));
  }
  const countIds=(source,pattern)=>(source.match(pattern)||[]).length;
  assert.equal(countIds(chinese,/'u31-zh-sentence-en-00[123]'/g),6);
  assert.equal(countIds(chinese,/'u31-zh-sentence-ms-00[123]'/g),6);
  assert.equal(countIds(englishMalay,/'u31-en-sentence-(?:zh|en|ms)-00[123]'/g),18);
  assert.equal(countIds(englishMalay,/'u31-ms-sentence-(?:en|zh)-00[123]'/g),12);
  const bankSection=englishMalay.slice(englishMalay.indexOf("insert into private.quiz_question_bank"),englishMalay.indexOf("insert into private.quiz_typed_answer_keys"));
  const rows=bankSection.split("\n").filter(line=>/^\('u31-(?:en|ms)-sentence-/.test(line));
  assert.equal(rows.length,15);
  for(const row of rows) assert.equal((row.match(/\{\{blank\}\}/g)||[]).length,2,"each full-sentence bank row needs one blank in each prompt");
  assert.equal(countIds(englishMalay,/'u31-(?:en|ms)-sentence-(?:zh|en|ms)-00[123]'/g),30,"every sentence question must have a private answer-key row as well as a bank row");
  assert.ok(englishMalay.includes("set status='approved'"));
});
