import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, webcrypto } from "node:crypto";
import { readFile } from "node:fs/promises";

globalThis.crypto ??= webcrypto;
const { verifyPaddleSignature } = await import("../supabase/functions/_shared/paddle-signature.js");
const secret = "pdl_ntfset_test_secret";
const body = '{"event_id":"evt_01h00000000000000000000000","event_type":"subscription.updated"}';
const timestamp = 1797134400;
const digest = createHmac("sha256", secret).update(String(timestamp) + ":" + body).digest("hex");

test("accepts an authentic Paddle signature over the exact raw body", async () => {
  assert.equal(await verifyPaddleSignature(body, "ts=" + timestamp + ";h1=" + digest, secret, timestamp), true);
});

test("rejects a changed body, wrong secret, missing signature and malformed digest", async () => {
  assert.equal(await verifyPaddleSignature(body + " ", "ts=" + timestamp + ";h1=" + digest, secret, timestamp), false);
  assert.equal(await verifyPaddleSignature(body, "ts=" + timestamp + ";h1=" + digest, "wrong-secret", timestamp), false);
  assert.equal(await verifyPaddleSignature(body, null, secret, timestamp), false);
  assert.equal(await verifyPaddleSignature(body, "ts=" + timestamp + ";h1=bad", secret, timestamp), false);
});

test("rejects stale and future timestamps outside Paddle's five-second tolerance", async () => {
  assert.equal(await verifyPaddleSignature(body, "ts=" + (timestamp - 6) + ";h1=" + digest, secret, timestamp), false);
  assert.equal(await verifyPaddleSignature(body, "ts=" + (timestamp + 6) + ";h1=" + digest, secret, timestamp), false);
});

test("supports multiple h1 values during notification-secret rotation", async () => {
  assert.equal(await verifyPaddleSignature(body, "ts=" + timestamp + ";h1=" + "a".repeat(64) + ";h1=" + digest, secret, timestamp), true);
});

