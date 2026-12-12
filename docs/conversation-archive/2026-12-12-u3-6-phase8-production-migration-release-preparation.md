# 2026-12-12 — U3.6 Phase 8 Production migration and release preparation

## Owner approval and release scope

The owner explicitly approved merging U3.6 and required Production Supabase migrations to be applied before the application merge is complete. No further Staging preview was requested. Phase 7 feedback was limited to hiding the global site header during active EducationTile and Flashcards gameplay and active Quiz tests; no other owner-reported Staging defects remained.

## Production migrations

Production project: `pzymiesazmpyvnfvsbsc` (SwiftDictionary, `ap-northeast-1`).

Applied in sequence:

1. `u36_english_catalog_production` — source SQL `supabase/migrations/20261212034002_u36_stage_english_catalog.sql`. Activates the English catalogue and its 186-item Discovery rotation.
2. `u36_multilingual_discovery_rotation` — source SQL `supabase/migrations/20261212034318_u36_multilingual_discovery_rotation.sql`. Keeps the Discovery approval RPC language-aware, with 186 English records and 93 Chinese / 93 Malay records.

Both Supabase migration calls returned success. A subsequent migration-history read confirmed the production entries `20261212100708` and `20261212100712`.

Post-migration read-only verification:

| Activity | English | Chinese | Malay |
|---|---:|---:|---:|
| Permanent Lessons | 72 | 72 | 72 |
| Daily Topics | 56 | 6 | 60 |
| Daily Applications | 50 | 7 | 60 |
| Daily Discovery | 186 | 93 | 93 |

All Discovery rotation slots are unique and contiguous (English 1–186; Chinese and Malay 1–93).

Approved bank preservation check:
- Quiz approved inventory remains en→en 63, en→ms 63, en→zh 262; ms→en 183, ms→zh 183; zh→en 648 and zh→ms 648.
- EducationTile retains 240 approved questions for each of the nine en/zh/ms directional and same-language pairs (2,160 total). No new U3.6 draft packs were imported.
- Flashcard phrase drafts (36) remain draft-only and were not promoted.

The Production Supabase advisor check completed. Existing warnings remain: leaked-password protection disabled, authenticated-callable age-eligibility SECURITY DEFINER RPC, and a duplicate learning-activity index. These were pre-existing findings and were not changed as part of this release.

## Release preparation and corrections

