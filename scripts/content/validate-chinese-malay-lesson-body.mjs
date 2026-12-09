import fs from "node:fs";
import vm from "node:vm";

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync("tmp/chinese-lessons-phase3.js", "utf8"), context);
vm.runInContext(fs.readFileSync("data/languages/malay-lesson-translations.js", "utf8"), context);

const source = context.window.SWIFT_CHINESE_LESSONS;
const translations = context.window.SWIFT_LESSON_TRANSLATIONS_MS?.zh;
if (!source || !translations) throw new Error("Chinese lesson source or Malay translation catalogue is missing.");

const lessons = Object.values(source).flat();
if (lessons.length !== 72) throw new Error("Expected 72 Chinese permanent lessons; found " + lessons.length + ".");

const IndonesianOnly = /\\b(?:aku|kamu|kau|khawatir|halo|ayolah|ayo|teman|ketemu|karena|bahwa|berbeda|coba|kapan|silakan|aktivitas|kualitas|universitas|berpikir|pikir|ngomong|membutuhkan|butuh|kalian|dulu|kantor|kalimat|bis|nggak|enggak|banget|apotek|bahasan|kakakku|pertanyaan|kursi|kebijakan|menaruh|film|dimana|saja|mengirimkan|mengirim|meskipun|terjadi|saat|berbicara|mengerti|jadwal|dosing|memyakinkan|wourna|jawaban|keripik|keriput|hukuman\\s+mana|enak\\s+sekali|apa\\s+dia|di\\s+hari|semua\\s+kata(?!\\s+(?:nama|kerja|ganda|adjektif))|mural\\s+a)\\b/i;
const errors = [];
for (const lesson of lessons) {
  const translated = translations[lesson.id];
  if (!translated) {
    errors.push(lesson.id + ": missing Malay body translation record");
    continue;
  }
  for (const field of ["topic", "title", "summary", "explanation"]) {
    const value = translated[field];
    if (typeof value !== "string" || !value.trim()) {
      errors.push(lesson.id + "." + field + ": missing Malay translation");
    } else if (IndonesianOnly.test(value)) {
      errors.push(lesson.id + "." + field + ": possible Indonesian-only wording");
    }
  }
}
if (errors.length) {
  console.error("Chinese Lesson Malay body validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
console.log("Chinese Lesson Malay body validation passed: 72/72 lessons have topic, title, summary and explanation translations.");
console.log("This validates coverage and basic lexical flags, not independent linguistic accuracy.");
