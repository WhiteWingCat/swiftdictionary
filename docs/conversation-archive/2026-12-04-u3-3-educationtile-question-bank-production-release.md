# U3.3 EducationTile question-bank Production release — 2026-12-04

## Owner authorization
The owner explicitly approved promoting all 2,160 existing Staging EducationTile questions into Live Production as approved content, without waiting for a separate human linguistic review. The owner reported that hands-on testing had not surfaced inaccurate or poor-quality questions and was comfortable releasing the existing bank.

## Scope and source
- Staging Supabase project: `ivatvkfrtifgfheeaelj`.
- Production Supabase project: `pzymiesazmpyvnfvsbsc`.
- Source table: `private.educationtile_question_bank`.
- Destination table: `private.educationtile_question_bank`.
- Exactly nine course/translation pairs were included: en→en, en→ms, en→zh, ms→en, ms→ms, ms→zh, zh→en, zh→ms and zh→zh.
- Each pair contained 240 unique question revisions: 60 Q, 60 T, 60 L and 60 B.
- Each question type had 20 questions at each of Beginner, Intermediate and Advanced for every pair.
- All source rows were `status='preview'` and `review_status='pending'` before promotion.

## Production import
- Transferred the 2,160 question-bank records from the live Staging database in three bounded batches of 720 rows each.
- Preserved question IDs/revisions, course and translation pair, answer language, type, difficulty, topic metadata, prompts, hints, options, answer keys, accepted answers, explanations, source kind, source question/revision, content version, original creation timestamp and review provenance.
- Promoted each imported row to `status='approved'`, `review_status='approved'`, and set `approved_at` to the release time. Updated `updated_at` to the release time.
- Appended a `production_release` entry to `review_notes` recording the release date and the owner's explicit approval basis.
- Did not import user sessions, tiles, attempts, question exposure, question-use history or any user-owned data. Staging was not modified.

## Migration ledger
Applied Production verification migration:
- Version: `20261204052734`.
- Name: `u33_educationtile_question_bank_content_release_verification`.
- The migration asserts the final 2,160-row/9-pair distribution and approved-state invariants, and raises an exception if any pair fails.
- Important implementation note: the question payload itself was transferred through three direct, bounded SQL data-import batches; the ledger migration is the post-import assertion, not a self-contained payload-seeding migration. This distinction is retained for audit accuracy.

## Verification evidence
Production read-only queries confirmed:
- Total question-bank rows: 2,160.
- Approved and review-approved rows with non-null `approved_at`: 2,160.
- Unapproved/incompletely approved rows: 0.
- Nine pairs, each with 240 distinct question IDs and 60 questions of each Q/T/L/B type.
- Every pair/type/difficulty combination contains 20 questions.
- Content hashes for all nine pairs match Staging after excluding only the intentionally changed release fields: `status`, `approved_at`, `updated_at`, `review_status` and `review_notes`. All remaining question content and provenance fields match.
- The Production readiness function filters for `status='approved'` and requires at least 30 questions of each Q/T/L/B type. All nine pairs exceed this threshold and have all three difficulty levels ready.

## Remaining verification boundary
The authenticated, user-scoped Production overview/gameplay RPC and a real browser gameplay session were not invoked in this data-migration session because no real user session was supplied. Database-level readiness and content parity are verified; the owner should reload the live app and confirm the EducationTile entry is no longer shown as “Coming Soon” for their selected course/translation pair. Cloudflare Pages Production deployment status remains a separate, previously unverified item and is not claimed as confirmed here.

## Recovery point
- Main branch after U3.3 merge: `f87503dcf400855d4ca5a2ccd674e6acc1629298`.
- U3.3 PR #29 merge commit: `43af157ebcf0ea53ecaa252430037d678f0715ed`.
- Production content-release verification migration: `20261204052734`.
- Documentation updates for this session are on `docs/master-development-record` only.
