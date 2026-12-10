const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const bank = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../content/quiz/questions.zh-en.draft.json"), "utf8"));
const pinyinQuestion = bank.questions.find(q => q.learning_objective_id === "pinyin-recognition");
const sentenceQuestion = bank.questions.find(q => q.learning_objective_id === "sentence-translation");
const malayBank = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../content/quiz/questions.zh-ms.draft.json"), "utf8"));
const malayPinyinQuestion = malayBank.questions.find(q => q.learning_objective_id === "pinyin-recognition");
const malayTranslationQuestion = malayBank.questions.find(q => q.question_type === "chinese_translation" && q.learning_objective_id === "sentence-translation");

async function renderQuestion(page, question, mode) {
  await page.setContent('<main id="quiz"></main>');
  await page.evaluate(({ question, mode }) => {
    const root = document.getElementById("quiz");
    const article = document.createElement("article");
    article.className = "quiz-question-card";
    const prompt = document.createElement("h2");
    prompt.className = "quiz-question-prompt";
    prompt.textContent = question.prompt_learning;
    article.append(prompt);
    if (mode === "ms" && question.prompt_translation) {
      const support = document.createElement("p");
      support.className = "quiz-prompt-translation";
      support.textContent = question.prompt_translation;
      article.append(support);
    }
    const options = document.createElement("div");
    options.className = "quiz-options";
    for (const option of question.options) {
      const button = document.createElement("button");
      button.className = "quiz-option";
      const answer = document.createElement("span");
      answer.className = "quiz-option-copy";
      const primary = mode === "ms"
        ? (question.question_type === "chinese_translation" ? option.translation_text : option.learning_text)
        : (mode === "zh" ? option.learning_text : option.translation_text);
      answer.textContent = primary;
      button.append(answer);
      if (mode === "ms") {
        const support = document.createElement("small");
        support.className = "quiz-option-translation";
        support.textContent = question.question_type === "chinese_translation" ? option.learning_text : option.translation_text;
        button.append(support);
      }
      if ((mode === "en" || mode === "ms") && option.pinyin) {
        const reading = document.createElement("small");
        reading.className = "quiz-option-pinyin";
        reading.textContent = option.pinyin;
        button.append(reading);
      }
      options.append(button);
    }
    article.append(options);
    root.append(article);
  }, { question, mode });
}

test("Chinese–Chinese Pinyin questions render Chinese prompts and Pinyin choices", async ({ page }) => {
  await renderQuestion(page, pinyinQuestion, "zh");
  await expect(page.locator(".quiz-question-prompt")).toContainText("拼音");
  await expect(page.locator(".quiz-option-copy")).toHaveCount(4);
  await expect(page.locator(".quiz-option-pinyin")).toHaveCount(0);
  const text = await page.locator("#quiz").innerText();
  expect(text).not.toMatch(/\b(parents|older brother|younger sister|child)\b/i);
  expect(text).not.toContain(pinyinQuestion.correct_option_id);
});

test("Chinese–English sentence translation questions render Chinese answers with Pinyin", async ({ page }) => {
  await renderQuestion(page, sentenceQuestion, "en");
  await expect(page.locator(".quiz-question-prompt")).toContainText(sentenceQuestion.prompt_learning);
  await expect(page.locator(".quiz-option-copy")).toHaveCount(4);
  await expect(page.locator(".quiz-option-pinyin")).toHaveCount(4);
  const visible = await page.locator(".quiz-option-copy").allTextContents();
  expect(visible.every(value => /[\u3400-\u9fff]/u.test(value))).toBe(true);
  const text = await page.locator("#quiz").innerText();
  expect(text).not.toContain(sentenceQuestion.correct_option_id);
});
test("Chinese–Malay Pinyin questions render Chinese prompts, Pinyin choices and Malay glosses", async ({ page }) => {
  await renderQuestion(page, malayPinyinQuestion, "ms");
  await expect(page.locator(".quiz-question-prompt")).toContainText(malayPinyinQuestion.prompt_learning);
  await expect(page.locator(".quiz-prompt-translation")).toContainText(malayPinyinQuestion.prompt_translation);
  await expect(page.locator(".quiz-option-copy")).toHaveCount(4);
  await expect(page.locator(".quiz-option-translation")).toHaveCount(4);
  const answers = await page.locator(".quiz-option-copy").allTextContents();
  expect(answers.some(value => /[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔù]/iu.test(value))).toBe(true);
});

test("Chinese–Malay translation questions render Malay prompts and Chinese answers with Pinyin", async ({ page }) => {
  await renderQuestion(page, malayTranslationQuestion, "ms");
  await expect(page.locator(".quiz-question-prompt")).toContainText(malayTranslationQuestion.prompt_learning);
  await expect(page.locator(".quiz-prompt-translation")).toContainText(malayTranslationQuestion.prompt_translation);
  await expect(page.locator(".quiz-option-copy")).toHaveCount(4);
  await expect(page.locator(".quiz-option-pinyin")).toHaveCount(4);
  const visible = await page.locator(".quiz-option-copy").allTextContents();
  expect(visible.every(value => /[\u3400-\u9fff]/u.test(value))).toBe(true);
});
