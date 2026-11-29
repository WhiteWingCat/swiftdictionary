const { test, expect } = require("@playwright/test");
const path = require("node:path");

test.describe("SwiftDictionary 16+ age gate", () => {
  test("presents an accessible blocking dialog, traps focus and restores focus after confirmation", async ({ page }) => {
    await page.setContent(`<!doctype html><html><head></head><body><button id="trigger">Continue sign in</button></body></html>`);
    await page.locator("#trigger").focus();
    await page.addScriptTag({ path: path.resolve(__dirname, "../../age-gate.js") });

    await page.evaluate(() => {
      let queryCount = 0;
      const query = {
        select() { return this; },
        eq() { return this; },
        async maybeSingle() { queryCount++; return { data: null, error: null }; }
      };
      window.__ageQueryCount = () => queryCount;
      window.__ageClient = {
        from(table) { if (table !== "user_age_verifications") throw new Error("unexpected table"); return query; },
        async rpc(name) { if (name !== "confirm_my_age_eligibility") throw new Error("unexpected RPC"); return { data: true, error: null }; },
        auth: { async signOut() { throw new Error("unexpected sign out"); } }
      };
      window.__agePromise = window.SwiftAgeGate.ensure({ id: "synthetic-user" }, window.__ageClient);
    });

    const dialog = page.getByRole("dialog", { name: "Before you continue" });
    const confirm = page.getByRole("button", { name: "I confirm that I am 16 or older" });
    const decline = page.getByRole("button", { name: "I am under 16" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(confirm).toBeFocused();
    expect(await page.evaluate(() => window.__ageQueryCount())).toBe(1);

    await page.keyboard.press("Tab");
    await expect(decline).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(confirm).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(decline).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();

    await confirm.click();
    expect(await page.evaluate(() => window.__agePromise)).toBe(true);
    await expect(dialog).toBeHidden();
    await expect(page.locator("#trigger")).toBeFocused();
  });

  test("signs out an under-16 user without writing an eligibility confirmation", async ({ page }) => {
    await page.setContent("<!doctype html><html><head></head><body><button id='trigger'>Continue</button></body></html>");
    await page.locator("#trigger").focus();
    await page.addScriptTag({ path: path.resolve(__dirname, "../../age-gate.js") });
    await page.evaluate(() => {
      window.__signOutCount = 0;
      window.__rpcCount = 0;
      const query = { select() { return this; }, eq() { return this; }, async maybeSingle() { return { data: null, error: null }; } };
      window.__ageClient = {
        from() { return query; },
        async rpc() { window.__rpcCount++; return { data: true, error: null }; },
        auth: { async signOut(options) { if (options.scope !== "local") throw new Error("wrong sign-out scope"); window.__signOutCount++; return { error: null }; } }
      };
      window.__agePromise = window.SwiftAgeGate.ensure({ id: "synthetic-underage-user" }, window.__ageClient);
    });
    const dialog = page.getByRole("dialog", { name: "Before you continue" });
    await expect(dialog).toBeVisible();
    await page.getByRole("button", { name: "I am under 16" }).click();
    expect(await page.evaluate(() => window.__agePromise)).toBe(false);
    expect(await page.evaluate(() => window.__signOutCount)).toBe(1);
    expect(await page.evaluate(() => window.__rpcCount)).toBe(0);
    await expect(dialog).toBeHidden();
  });

  test("shares one pending eligibility check when multiple account modules request it", async ({ page }) => {
    await page.setContent("<!doctype html><html><head></head><body><button id='trigger'>Continue</button></body></html>");
    await page.addScriptTag({ path: path.resolve(__dirname, "../../age-gate.js") });
    await page.evaluate(() => {
      window.__ageQueryCount = 0;
      const query = { select() { return this; }, eq() { return this; }, async maybeSingle() { window.__ageQueryCount++; return { data: null, error: null }; } };
      window.__ageClient = {
        from() { return query; },
        async rpc() { return { data: true, error: null }; },
        auth: { async signOut() { return { error: null }; } }
      };
      window.__agePromiseOne = window.SwiftAgeGate.ensure({ id: "shared-user" }, window.__ageClient);
      window.__agePromiseTwo = window.SwiftAgeGate.ensure({ id: "shared-user" }, window.__ageClient);
    });
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await page.evaluate(() => window.__ageQueryCount)).toBe(1);
    expect(await page.evaluate(() => window.__agePromiseOne === window.__agePromiseTwo)).toBe(true);
    await page.getByRole("button", { name: "I confirm that I am 16 or older" }).click();
    expect(await page.evaluate(async () => Promise.all([window.__agePromiseOne, window.__agePromiseTwo]))).toEqual([true, true]);
  });
});
