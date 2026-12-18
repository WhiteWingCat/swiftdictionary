# U3.10 final merge-preparation checkpoint — 2026-12-18

## Outcome

The U3.10 Japanese translation expansion is complete for the three existing Dictionary catalogues and the current feature branch has passed its current-head regression suite. The work is technically prepared for owner review before merge; it is **not approved for remote migration, ready-for-review, merge, or Production release**.

Feature branch: `u3.10-japanese-preparation-performance`  
Current application head: `f5b1fac26fea8511139c19eee53d46ad9e346c0c`  
PR: [#58](https://github.com/WhiteWingCat/swiftdictionary/pull/58) — open, draft, GitHub reports mergeable.  
Preview: https://u3-10-japanese-preparation-p.swiftdictionary.pages.dev/

## Final Japanese Dictionary coverage

The exact full-runtime audit loads 101 source assets and reports zero missing or partial entries/senses:

| Existing course | Entries fully translated | Senses translated | Missing entries/senses |
|---|---:|---:|---:|
| English | 2,414/2,414 | 3,029/3,029 | 0 / 0 |
| Simplified Chinese | 1,710/1,710 | 1,849/1,849 | 0 / 0 |
| Malaysian Standard Malay | 3,848/3,848 | 3,870/3,870 | 0 / 0 |

The final Malay Dictionary tranches 51–54 contribute 159 source-linked Japanese entries. The dedicated final Malay tranche test and exact full-runtime audit both pass.

Japanese remains a translation target only. It is not an active learning course, is not exposed as a course selector choice, and no Japanese-source vocabulary or reverse-translation pair is introduced.

## Other content coverage

- Permanent Lessons: 72/72 per existing course.
- Daily Learning: English 28 topics / 25 applications; Chinese 6 / 7; Malay 60 / 60; English adaptive Revision 5 topics.
- Daily Discovery: English 95/95, Chinese 93/93, Malay 93/93.
- Quiz: 345 private overlays (117 English, 120 Chinese, 108 Malay). Production source revisions are approved. Staging imports 333 exact approved revisions; nine retired and three missing source revisions are skipped. The 12 skipped revisions require explicit owner acceptance; they are not silently recreated or applied to canonical source banks.
- EducationTile: 360 private overlays (120 per course; 30 per Q/T/L/B type per course).
- Flashcards: Japanese Dictionary-derived cards and Japanese-translated custom-card/session snapshots.
- UI localization: 527 dynamic English-copy keys, plus keyed HTML/JavaScript, standalone information pages, placeholders and accessibility labels.

## Current-head verification

U3.10 language foundation run **50213115089** on exact application head `f5b1fac26fea8511139c19eee53d46ad9e346c0c` passed **454/454 tests**, zero failures. The runtime audit output in this run confirms all three Dictionary catalogues are complete.

The Japanese overlay validator reported:

- 19 content batch files
- 26 U3.10 migration files (7 structural + 19 content)
- 705 overlay rows (345 Quiz + 360 EducationTile)
- 399 option arrays, 306 intentional null-option rows
- zero validation errors

Other current-head workflows passed:

- PWA contract: **50213115113**
- Premium foundation: **50213115108**
- Malay content: **50213115107**
- Chinese Dictionary: **50213115236**
- Chinese Dictionary filters: **50213115155**
- English Dictionary/Lessons/Daily Learning: **50213115240**
- English Dictionary detail: **50213115315**
- English Quiz draft validation: **50213115201**
- English Dictionary QA: **50213115084**
- ACL drift: **50213115336**
- Daily Learning language pool: **50213115431**
- U3.7 targeted integration: **50213115149**
- Cloudflare routing: **50213115555**
- Migration filename validation: **50213115167**
- Quiz database foundation and disposable local Supabase/Auth/RPC integration: **50213115148**
- English Games content/browser validation: **50213115083**
- Games/EducationTile/Flashcards/Recall browser regression: **50213115331** (17 EducationTile/Games tests and 48 Flashcards/Recall tests)

The disposable local Supabase integration applied the seven structural migrations and 19 content batches only to an ephemeral local database, then passed overlay SQL, authenticated/signed-out browser, and security-advisor checks. No remote Staging or Production database was modified.

### Windows Chrome and Edge verification

The five current Dictionary-content reruns all passed on source-equivalent snapshot `51f6c657cd857a4d1f8a7fba76daebf5b4c3c5bd`. Subsequent feature-head changes only updated test assertions and documentation.

- Browser A/B: **50212995199**
- Interactive readiness: **50212995142**
- Anonymous Production baseline: **50212995306**
- CPU profile: **50212995126**
- Main-thread trace: **50212995160**

Three-sample local A/B cold Dictionary readiness medians:

- Chrome: 4.43s on main → 3.52s on U3.10.
- Edge: 4.24s on main → 3.50s on U3.10.

Interactive-readiness medians:

- Chrome: 4.13s on main → 3.36s on U3.10.
- Edge: 4.14s on main → 3.35s on U3.10.

All sampled searches returned the expected three results and no page/console errors. First-search latency readings varied between the two small-sample measurement methods; this is recorded as a diagnostic observation, not a confirmed blocking regression.

Anonymous Production first-Dictionary-readiness medians were 1.02s Chrome and 1.17s Edge, with about 557KB transferred. English sessions did not download the Japanese UI localization module. CPU profiling did not identify a Japanese-translation script bottleneck. The GitHub-hosted Windows runner is synthetic and is not the owner's physical PC; normal-browser tests do not claim installed-PWA performance.

## Additional fixes in final preparation

1. Corrected stale Premium regression assertions that still expected partial Malay Dictionary coverage after the catalogue became complete.
2. Removed a duplicate assertion left by the sequential test corrections.
3. Updated `content/languages/ja/README.md` to replace the obsolete partial Malay counts with the final full-runtime counts and clearly label earlier figures as superseded.
4. Corrected all five Windows workflow path filters to include the separately loaded Japanese Dictionary tranche assets (`data/languages/japanese-*-dictionary-tranche-*.js`). All five Windows workflows then ran and passed.
5. Updated PR #58 description with final coverage, migration provenance, current-head test evidence, performance results and explicit owner gates.

## Migration provenance and release safety

The PR contains 26 U3.10 migrations. Two additional legacy migration files are present solely for previously approved filename canonicalization:

- `20261109101305_swiftdictionary_personal_lesson_testing_allowlist.sql`
- `20261209154000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql`

Their SQL behavior was not changed. They are not U3.10 migrations and must not be replayed as part of the U3.10 deployment.

Previously authorized remote migration-ledger repairs were metadata-only and are recorded in the MDR. No U3.10 migration SQL or application-content write has been applied to remote Staging or Production. All 26 U3.10 migrations remain pending remote authorization.

Broad `supabase db push` is not approved. The prepared sequence is exact-file migration execution on Staging, validation of Staging, and only then a separately authorized Production migration sequence.

## Superseded gates and remaining owner approvals

The earlier MDR checkpoint's partial Dictionary coverage gate is **superseded**: all three Dictionary catalogues now have zero missing entries and senses.

The remaining owner gates are:

1. Explicitly accept the 12 skipped Staging Quiz source revisions (nine retired, three missing).
2. Explicitly authorize the exact 26 U3.10 migrations to Staging. Production migration requires separate approval after Staging verification.
3. Review the branch preview and explicitly approve marking PR #58 ready for review, merging to `main`, and Production deployment.

PR #58 remains draft. GitHub reports it mergeable. The `main` branch advanced five commits since the PR's original base; no merge conflict is reported. No ready-for-review transition, merge, Production deployment, or Japanese course activation has occurred.

Human linguistic review remains a post-release follow-up, not a development blocker or a claim of automated certification.


## Follow-up — owner approvals and Staging deployment (2026-12-18)

Owner approval was received for the 12 skipped Quiz source revisions, the exact 26 U3.10 Staging migrations, and marking PR #58 ready for review. The 12 skipped revisions (nine retired, three missing) were excluded without changing source content.

All 26 U3.10 migrations (7 structural + 19 content batches) were applied successfully to Staging project `ivatvkfrtifgfheeaelj`. The Staging migration ledger records 26 `u310_japanese_*` entries. Verification: 333 approved Quiz overlays and 360 approved EducationTile overlays; all 693 rows passed automated QA; zero orphaned references; Japanese remains inactive as a learning course; both private overlay tables have RLS enabled and no direct anon/authenticated SELECT grants. The private schema is unavailable to anon.

Supabase advisors returned no health findings. Security findings were existing private-schema RLS-without-policy informational notices, one existing age-eligibility SECURITY DEFINER warning, and the existing leaked-password-protection setting warning. Performance findings concerned unrelated existing Paddle/legacy indexes and foreign keys.

PR #58 was marked ready for review and its description updated. It remains open, unmerged and mergeable. Branch preview: https://u3-10-japanese-preparation-p.swiftdictionary.pages.dev/. Production project `pzymiesazmpyvnfvsbsc` remains untouched; no Production migrations, merge, or deployment occurred. The remaining owner gate is preview review and separate authorization for merge and Production deployment.


**Migration-ledger canonicalization:** the Supabase migration tool initially generated current-time ledger versions. After all 26 SQL migrations succeeded, a guarded, transactional metadata-only update aligned each uniquely named U3.10 ledger row to its exact repository filename version (`20261215100000` through `20261215340000`, including `20261215261000`). Preconditions required exactly one row per expected migration name and no canonical-version collision. Only `version` metadata changed; SQL statements, schema and content were not altered. Post-check: 26 rows, 26 distinct names, 26 distinct canonical versions. Production still has zero U3.10 ledger rows.


## U3.10 merge to main (2026-12-18)

Owner approved the merge to `main`. PR #58 was successfully squash-merged on 2026-12-18. Merge commit: `b6e7522207858507f097d4cd09a03674002d578e`. A follow-up README-only commit finalized the release title/status: `61d2cfcc6183f0be691ddf02f6f439057cb71b95`.

The `data/release-notes.json` What’s New notice for version 3.10.0 is intentionally limited to the exact owner-approved sentence: “Japanese translation will come soon in U4.0.” README retains the detailed technical/product coverage and final counts.

All 26 U3.10 migrations remain applied and verified on Staging only. A post-merge read-only Production ledger check confirms **0 U3.10 migration entries**. No Production database migration was applied. The PR merge may trigger the configured Cloudflare Pages Git integration for `main`; no separate manual Pages deployment was requested. Verify the actual Pages deployment status independently before claiming Production release completion.
