#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("content/educationtile");
const files = fs.readdirSync(dir).filter(name => name.endsWith(".draft.json"));
const rows = [];
for (const file of files) {
  const pack = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  const counts = Object.fromEntries(["Q", "T", "L", "B"].map(type => [type, 0]));
  const source = { educationtile_original: 0, lesson_reuse: 0, quiz_reuse: 0 };
  for (const q of pack.questions ?? []) {
    if (counts[q.question_type] != null) counts[q.question_type]++;
    if (source[q.source_kind] != null) source[q.source_kind]++;
  }
  const total = pack.questions?.length ?? 0;
  const original = source.educationtile_original;
  rows.push({
    file,
    pair: pack.learning_language_code + "→" + pack.translation_language_code,
    total,
    ...counts,
    original,
    reused: source.lesson_reuse + source.quiz_reuse,
    original_percent: total ? Number((100 * original / total).toFixed(1)) : 0,
    ready_minimum: ["Q", "T", "L", "B"].every(type => counts[type] >= 30)
  });
}
console.table(rows);
if (!rows.length) console.log("No EducationTile draft packs exist yet.");
