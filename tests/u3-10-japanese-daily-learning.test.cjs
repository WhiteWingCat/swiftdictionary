const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");

test("Daily Learning supports Japanese support-language text in content records",()=>{
  assert.match(source,/translationLanguage === "ja" \? \(window\.SwiftUILocalization\?\.translateCopy\(english\)\|\|english\)/);
  assert.match(source,/language==="ja"\?\["ja","japanese","translation","learning","en","zh","ms"\]/);
  for(const token of ["item.titleJa","item.bodyJa","question?.qJa","option?.ja","question?.explanationJa"])
    assert.ok(source.includes(token),token+" Japanese field is supported");
  assert.match(source,/translationLanguage==="ja"\?"日本語訳："/);
});

test("Daily Learning page headings use Japanese copy through the support-language selector",()=>{
  assert.match(source,/dailyLearningHeading: ja\?"毎日の学習"/);
  assert.match(source,/translationLanguage/);
  assert.doesNotMatch(source,/learningLanguage\s*=\s*["']ja["']/,
    "Japanese support-language selection must not activate a Japanese learning course");
});
