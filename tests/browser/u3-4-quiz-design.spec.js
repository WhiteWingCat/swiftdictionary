const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.resolve(__dirname, "../../index.html"), "utf8");
const quizStyle = fs.readFileSync(path.resolve(__dirname, "../../quiz-ui.css"), "utf8");
const lessonsStyle = fs.readFileSync(path.resolve(__dirname, "../../lessons-ui.css"), "utf8");
const style = source.match(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/i)?.[1];
if (!style) throw new Error("Could not read the live Quiz stylesheet from index.html.");

async function loadQuizLayout(page) {
  await page.setContent(`
    <style>${style}\n${quizStyle}\n${lessonsStyle}</style>
    <main class="wrap">
      <section id="dictionaryPage">
        <section class="hero-banner section-banner"><div class="hero-banner-content section-banner-copy"><p class="eyebrow">WORD EXPLORER</p><h1>Dictionary</h1><p>Explore words, discover meanings and examples, and build your vocabulary.</p></div></section>
      </section>
      <section id="lessonsPage" class="lessons-page-shell">
        <section class="learning-banner lessons-banner section-banner"><div class="lessons-banner-copy section-banner-copy"><p class="eyebrow">LEARNING</p><h1>Lessons</h1><p class="page-intro">Build language skills through guided explanations, examples and short practice.</p></div><div class="learning-banner-actions"><button>?</button></div></section><div class="lessons-content-stack"><section class="lesson-daily-section"></section></div>
      </section>
      <section id="quizPage">
        <section class="learning-banner section-banner quiz-banner"><div class="section-banner-copy"><p class="eyebrow">KNOWLEDGE CHECK</p><h1>Quiz</h1><p class="page-intro">Test your understanding with mixed-topic questions. There is no timer and no pass or fail.</p></div><div class="learning-banner-actions"><button>?</button></div></section>
        <section id="quizHome" class="quiz-home">
          <article class="profile-card quiz-active-card" id="quizActiveCard">
            <div class="quiz-active-copy"><p class="quiz-active-eyebrow">SESSION IN PROGRESS</p><h2>Continue your Quiz</h2><p>Pick up where you left off. Your saved answers are ready.</p></div>
            <div class="quiz-active-actions"><p class="quiz-active-meta">Intermediate · Question 4 of 15 · 6 answered</p><button class="primary-button quiz-resume-button">Continue Quiz →</button></div>
          </article>
          <div class="quiz-difficulty-card">
            <div class="quiz-difficulty-grid">
              <div class="quiz-difficulty-picker" role="group" aria-label="Choose difficulty">
                <button class="quiz-difficulty-tab" aria-pressed="false">Beginner</button>
                <button class="quiz-difficulty-tab" aria-pressed="true">Intermediate</button>
                <button class="quiz-difficulty-tab" aria-pressed="false">Advanced</button>
              </div>
              <article class="quiz-difficulty-option">
                <div class="quiz-difficulty-detail-heading"><h3>Intermediate</h3><strong class="quiz-difficulty-count">15 questions</strong></div>
                <p>Apply your knowledge across varied situations.</p><button>Start Intermediate</button>
              </article>
            </div>
          </div>
          <section class="profile-card quiz-history-shell"><div class="quiz-section-heading"><h2>Quiz history</h2><p>Your completed sessions and scores.</p></div><div class="quiz-history-list"><article class="quiz-history-entry"><div class="quiz-history-entry-copy"><div class="quiz-history-entry-topline"><span class="quiz-history-difficulty">Intermediate</span><span class="quiz-history-question-count">15 questions</span></div><strong class="quiz-history-entry-date">Dec 7, 2026</strong><span class="quiz-history-entry-detail">12 / 15 correct answers</span></div><div class="quiz-history-entry-result"><div class="quiz-history-score-pill"><strong>80%</strong><span>accuracy</span></div><button class="quiz-history-review-button">Review answers →</button></div></article></div></section>
        </section>
        <section class="quiz-session-shell"><div class="quiz-session-top"><button class="secondary-button">← Quiz overview</button><span class="quiz-session-label">IN PROGRESS</span></div><div class="quiz-question-card"><div class="quiz-question-card-head"><span class="quiz-question-index">QUESTION 4</span><span class="quiz-question-topic">Vocabulary</span></div><h2 class="quiz-question-prompt">Choose the correct meaning.</h2><div class="quiz-options"><button class="quiz-option" aria-pressed="false"><span class="quiz-option-letter">A</span><span class="quiz-option-copy">First answer</span></button><button class="quiz-option" aria-pressed="true"><span class="quiz-option-letter">B</span><span class="quiz-option-copy">Selected answer</span></button></div></div><div class="quiz-question-actions"><button class="secondary-button">Previous</button><button class="primary-button">Next</button></div><div class="quiz-submit-row"><p>Your answers are saved as you go.</p><div><button class="secondary-button">Abandon Quiz</button><button class="primary-button">Submit Quiz</button></div></div></section>
      </section>
      <div id="learningIntroBackdrop" class="learning-intro-backdrop" data-learning-intro-page="quiz"><section class="learning-intro-dialog"><p class="eyebrow">QUIZ GUIDE</p><h2>Welcome to Quiz</h2><div id="learningIntroContent"><p>Take your time and review every answer.</p><h3>Frequently asked questions</h3><div class="learning-intro-faq-list"><article class="learning-intro-faq"><h3><span class="learning-intro-faq-number">01</span>Can I resume?</h3><p>Yes, your saved session is available.</p></article></div></div><div class="learning-intro-actions"><button id="learningIntroDismiss">Got it</button></div></section></div>
    </main>`);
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
  const tabs = await page.locator(".quiz-difficulty-tab").evaluateAll(items => items.map(el => { const r=el.getBoundingClientRect(); return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}; }));
  expect(tabs).toHaveLength(3);
  for (const tab of tabs) { expect(tab.left).toBeGreaterThanOrEqual(0); expect(tab.right).toBeLessThanOrEqual(390); }
});

