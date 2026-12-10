# U3.5 Phase 8 — isolated Staging preview and regression checkpoint

**Date:** 2026-12-10  
**Status:** Phase 8 IN PROGRESS — Cloudflare Pages Staging preview deployed; final Flashcards/Games and local authenticated Quiz browser suites are still running. Owner review is pending.  
**Scope:** prepare the consolidated U3.5 release candidate, deploy an isolated Pages branch preview, seed only approved-for-review Staging content, validate RPC/RLS and regression gates, and preserve the Production boundary.

## Owner authorization and release boundary

The owner approved proceeding to Phase 8 and starting a Staging preview, with the requirement that regression checks be performed before handover. This authorizes the isolated Staging preview work described here, not a merge to `main`, Production database writes, Production migrations, or Production deployment.

Privacy/legal publication readiness remains deferred per the owner's 2026-12-10 direction. The internal Privacy Notice retains `[PUBLIC OPERATOR NAME — TO BE PROVIDED BY OWNER]` and `[PUBLIC CONTACT EMAIL — TO BE PROVIDED BY OWNER]`; it is not published or linked.

## Candidate and Cloudflare Pages

- Application branch: `release/u3.5-phase8-preview`.
- Draft PR: [#42 — U3.5 consolidated staging preview candidate](https://github.com/WhiteWingCat/swiftdictionary/pull/42).
- Current candidate commit: `d1695e2901d1f1a623b4e18518298b332195ad08`.
- The branch is based on current `main`; compare status is ahead with zero commits behind. No merge has occurred.
- Cloudflare Pages confirmed a successful preview deployment for commit `d1695e2`:
  - Branch preview: https://release-u3-5-phase8-preview.swiftdictionary.pages.dev
  - Exact commit preview: https://f6deaf1f.swiftdictionary.pages.dev
  - Cloudflare deployment log: https://dash.cloudflare.com/?to=/4095c6f30d6c1e0454918d2f9726ff6a/pages/view/swiftdictionary/f6deaf1f-c79b-4510-b728-8e3aece0d269
- The branch build routes non-`main` Pages previews to the isolated Staging Supabase environment and fails closed if required Staging values are absent. The Cloudflare build-routing regression passed.
- Build artifact hygiene was corrected: all Pages previews and Production builds remove internal docs/archive, `.github`, test tooling, migration sources, staging operations, draft authoring packs, answer-key sources and mock adapters. The build-routing test asserts these paths are absent from preview and Production artifacts.
- The Cloudflare GitHub app also reported a build for legacy Worker service `swiftdictionary-testing`; for candidate commit `d1695e2`, that Worker build **FAILED / NOT DEPLOYED**. No Worker deployment URL was produced. The successful Pages deployment is separate. Keep the release unmerged; the stale Worker integration should be disconnected in Cloudflare/GitHub settings if the owner wants it fully retired.
- The remote Pages deployment was confirmed by Cloudflare's deployment status, but this environment's web fetcher could not independently retrieve the rendered `pages.dev` page. Automated Chromium browser tests run against the candidate locally; owner visual review of the live preview remains required.

## Staging Supabase content and checks

Target project: **SwiftDictionary Indie Staging**, project ref `ivatvkfrtifgfheeaelj`, region `ap-southeast-1`. The three existing U3.5 Chinese Quiz/Lessons migrations were already present. No new schema migration was applied during Phase 8; changes below are reversible Staging data operations.

### Chinese Quiz

- Staging now has **648 active question rows** for zh→en and **648** for zh→ms, including pre-existing baseline rows.
- Of the 585 U3.5 zh→en pack rows, **497** were activated for community review. The other **88** remain draft because a newer approved revision already exists for each same question ID; no newer approved revision was overwritten.
- All **585** U3.5 zh→ms pack rows were activated for community review.
- Answer keys remain in private tables and are not exposed through the authenticated RPC response.
- The authenticated Staging Chinese Quiz integration SQL test passed after the content activation. It verifies selected-support-language behaviour and session flow.

### EducationTile

- Imported **180** additional Chinese EducationTile rows: 60 each for zh→en, zh→ms and zh→zh.
- All new rows remain `status='preview'` and `review_status='pending'`; they are not approved.
- The existing preview inventory had 240 rows per pair. The new rows were bundled into the existing runtime content versions, giving **300 rows per pair**. This avoids the RPC selecting a newer 60-row content version and incorrectly treating the inventory as below minimum.
- The 24 Quiz-reuse source references were checked against Staging and their source IDs/revisions were retained in review metadata.
- The 60 zh→ms prompts were corrected from Chinese-only text to Malaysian Standard Malay support prompts. The EducationTile content validator now checks for Malay-language markers.
- The Question option JSON was mapped from authoring `learning_text` to the runtime/database `text` field, preserving `translation_text`. The Q-answer feedback RPC check passed after correction.
- Authenticated Staging RPC smoke tests passed for zh→en, zh→ms and zh→zh; all four question types Q/T/L/B were presented and answered with correct-answer feedback. A full 9-round winning/terminal-state smoke also passed for all three pairs. Test users and sessions were wrapped in transactions and rolled back.
- EducationTile answer keys were not present in the pre-answer presentation response.

### Other Staging readiness

- Chinese permanent Lessons: 72 active catalog entries (24 per difficulty).
- Chinese Dictionary: 1,710 unique-character candidate validation passed.
- Chinese Flashcards: 1,483-card candidate bank; Flashcards/Recall browser regression remains in progress.
- Staging Games allowance is 9,999/day for Free and Premium; the existing owner-requested test-account allowlist is preserved.
- Direct `anon` and `authenticated` SELECT access to `private.quiz_question_bank` and `private.educationtile_question_bank` is denied.
- Supabase security advisor: no critical findings. Two warnings remain: leaked-password protection is disabled; `public.confirm_my_age_eligibility()` is SECURITY DEFINER. The latter denies anon execution, requires `auth.uid()`, fixes search_path to `pg_catalog, public, auth`, and anon/authenticated cannot CREATE in public. These settings were not changed during preview preparation.

## Automated verification

### Passed

- Candidate Phase 7 regression: [workflow #48458931420](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48458931420) — **21/21 Chromium tests passed**.
- U3.5 Phase 2 Chinese Dictionary workflow: [#48458931495](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48458931495) — static/content checks, focused Chinese Dictionary Chromium test and U2.7 lesson-start allowance regression passed.
- English Dictionary QA: [#48458931490](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48458931490) — passed.
- Cloudflare Pages build-routing and internal-artifact exclusion: [#48458931460](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48458931460) — passed.
- EducationTile Phase 5 content validation, including the Malay support-prompt check: [#48458931435](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48458931435) — passed.
- Quiz database foundation job: [#48458931590](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48458931590) — database foundation job passed; local authenticated Chromium Quiz runtime job remains in progress at this checkpoint.
- Authenticated Staging Quiz integration SQL test: passed.
- Authenticated Staging EducationTile overview, Q/T/L/B answer and terminal-state RPC smoke tests: passed for all three Chinese language pairs.

### In progress at checkpoint

- [U3.5 Phase 5 Flashcards and EducationTile browser regression #48458931461](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48458931461): content validation passed; Games/EducationTile browser step passed and Flashcards/Recall browser step is running.
- [Quiz database foundation #48458931590](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48458931590): database foundation job passed; authenticated Chromium Quiz runtime tests against local Supabase are running.

### Historical suite triage

- The old U2.3 Lessons/Dashboard smoke suite produced 13 failures and 23 passes when it was pulled into the U2.7 workflow. It asserts retired Lessons/Dashboard markup and interactions. In line with MDR regression rules 15–16, the legacy U2.3 smoke and legacy Chinese Lessons browser check are now manual-dispatch only; focused current Chinese Dictionary checks remain in routine CI. The old suite's failures are not counted as a passing Phase 8 gate.
- The optional historical full-application suite previously recorded 204 passed, 20 failed and 28 skipped; it remains non-gating and its stale assertions are documented in the Phase 7 closeout archive.

## Deferred / not run

- Physical phone/tablet screenshots and hands-on device checks.
- Real screen-reader/assistive-technology testing.
- Full cold/warm LCP/CLS/long-task/DOM/heap/transfer-byte measurements.
- Runtime production-config network/cookie/storage capture.
- Legal review, PDPA applicability/DPO screening, processor/cross-border/retention review and public operator/contact confirmation.
- Direct remote browser inspection of the deployed Pages preview is unavailable from this environment; Cloudflare deployment status and candidate-local Chromium tests are the available evidence.

## Rollback and recovery

- Exact Staging data rollback SQL: [2026-12-10 U3.5 Phase 8 rollback](2026-12-10-u3-5-phase8-staging-rollback.sql). It reverts only the exact U3.5 Quiz revision-1 pack rows and removes only the 180 new pending EducationTile preview IDs. It does not touch Production or pre-existing approved Quiz revisions.
- Application recovery branch: `release/u3.5-phase8-preview`.
- Current candidate commit: `d1695e2901d1f1a623b4e18518298b332195ad08`.
- Draft PR: [#42](https://github.com/WhiteWingCat/swiftdictionary/pull/42).
- Preview: https://release-u3-5-phase8-preview.swiftdictionary.pages.dev.
- Documentation branch: `docs/master-development-record`.

## Phase 8 disposition

**Phase 8 remains IN PROGRESS.** The Pages preview is deployed and Staging content/RPC/security checks have passed. Final Flashcards/Recall and local authenticated Quiz browser suites must finish before the preview is treated as regression-cleared for owner review. The owner must then review the exact live preview and provide feedback. No merge, Production database action or Production deployment is authorized or implied.
