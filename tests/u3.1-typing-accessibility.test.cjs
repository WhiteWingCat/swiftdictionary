const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const lessons = fs.readFileSync("lessons.js", "utf8");
const quiz = fs.readFileSync("quiz.js", "utf8");
const lessonCss = fs.readFileSync("lessons-ui.css", "utf8");
const releaseJs = fs.readFileSync("release-notes.js", "utf8");

test("Lesson typing inputs have accessible names, labelled question groups and live feedback", () => {
  assert.ok(lessons.includes(`class="lesson-question lesson-typed-question" data-typed-question="'+i+'" role="group" aria-labelledby="lessonTypedQuestionTitle'+i+'">`));
  assert.ok(lessons.includes(`class="lesson-question-title" id="lessonTypedQuestionTitle'+i+'">`));
  assert.match(lessons, /<input class="lesson-typed-answer"[^>]*aria-label=/s);
  assert.ok(lessons.includes(`aria-describedby="lessonTypedFeedback'+i+'"`));
  assert.ok(lessons.includes(`id="lessonTypedFeedback'+i+'" role="status" aria-live="polite"`));
  assert.match(lessons, /check-lesson-typed-answer" type="button"/);
});

test("Quiz typing input has a programmatic label and an announced save/status message", () => {
  assert.match(quiz, /<label for="quizTypedAnswer">/);
  assert.match(quiz, /id="quizTypedAnswer" class="quiz-typed-answer"/);
  assert.match(quiz, /aria-describedby="quizTypedNote"/);
  assert.match(quiz, /id="quizTypedNote" class="quiz-typed-note" role="status"/);
  assert.match(html, /id="quizStatus" class="muted-note" role="status" aria-live="polite"/);
  assert.match(quiz, /quiz-typed-save" data-quiz-typed-save/);
  assert.match(quiz, /Answer has been saved\. You can type again to change the answer\./);
  assert.match(quiz, /答案已保存。你可以继续输入以更改答案。/);
  assert.match(quiz, /Jawapan telah disimpan\. Anda boleh menaip semula untuk mengubah jawapan\./);
  assert.match(quiz, /quizStatus\(quizTypingT\("Answer has been saved/);
});

test("Typing controls retain visible keyboard focus and reduced-motion support", () => {
  assert.match(html, /button:focus-visible, input:focus-visible/);
  assert.match(html, /\.quiz-typed-answer:focus-visible/);
  assert.match(lessonCss, /#lessonReaderContent \.lesson-typed-answer:focus-visible/);
  assert.match(lessonCss, /prefers-reduced-motion:reduce/);
  assert.match(html, /prefers-reduced-motion:reduce/);
});

test("Typed-answer controls do not use implicit form submission", () => {
  const quizRender = quiz.slice(quiz.indexOf("function quizRenderSession"), quiz.indexOf("function quizRefreshVisibleTranslation"));
  assert.ok(quizRender.includes('type="text"'));
  assert.ok(quizRender.includes('type="button"'));
  assert.ok(!quizRender.includes("<form"));
  assert.ok(!quizRender.includes('type="submit"'));
});

test("What's New dialog traps keyboard focus and restores the invoking control", () => {
  assert.match(releaseJs, /function handleDialogKeydown\(event\)/);
  assert.match(releaseJs, /event\.shiftKey/);
  assert.match(releaseJs, /first\.focus\(\)/);
  assert.match(releaseJs, /last\.focus\(\)/);
  assert.match(releaseJs, /returnFocus = document\.activeElement/);
  assert.match(releaseJs, /target\?\.focus\?\.\(\)/);
});
