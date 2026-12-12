import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html=fs.readFileSync("index.html","utf8");
const games=fs.readFileSync("games.js","utf8");

test("Malay Daily Learning expansion is described in all three help languages",()=>{
  assert.match(html,/The Malay course also has an expanded library of Daily Topics and Daily Applications/);
  assert.match(html,/马来语课程也扩充了每日主题和每日应用内容/);
  assert.match(html,/Kursus Bahasa Melayu kini mempunyai koleksi Topik Harian dan Aplikasi Harian yang diperluas/);
});

test("Games help is reachable from the static Games page and hidden during active games",()=>{
  assert.match(html,/<button[^>]*id="gamesHelpButton"[^>]*data-learning-help="flashcards"/);
  assert.match(html,/body\.games-flashcards-active\s+#gamesHelpButton/);
  assert.match(html,/body\.educationtile-active-game\s+#gamesHelpButton/);
  assert.match(html,/Help and tips — Games introduction and FAQs/);
});

test("Games guidance distinguishes Flashcards from EducationTile and describes Malay support",()=>{
  assert.match(html,/EducationTile uses the selected learning course and supported translation language; Malay question sets include native Malay content with English and Chinese support options/);
  assert.match(html,/EducationTile 会根据所选学习课程和支持的翻译语言选择题库/);
  assert.match(html,/EducationTile menggunakan kursus pembelajaran dan bahasa terjemahan yang disokong/);
  assert.match(games,/<strong>Malay support:<\\/strong> Malaysian Standard Malay has its own card bank/);
  assert.match(games,/<strong>Courses and translations:<\\/strong> EducationTile supports English, Simplified Chinese and Malaysian Standard Malay/);
});

test("Quiz help still identifies all supported learning courses",()=>{
  assert.match(html,/Quiz supports English, Simplified Chinese and Malaysian Standard Malay/);
  assert.match(html,/测验支持英语、简体中文和马来语/);
  assert.match(html,/Kuiz menyokong Bahasa Inggeris, Bahasa Cina Ringkas dan Bahasa Melayu/);
});
