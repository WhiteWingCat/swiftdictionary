const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.resolve(__dirname, "../../index.html"), "utf8");
const style = source.match(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/i)?.[1];
if (!style) throw new Error("Could not read the live Quiz stylesheet from index.html.");

async function loadQuizLayout(page) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.setContent(`
    <style>${style}</style>
    <main class="wrap">
      <section id="dictionaryPage">
        <section class="hero-banner section-banner"><div class="hero-banner-content section-banner-copy"><p class="eyebrow">WORD EXPLORER</p><h1>Dictionary</h1><p>Explore words, discover meanings and examples, and build your vocabulary.</p></div></section>
      </section>
      <section id="lessonsPage" class="lessons-page-shell">
        <section class="learning-banner lessons-banner section-banner"><div class="lessons-banner-copy section-banner-copy"><p class="eyebrow">LEARNING</p><h1>Lessons</h1><p class="page-intro">Build language skills through guided explanations, examples and short practice.</p></div><div class="learning-banner-actions"><button>?</button></div></section>
      </section>
      <section id="quizPage">
        <section class="learning-banner section-banner quiz-banner"><div class="section-banner-copy"><p class="eyebrow">KNOWLEDGE CHECK</p><h1>Quiz</h1><p class="page-intro">Test your understanding with mixed-topic questions. There is no timer and no pass or fail.</p></div><div class="learning-banner-actions"><button>?</button><button>Refresh</button></div></section>
        <section id="quizHome" class="quiz-home">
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
        </section>
      </section>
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
  expect(nav.display).toBe("flex");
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
