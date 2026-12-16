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
- The disposable local Supabase run previously passed all seven structural migrations. It is now extended to apply all 19 content batches as well. A local-only fixture supplies 345 synthetic Quiz source rows using structural metadata only; no Production prompts, options, answer keys or explanations are copied. The SQL contract checks 345 Quiz and 360 EducationTile overlays, approved/QA-passed state, unique revision keys and preservation of canonical Quiz source revisions. The exact-head rerun is pending. No remote database was used.
- Other U3.6/U2.9 regression runs were still queued or in progress at this checkpoint.

## Read-only Production/Staging source audit

The audit compared every source question ID/revision and option ID referenced by the 19 U3.10 Quiz/EducationTile translation batch migrations.

| Source bank | Production | Staging | Option/source parity |
|---|---:|---:|---|
| Quiz translation overlays (345) | 345/345 approved | 333 approved, 9 retired, 3 missing | All found source option IDs match; three missing rows have no matching revision |
| EducationTile translation overlays (360) | 360/360 approved | 360 preview with review status pending | All 360 option-ID sets match |

The nine retired and three missing Quiz revisions are all from the Chinese→English source bank. Production has the exact target revisions approved. Staging's nine retired revisions are: `zh-en-a-complex-sentences-05@2`, `zh-en-a-connectors-04@2`, `zh-en-b-common-actions-01@2`, `zh-en-b-common-actions-02@2`, `zh-en-b-common-actions-03@2`, `zh-en-extra-03@2`, `zh-en-i-comparisons-01@2`, `zh-en-i-comparisons-03@2`, and `zh-en-i-comparisons-06@2`. The three missing Staging revisions are `zh-en-a-complex-sentences-03@3`, `zh-en-a-connectors-07@3`, and `zh-en-b-common-actions-06@3`. The Staging source differences are pre-existing and were not modified. U3.10 now handles them without promoting or rewriting source content: Quiz batch migrations use an exact-revision `WHERE EXISTS` gate and insert only approved source rows (333/345 in Staging; the nine retired and three missing revisions are skipped). EducationTile uses `private.is_educationtile_source_eligible`: approved/approved is accepted everywhere, while preview/pending is accepted only when the table's status CHECK explicitly includes `preview` (Staging). The overlay trigger and EducationTile readiness/start/selection/snapshot functions all use this helper. Production's constraint excludes preview, so preview/pending remains impossible there. This compatibility path is code-only and is being validated in disposable local CI.

## Dictionary translation coverage

The runtime audit reports partial coverage of the existing dictionaries:
- English: 810 translated entries out of 2,414; 1,604 missing.
- Chinese: 236 out of 1,710; 1,474 missing.
- Malay: 650 out of 3,848; 3,198 missing.

The Japanese translation selector is now functional, but the Dictionary overlay corpus is not exhaustive. The full-runtime audit loads the 17 English U3.6 expansion batches, Chinese U3.5 tranches and Malay U3.7 word families in addition to each base Dictionary. It reports English 810/2,414, Chinese 236/1,710 and Malay 650/3,848 translated entries (1,604, 1,474 and 3,198 missing respectively). The earlier 206/1,680 Chinese figure counted an incomplete asset set and is superseded. The missing-entry and source-record scripts now use the same cumulative runtime asset set; a regression test checks their totals against the full audit. This limitation must remain visible in release review; do not claim full dictionary coverage. Lessons, Daily Learning, Quiz, Flashcards and EducationTile have separate translation assets/runtime paths and must be validated independently.

## Database and release boundaries

- The historical ledger repairs already authorized by the owner were performed as ledger-only changes; no application data/schema was modified by those repairs.
- No U3.10 migration SQL was applied to Production or Staging. The seven structural migrations and 19 content batches are being applied only to a disposable local Supabase instance in CI.
- No staging source content was promoted, restored or deleted.
- No production/staging preview, merge to `main`, or deployment occurred.
- PR #58 remains draft. The standalone migration-history PR #59 remains closed as superseded.

## Remaining release gates

1. Complete CI verification of the Staging-aware source gates and decide whether the 12 skipped Staging Quiz source revisions should remain unavailable until a future content sync.
2. Decide whether the current partial Dictionary translation coverage is sufficient for U3.10 or whether additional 100+ entry batches are required before release.
3. Complete the local Supabase SQL contract test and all relevant regression workflows on the final feature head.
4. Complete the full migration-source provenance review and obtain authenticated CLI dry-runs for both environments. The broader historical ledger reconciliation is not a blanket authorization to run `supabase db push`.
5. Update README and What’s New with the user-visible U3.10 changes once the release scope and data gates are approved.
6. Obtain explicit approval before any Production/Staging migration execution, PR merge or deployment.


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
