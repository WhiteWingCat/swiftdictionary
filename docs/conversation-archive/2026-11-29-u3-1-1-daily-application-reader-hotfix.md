# Update 3.1.1 — Daily Application reader hotfix

**Date:** 2026-11-29  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Feature branch:** `fix/update-3.1.1-daily-application-reader`  
**Pull request:** [#23](https://github.com/WhiteWingCat/swiftdictionary/pull/23)  
**Latest recorded source head:** `c52ea3d3fcb1a635894c66fa4c53ac0532ee10d4`

## Owner report and authorization

The owner tested the live website and reported that starting Daily Application displayed:

`Cannot read properties of null (reading 'questions')`

The exception also prevented page scrolling. The owner requested a hotfix and patch to `main` as Update 3.1.1.

## Baseline and scope

- Update 3.1.0 was already merged to `main` in PR #22; its merge commit is `aa93b15bbb0f39189504b3dd7cc21c0aeef7f063`.
- The production README follow-up commit is `7c3543fcc6f465848c930a269dbb630848f6d35d`.
- Reviewed `docs/MASTER-DEVELOPMENT-RECORD.md`, `docs/UPDATE-3.1-PLAN.md`, the U3.1 owner-feedback archive and final release archive before modifying source.
- This is a focused runtime repair. It does not change typing questions, the 16+ gate, allowances, account data or learning schema.

## Diagnosis

The `resolveSessionContent()` path returned `null` if the saved session's content ID no longer matched the current catalogue. For Chinese-course Daily Application, the existing fallback intentionally returned null rather than potentially using the wrong-language content. The caller then passed null to `renderReader()`, where the application later accessed `content.questions`.

The reader also set `document.body.style.overflow = "hidden"` before completing all rendering work. An exception during setup could therefore leave the page scroll-locked.

## Implementation

On `fix/update-3.1.1-daily-application-reader`:

1. Resolve the session's content from the active language package.
2. If the original ID is absent, use the selected fallback only when its ID exactly matches the session.
3. Otherwise, for Daily Application, recover a question-bearing content item from the same topic in the active course and rebind it to the session ID.
4. Validate non-null content and a non-empty question array before opening the reader.
5. Add a reader-boundary guard so null or questionless Quiz activities fail before the scroll lock is applied.
6. On a failed open, hide and clear the stale reader, clear reader state and restore `document.body.style.overflow`.
7. Refresh the Daily Learning script cache version in `build.sh`.
8. Update README and in-app What's New to 3.1.1.

Files changed:
- `daily-learning.js`
- `tests/daily-application-reader-hotfix.test.mjs` (new)
- `build.sh`
- `README.md`
- `data/release-notes.json`
- `.github/workflows/u3-phase1-validation.yml`

## Regression coverage

The new focused test file asserts:
- Exact-ID fallback preservation and same-topic recovery.
- Question-array validation before reader opening.
- Guard ordering before the body scroll lock.
- Failed-open cleanup restoring scroll and clearing stale state.

The U3.1 integration workflow was extended to run for this hotfix branch and to include `daily-learning.js` in PR path filters.

## CI and deployment status at archive time

PR #23 was opened against `main`. The latest head was `c52ea3d3fcb1a635894c66fa4c53ac0532ee10d4`.

GitHub Actions checks were running at the time of this archive. No passing CI result, successful preview deployment, merge or production deployment is claimed yet. The PR check suite includes the existing U3.1, U2.3, U2.5, U2.6, U2.7, Quiz DB and Cloudflare routing regressions.

## Database, privacy and release boundary

- No Supabase migration is required.
- No production or staging Supabase schema/data changes were made.
- No new personal-data category, analytics, tracking or allowance behavior is introduced.
- No account records or learning history are modified.
- Merge only after latest-head tests and preview validation are reviewed. After merge, verify Cloudflare Pages production deployment independently.

## Recovery point / next actions

1. Fetch the latest check-run status for PR #23 head.
2. Inspect and repair any failures, then wait for reruns on the new head.
3. Confirm the Pages preview is successful and the Daily Application reader regression passes.
4. Merge PR #23 to `main` as Update 3.1.1 under the owner's explicit instruction.
5. Confirm the main-branch Pages deployment and refresh MDR with the final merge/deployment evidence.

No production migration is expected for this hotfix.


## Final merge and verification — 29 November 2026

- PR #23 was squash-merged to `main`: `f5c663823d5ffe2c89c09ccc49f7aedc918adda7`.
- README was refreshed on `main` in commit `bc03d18e5396a707a5b9af61876bb5e9bcdbe755`, recording Update 3.1.1 as the current main release.
- Latest PR-head U3.1 typing/content/security regression passed **168/168**; the 16+ age-gate Chromium suite passed; Quiz DB foundation passed; PostgreSQL allowance and ACL tests passed; local Supabase Auth/RPC compatibility passed; U2.3 browser/Auth/PostgreSQL checks passed; U2.5 Flashcards browser checks passed; U2.7 Chinese dictionary/Lessons/Daily Learning browser and PostgreSQL checks passed; Cloudflare build-routing passed.
- Cloudflare Pages preview check passed on the PR head. The Cloudflare Pages check for the main README follow-up commit `bc03d18e5396a707a5b9af61876bb5e9bcdbe755` also completed successfully.
- The obsolete Workers Builds integration check reports failure. It is not an active deployment path and was not treated as a blocker; Cloudflare Pages is the sole active build/deployment platform.
- No Supabase migration or production database change was needed. No user/account data was modified by this hotfix.
- Release state: **Update 3.1.1 merged to main; Cloudflare Pages main check succeeded.**


### Final production Pages confirmation

- README release status was first refreshed in `bc03d18e5396a707a5b9af61876bb5e9bcdbe755`.
- A final README note records the successful Pages result in `44fb81e58ebb04389697d9e702ad808585355d72`.
- The Cloudflare Pages check on that final main commit completed successfully. This is the active production deployment path; the retired Workers Builds check remains irrelevant.
