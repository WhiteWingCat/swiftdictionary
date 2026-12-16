# U3.10 Japanese target-only translation and release audit

**Date:** 2026-12-16  
**Application branch:** `u3.10-japanese-preparation-performance`  
**Draft PR:** [#58](https://github.com/WhiteWingCat/swiftdictionary/pull/58)  
**Feature head at archive update:** `94f486328b86c2f11f50e0b48cc37e128c69e9c9)

## Scope clarification

The owner clarified that U3.10 is intended to add Japanese translation/support to the existing English, Simplified Chinese and Malaysian Standard Malay courses, not to create a separate Japanese learning course. Japanese therefore remains inactive as a learning-course language, but is available as a translation target. The reverse Japanese-source learning pairs remain future U4.0 scope.

## Application changes prepared

- Added separate `learningCourse` and `translationTarget` capabilities to the language registry. Japanese remains `status: inactive`, `learningCourse: false`, and `translationTarget: true`.
- Added Japanese to the global translation selector and account translation-preference selector. The learning-course selectors remain English, Chinese and Malay only.
- Split main-app validation so course language still requires an active language, while a translation target may use an explicitly registered translation-only language.
- Updated the English, Chinese and Malay manifests to declare Japanese as a supported target. Updated the Japanese manifest to distinguish its inactive source-course package from its available inbound translation pairs.
- Updated the flashcard, EducationTile and Quiz RPC migrations so a registered inactive Japanese row is accepted only as a translation target. The learning-language database constraint remains restricted to `en/zh/ms`; the translation-language constraint explicitly permits `ja`.
- Made the Japanese language-row insert compatible with both live schema variants: Production has `name` and `native_name`; Staging has only `code` and `is_active`.
- Added a disposable SQL contract test for role separation, constraints, private overlay table RLS/privileges and replacement RPC eligibility.
- Added a local Supabase regression step that applies all seven U3.10 structural migrations and all 19 content batches against the Staging-bootstrap schema, after seeding synthetic Quiz source rows for the exact target revisions.
- Added browser coverage for selecting Japanese as the translation target while keeping the learning course unchanged.
- Fixed the legacy Malay dictionary-count regression to assert its historical minimum rather than an obsolete exact count.
- Fixed missing PostgreSQL function statement terminators across the U3.10 structural migrations and wrapped the final translation-revision functions in a transaction.
- Updated PWA cache version and its offline browser regression reference.

## Validation evidence

On feature head `38a6f2b30aa524494c193b61a11a076e5b67831e`:
- U3.10 language foundation regression passed: [run 49733126909](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49733126909).
- U3.9 PWA contract passed: [run 49733126677](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49733126677).
- U3.7 targeted integration/browser regression passed, including the Japanese translation-only selector test: [run 49733126863](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49733126863).
- U3.6 English Dictionary detail validation passed: [run 49733126661](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49733126661).
- Exact-head U3.10 language foundation regression passed **383/383 tests** on application commit `a0e6e3af0a2ad90c4f0c1ab7cd70bfe5f5b8c6ae` (run `49747737167`). The overlay validator passed 19 content batch files / 705 rows; all 26 U3.10 migration files passed version/content validation.
- Exact-head local Supabase/Auth/RPC integration passed (run `49747737296`): all seven structural migrations and 19 content batches were applied only to a disposable Staging-bootstrap database; Japanese overlay SQL assertions and authenticated Chromium Quiz, signed-out Flashcards/Preferences, Lessons allowance and Chinese Dictionary regressions passed.
- The full existing-suite sweep passed for PWA, Premium, Cloudflare build routing, migration filename validation, Daily Learning, U3.5/U3.6/U3.7 and U2.6/U2.7/U2.9 regressions. The documentation-only README refresh commit `01d42a6b5c26acec6d5f273b81ae9f18a908cd8a` also passed 383/383 language tests and all relevant CI checks; only the obsolete `swiftdictionary-testing` Workers Builds integration check failed. The Production Cloudflare Pages build passed. No remote database was used.

## Read-only Production/Staging source audit

The audit compared every source question ID/revision and option ID referenced by the 19 U3.10 Quiz/EducationTile translation batch migrations.

| Source bank | Production | Staging | Option/source parity |
|---|---:|---:|---|
| Quiz translation overlays (345) | 345/345 approved | 333 approved, 9 retired, 3 missing | All found source option IDs match; three missing rows have no matching revision |
| EducationTile translation overlays (360) | 360/360 approved | 360 preview with review status pending | All 360 option-ID sets match |

The nine retired and three missing Quiz revisions are all from the Chinese→English source bank. Production has the exact target revisions approved. Staging's nine retired revisions are: `zh-en-a-complex-sentences-05@2`, `zh-en-a-connectors-04@2`, `zh-en-b-common-actions-01@2`, `zh-en-b-common-actions-02@2`, `zh-en-b-common-actions-03@2`, `zh-en-extra-03@2`, `zh-en-i-comparisons-01@2`, `zh-en-i-comparisons-03@2`, and `zh-en-i-comparisons-06@2`. The three missing Staging revisions are `zh-en-a-complex-sentences-03@3`, `zh-en-a-connectors-07@3`, and `zh-en-b-common-actions-06@3`. The Staging source differences are pre-existing and were not modified. U3.10 now handles them without promoting or rewriting source content: Quiz batch migrations use an exact-revision `WHERE EXISTS` gate and insert only approved source rows (333/345 in Staging; the nine retired and three missing revisions are skipped). EducationTile uses `private.is_educationtile_source_eligible`: approved/approved is accepted everywhere, while preview/pending is accepted only when the table's status CHECK explicitly includes `preview` (Staging). The overlay trigger and EducationTile readiness/start/selection/snapshot functions all use this helper. Production's constraint excludes preview, so preview/pending remains impossible there. This compatibility path is code-only and is being validated in disposable local CI.

## Dictionary translation coverage

The runtime audit reports partial coverage of the existing dictionaries:
- English: **860 fully translated entries / 2,414** and **1,289/3,029 senses** translated; 1,554 entries and 1,740 senses have no Japanese translation.
- Chinese: **285 fully translated plus 11 partially translated entries / 1,710** and **332/1,849 senses** translated; 1,414 entries and 1,517 senses have no Japanese translation.
- Malay: **700 fully translated entries / 3,848** and **722/3,870 senses** translated; 3,148 entries and 3,148 senses have no Japanese translation.

The Japanese translation selector is functional, but the Dictionary overlay corpus is not exhaustive. The full-runtime audit loads the 17 English U3.6 expansion batches, Chinese U3.5 tranches and Malay U3.7 word families in addition to each base Dictionary. The 236 Chinese entries with any Japanese sense include 11 partial multi-sense entries; English and Malay currently have no partially translated entries. The earlier 206/1,680 Chinese figure counted an incomplete asset set and is superseded. The audit now distinguishes fully translated, partially translated and untranslated entries, and reports sense-level coverage. The missing-entry and source-record scripts use the same cumulative runtime asset set; regression tests check their totals and coverage arithmetic. This limitation must remain visible in release review; do not claim full dictionary coverage. Lessons, Daily Learning, Quiz, Flashcards and EducationTile have separate translation assets/runtime paths and must be validated independently.

## Database and release boundaries

- The historical ledger repairs already authorized by the owner were performed as ledger-only changes; no application data/schema was modified by those repairs.
- No U3.10 migration SQL was applied to Production or Staging. The seven structural migrations and 19 content batches are being applied only to a disposable local Supabase instance in CI.
- No staging source content was promoted, restored or deleted.
- No manually requested Staging preview, merge to `main`, or Production deployment occurred. The configured Cloudflare Pages integration automatically generated a non-production branch preview for feature commit `01d42a6` at `https://u3-10-japanese-preparation-p.swiftdictionary.pages.dev`; this was not treated as a manually reviewed Staging release.
- PR #58 remains draft. The standalone migration-history PR #59 remains closed as superseded.

## Remaining release gates

1. Owner decision: confirm whether the disclosed partial Dictionary coverage is acceptable for U3.10 (English 810/2,414; Chinese 236/1,710; Malay 650/3,848), or request further 100+ entry translation batches before release.
2. Owner decision: accept the Staging-only skip of 12 unavailable/retired Quiz source revisions (nine retired, three missing). The migration inserts only exact approved source revisions; no Staging source rows were promoted or rewritten.
3. Database execution: all local SQL contract and integration tests are complete. No U3.10 migration has been applied remotely. The controlled plan is to apply only the 26 U3.10 migrations, in order, Staging first and Production second, then verify exact overlay counts and source gates. A broad `supabase db push` remains unsafe because older historical migrations are unmatched or source-different. The 26 token-different legacy SQL variants are archived and semantically triaged at a high level; any broad historical replay/reconciliation still requires row-by-row review.
4. Explicit owner approval is required before applying any U3.10 migration to Staging or Production. The Supabase management API does not provide a non-mutating dry-run; no authenticated CLI dry-run has been completed.
5. README and What's New copy are now prepared and disclose the exact full-runtime Dictionary coverage, target-only Japanese scope and remaining limitations.
6. PR #58 remains draft. Explicit owner approval is required before marking it ready, merging to `main`, or triggering Production deployment.

## Dictionary tranche 47 follow-up

The initial 2026-12-16 coverage figures were increased by 60 source-complete entries (20 English, 20 Simplified Chinese and 20 Malaysian Standard Malay), preserving all **89** corresponding source senses. The full-runtime audit now reports English 830/2,414 entries and 1,208/3,029 senses; Chinese 245 fully translated plus 11 partially translated / 1,710 and 285/1,849 senses; Malay 670/3,848 entries and 692/3,870 senses. The updated README and in-app release notes disclose these figures and the remaining untranslated entry/sense counts.

The tranche 47 regression verifies every source entry, exact sense count, Japanese definition and examples, plus Chinese structure/related-word guidance. It passed within the **384/384** U3.10 language foundation run `49773596941` on feature head `a1982443ce296aea243cdbeb81f3ee464b117874`. The PWA contract also passed on that head (`49773596967`) after its release-copy assertions were updated to the new coverage totals.

## Latest release-candidate verification

The feature branch advanced to head `a1982443ce296aea243cdbeb81f3ee464b117874` on 2026-12-16. Exact-head U3.10 language foundation regression passed **384/384 tests** (run `49773596941`), including tranche 47 source-complete Japanese Dictionary entries. The disposable local Supabase/Auth/RPC integration passed (run `49773597085`); all seven structural migrations and 19 content batches were applied only to disposable CI infrastructure. The 26 U3.10 migrations and 19 content batch files validated with 705 rows and no validation errors. The repository-wide 14-digit/unique migration filename validator passed (run `49773597507`). U3.7 targeted integration, ACL, Quiz DB foundation, U3.6 English Dictionary/Quiz, Daily Learning, PWA, Premium, Cloudflare build-routing and existing content checks passed. The intended Production Cloudflare Pages check passed. Two long-running Chromium Flashcards/Recall regression jobs were still running at this note's update.

The current commit check summary has two optional translation-generation jobs skipped and one failure from the obsolete Cloudflare Workers Builds integration for the disconnected `swiftdictionary-testing` project. This obsolete integration failure is not a Production Pages build failure and does not justify switching hosting platforms.

PR #58 was updated with the current feature head, expanded Dictionary coverage and exact verification evidence. It remains draft; no remote U3.10 migration execution, merge, or Production deployment occurred.


## Dictionary tranche 48 follow-up

Tranche 48 adds **100 source-complete Japanese Dictionary entries**: 30 English, 40 Simplified Chinese and 30 Malaysian Standard Malay. It preserves every source sense in order, supplies a Japanese definition for every source sense, and preserves the exact source example count for every sense. Chinese records also include localized character/word notes; Malay records include Japanese morphology and related-word guidance.

A dedicated full-runtime regression loads the same cumulative assets as the production Dictionary loader and checks all 100 source entries, exact sense counts, definitions, and example-count parity. Exact-head U3.10 language foundation run [49778895068](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49778895068) passed **386/386 tests** on code commit `53565c3bcc40e8feef3384870d8bf448445d3948`.

Updated full-runtime coverage: English **860/2,414** entries and **1,289/3,029** senses; Chinese **285 fully translated + 11 partial / 1,710** entries and **332/1,849** senses; Malay **700/3,848** entries and **722/3,870** senses. README, in-app What's New and the Japanese support README were refreshed. Updating those figures exposed stale assertions in the PWA release-copy test; the assertions were corrected and the cross-feature rerun is in progress.

## Expanded historical migration source audit

The 2026-12-16 read-only audit compared current repository SQL with all exact one-to-one local-name matches in the remote migration ledgers. Production had 22 byte-for-byte source mismatches among 123 hash-available rows; Staging had 45 among 112. Three Production and four Staging rows had no stored SQL statements; 21 Production and 41 Staging remote records had no unique current local source file. Exact SQL for all 67 mismatches has been archived on the MDR branch. The previous 49/51 ledger version alignments were name-based, not SQL-identity proofs; some aligned rows are among these 67. See `migration-history-snapshots/README.md` and `2026-12-16-u3-10-migration-history-reconciliation.md`. Do not run a broad CLI push based on version alignment alone.


### Semantic triage of token-different historical sources

Initial review of the token-different variants confirms that they are not all harmless formatting changes:
- Production U3.0 personal lesson allowlist source differs in account-specific exemption seeding and narrows the exemption path to lessons.
- Production U2.3 catalogue uniqueness changes from global `rotation_order` to the language-scoped `(language_code, rotation_order)` key.
- Production allowance/session variants include privilege changes (additional function revokes and a `service_role` grant); the U2.9 Favorite collection variant changes only COMMENT metadata.
- Staging U2.5 Flashcards source adds deletion of the user's previous Quiz session when creating a Flashcards session.
- Staging U2.8 Chinese Quiz polish source includes latest draft rows as well as approved rows; the recorded Staging SQL was approved-only.
- Staging U3.1 typing runtime changes topic caps and source-prompt selection, and its Chinese typing/translation variants include topic metadata and content changes.
- Staging U3.3 preview variants differ in whether preview content is marked playable/pending; U3.3.2 acknowledgement regex source differs in escaping; U3.8 Paddle sandbox checkout logic differs in lookup/locking/state handling.

These differences affect authorization, session state, content eligibility, selection logic or content itself. They must not be collapsed into one canonical history or replayed based on filename alone. Exact historical SQL remains archived in `migration-history-snapshots/`; unresolved variants require source provenance and live-schema review before any forward correction.

- Exact-head U3.10 language foundation run `49747283122` passed **383/383 tests**, including the full-runtime Dictionary audit, all 345 Quiz source revision references, 309 exact Quiz option-ID parity checks, and the 19-file / 705-row overlay validator. Exact-head PWA, Premium and Cloudflare build-routing checks passed in `49747283128`, `49747283417` and `49747283493`.
- The disposable local Supabase integration test then exposed a constraint-name mismatch in the U3.10 translation-target migration. The migration now removes both legacy learning-language constraint names and creates `user_preferences_learning_language_supported_check`, matching the schema contract. Exact-head local Supabase/Auth/RPC integration run `49747737296` passed. It applied all seven U3.10 structural migrations and all 19 Quiz/EducationTile content batches to the disposable Staging-bootstrap database, passed the Japanese overlay SQL assertions, and completed authenticated Chromium Quiz, signed-out Flashcards/Preferences, Lessons allowance and Chinese Dictionary browser regressions.

- Exact-head regression sweep passed on U3.10 commit `a0e6e3af0a2ad90c4f0c1ab7cd70bfe5f5b8c6ae`: U3.10 language foundation (383/383), local Supabase/Auth/RPC plus authenticated browser integration, PWA contract, Premium foundation, Cloudflare build routing, migration filename validation, Daily Learning, U3.5/U3.6/U3.7/U2.6/U2.7/U2.9 targeted regressions all passed. Local database work used disposable CI infrastructure only.

## Controlled U3.10 migration application plan

A version-prefix comparison against the latest U3.10 feature branch found 164 local migration files and 147 Production / 157 Staging ledger rows. Local migration versions absent from the corresponding remote ledger are:
- Production: 38 versions (26 U3.10 migrations plus 12 older migrations).
- Staging: 40 versions (26 U3.10 migrations plus 14 older migrations).

The older missing versions include U3.3 preview/staging-specific migrations in the Production local directory, plus older migrations whose execution history was generated under different timestamps. A broad `supabase db push` could therefore attempt historical migrations unrelated to U3.10, including staging-preview content. Do not run it against either environment.

When the owner explicitly approves database execution, use a targeted, ordered application of only the 26 U3.10 migrations (7 structural migrations followed by 19 content batches), first Staging and then Production. Capture the actual ledger version and statement hash returned for each application. Only reconcile a generated ledger version to the repository filename version after exact SQL identity and an unoccupied target version are confirmed. Then verify the target-specific source gates and overlay counts:
- Production: 345 approved Quiz overlays and 360 approved EducationTile overlays.
- Staging: 333 approved Quiz overlays (nine retired and three missing source revisions skipped) and 360 preview/pending EducationTile overlays, accepted only under the Staging status constraint.
No source question, answer key, approval state, or underlying course content should be promoted or rewritten by U3.10.

The Supabase management API can apply individual migrations but does not provide a non-mutating dry-run. No remote U3.10 migration has been executed. Explicit owner approval remains required before the first application.
