#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("content/educationtile");
const files = fs.readdirSync(dir).filter(name => name.endsWith(".draft.json"));
const expectedPairs = ["en→en", "zh→zh", "ms→ms", "en→zh", "en→ms", "zh→en", "zh→ms", "ms→en", "ms→zh"];
const found = new Map();
const reusedBySource = new Map();
const rows = [];
for (const file of files) {
  const pack = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  const pair = pack.learning_language_code + "→" + pack.translation_language_code;
  if (found.has(pair)) throw new Error("Duplicate pack for language pair " + pair);
  found.set(pair, file);
  const types = Object.fromEntries(["Q", "T", "L", "B"].map(type => [type, 0]));
  const difficulty = Object.fromEntries(["Q", "T", "L", "B"].map(type => [type, { beginner: 0, intermediate: 0, advanced: 0 }]));
  const source = { educationtile_original: 0, lesson_reuse: 0, quiz_reuse: 0 };
  for (const q of pack.questions ?? []) {
    if (types[q.question_type] == null) continue;
    types[q.question_type]++;
    if (difficulty[q.question_type][q.difficulty] != null) difficulty[q.question_type][q.difficulty]++;
    if (source[q.source_kind] != null) source[q.source_kind]++;
    if (q.source_kind !== "educationtile_original" && q.source_question_id) {
      const key = pack.learning_language_code + ":" + q.source_kind + ":" + q.source_question_id + ":" + q.source_revision;
      const entries = reusedBySource.get(key) ?? [];
      entries.push(pair + "/" + q.question_id);
      reusedBySource.set(key, entries);
    }
  }
  const total = pack.questions?.length ?? 0;
  const sameLanguage = pack.learning_language_code === pack.translation_language_code;
  const nativeFieldsClean = !sameLanguage || (pack.questions ?? []).every(q => q.prompt_translation == null && q.explanation_translation == null && (q.options ?? []).every(o => o.translation_text == null));
  const original = source.educationtile_original;
  const reused = source.lesson_reuse + source.quiz_reuse;
  rows.push({
    file, pair, total, ...types,
    beginner: ["Q", "T", "L", "B"].every(type => difficulty[type].beginner >= 1),
    intermediate: ["Q", "T", "L", "B"].every(type => difficulty[type].intermediate >= 1),
    advanced: ["Q", "T", "L", "B"].every(type => difficulty[type].advanced >= 1),
    original, reused,
    original_percent: total ? Number((100 * original / total).toFixed(1)) : 0,
    structural_minimum: total >= 120 && ["Q", "T", "L", "B"].every(type => types[type] >= 30),
    native_fields_clean: nativeFieldsClean
  });
}
const missing = expectedPairs.filter(pair => !found.has(pair));
const reusedAcrossPairs = [...reusedBySource.entries()].filter(([, locations]) => locations.length > 1);
console.table(rows);
console.log(JSON.stringify({
  expected_pairs: expectedPairs.length,
  completed_pair_packs: rows.length,
  missing_pairs: missing,
  total_draft_questions: rows.reduce((sum, row) => sum + row.total, 0),
  structural_ready_pairs: rows.filter(row => row.structural_minimum && (row.original_percent === 80 || row.pair.split("→")[0] === row.pair.split("→")[1])).length,
  same_language_packs: rows.filter(row => row.pair.split("→")[0] === row.pair.split("→")[1]).length,
  reused_source_items_shared_across_pairs: reusedAcrossPairs.map(([source, locations]) => ({ source, locations }))
}, null, 2));
if (missing.length) console.log("Phase 4 inventory remains incomplete until every missing directional pair is authored and reviewed.");
