#!/usr/bin/env node
import fs from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/educationtile/validate-content.mjs <draft-pack.json>");
  process.exit(2);
}
const pack = JSON.parse(fs.readFileSync(file, "utf8"));
const errors = [];
const allowedLanguages = new Set(["en", "zh", "ms"]);
const allowedTypes = new Set(["Q", "T", "L", "B"]);
const allowedDifficulties = new Set(["beginner", "intermediate", "advanced"]);
const allowedSources = new Set(["educationtile_original", "lesson_reuse", "quiz_reuse"]);
const questions = Array.isArray(pack.questions) ? pack.questions : [];
const ids = new Set();
const promptKeys = new Set();
const counts = Object.fromEntries(["Q", "T", "L", "B"].map(type => [type, 0]));
const byDifficulty = Object.fromEntries(["Q", "T", "L", "B"].map(type => [type, { beginner: 0, intermediate: 0, advanced: 0 }]));
const sources = { educationtile_original: 0, lesson_reuse: 0, quiz_reuse: 0 };
const sourceIds = new Set();
const requireText = (v, where, max = 2000) => {
  if (typeof v !== "string" || !v.trim() || v.length > max) errors.push(where + " must be a non-empty string (max " + max + ")");
};
const answerAppearsInPrompt = (answer, prompt, language) => {
  const visiblePrompt = String(prompt ?? "").replace(/\{\{blank\}\}/g, " ").replace(/[＿_]/g, " ");
  if (language === "zh") return visiblePrompt.includes(answer);
  const tokens = visiblePrompt.toLocaleLowerCase().split(/[^a-z0-9]+/i).filter(Boolean);
  const expected = String(answer).toLocaleLowerCase().split(/[^a-z0-9]+/i).filter(Boolean);
  if (!expected.length) return false;
  return tokens.some((_, index) => expected.every((token, offset) => tokens[index + offset] === token));
};
if (pack.schema_version !== 1) errors.push("schema_version must be 1");
if (pack.status !== "draft") errors.push("pack.status must remain draft");
if (!allowedLanguages.has(pack.learning_language_code)) errors.push("unsupported learning_language_code");
if (!allowedLanguages.has(pack.translation_language_code)) errors.push("translation_language_code must be a supported language");
const sameLanguage = pack.learning_language_code === pack.translation_language_code;
if (typeof pack.content_version !== "string" || !pack.content_version.trim()) errors.push("content_version is required");
if (!questions.length) errors.push("questions must be a non-empty array");

