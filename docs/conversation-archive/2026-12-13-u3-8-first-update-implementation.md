# U3.8 first-update implementation checkpoint — 2026-12-13

## Owner direction

The owner approved continued U3.8 implementation and then explicitly deferred real Paddle payment testing to the second U3.8 update. The first update should finish all work possible without a real payment: Premium/account UI, server-side billing foundation, regional pricing controls, security, documentation, automated static/unit checks and release preparation.

No real checkout, renewal, cancellation, failed-payment, refund/chargeback or customer-portal payment test is claimed. Keep all runtime switches disabled. Live billing and first purchase remain separately approval-gated.

## Baseline and application branch

- Repository: `WhiteWingCat/swiftdictionary`.
- Baseline: U3.7.0 Production merge commit `238301eec3295f483fa9b5a073291039d78a65c7`.
- Single application branch: `u3.8-premium-subscription-foundation`.
- Latest recorded application head: `0d585d70bc299b4068ed7cbc5808746655b618c7`.
- No phase/subtask branches were created.
- No pull request, main merge, Production migration, Production Edge Function deployment, or Staging website preview was created.

## Implemented

### Premium/account interface

- Added a standalone Free/Premium comparison page with accurate English, Simplified Chinese and Malaysian Standard Malay coverage.
- The comparison reflects existing server-enforced limits: Lessons 5/15, Quiz 1/3, Daily Learning 1/3 per category, Games 3/10, and Collections folders 16/40. Daily allowances are correctly described as resetting at midnight Asia/Kuala_Lumpur time.
- Dictionary word-grid search is explicitly unlimited for both plans.
- Flashcards and EducationTile are described as sharing the Games allowance; the legacy Flashcard limit row is not presented as a separate benefit.
- Added a read-only account panel sourced from the signed-in user's own `user_entitlements` row. It does not write or grant entitlements.
- Connected the existing Premium prompt to the full comparison page and corrected stale copy that described already-released folder limits as future proposals.
- Sandbox controls remain hidden unless the page is on a non-production Pages preview pinned to Staging and explicit public UI configuration is supplied. The checked-in config keeps sales, checkout, first purchase, public price display, sandbox UI, live integration and webhook processing disabled.

### Regional pricing

- Monthly-only, purchasing-power-based catalogue.
- Owner-selected unpublished references retained: Malaysia MYR 99.90, United States USD 30.00, Japan JPY 3,873.
- All other countries remain unpriced. No FX conversion, fallback or automatic repricing.
- Immutable price keys/versions and grandfathering safeguards are documented.
- No public price display or checkout offer is enabled. The unpublished MYR/USD/JPY reference amounts were removed from the public static config and remain only in the internal pricing catalogue; the Cloudflare Pages build prunes the internal docs directory.

### Paddle backend foundation

- Paddle selected for sandbox development only.
- Added private customer mapping, subscription state, webhook event inbox and checkout attempt tables.
- All four Staging private tables have RLS enabled and no browser-role table access.
- Seven Paddle RPC functions deny `anon` and `authenticated`; only `service_role` can execute them.
- Added JWT-authenticated checkout and customer-portal Edge Functions, plus a public webhook endpoint protected by HMAC signature verification over the raw body.
- Added webhook idempotency, stale-event handling, retryable failed events, subscription identity/price/currency/monthly interval checks, and server-owned entitlement updates.
- Added transaction status reconciliation to avoid creating duplicate pending transactions. Unknown provider outcomes remain locked for reconciliation; only provider-confirmed canceled transactions release the attempt lock.
- Both webhook wrapper and core reject non-sandbox environments.
- Access-state implementation now follows Paddle's documented model: active, trialing and past_due retain access only while the current provider period remains valid; paused, canceled and expired revoke access. Paddle controls payment recovery; SwiftDictionary adds no separate grace period. This access policy remains subject to owner confirmation before Production activation.

## Staging Supabase evidence

Target: `SwiftDictionary Indie Staging`, project `ivatvkfrtifgfheeaelj`, region `ap-southeast-1`.

Eleven additive migrations applied and read back in the Staging migration ledger:

1. `20261213031510 / u38_paddle_sandbox_billing_foundation`
2. `20261213031618 / u38_paddle_checkout_transaction_id`
3. `20261213031825 / u38_paddle_failed_webhook_retry`
4. `20261213031833 / u38_paddle_webhook_retry_wrapper_correction`
5. `20261213031855 / u38_paddle_restore_subscription_event_core`
6. `20261213031916 / u38_paddle_subscription_lifecycle_events`
7. `20261213032358 / u38_paddle_webhook_sandbox_envelope_guard`
8. `20261213032450 / u38_paddle_checkout_transaction_reconciliation`
9. `20261213032504 / u38_paddle_checkout_attempt_id_reconciliation`
10. `20261213033514 / u38_paddle_access_state_policy`
11. `20261213033527 / u38_paddle_sandbox_guard_restore`