Application PR: [#50 — U3.6.0 English Expansion](https://github.com/WhiteWingCat/swiftdictionary/pull/50), base `main`, feature branch `u3.6-phase6-games-expansion`.

The PR contains the approved active-game header suppression for EducationTile, Flashcards and active Quiz tests. Focused browser regressions recorded in the PR passed on head `cbfcf1ca90103049850d536270f75d6476644540`.

README and `data/release-notes.json` were updated for 3.6.0. The What's New data/script cache keys and Cloudflare Pages rewrite were advanced to 3.6.0. Historical test expectations were made version-agnostic or updated to the new release manifest.

Additional failures found during release validation were traced to stale test assumptions:
- The U2.9 English QA category validator was hard-coded to the former 3.5 loader cache and then received an incorrectly escaped regex. It was corrected to accept a versioned semver cache and the expression was fixed.
- The U2.7 Chinese Dictionary test was hard-coded to the former 3.5 loader cache; its assertion was made version-agnostic.
- The Flashcards round-pool test expected an obsolete local variable name (`key`) rather than the current answer-key variable (`answerKey`); the test assertion was aligned to the implementation.
- The legacy Malay hotfix test expected release manifest 3.5.0; it now expects 3.6.0.
- A separate old U2.9 mock Quiz/Flashcards test is being checked for compatibility with the current runtime. Its failing assertion is about the old mock bank's distractor fixture, not the approved live question bank. Do not claim it is fixed until the rerun passes or the obsolete path is explicitly excluded from PR release gating with evidence.

Latest feature head at this checkpoint: `02547ac4fd2932347fc7994415d6e9aa94f2f47a`. Focused and path-triggered GitHub Actions reruns were queued/in progress at checkpoint creation; inspect exact-head results before marking PR ready or merging.

## Release boundaries

- Production migrations have been applied before the application merge, as explicitly requested.
- No draft Quiz, Flashcard or EducationTile content was promoted.
- No Production auth settings, RLS, user data, entitlement settings or account records were modified.
- Independent English/Chinese/Malay native-speaker/editorial review remains deferred until after the Production release, per owner direction. No language certification is claimed.
- Do not merge until exact-head required regressions pass and the PR is marked ready. Then merge PR #50 to `main` and verify Cloudflare Pages Production deployment and live activity availability.

## Migration history reconciliation note

The Supabase migration action records applied migrations under server-generated versions `20261212100708` and `20261212100712`, while the source files retain their original repository prefixes `20261212034002` and `20261212034318`. The SQL is applied and schema/data verification passed; however, the remote/local migration-version ledger is not yet filename-aligned. Do not reapply either SQL migration. Before a future CLI-based migration deployment, reconcile the two version records using the Supabase migration-repair workflow (or an equivalent controlled migration-ledger reconciliation) and verify both Staging and Production history. This does not invalidate the applied schema or block this application merge, but it must remain visible as an operational follow-up.

## Final merge and Production deployment verification

- Latest application feature head: `68a8c0b648c65dc9d8e4bfce4a7a0cbfea3402c3`.
- All exact-head required checks passed: U3.6 Games/Flashcards browser regression; U3.5 Games hub, EducationTile and Flashcards/Recall browser regression; authenticated Quiz/Auth/RPC integration; U2.7 Chinese Dictionary; U2.9 English Dictionary; U3.5 Chinese Dictionary; ACL drift; EducationTile content; U3.6 Dictionary detail; U3.6 Dictionary/Lessons/Daily Learning; U3.6 Quiz draft validation; and Cloudflare build routing.
- PR #50 was marked ready after the exact-head checks passed and squash-merged to `main` at `009ee170e438ff038f212f181be99e50d9a19063` (2026-12-12).
- Cloudflare Pages `pages build and deployment` workflow run `48964013682` for the merge commit completed successfully; build, deploy and status-report jobs all succeeded.
- README was then updated on `main` to remove release-candidate wording and record the Production release. Documentation commit: `a5bfac81c3d98625961b76b3cb4f3bd23bf277a1`.
- Cloudflare Pages `pages build and deployment` workflow run `48964115169` for the README update commit also completed successfully; build, deploy and status-report jobs all succeeded.
- Final `main` head at this checkpoint: `a5bfac81c3d98625961b76b3cb4f3bd23bf277a1`.
- No further Staging preview was created, per owner instruction.

### Legacy QA fixtures corrected during final validation

The following test-only compatibility fixes were made and passed on the final exact head:
- Daily Learning fixture now assembles the base catalogue and all four U3.6 English tranches (Topics, Applications and Discovery), matching the runtime loader.
- Historical Daily Learning assertions now accept the localized `titleZh`, `bodyZh`, `qZh` and `explanationZh` fields used by U3.6 tranche records; question-led Applications do not require supplemental examples.
- Discovery schedule regression now validates the complete 186-item / 62-day English rotation.
- U3.5 Dictionary detail navigation regression derives its result count dynamically rather than assuming exactly three matches after English dictionary expansion.
- Quiz intro persistence regression expects `release:3.6.0` rather than the previous release key.
- U2.7 workflow PR path filters now include the shared Daily Learning regression fixture, ensuring future changes rerun the relevant checks.

### Remaining operational follow-up

The Production Supabase migration history uses server-generated versions `20261212100708` and `20261212100712`, not the repository SQL filename prefixes `20261212034002` and `20261212034318`. Applied schema/data are verified; do not reapply. Reconcile local/remote migration ledgers using Supabase migration repair before the next CLI-based migration deployment. This is a migration bookkeeping follow-up, not a release deployment failure.