for (const [index, q] of questions.entries()) {
  const at = "questions[" + index + "]";
  requireText(q.question_id, at + ".question_id", 120);
  if (ids.has(q.question_id)) errors.push(at + " duplicates question_id " + q.question_id);
  ids.add(q.question_id);
  if (!Number.isInteger(q.revision) || q.revision < 1) errors.push(at + ".revision must be a positive integer");
  if (!allowedTypes.has(q.question_type)) errors.push(at + ".question_type must be Q/T/L/B");
  if (!allowedDifficulties.has(q.difficulty)) errors.push(at + ".difficulty is invalid");
  if (!allowedSources.has(q.source_kind)) errors.push(at + ".source_kind is invalid");
  if (allowedTypes.has(q.question_type)) {
    counts[q.question_type]++;
    byDifficulty[q.question_type][q.difficulty] = (byDifficulty[q.question_type][q.difficulty] ?? 0) + 1;
  }
  sources[q.source_kind] = (sources[q.source_kind] ?? 0) + 1;
  requireText(q.prompt_learning, at + ".prompt_learning");
  if (sameLanguage) {
    if (q.prompt_translation != null || q.explanation_translation != null || q.hint_translation != null) errors.push(at + " same-language content must not contain translation/support-language fields");
  } else {
    requireText(q.prompt_translation, at + ".prompt_translation");
    if (!sameLanguage) requireText(q.explanation_translation, at + ".explanation_translation");
  }
  requireText(q.explanation_learning, at + ".explanation_learning");
  if (!sameLanguage) requireText(q.explanation_translation, at + ".explanation_translation");
  if (!allowedLanguages.has(q.answer_language_code)) errors.push(at + ".answer_language_code is invalid");
  else if (q.answer_language_code !== pack.learning_language_code) errors.push(at + ".answer_language_code must match the pack learning language");
  if (q.source_kind === "educationtile_original") {
    if (q.source_question_id != null || q.source_revision != null) errors.push(at + " original content cannot claim a Quiz/Lesson source question");
    if (sameLanguage && (!q.adapted_from || typeof q.adapted_from.question_id !== "string" || !q.adapted_from.question_id.trim() || q.adapted_from.pair !== pack.learning_language_code + "→" + q.adapted_from.question_id.split("-")[2])) errors.push(at + " same-language adaptation must retain its EducationTile source pair and question ID");
  } else {
    requireText(q.source_question_id, at + ".source_question_id", 120);
    if (!Number.isInteger(q.source_revision) || q.source_revision < 1) errors.push(at + ".source_revision must be positive");
    const sourceKey = q.source_kind + ":" + q.source_question_id + ":" + q.source_revision;
    if (sourceIds.has(sourceKey)) errors.push(at + " reuses the same source identity more than once in this pack");
    sourceIds.add(sourceKey);
  }
  if (q.review?.status !== "pending") errors.push(at + " review.status must remain pending until separately approved");
  if (q.review?.reviewer_id != null || q.review?.reviewed_at != null) errors.push(at + " cannot claim reviewer approval in a draft pack");
  const promptKey = String(q.prompt_learning ?? "").normalize("NFKC").toLocaleLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
  if (promptKey && promptKeys.has(promptKey)) errors.push(at + " duplicates a normalized learning-language prompt");
  promptKeys.add(promptKey);
  if (q.question_type === "Q") {
    if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(at + " Q requires exactly four options");
    else {
      const optionIds = q.options.map(o => o.id);
      const optionTexts = q.options.map(o => String(o?.learning_text ?? "").normalize("NFKC").toLocaleLowerCase().trim());
      const translatedOptionTexts = q.options.map(o => String(o?.translation_text ?? "").normalize("NFKC").toLocaleLowerCase().trim());
      if (optionIds.some(x => typeof x !== "string" || !x.trim()) || new Set(optionIds).size !== 4) errors.push(at + " Q option IDs must be four unique strings");
      if (optionTexts.some(x => !x) || new Set(optionTexts).size !== 4) errors.push(at + " Q learning option texts must be four distinct non-empty strings");
      if (sameLanguage) {
        if (q.options.some(o => o.translation_text != null)) errors.push(at + " same-language Q options must not contain translation_text");
      } else if (translatedOptionTexts.some(x => !x) || new Set(translatedOptionTexts).size !== 4) errors.push(at + " Q support-language option texts must be four distinct non-empty strings");
      if (!optionIds.includes(q.correct_option_id)) errors.push(at + " Q correct_option_id must match one option");
      for (const [oi, option] of q.options.entries()) {
        if (!sameLanguage) requireText(option.translation_text, at + ".options[" + oi + "].translation_text");
      }
    }
    if (q.expected_boolean != null || q.accepted_answers != null) errors.push(at + " Q must not contain T/L/B answer fields");
  } else if (q.question_type === "T") {
    if (typeof q.expected_boolean !== "boolean") errors.push(at + " T requires expected_boolean");
    if (q.options != null || q.correct_option_id != null || q.accepted_answers != null) errors.push(at + " T has incompatible answer fields");
  } else if (q.question_type === "L" || q.question_type === "B") {
    if (!Array.isArray(q.accepted_answers) || !q.accepted_answers.length || q.accepted_answers.some(x => typeof x !== "string" || !x.trim())) errors.push(at + " L/B requires non-empty accepted_answers");
    else {
      const normalizedAnswers = q.accepted_answers.map(x => x.normalize("NFKC").toLocaleLowerCase().trim());
      if (new Set(normalizedAnswers).size !== normalizedAnswers.length) errors.push(at + " L/B accepted_answers must be unique after normalization");
    }
    if (q.options != null || q.correct_option_id != null || q.expected_boolean != null) errors.push(at + " L/B has incompatible answer fields");
    if (q.question_type === "L" && !q.prompt_learning.includes("＿") && !q.prompt_learning.includes("_")) errors.push(at + " L prompt must visibly mark its missing letter(s)");
    if (q.question_type === "B" && !q.prompt_learning.includes("{{blank}}")) errors.push(at + " B prompt must contain {{blank}}");
    if (q.question_type === "L" || q.question_type === "B") {
      for (const answer of q.accepted_answers ?? []) {
        if (answerAppearsInPrompt(answer, q.prompt_learning, pack.learning_language_code)) errors.push(at + " accepted answer is exposed elsewhere in prompt_learning");
      }
    }
  }
}
const original = sources.educationtile_original;
const reused = sources.lesson_reuse + sources.quiz_reuse;
const total = original + reused;
const ratio = total ? original / total : 0;
console.log(JSON.stringify({file, total, counts, byDifficulty, sources, originalShare: Number(ratio.toFixed(4)), reusedShare: Number((1-ratio).toFixed(4)), readinessMinimum: Object.fromEntries(Object.entries(counts).map(([k,v]) => [k,v >= 30]))}, null, 2));
if (total && !sameLanguage && Math.abs(ratio - 0.8) > 0.005) errors.push("cross-language source mix must be 80% original / 20% reused (tolerance 0.5 percentage points)");
if (sameLanguage && (reused !== 0 || original !== total)) errors.push("same-language native packs must contain only EducationTile-native items and no Quiz/Lesson reuse");
for (const type of ["Q", "T", "L", "B"]) {
  if (counts[type] < 30) errors.push(type + " has fewer than 30 questions");
  for (const difficulty of ["beginner", "intermediate", "advanced"]) {
    if (byDifficulty[type][difficulty] < 10) errors.push(type + " has fewer than 10 " + difficulty + " questions");
  }
}
if (errors.length) {
  console.error("\nValidation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
console.log("\nDraft structural validation passed. Human language/answer review and explicit release approval are still required.");