test("Quiz no longer renders the legacy Test your knowledge introduction panel", async ({ page }) => {
  await loadQuizLayout(page);
  await expect(page.locator("#quizPage .quiz-home-hero")).toHaveCount(0);
  await expect(page.locator("#quizPage .quiz-banner")).toBeVisible();
  await expect(page.locator("#quizPage .quiz-banner h1")).toHaveText("Quiz");
  await expect(page.locator("#quizPage #quizRefresh")).toHaveCount(0);
  await expect(page.locator("#quizPage .quiz-home-kicker")).toHaveCount(0);
  await expect(page.locator("#quizPage .quiz-home-benefits")).toHaveCount(0);
  await expect(page.locator("#quizPage .quiz-difficulty-tab")).toHaveCount(3);
  await expect(page.locator("#quizPage .quiz-difficulty-option")).toHaveCount(1);
});

test("Dictionary, Lessons and Quiz banners share consistent geometry and text anchors", async ({ page }) => {
  await loadQuizLayout(page);
  const metrics = await page.evaluate(() => ["#dictionaryPage .section-banner", "#lessonsPage .section-banner", "#quizPage .section-banner"].map(selector => {
    const banner = document.querySelector(selector);
    const copy = banner.querySelector(".section-banner-copy");
    const heading = copy.querySelector("h1");
    const eyebrow = copy.querySelector(".eyebrow");
    const description = copy.querySelector("p:not(.eyebrow)");
    const rect = element => { const r=element.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; };
    return {banner:rect(banner),copy:rect(copy),eyebrow:rect(eyebrow),heading:rect(heading),description:rect(description)};
  }));
  for (const item of metrics) {
    expect(item.banner.height).toBeGreaterThanOrEqual(189);
    expect(item.banner.height).toBeLessThanOrEqual(260);
    expect(Math.abs(item.copy.x - metrics[0].copy.x)).toBeLessThanOrEqual(2);
    expect(Math.abs((item.eyebrow.y-item.banner.y) - (metrics[0].eyebrow.y-metrics[0].banner.y))).toBeLessThanOrEqual(2);
    expect(Math.abs((item.heading.y-item.banner.y) - (metrics[0].heading.y-metrics[0].banner.y))).toBeLessThanOrEqual(2);
    expect(Math.abs((item.description.y-item.banner.y) - (metrics[0].description.y-metrics[0].banner.y))).toBeLessThanOrEqual(3);
  }
});

test("Shared page banners remain within mobile viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadQuizLayout(page);
  const layout = await page.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
    banners: [...document.querySelectorAll(".section-banner")].map(el => {
      const r=el.getBoundingClientRect(); return {left:r.left,right:r.right,width:r.width};
    })
  }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport);
  for (const banner of layout.banners) {
    expect(banner.left).toBeGreaterThanOrEqual(-1);
    expect(banner.right).toBeLessThanOrEqual(layout.viewport + 1);
  }
});

