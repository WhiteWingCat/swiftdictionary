# SwiftDictionary Update 3.1 — Phase 2 Secure Quiz Architecture
**Date:** 2026-11-29  
**Status:** Design completed; documentation-only changes.

## Work performed
Read the latest Update 3.1 plan and MDR, then performed read-only inspection of the Live Supabase Quiz schema, migration ledger and relevant function definitions. Inspected the question bank, session and session-question columns, current typed discriminator constraints, existing selected-option/answered-at state, save RPC, active/review payload helper, completed review RPC and submit RPC.

No staging database was accessed. No database, user data, application code, feature branch, migration history, Live Supabase or production deployment was modified.

## Main design decisions
- Extend the existing Quiz system with a distinct `fill_blank` question type, but do not fabricate multiple-choice options for it.
- Keep existing MC data validation and runtime unchanged through type-specific constraints/trigger branches.
- Store canonical expected answers and curated alternatives in a private bank-key table; copy them to a separate immutable private session-key snapshot at session creation.
- Reuse `answered_at`; persist only typed correctness, never raw/normalised text, hashes or answer JSON.
- Use a separate authenticated typed-answer save/evaluation RPC. It locks the owned in-progress session and question, derives all trusted context from database state, evaluates with Phase 1 matching, and returns only the redacted active payload.
- Keep the existing active/resume payload answer-blind. Typed raw text is not restored after resume; the UI asks the learner to re-enter it to replace/confirm.
- Completed owner-verified review may return the canonical expected answer and correctness; never expose the full alternatives list.
- Update submit counting/scoring to use answered state and type-aware correctness, preserving existing 10/15/20 session sizes, one-point weighting, allowance transaction and idempotency.
- Serialize typed save against submit by locking the same session row first.
- Keep private tables unexposed with no direct anon/authenticated grants; retain narrow wrappers and hardened private functions.

## Important unresolved privacy gate
The raw response must travel to the authenticated backend for evaluation. The read-only audit did not establish whether Supabase API gateway, Postgres statement logs, platform diagnostics or retained log exports capture RPC arguments. Logging configuration and actual log output must be inspected/tested before release. If raw arguments are captured, revise the transport/logging design before launch. PostgreSQL Unicode case-fold behaviour also needs a deterministic compatibility test.

## Documentation
- Full architecture, migration design, transaction and concurrency model, security model, privacy gate, test matrix and rollout sequence: `docs/UPDATE-3.1-PLAN.md`, Section 16.
- MDR updated with Phase 2 outcome.
- Archive index updated.

## Boundaries and next step
This is a technical design, not implementation authorisation. No staging database use, Live migration, production deployment or main merge is approved. Phase 3/4 implementation should begin only after owner review/approval of this design. No preview before Phase 5 completion and successful Phase 6 internal verification.
