const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const source=fs.readFileSync(path.resolve(__dirname,"..","quiz.js"),"utf8");
const start=source.indexOf("const japaneseQuizUi = Object.freeze({");
const end=source.indexOf("window.SWIFT_JAPANESE_QUIZ_UI=Object.freeze",start);
assert.ok(start>=0&&end>start,"Japanese Quiz UI dictionary and translator exist");
const snippet=source.slice(start,end)+"window.SWIFT_JAPANESE_QUIZ_UI=Object.freeze({ ...japaneseQuizUi, translate:japaneseQuizText });";
const window={};
vm.runInNewContext(snippet,{window});
const translate=window.SWIFT_JAPANESE_QUIZ_UI.translate;

test("Japanese Quiz UI covers static interface, history, answer and confirmation copy",()=>{
 const expected=[
  "Your completed sessions and scores.","Your Quiz history starts here","questions","correct answers","accuracy",
  "Review answers for ","Review answers","Quiz history pages","Next","Type one word or short phrase",
  "Save answer","Answer has been saved. You can type again to change the answer.",
  "Starting this Quiz uses one daily Quiz allowance immediately. The allowance will not be refunded if you later abandon the session.",
  "Start Quiz","Not now","Keep answering","Keep Quiz","Choose difficulty","SELECTED CHALLENGE",
  "Build a foundation in Chinese characters, Pinyin, pronunciation and everyday expressions.",
  "Build confidence with everyday Malay vocabulary, greetings and simple sentences.",
  "Build confidence with essential vocabulary and the foundations of everyday English.",
  "Apply Chinese grammar, sentence patterns and common vocabulary in context.",
  "Apply Malay affixes, sentence patterns and connected ideas in context.",
  "Apply your knowledge across varied situations, sentence patterns and common expressions.",
  "Strengthen nuanced vocabulary, complex grammar and natural Chinese expression.",
  "Strengthen formal Malay, cohesive writing and evidence-based reasoning.",
  "Stretch your command of English with nuanced vocabulary, complex grammar and demanding contexts."
 ];
 for(const value of expected)assert.ok(translate(value), "Japanese translation exists for: "+value);
});

test("Japanese Quiz dynamic labels and unavailable-snapshot notice are localized accurately",()=>{
 assert.equal(translate("Question 3 of 10"),"全10問中3問目");
 assert.equal(translate("7 answered"),"7問回答済み");
 assert.equal(translate("4 of 10 remaining"),"残り4 / 10");
 assert.equal(translate("Plan: Premium"),"プラン：Premium");
 assert.match(source,/translationLanguage==="ja"\)\{\s*notice\.textContent="このクイズの保存済みスナップショットには日本語訳が含まれていません/);
});
