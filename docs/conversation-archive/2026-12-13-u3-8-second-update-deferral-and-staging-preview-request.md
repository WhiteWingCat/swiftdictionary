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
- Head: `d2e6fe895349b0e481d71b0a7ef24e8e9afb7c27`
- Pull request: [#52 — U3.8 Premium foundation — quiet technical release](https://github.com/WhiteWingCat/swiftdictionary/pull/52), open and mergeable.
- Updated app-code checkpoint CI: [run #49064154535](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49064154535), passed. Subsequent branch commits only updated internal documentation and removed the second-update checklist from the app branch.

Production was inspected read-only. A direct query of `supabase_migrations.schema_migrations` confirms zero of the 11 U3.8 migration versions; direct schema queries confirm no Paddle billing tables or RPC functions, and Production has no Paddle Edge Functions. A direct Staging ledger query confirms all 11 U3.8 versions. No Production migration is recorded as applied.

## Production migration and main merge completed

The owner explicitly authorized applying the eleven U3.8 additive migrations to Production and merging PR #52 after verification.

- Production Supabase project: `pzymiesazmpyvnfvsbsc`.
- All eleven repository migration versions are present in `supabase_migrations.schema_migrations`: `20261213031510`, `20261213031618`, `20261213031825`, `20261213031833`, `20261213031855`, `20261213031916`, `20261213032358`, `20261213032450`, `20261213032504`, `20261213033514`, `20261213033527`.
- Four private Paddle tables exist with RLS enabled. Seven Paddle RPCs are not executable by `anon` or `authenticated`; `service_role` alone can execute them. The subscription event core is Sandbox-only.
- All four billing tables contain zero test rows. No Paddle Edge Functions, Paddle credentials/secrets, checkout, payment capture or subscription activation were deployed/enabled in Production. The only deployed Production Edge Function remains the pre-existing `delete-account`.
- PR [#52](https://github.com/WhiteWingCat/swiftdictionary/pull/52) was merged successfully into `main` as `fce0f1f4ebeda235c430c7e3be9bcf36c4d02382`.
- The public What's New manifest, title, version key and cache references remain at U3.7.0 as requested. README clarifies that Premium is informational only and unavailable to purchase.
- Pre-merge validation: U3.8 foundation [#49064722475](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49064722475), Cloudflare artifact/routing guard [#49064722526](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49064722526), and U3.7 browser regression [#49064457691](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49064457691) all passed (28/28 targeted browser tests).

Cloudflare Pages Production deployment is not independently verified in this session. GitHub confirms the merge only; no claim of a successful Pages deployment is made.

The second U3.8 update remains a dormant MDR-only draft. No Sandbox payment/lifecycle tests were performed. Do not start the second update until the owner explicitly decides to begin it.
