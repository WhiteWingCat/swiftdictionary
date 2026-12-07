const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.resolve(__dirname, "../../index.html"), "utf8");
const style = source.match(/<style\\b[^>]*>([\\s\\S]*?)<\\/style\\s*>/i)?.[1];
if (!style) throw new Error("Could not read the live Quiz stylesheet from index.html.");

async function loadQuizLayout(page) {
  await page.setContent(`
    <style>${style}</style>
    <section id="quizPage">
      <section class="quiz-home">
        <div class="quiz-home-hero"><h2>Choose your challenge</h2></div>
        <div class="quiz-difficulty-card">
          <div class="quiz-difficulty-grid">
            <div class="quiz-difficulty-picker" role="group" aria-label="Choose difficulty">
              <button class="quiz-difficulty-tab" aria-pressed="false">Beginner</button>
              <button class="quiz-difficulty-tab" aria-pressed="true">Intermediate</button>
              <button class="quiz-difficulty-tab" aria-pressed="false">Advanced</button>
            </div>
            <article class="quiz-difficulty-option">
              <div class="quiz-difficulty-detail-heading"><h3>Intermediate</h3><strong class="quiz-difficulty-count">15 questions</strong></div>
              <p>Apply your knowledge across varied situations.</p>
              <button>Start Intermediate</button>
            </article>
          </div>
        </div>
      </section>
    </section>`);
}

test("Quiz difficulty navigation uses a single challenge panel and blue-to-magenta treatment", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await loadQuizLayout(page);
  await expect(page.locator("#quizPage .quiz-difficulty-tab")).toHaveCount(3);
  await expect(page.locator("#quizPage .quiz-difficulty-option")).toHaveCount(1);
  await expect(page.locator("#quizPage .quiz-difficulty-tab[aria-pressed=true]")).toHaveText("Intermediate");
  const layout = await page.locator(".quiz-difficulty-grid").evaluate(el => ({
    display: getComputedStyle(el).display,
    columns: getComputedStyle(el).gridTemplateColumns,
    pickerDisplay: getComputedStyle(el.querySelector(".quiz-difficulty-picker")).display,
    selectedBackground: getComputedStyle(el.querySelector('[aria-pressed="true"]')).backgroundImage,
    panelBackground: getComputedStyle(el.querySelector(".quiz-difficulty-option")).backgroundImage
  }));
  expect(layout.display).toBe("grid");
  expect(layout.columns.split(" ").length).toBe(1);
  expect(layout.pickerDisplay).toBe("flex");
  expect(layout.selectedBackground).toContain("linear-gradient");
  expect(layout.panelBackground).toContain("linear-gradient");
});

test("Quiz difficulty navigation remains compact and readable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadQuizLayout(page);
  const nav = await page.locator(".quiz-difficulty-picker").evaluate(el => ({
    display: getComputedStyle(el).display,
    columns: getComputedStyle(el).gridTemplateColumns,
    width: el.getBoundingClientRect().width,
    scrollWidth: el.scrollWidth
  }));
  expect(nav.display).toBe("grid");
  expect(nav.columns.split(" ").length).toBe(3);
  expect(nav.scrollWidth).toBeLessThanOrEqual(nav.width + 1);
});
