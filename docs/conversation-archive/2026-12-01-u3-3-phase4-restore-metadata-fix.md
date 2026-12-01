# SwiftDictionary U3.3 — Active-game restore metadata fix

**Date:** 2026-12-01  
**Feature branch:** `u3.3-phase-4-content-pipeline`  
**Feature head:** `0d76531cb0a4069aa9b6374ac5c61340903218ae`  
**Staging project:** `ivatvkfrtifgfheeaelj`  
**PR:** #29 (open, draft)

## Fix

Updated `private.get_my_active_educationtile_game_impl()` so the nested question payload for a tile in `question_open` state includes:
- `question_id` — preserves the preview feedback reference after a refresh.
- `explanation_learning` and `explanation_translation` — restores feedback explanations for the resumed question.

The payload continues to exclude answer-key fields: `correct_option_id`, `expected_boolean`, and `accepted_answers`. Existing prompt, hint, answer-language and sanitized Q option fields remain available.

## Migration and verification

- Repository migration: `supabase/migrations/20261201135025_u33_phase4_restore_preview_feedback_metadata.sql`.
- Applied only to staging. Ledger entry verified as version `20261201135025`, name `u33_phase4_restore_preview_feedback_metadata`.
- `supabase/tests/educationtile_rpc_integration_transactional.sql` now simulates restore after question presentation, asserts question ID and both explanations, and ensures answer keys are not exposed. Its readiness error assertion was aligned with preview mode.
- Executed the entire authenticated RPC integration SQL suite against staging. Result: `PASS: EducationTile authenticated RPC integration suite (all data rolled back)`. This covers the added restore assertion plus the existing Q/T/L/B presentation, answer idempotency, stale token, replacement guard, no-repeat, win/loss settlement, allowance accounting, account isolation and review checks. All test fixtures rolled back.
- Post-migration inspection confirms all required payload fields, internal implementation execute privileges denied to anon/authenticated, and authenticated execute privilege retained on the public RPC wrapper.
- Staging inventory remains 720 preview/pending, zero approved.

## Deployment / remaining verification

The Cloudflare Pages preview URL is unchanged: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev. The current tool connection did not expose a fresh Pages deployment status or direct authenticated browser session. Therefore the code and staging database fix are verified, but a new Pages deployment and live browser refresh/resume have not yet been verified. Do not claim the hosted preview is updated until that deployment is confirmed.

## Safety

No production DB, `main`, production Pages deployment or Cloudflare settings changed. PR #29 remains draft. The 720 preview questions remain pending and unapproved.


## Deployment confirmation

After the fix commits, Cloudflare Pages check run 142689654707 reported `Deployed successfully` for commit `0d76531cb0a4069aa9b6374ac5c61340903218ae`. Immutable preview URL: https://f5100a55.swiftdictionary.pages.dev. Branch preview URL: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev. Thus the code fix is deployed to the staging preview; live authenticated browser testing of refresh/resume remains an owner validation step.
