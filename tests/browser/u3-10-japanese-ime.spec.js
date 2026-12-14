const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const dismissReleaseNotes = () => {
      const backdrop = document.getElementById("swiftReleaseBackdrop");
      if (backdrop && !backdrop.hidden) {
        backdrop.querySelector(".swift-release-done, .swift-release-close")?.click();
      }
    };
    const observer = new MutationObserver(dismissReleaseNotes);
    const start = () => {
      observer.observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:["hidden"] });
      dismissReleaseNotes();
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once:true });
  });
  await page.route("**/supabase-config.js", route => route.fulfill({
    status:200,
    contentType:"application/javascript",
    body:'window.SWIFT_SUPABASE_CONFIG = { url:"", anonKey:"" };'
  }));
  await page.route("https://*.supabase.co/**", route => route.abort());
});

test("Japanese IME composition commits exactly once across Chromium input event order", async ({ page }) => {
  await page.goto("/");
  await page.locator("#courseSelect").selectOption("en");
  const search = page.locator("#search");
  await expect(search).toBeEnabled({ timeout:30000 });
  await expect(page.locator("#count")).toBeVisible();

  const initialCount = await page.locator("#count").textContent();
  await page.evaluate(() => {
    const grid = document.querySelector("#wordGrid");
    window.__swiftImeMutationCount = 0;
    window.__swiftImeObserver = new MutationObserver(records => {
      if (records.length) window.__swiftImeMutationCount += 1;
    });
    window.__swiftImeObserver.observe(grid, { childList:true, subtree:true, characterData:true });
  });

  // First event order: compositionend, followed by the browser's final input event.
  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles:true }));
    input.value = "wat";
    input.dispatchEvent(new InputEvent("input", {
      bubbles:true, inputType:"insertCompositionText", data:"wat", isComposing:true
    }));
  });
  await expect(page.locator("#count")).toHaveText(initialCount);
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBe(0);

  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.value = "water";
    input.dispatchEvent(new CompositionEvent("compositionend", { bubbles:true, data:"water" }));
  });
  await expect(page.locator("#count")).toHaveText("3 words");
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBeGreaterThan(0);
  const committedMutationCount = await page.evaluate(() => window.__swiftImeMutationCount);

  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new InputEvent("input", {
      bubbles:true, inputType:"insertText", data:"water", isComposing:false
    }));
  });
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBe(committedMutationCount);

  // Second event order: a final input event arrives before compositionend.
  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles:true }));
    input.value = "waterfall";
    input.dispatchEvent(new InputEvent("input", {
      bubbles:true, inputType:"insertText", data:"waterfall", isComposing:false
    }));
  });
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBe(committedMutationCount);
  await expect(page.locator("#count")).toHaveText("3 words");

  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new CompositionEvent("compositionend", { bubbles:true, data:"waterfall" }));
  });
  await expect(page.locator("#count")).toHaveText("1 word");
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBeGreaterThan(committedMutationCount);
  const finalMutationCount = await page.evaluate(() => window.__swiftImeMutationCount);

  await page.evaluate(() => {
    const input = document.querySelector("#search");
    input.dispatchEvent(new InputEvent("input", {
      bubbles:true, inputType:"insertText", data:"waterfall", isComposing:false
    }));
  });
  await expect.poll(() => page.evaluate(() => window.__swiftImeMutationCount)).toBe(finalMutationCount);
  await page.evaluate(() => window.__swiftImeObserver?.disconnect());
});