test("Quiz overview panels use Dictionary and Lessons breathable section spacing", async ({ page }) => {
  await loadQuizLayout(page);
  const metrics = await page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const style = selector => getComputedStyle(document.querySelector(selector));
    return {
      dictionaryBannerBottom: style("#dictionaryPage .section-banner").marginBottom,
      lessonsBannerBottom: style("#lessonsPage .section-banner").marginBottom,
      lessonsStackGap: style("#lessonsPage .lessons-content-stack").rowGap,
      quizBannerBottom: style("#quizPage .section-banner").marginBottom,
      quizHomeMarginTop: style("#quizPage .quiz-home").marginTop,
      quizHomeGap: style("#quizPage .quiz-home").rowGap,
      quizStatusDisplay: getComputedStyle(document.querySelector("#quizPage #quizStatus")||document.body).display
    };
  });
  expect(metrics.dictionaryBannerBottom).toBe("24px");
  expect(metrics.lessonsBannerBottom).toBe("24px");
  expect(metrics.lessonsStackGap).toBe("24px");
  expect(metrics.quizBannerBottom).toBe("24px");
  expect(metrics.quizHomeMarginTop).toBe("0px");
  expect(metrics.quizHomeGap).toBe("24px");
});

test("Quiz history, Continue your Quiz, question panels and buttons use the new visual system", async ({ page }) => {
  await loadQuizLayout(page);
  const values = await page.evaluate(() => ({
    history: getComputedStyle(document.querySelector(".quiz-history-entry")).backgroundImage,
    historyButton: getComputedStyle(document.querySelector(".quiz-history-review-button")).backgroundImage,
    resume: getComputedStyle(document.querySelector(".quiz-resume-button")).backgroundImage,
    question: getComputedStyle(document.querySelector(".quiz-question-card")).backgroundImage,
    option: getComputedStyle(document.querySelector(".quiz-option")).backgroundImage,
    selectedOption: getComputedStyle(document.querySelector('.quiz-option[aria-pressed="true"]')).backgroundImage
  }));
  for (const key of Object.keys(values)) expect(values[key]).toContain("linear-gradient");
});