test("checkout, portal and webhook functions enforce the sandbox server boundary", async () => {
  const checkout = await readFile(new URL("../supabase/functions/paddle-sandbox-checkout/index.ts", import.meta.url), "utf8");
  const accessStatePolicy = await readFile(new URL("../supabase/migrations/20261213033514_u38_paddle_access_state_policy.sql", import.meta.url), "utf8");
  const sandboxGuardRestore = await readFile(new URL("../supabase/migrations/20261213033527_u38_paddle_sandbox_guard_restore.sql", import.meta.url), "utf8");
  const portal = await readFile(new URL("../supabase/functions/paddle-customer-portal/index.ts", import.meta.url), "utf8");
  const webhook = await readFile(new URL("../supabase/functions/paddle-webhook/index.ts", import.meta.url), "utf8");
  const shared = await readFile(new URL("../supabase/functions/_shared/paddle-http.ts", import.meta.url), "utf8");
  const checkoutShared = await readFile(new URL("../supabase/functions/paddle-sandbox-checkout/_shared/paddle-http.ts", import.meta.url), "utf8");
  const accountUi = await readFile(new URL("../premium-plan-account.js", import.meta.url), "utf8");
  const retryWrapper = await readFile(new URL("../supabase/migrations/20261213031833_u38_paddle_webhook_retry_wrapper_correction.sql", import.meta.url), "utf8");
  const restoredCore = await readFile(new URL("../supabase/migrations/20261213031855_u38_paddle_restore_subscription_event_core.sql", import.meta.url), "utf8");
  const lifecycleMigration = await readFile(new URL("../supabase/migrations/20261213031916_u38_paddle_subscription_lifecycle_events.sql", import.meta.url), "utf8");
  const sandboxGuard = await readFile(new URL("../supabase/migrations/20261213032358_u38_paddle_webhook_sandbox_envelope_guard.sql", import.meta.url), "utf8");
  const checkoutReconciliation = await readFile(new URL("../supabase/migrations/20261213032450_u38_paddle_checkout_transaction_reconciliation.sql", import.meta.url), "utf8");
  const attemptIdPatch = await readFile(new URL("../supabase/migrations/20261213032504_u38_paddle_checkout_attempt_id_reconciliation.sql", import.meta.url), "utf8");
  assert.match(shared, /PADDLE_SANDBOX_PRICE_ID/);
  assert.match(shared, /PADDLE_SANDBOX_API_KEY/);
  assert.match(shared, /sandbox-api\.paddle\.com/);
  assert.doesNotMatch(shared, /https:\/\/swiftdictionary\.pages\.dev/);
  assert.equal(checkoutShared, shared);
  assert.match(checkout, /PADDLE_SANDBOX_CHECKOUT_ENABLED/);
  assert.match(portal, /PADDLE_SANDBOX_PORTAL_ENABLED/);
  assert.match(webhook, /PADDLE_SANDBOX_WEBHOOK_ENABLED/);
  assert.match(checkout, /paddleApi/);
  assert.match(checkout, /swift_user_id: user\.id/);
  assert.doesNotMatch(checkout, /req\.json\(\).*price_id/s);
  assert.match(portal, /get_paddle_customer_for_billing/);
  assert.match(portal, /urls\?\.general/);
  assert.match(webhook, /Paddle-Signature/);
  assert.match(webhook, /verifyPaddleSignature\(rawBody/);
  assert.match(webhook, /apply_paddle_subscription_event/);
  assert.match(webhook, /PADDLE_NOTIFICATION_WEBHOOK_SECRET/);
  assert.doesNotMatch(webhook, /PADDLE_API_KEY/);
  assert.match(accountUi, /sandboxIntegrationEnabled !== true/);
  assert.match(accountUi, /ivatvkfrtifgfheeaelj\.supabase\.co/);
  assert.match(accountUi, /Paddle\.Environment\.set\("sandbox"\)/);
  assert.match(accountUi, /Paddle\.Checkout\.open\(\{ transactionId/);
  assert.match(accountUi, /client\.functions\.invoke\("paddle-sandbox-checkout"/);
  assert.match(accountUi, /client\.functions\.invoke\("paddle-customer-portal"/);
  assert.match(retryWrapper, /apply_paddle_subscription_event_core/);
  assert.doesNotMatch(retryWrapper, /return public\.apply_paddle_subscription_event\(/);
  assert.match(restoredCore, /on conflict \(environment,event_id\) do nothing/);
  for (const eventType of ["subscription.activated", "subscription.past_due", "subscription.paused", "subscription.resumed", "subscription.trialing"]) {
    assert.ok(lifecycleMigration.includes(eventType), "missing lifecycle event " + eventType);
  }
});

test("Staging Paddle migration keeps all billing records private and browser RPC execution revoked", async () => {
  const migration = await readFile(new URL("../supabase/migrations/20261213031510_u38_paddle_sandbox_billing_foundation.sql", import.meta.url), "utf8");
  const patch = await readFile(new URL("../supabase/migrations/20261213031618_u38_paddle_checkout_transaction_id.sql", import.meta.url), "utf8");
  const sandboxGuard = await readFile(new URL("../supabase/migrations/20261213032358_u38_paddle_webhook_sandbox_envelope_guard.sql", import.meta.url), "utf8");
  const checkoutReconciliation = await readFile(new URL("../supabase/migrations/20261213032450_u38_paddle_checkout_transaction_reconciliation.sql", import.meta.url), "utf8");
  const attemptIdPatch = await readFile(new URL("../supabase/migrations/20261213032504_u38_paddle_checkout_attempt_id_reconciliation.sql", import.meta.url), "utf8");
  const checkout = await readFile(new URL("../supabase/functions/paddle-sandbox-checkout/index.ts", import.meta.url), "utf8");
  const accessStatePolicy = await readFile(new URL("../supabase/migrations/20261213033514_u38_paddle_access_state_policy.sql", import.meta.url), "utf8");
  const sandboxGuardRestore = await readFile(new URL("../supabase/migrations/20261213033527_u38_paddle_sandbox_guard_restore.sql", import.meta.url), "utf8");
  for (const table of ["paddle_customers", "paddle_subscriptions", "paddle_webhook_events", "paddle_checkout_attempts"]) {
    assert.match(migration, new RegExp("create table private\\." + table));
    assert.match(migration, new RegExp("alter table private\\." + table + " enable row level security"));
    assert.match(migration, new RegExp("revoke all on table private\\." + table + " from public, anon, authenticated"));
  }
  assert.match(migration, /grant execute on function public\.apply_paddle_subscription_event.*to service_role/s);
  assert.match(migration, /swift_user_id/);
  assert.match(migration, /p_environment <> 'sandbox'/);
  assert.match(patch, /p_transaction_id/);
  assert.match(patch, /checkout_url = null/);
  assert.match(sandboxGuard, /sandbox_only/);
  assert.match(sandboxGuard, /invalid_paddle_event_envelope/);
  assert.match(sandboxGuard, /apply_paddle_subscription_event_core/);
  assert.match(checkoutReconciliation, /expire_paddle_checkout/);
  assert.match(checkoutReconciliation, /expires_at = null/);
  assert.match(attemptIdPatch, /attempt_id/);
  assert.match(checkout, /transactions\//);
  assert.match(checkout, /payment_confirmation_pending/);
  assert.ok(accessStatePolicy.includes("v_status in ('active','past_due','trialing')"));
  assert.ok(sandboxGuardRestore.includes("p_environment <> 'sandbox'"));
  assert.doesNotMatch(sandboxGuardRestore, /p_environment not in/);
});
