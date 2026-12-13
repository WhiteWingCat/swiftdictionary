import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const config = JSON.parse(await readFile(new URL("../data/premium-plan-config.json", import.meta.url), "utf8"));

test("U3.8 Premium sales remain disabled until explicit launch approval", () => {
  assert.equal(config.sales.enabled, false);
  assert.equal(config.sales.checkoutEnabled, false);
  assert.equal(config.sales.firstPurchaseEnabled, false);
  assert.equal(config.sales.publicPriceDisplayEnabled, false);
});

test("Paddle is selected for sandbox development while all payment actions remain disabled", () => {
  assert.equal(config.billingProvider.status, "paddle_selected_sandbox_credentials_pending");
  assert.equal(config.billingProvider.id, "paddle");
  assert.equal(config.sandbox.checkoutUiEnabled, false);
  assert.equal(config.sandbox.clientSideToken, null);
  assert.equal(config.billingProvider.sandboxIntegrationEnabled, false);
  assert.equal(config.billingProvider.liveIntegrationEnabled, false);
  assert.equal(config.billingProvider.webhookProcessingEnabled, false);
});

test("regional price references are unique, currency-coded and unpublished", () => {
  const codes = config.prices.map(row => row.countryCode);
  assert.equal(new Set(codes).size, codes.length);
  for (const row of config.prices) {
    assert.match(row.countryCode, /^[A-Z]{2}$/);
    assert.match(row.currency, /^[A-Z]{3}$/);
    assert.ok(Number.isSafeInteger(row.amountMinor) && row.amountMinor > 0);
    assert.equal(row.status, "owner_reference_unpublished");
  }
});

test("only explicitly selected market reference prices are present", () => {
  assert.deepEqual(config.prices.map(({countryCode,currency,amountMinor,status}) => ({countryCode,currency,amountMinor,status})), [
    { countryCode: "US", currency: "USD", amountMinor: 3000, status: "owner_reference_unpublished" },
    { countryCode: "JP", currency: "JPY", amountMinor: 3873, status: "owner_reference_unpublished" },
    { countryCode: "MY", currency: "MYR", amountMinor: 9990, status: "owner_reference_unpublished" }
  ]);
  assert.equal(config.pricingCatalogueStatus, "incomplete_owner_review");
  assert.equal(config.catalogueVersion, 1);
  assert.equal(config.priceProtection.automaticRepricingEnabled, false);
  assert.equal(config.priceProtection.newPriceVersionRequiredForChanges, true);
  for (const row of config.prices) { assert.equal(row.priceVersion, 1); assert.equal(row.effectiveFrom, null); }
  assert.equal(config.unpricedMarketPolicy, "unavailable_until_owner_approval");
});

test("Premium comparison describes all three live courses and shared Games capacity", async () => {
  const html = await readFile(new URL("../premium-plan.html", import.meta.url), "utf8");
  assert.match(html, /English words, Chinese characters and Malay words/);
  assert.match(html, /English, Simplified Chinese and Malaysian Standard Malay courses/);
  assert.match(html, /Games Daily Allowance/);
  assert.match(html, /shared across English, Simplified Chinese and Malaysian Standard Malay/);
  assert.match(html, /shared by Flashcards and EducationTile/);
  assert.doesNotMatch(html, /Flashcard Daily Allowance/);
});

test("account plan panel reads only the signed-in user's server-owned entitlement", async () => {
  const html = await readFile(new URL("../premium-plan.html", import.meta.url), "utf8");
  const script = await readFile(new URL("../premium-plan-account.js", import.meta.url), "utf8");
  assert.match(html, /premiumAccountStatus/);
  assert.match(html, /premium-plan-account\.js\?v=3\.8\.0-p1/);
  assert.match(script, /from\("user_entitlements"\)/);
  assert.match(script, /select\("plan_code,status,source,valid_from,valid_until"\)/);
  assert.match(script, /onAuthStateChange/);
  assert.doesNotMatch(script, /\.insert\(|\.update\(|\.upsert\(|\.rpc\(/);
});

test("subscription remains monthly-only and unpublished prices never appear on the public page", async () => {
  const html = await readFile(new URL("../premium-plan.html", import.meta.url), "utf8");
  assert.equal(config.subscription.interval, "month");
  assert.match(html, /Premium is not currently available to purchase/);
  assert.doesNotMatch(html, /USD 30|JPY 3,873|MYR 99\.90/);
});

test("existing Premium prompt links to the full U3.8 plan comparison and no longer describes released limits as proposals", async () => {
  const index = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(index, /href="premium-plan\.html"/);
  assert.match(index, /Up to <strong>16 collection folders<\/strong>/);
  assert.match(index, /Up to <strong>40 collection folders<\/strong>/);
  assert.match(index, /Not available to purchase/);
  assert.doesNotMatch(index, /once Collections launches|Proposed future benefits|Folder capacities and Premium benefits are proposals/);
});

test("Update 3.8.0 release notes describe only the first-update user-visible changes", async () => {
  const notes = JSON.parse(await readFile(new URL("../data/release-notes.json", import.meta.url), "utf8"));
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const script = await readFile(new URL("../release-notes.js", import.meta.url), "utf8");
  const build = await readFile(new URL("../build.sh", import.meta.url), "utf8");
  assert.equal(notes.currentVersion, "3.8.0");
  assert.match(notes.intro, /Premium remains unavailable to purchase/);
  assert.match(notes.sections.added.join(" "), /account plan panel/);
  assert.match(notes.sections.changed.join(" "), /unlimited/);
  assert.equal(notes.sections.removed.length, 1);
  assert.match(html, /release-notes\.js\?v=3\.8\.0-r1/);
  assert.match(script, /data\/release-notes\.json\?v=3\.8\.0/);
  assert.match(build, /release-notes\[\.\]js.*3\.8\.0-r1/);
  assert.doesNotMatch(notes.intro + notes.sections.added.join(" "), /payment testing passed|live checkout enabled/i);
});