test("Quiz answer review has no question/status backing strip and uses four distinct answer cards", async ({ page }) => {
  await loadQuizLayout(page);
  await page.locator("#quizPage").evaluate(root => {
    const result = document.createElement("section");
    result.className = "quiz-results-card";
    result.innerHTML = '<article class="quiz-review-question"><div class="quiz-review-question-meta"><span class="quiz-review-question-number">QUESTION 1</span><span class="quiz-review-result-pill is-correct">Correct</span></div><h3>Which character represents one of the twelve divisions of a year in a date?</h3><div class="quiz-review-answer-cards" role="list" aria-label="Answer options"><div class="quiz-review-answer-card" role="listitem"><span class="quiz-review-answer-letter">A</span><div class="quiz-review-answer-copy"><strong>年</strong><small>Year</small></div></div><div class="quiz-review-answer-card" role="listitem"><span class="quiz-review-answer-letter">B</span><div class="quiz-review-answer-copy"><strong>日</strong><small>Day</small></div></div><div class="quiz-review-answer-card" role="listitem"><span class="quiz-review-answer-letter">C</span><div class="quiz-review-answer-copy"><strong>时</strong><small>Hour; time</small></div></div><div class="quiz-review-answer-card is-correct" role="listitem"><span class="quiz-review-answer-letter">D</span><div class="quiz-review-answer-copy"><strong>月</strong><small>Month</small></div><span class="quiz-review-answer-status">✓ Correct</span></div></div></article>';
    root.append(result);
  });
  await expect(page.locator(".quiz-review-question-meta header")).toHaveCount(0);
  const meta = await page.locator(".quiz-review-question-meta").evaluate(el => ({
    background: getComputedStyle(el).backgroundColor,
    image: getComputedStyle(el).backgroundImage,
    border: getComputedStyle(el).borderTopWidth,
    shadow: getComputedStyle(el).boxShadow
  }));
  expect(meta.background).toBe("rgba(0, 0, 0, 0)");
  expect(meta.image).toBe("none");
  expect(meta.border).toBe("0px");
  expect(meta.shadow).toBe("none");
  const options = page.locator(".quiz-review-answer-card");
  await expect(options).toHaveCount(4);
  const styles = await options.evaluateAll(nodes => nodes.map(el => ({
    background: getComputedStyle(el).backgroundImage,
    borderRadius: getComputedStyle(el).borderRadius,
    minHeight: getComputedStyle(el).minHeight
  })));
  for (const style of styles) {
    expect(style.background).toContain("linear-gradient");
    expect(style.borderRadius).toBe("16px");
    expect(parseFloat(style.minHeight)).toBeGreaterThanOrEqual(68);
  }
  expect(await options.nth(3).evaluate(el => getComputedStyle(el).borderColor)).not.toBe(await options.nth(0).evaluate(el => getComputedStyle(el).borderColor));
});
test("Quiz answer cards remain readable without horizontal overflow on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadQuizLayout(page);
  await page.locator("#quizPage").evaluate(root => {
    const result = document.createElement("section");
    result.innerHTML = '<article class="quiz-review-question"><div class="quiz-review-question-meta"><span class="quiz-review-question-number">QUESTION 1</span><span class="quiz-review-result-pill is-correct">Correct</span></div><h3>Which character represents one of the twelve divisions of a year in a date?</h3><div class="quiz-review-answer-cards" role="list"><div class="quiz-review-answer-card" role="listitem"><span class="quiz-review-answer-letter">A</span><div class="quiz-review-answer-copy"><strong>年</strong><small>Year</small></div></div><div class="quiz-review-answer-card" role="listitem"><span class="quiz-review-answer-letter">B</span><div class="quiz-review-answer-copy"><strong>日</strong><small>Day</small></div></div><div class="quiz-review-answer-card" role="listitem"><span class="quiz-review-answer-letter">C</span><div class="quiz-review-answer-copy"><strong>时</strong><small>Hour; time</small></div></div><div class="quiz-review-answer-card is-correct" role="listitem"><span class="quiz-review-answer-letter">D</span><div class="quiz-review-answer-copy"><strong>月</strong><small>Month</small></div><span class="quiz-review-answer-status">✓ Correct</span></div></div></article>';
    root.append(result);
  });
  const metrics = await page.locator(".quiz-review-answer-cards").evaluate(el => ({
    width: el.getBoundingClientRect().width,
    scrollWidth: el.scrollWidth,
    cards: [...el.children].map(card => ({
      width: card.getBoundingClientRect().width,
      scrollWidth: card.scrollWidth,
      statusColumn: card.querySelector(".quiz-review-answer-status") ? getComputedStyle(card.querySelector(".quiz-review-answer-status")).gridColumn : null
    }))
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.width + 1);
  expect(metrics.cards).toHaveLength(4);
  for (const card of metrics.cards) expect(card.scrollWidth).toBeLessThanOrEqual(card.width + 1);
  expect(metrics.cards[3].statusColumn).toBe("2");
});

test("Quiz introduction guide uses its dedicated prompt and action treatment", async ({ page }) => {
  await loadQuizLayout(page);
  const dialog = page.locator("#learningIntroBackdrop .learning-intro-dialog");
  await expect(dialog).toBeVisible();
  const style = await page.locator("#learningIntroBackdrop").evaluate(el => ({
    backdrop: getComputedStyle(el).backgroundImage,
    panel: getComputedStyle(el.querySelector(".learning-intro-dialog")).backgroundImage,
    button: getComputedStyle(el.querySelector("#learningIntroDismiss")).backgroundImage,
    faq: getComputedStyle(el.querySelector(".learning-intro-faq")).backgroundImage
  }));
  expect(style.backdrop).toContain("radial-gradient");
  for (const key of ["panel","button","faq"]) expect(style[key]).toContain("linear-gradient");
});

test("Quiz allowance confirmations use the Quiz-specific dialog and button treatment", async ({ page }) => {
  await loadQuizLayout(page);
  await page.addScriptTag({ path: path.resolve(__dirname, "../../permanent-lesson-confirmation.js") });
  await page.evaluate(() => {
    window.__quizConfirmResult = null;
    window.__quizConfirmPromise = window.showLearningAllowanceConfirmation("Starting this Quiz uses one daily allowance.", {
      theme: "quiz", title: "Ready to begin?", confirmLabel: "Start Quiz", cancelLabel: "Not now"
    }).then(value => { window.__quizConfirmResult = value; });
  });
  const dialog = page.locator(".lesson-start-confirm-backdrop.is-quiz .lesson-start-confirm-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("h2")).toHaveText("Ready to begin?");
  await expect(dialog.locator("p:last-of-type")).toContainText("one daily allowance");
  const buttonBackground = await dialog.locator('[data-confirm="yes"]').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(buttonBackground).toContain("linear-gradient");
  await dialog.locator('[data-confirm="no"]').click();
  await expect.poll(() => page.evaluate(() => window.__quizConfirmResult)).toBe(false);
});