The 11 repository migration filenames were compared against the Staging ledger; exact match confirmed.

Staging Edge Functions are deployed:
- `paddle-sandbox-checkout` v4, JWT verification enabled.
- `paddle-customer-portal` v3, JWT verification enabled.
- `paddle-webhook` v3, JWT verification disabled because Paddle signature verification is performed in the function.

Staging database negative checks passed for live-environment checkout rejection, live webhook wrapper/core rejection and malformed sandbox event rejection. These checks made no persistent writes. The four Paddle tables contain zero customer/subscription/event/checkout records.

Production target `pzymiesazmpyvnfvsbsc` was inspected read-only: zero Paddle tables and zero Paddle RPC functions. No Production migration or deployment occurred.

## Automated validation

Latest exact application head `0d585d70bc299b4068ed7cbc5808746655b618c7`:
- GitHub Actions run [#49062990423](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49062990423) — **passed** on exact head `0d585d70bc299b4068ed7cbc5808746655b618c7`.
- Deno TypeScript checks for all three Paddle Edge Functions — passed.
- Premium account JavaScript syntax — passed.
- Cloudflare Pages build artifact/environment-routing guard — passed, including checks that the Premium HTML/CSS/account script/config and What's New 3.8.0 manifest survive artifact pruning, while internal docs/tests are excluded.
- Node test suite — **14/14 passed**: Paddle signature/timestamp tests, sandbox boundary, private schema/RPC grant checks, sales gates, unpublished-price protection, course/allowance/timezone accuracy, account entitlement reads, Premium prompt link and release-note checks.

Earlier intermediate CI failures were caused by test fixture declaration scope and migration filename references during sequential renames; those were corrected. The latest exact-head workflow passed.

The branch README retains U3.7.0 as the latest public release. The owner later directed that this U3.8 technical release remain hidden from What's New; the manifest, version key and cache references are kept at U3.7.0. The README clarifies that the Premium comparison is informational only and not available to purchase; checkout, payment capture and subscription activation remain disabled. No real browser checkout or payment lifecycle test was run, by owner direction. No Staging website preview was created.

## Deferred to the second U3.8 update

The manual acceptance plan is in `docs/U3.8-SECOND-UPDATE-MANUAL-TEST-CHECKLIST.md` on the application branch. It covers:
- Paddle Sandbox credentials, monthly test price and notification destination setup.
- Checkout, duplicate-click/retry safety and account isolation.
- Signed/duplicate/invalid webhooks and entitlement grant.
- Renewal, past_due recovery, cancellation, pause/resume and optional trial handling.
- Customer portal.
- Refund/chargeback cases after owner policy decisions.
- Allowance, Collections, unlimited Dictionary and account-deletion regression.
- Staging cleanup and explicit evidence recording.

The first update must not claim payment mechanics passed. Sandbox testing starts only when the owner requests the second update and provides the Paddle Sandbox configuration.

## Remaining release gates

1. Finish the first-update final review and confirm the owner-approved Premium benefits and access-state policy.
2. Finalize legal/consumer-facing subscription wording before any paid offer: renewal, cancellation, refund, tax display, support contact, retention and market-specific obligations.
3. The regional catalogue remains incomplete; additional country prices are owner decisions. All reference prices remain unpublished.
4. Confirm the prepared README and in-app What's New 3.8.0 candidate describes only the user-visible delta from Update 3.7.0; update the release status/date when the merge is approved.
5. Obtain explicit approval for the Production Supabase migration before application merge. No Production schema has been changed.
6. Obtain separate approval for merge/release. No main merge or deployment is claimed.
7. The second U3.8 update must complete manual Sandbox payment verification before any live billing proposal.
8. Live credentials, live webhook destination, Production checkout, payment capture and first purchase require a separate explicit owner approval.

## Recovery point

- Application branch: `u3.8-premium-subscription-foundation`.
- Exact-head CI: run `49062990423`, head `0d585d70bc299b4068ed7cbc5808746655b618c7`.
- Staging project: `ivatvkfrtifgfheeaelj`, 11 U3.8 migrations applied.
- Production project: `pzymiesazmpyvnfvsbsc`, zero U3.8 Paddle tables/functions.
