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

test("unpublished regional price references stay in internal docs, not public static configuration", async () => {
  const pricing = await readFile(new URL("../docs/U3.8-PRICING-CATALOGUE.md", import.meta.url), "utf8");
  assert.equal(Object.hasOwn(config, "prices"), false);
  assert.doesNotMatch(JSON.stringify(config), /99\.90|30\.00|3873/);
  assert.match(pricing, /Malaysia \| MYR \| 99\.90 \| Unpublished/);
  assert.match(pricing, /United States \| USD \| 30\.00 \| Unpublished/);
  assert.match(pricing, /Japan \| JPY \| 3,873 \| Unpublished/);
  assert.match(pricing, /All other markets \| Local currency \| TBD \| Unpriced/);
  assert.equal(config.pricingCatalogueStatus, "incomplete_owner_review");
  assert.equal(config.catalogueVersion, 1);
  assert.equal(config.priceProtection.automaticRepricingEnabled, false);
  assert.equal(config.priceProtection.newPriceVersionRequiredForChanges, true);
  assert.equal(config.unpricedMarketPolicy, "unavailable_until_owner_approval");
});

test("Premium comparison describes all three live courses and shared Games capacity", async () => {
  const html = await readFile(new URL("../premium-plan.html", import.meta.url), "utf8");
  assert.match(html, /English words, Chinese characters and Malay words/);
  assert.match(html, /English, Simplified Chinese and Malaysian Standard Malay courses/);
  assert.match(html, /Games Daily Allowance/);
  assert.match(html, /reset at midnight Asia\/Kuala_Lumpur time/);
  assert.doesNotMatch(html, /configured local timezone/);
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

test("public What's New advances to Update 3.10.0 while Premium remains a non-purchasable preview", async () => {
  const notes = JSON.parse(await readFile(new URL("../data/release-notes.json", import.meta.url), "utf8"));
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const script = await readFile(new URL("../release-notes.js", import.meta.url), "utf8");
  const build = await readFile(new URL("../build.sh", import.meta.url), "utf8");
  assert.equal(notes.currentVersion, "3.10.0");
  assert.equal(notes.title, "SwiftDictionary Update 3.10.0");
  assert.match(notes.intro, /Japanese as an optional translation target/);
  assert.match(notes.intro, /English and Simplified Chinese Dictionary translation coverage is complete/i);
  assert.match(notes.intro, /all three Dictionary courses have complete Japanese translation coverage/i);
  assert.doesNotMatch(JSON.stringify(notes), /Premium|Paddle|3\.8\.0/i);
  assert.match(html, /release-notes\.js\?v=3\.10\.0-r1/);
  assert.match(script, /data\/release-notes\.json\?v=3\.10\.0/);
  assert.match(build, /release-notes\[\.\]js.*3\.10\.0-r1/);
  const premium = await readFile(new URL("../premium-plan.html", import.meta.url), "utf8");
  assert.match(premium, /Premium is not currently available to purchase/);
  assert.doesNotMatch(premium, /USD 30|JPY 3,873|MYR 99\.90/);
});
