import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const validator = path.join(root, "scripts/educationtile/validate-content.mjs");
function makePack() {
  const questions = [];
  for (const type of ["Q", "T", "L", "B"]) {
    for (const difficulty of ["beginner", "intermediate", "advanced"]) {
      for (let n = 0; n < 10; n++) {
        const index = questions.length + 1;
        const reused = (type === "Q" || type === "B") && n < 4;
        const q = {
          question_id: "test-" + type + "-" + difficulty + "-" + n,
          revision: 1,
          question_type: type,
          difficulty,
          answer_language_code: "en",
          prompt_learning: type === "L" ? "Complete the test word: c_t_" + index : type === "B" ? "A test sentence has {{blank}} item " + index : "Test prompt " + index,
          prompt_translation: "Test support prompt " + index,
          explanation_learning: "Test explanation " + index,
          explanation_translation: "Support explanation " + index,
          source_kind: reused ? "quiz_reuse" : "educationtile_original",
          source_question_id: reused ? "quiz-source-" + type + "-" + difficulty + "-" + n : null,
          source_revision: reused ? 1 : null,
          review: { status: "pending", reviewer_id: null, reviewed_at: null }
        };
        if (type === "Q") {
          q.options = [
            { id: "a", learning_text: "Option A " + index, translation_text: "选项甲" + index },
            { id: "b", learning_text: "Option B " + index, translation_text: "选项乙" + index },
            { id: "c", learning_text: "Option C " + index, translation_text: "选项丙" + index },
            { id: "d", learning_text: "Option D " + index, translation_text: "选项丁" + index }
          ];
          q.correct_option_id = "a";
        } else if (type === "T") {
          q.expected_boolean = index % 2 === 0;
        } else {
          q.accepted_answers = ["answer" + index];
        }
        questions.push(q);
      }
    }
  }
  return {
    schema_version: 1, status: "draft", content_version: "test-v1",
    learning_language_code: "en", translation_language_code: "zh", questions
  };
}
function run(pack) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "educationtile-content-"));
  const file = path.join(dir, "pack.json");
  fs.writeFileSync(file, JSON.stringify(pack));
  try {
    execFileSync(process.execPath, [validator, file], { encoding: "utf8", stdio: "pipe" });
    return { ok: true };
  } catch (error) {
    return { ok: false, output: String(error.stdout || "") + String(error.stderr || "") };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("accepts 30 per type, all difficulty bands, and exact 80/20 provenance", () => {
  assert.deepEqual(run(makePack()), { ok: true });
});

test("rejects a missing type minimum", () => {
  const pack = makePack();
  pack.questions = pack.questions.filter(q => !(q.question_type === "T" && q.difficulty === "beginner" && q.question_id.endsWith("-9")));
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /T has fewer than 30 questions/);
});

test("rejects a broken 80/20 source mix", () => {
  const pack = makePack();
  pack.questions.find(q => q.question_type === "Q" && q.source_kind === "quiz_reuse").source_kind = "educationtile_original";
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /source mix must be 80% original/);
});

test("rejects ambiguous multiple-choice structure", () => {
  const pack = makePack();
  pack.questions.find(q => q.question_type === "Q").options.pop();
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /Q requires exactly four options/);
});

test("rejects answer-key approval claims in draft packs", () => {
  const pack = makePack();
  pack.questions[0].review.status = "approved";
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /review.status must remain pending/);
});

test("rejects duplicate support-language distractor translations", () => {
  const pack = makePack();
  const question = pack.questions.find(q => q.question_type === "Q");
  question.options[1].translation_text = question.options[0].translation_text;
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /support-language option texts must be four distinct/);
});

test("rejects a visible answer elsewhere in a blank prompt", () => {
  const pack = makePack();
  const question = pack.questions.find(q => q.question_type === "B");
  question.prompt_learning = "Choose the {{blank}} item.";
  question.accepted_answers = ["the"];
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /accepted answer is exposed elsewhere/);
});

test("does not treat an answer as leaked inside a longer word", () => {
  const pack = makePack();
  const question = pack.questions.find(q => q.question_type === "B");
  question.prompt_learning = "After “goes”, the base form is {{blank}}.";
  question.accepted_answers = ["go"];
  assert.deepEqual(run(pack), { ok: true });
});

test("rejects an imbalanced difficulty distribution", () => {
  const pack = makePack();
  const removed = pack.questions.find(q => q.question_type === "Q" && q.difficulty === "beginner");
  pack.questions = pack.questions.filter(q => q !== removed);
  const replacement = structuredClone(removed);
  replacement.question_id = "test-Q-advanced-extra";
  replacement.difficulty = "advanced";
  replacement.prompt_learning = "An additional advanced prompt";
  replacement.prompt_translation = "An additional advanced support prompt";
  replacement.explanation_learning = "Advanced explanation";
  replacement.explanation_translation = "Advanced support explanation";
  pack.questions.push(replacement);
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /Q has fewer than 10 beginner questions/);
});


test("rejects answer-language metadata that differs from the learning course", () => {
  const pack = makePack();
  pack.questions[0].answer_language_code = "zh";
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /answer_language_code must match the pack learning language/);
});

test("rejects duplicate accepted answers after Unicode normalization", () => {
  const pack = makePack();
  const question = pack.questions.find(q => q.question_type === "B");
  question.accepted_answers = ["café", "cafe\u0301"];
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /accepted_answers must be unique after normalization/);
});

test("accepts native same-language packs without fabricated translation fields", () => {
  const pack = makePack();
  pack.translation_language_code = "en";
  pack.notes = "Native English content; no support-language translation.";
  for (const q of pack.questions) {
    q.source_kind = "educationtile_original";
    q.source_question_id = null;
    q.source_revision = null;
    q.adapted_from = { pair: "en→zh", question_id: "et-en-zh-source-" + q.question_id };
    q.prompt_translation = null;
    q.explanation_translation = null;
    if (q.options) q.options = q.options.map(({ id, learning_text }) => ({ id, learning_text }));
  }
  assert.deepEqual(run(pack), { ok: true });
});

test("rejects translated support fields in a same-language pack", () => {
  const pack = makePack();
  pack.translation_language_code = "en";
  const result = run(pack);
  assert.equal(result.ok, false);
  assert.match(result.output, /same-language content must not contain translation\/support-language fields/);
});

test("validates all three committed native same-language course packs", () => {
  for (const language of ["en", "zh", "ms"]) {
    const file = path.join(root, "content/educationtile/" + language + "-" + language + ".draft.json");
    const pack = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(pack.learning_language_code, language);
    assert.equal(pack.translation_language_code, language);
    assert.equal(pack.questions.length, language === "ms" ? 136 : 120);
    assert.equal(pack.questions.every(q => q.answer_language_code === language), true);
    assert.deepEqual(run(pack), { ok: true });
  }
});
