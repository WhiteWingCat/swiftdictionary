# U3.8 second-update deferral clarification and Staging preview request

**Date:** 2026-12-13

## Owner clarification

The owner clarified that the second U3.8 update is not an automatically scheduled follow-up. It must remain a deferred draft and should begin only when the owner later decides to start it.

The canonical MDR now explicitly records:
- Second-update scope is draft planning only, not authorized implementation.
- No second-update branch or implementation work is to begin.
- No Paddle Sandbox credentials, test price, or webhook destination are to be configured.
- No checkout, renewal, cancellation, failure, portal, refund, or other payment lifecycle testing is to be performed until the owner explicitly starts that update.
- The previously prepared manual checklist is a dormant reference, not an active task queue.

## First-update Staging preview and quiet-release decision

The owner independently opened Cloudflare Pages and inspected the Staging preview, reporting that it looked fine. The owner then approved merge to main, subject to the standing Production migration-before-merge gate.

The owner also directed that this be a quiet technical release: the Premium/account and billing foundation may go live, but the public What's New manifest, title, version key and cache references must remain at U3.7.0. No U3.8.0 What's New announcement should be shown. The README now states that the Premium comparison is informational only and Premium is not available to purchase.

Current application branch:
- Branch: `u3.8-premium-subscription-foundation`
- Head: `8ddb2d0c0e1d4f9d34274ff53201414175446f0c`
- Pull request: [#52 — U3.8 Premium foundation — quiet technical release](https://github.com/WhiteWingCat/swiftdictionary/pull/52), open and mergeable.
- Updated app-code checkpoint CI: [run #49064154535](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49064154535), passed. Subsequent branch commits only updated internal documentation and removed the second-update checklist from the app branch.

Production was inspected read-only. A direct query of `supabase_migrations.schema_migrations` confirms zero of the 11 U3.8 migration versions; direct schema queries confirm no Paddle billing tables or RPC functions, and Production has no Paddle Edge Functions. A direct Staging ledger query confirms all 11 U3.8 versions. No Production migration is recorded as applied.

## Remaining gate

The owner has approved the application merge, but explicit authorization to apply the eleven U3.8 migrations to Production is still required before any Production write. After that authorization, apply and verify the migrations, deploy only the required guarded Edge Functions if separately approved, then merge PR #52. Do not enable live billing or perform real payment tests.
