const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const dismiss = () => {
      const release = document.getElementById("swiftReleaseBackdrop");
      if (release && !release.hidden) release.querySelector(".swift-release-done, .swift-release-close")?.click();
    };
    const observer = new MutationObserver(dismiss);
    const start = () => {
      observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
      dismiss();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: 'window.SWIFT_SUPABASE_CONFIG = { url: "", anonKey: "" };'
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
  await page.goto("/");
  await expect(page.locator("#dictionaryPage")).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
});

test("English verb Word Forms explain -ing usage and refresh with the selected translation", async ({ page }) => {
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("en");
  await page.locator("#search").fill("admit");
  const card = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^admit$/i });
  await expect(card).toBeVisible();
  await card.click();

  const note = page.locator("#modalWordFormsNote");
  await expect(page.locator("#tenseSection")).toBeVisible();
  await expect(note).toBeVisible();
  await expect(note).toHaveText("The -ing form can function as a present participle or a gerund. It does not, by itself, express future time.");
  await expect(page.locator("#modalTenses")).toContainText("admitting");

  await page.locator("#translationSelect").selectOption("zh");
  await expect(note).toHaveText("-ing 形式可用作现在分词或动名词；它本身并不表示将来时间。");
  await expect(page.locator("#modalTenses")).toContainText("过去式");

  await page.locator("#translationSelect").selectOption("ms");
  await expect(note).toContainText("partisipel kini atau gerund");
  await expect(note).toContainText("tidak menyatakan masa hadapan");
  await expect(page.locator("#modalTenses")).toContainText("Bentuk -ing");
  await expect(page.locator("#modalTenses")).toContainText("Partisipel lampau");

  await page.setViewportSize({ width: 390, height: 844 });
  const geometry = await note.evaluate(node => {
    const rect = node.getBoundingClientRect();
    return { left: rect.left, right: rect.right, width: node.clientWidth, scrollWidth: node.scrollWidth };
  });
  expect(geometry.left).toBeGreaterThanOrEqual(0);
  expect(geometry.right).toBeLessThanOrEqual(390);
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width + 1);

  await page.locator("#closeButton").click();
  await page.locator("#search").fill("child");
  const noun = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^child$/i });
  await expect(noun).toBeVisible();
  await noun.click();
  await expect(page.locator("#tenseSection")).toBeVisible();
  await expect(note).toBeHidden();
  await expect(page.locator("#modalTenses")).toContainText("children");

  await page.locator("#closeButton").click();
  await page.locator("#search").fill("criteria");
  const criteria = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^criteria$/i });
  await expect(criteria).toBeVisible();
  await criteria.click();
  await expect(page.locator("#modalTenses")).toContainText("criterion");
  await expect(page.locator("#modalTenses")).toContainText("criteria");

  await page.locator("#closeButton").click();
  await page.locator("#search").fill("media");
  const media = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^media$/i });
  await expect(media).toBeVisible();
  await media.click();
  await expect(page.locator("#modalTenses")).toContainText("medium");
  await expect(page.locator("#modalTenses")).toContainText("media");

  await page.locator("#closeButton").click();
  await page.locator("#search").fill("text message");
  const textMessage = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^text message$/i });
  await expect(textMessage).toBeVisible();
  await textMessage.click();
  await expect(page.locator("#modalTenses")).toContainText("text messages");
  await expect(page.locator("#modalTenses")).toContainText("text messaged");
  await expect(page.locator("#modalTenses")).toContainText("text messaging");
});

test("irregular plural and compound-axis forms render correctly in the dictionary modal", async ({ page }) => {
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("en");

  for (const [word, singular, plural] of [
    ["axis", "axis", "axes"],
    ["algae", "alga", "algae"],
    ["quanta", "quantum", "quanta"],
    ["x-axis", "x-axis", "x-axes"],
    ["y-axis", "y-axis", "y-axes"]
  ]) {
    await page.locator("#search").fill(word);
    const card = page.locator("#wordGrid .word-card .word-name").filter({ hasText: new RegExp("^" + word + "$", "i") });
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.locator("#modalTenses")).toContainText(singular);
    await expect(page.locator("#modalTenses")).toContainText(plural);
    await page.locator("#closeButton").click();
  }
});

test("Word Family morpheme labels follow the selected support language", async ({ page }) => {
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("zh");
  await page.locator("#search").fill("fortunately");
  const card = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^fortunately$/i });
  await expect(card).toBeVisible();
  await card.click();
  const family = page.locator("#modalEnglishWordFamily");
  await expect(page.locator("#englishWordFamilySection")).toBeVisible();
  await expect(family).toContainText("前缀");
  await expect(family).toContainText("后缀");

  await page.locator("#translationSelect").selectOption("ms");
  await expect(family).toContainText("awalan");
  await expect(family).toContainText("akhiran");
  await expect(family).not.toContainText("prefix");
  await expect(family).not.toContainText("suffix");
});


test("Word Family derivation notes localize accurately", async ({ page }) => {
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("zh");
  await page.locator("#search").fill("resolution");
  const resolution = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^resolution$/i });
  await expect(resolution).toBeVisible();
  await resolution.click();
  const family = page.locator("#modalEnglishWordFamily");
  await expect(family).toContainText("由 resolve 派生的名词（词干变化）");

  await page.locator("#closeButton").click();
  await page.locator("#search").fill("stranger");
  const stranger = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^stranger$/i });
  await expect(stranger).toBeVisible();
  await stranger.click();
  await expect(family).toContainText("-er 后缀（表示人的名词）");

  await page.locator("#translationSelect").selectOption("ms");
  await expect(family).toContainText("akhiran -er (kata nama yang merujuk kepada orang)");

  await page.locator("#closeButton").click();
  await page.locator("#search").fill("resolution");
  await resolution.click();
  await expect(family).toContainText("kata nama terbitan daripada resolve");
});

test("Word Family extended morpheme terms localize without English leftovers", async ({ page }) => {
  await page.locator("#courseSelect").selectOption("en");
  await page.locator("#translationSelect").selectOption("zh");
  await page.locator("#search").fill("carelessly");
  const card = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^carelessly$/i });
  await expect(card).toBeVisible();
  await card.click();
  const family = page.locator("#modalEnglishWordFamily");
  await expect(family).toContainText("-less + -ly 后缀");
  await expect(family).not.toContainText("后缀es");

  await page.locator("#translationSelect").selectOption("ms");
  await expect(family).toContainText("-less + -ly akhiran");
  await expect(family).not.toContainText("akhiranes");

  await page.locator("#closeButton").click();
  await page.locator("#search").fill("create");
  const create = page.locator("#wordGrid .word-card .word-name").filter({ hasText: /^create$/i });
  await expect(create).toBeVisible();
  await create.click();
  await page.locator("#translationSelect").selectOption("zh");
  await expect(family).toContainText("源自相同拉丁词根的历史 -ure 派生形式");
  await page.locator("#translationSelect").selectOption("ms");
  await expect(family).toContainText("bentuk terbitan sejarah -ure daripada akar Latin yang sama");
});
