# U3.6 Phase 7 — Staging bug-focused acceptance

**Date:** 2026-12-12  
**Application branch:** `u3.6-phase6-games-expansion`  
**Current application head at this checkpoint:** `c3adf8662d820b0bbb349ce57e31a5a3cb895bab`  
**Status:** Phase 7 started; owner browser review pending.

## Owner direction

The owner clarified that this acceptance pass is for **bug checking only**. Independent English/Chinese/Malay language-accuracy review is deferred until after the update is live on the Production `main` website. Do not perform or claim an editorial/native-speaker review during Phase 7. Continue to test functional course/translation selector refresh, correct selected-language rendering, and absence of stale UI because those are runtime behaviours, not linguistic certification.

## Staging environment and release boundary

- Staging Supabase project: `SwiftDictionary Indie Staging`, ref `ivatvkfrtifgfheeaelj`, region `ap-southeast-1`, status `ACTIVE_HEALTHY`.
- Production Supabase project: `SwiftDictionary`, ref `pzymiesazmpyvnfvsbsc`, region `ap-northeast-1`.
- Branch preview target previously confirmed deployed on this branch: https://u3-6-phase6-games-expansion.swiftdictionary.pages.dev (earlier verified at application commit `437d6d29c607280fed5b856b9841b0bc262c9362)). Subsequent feature-branch pushes use the same Cloudflare Pages preview alias; exact latest deployed SHA was not independently observable through the available GitHub checks during this session.
- `supabase-config.js` and `build.sh` pin every non-main Cloudflare Pages deployment to the Staging Supabase URL and publishable key. `main` remains pinned to Production and fails closed if production environment variables are missing.
- No Staging database write or migration was performed in this session. The two U3.6 Staging migrations were already applied before this session. No Production database operation, migration, merge, PR or Production deployment occurred.

## Staging database read-only verification

The active catalogue counts are consistent with the U3.6 targets:

| Language | Permanent lessons | Daily topics | Daily applications | Daily Discovery |
|---|---:|---:|---:|---:|
| English | 72 | 56 | 50 | 186 |
| Malay | 72 | 60 | 60 | 93 |
| Simplified Chinese | 72 | 6 | 7 | 93 |

- English Discovery rotation has 186 active records with unique rotation positions 1–186. Chinese and Malay retain 93 active Discovery records each.
- EducationTile Staging bank contains 60 preview questions for each Q/T/L/B type across en→en, en→ms and en→zh (720 rows total). These are Staging preview rows, not Production-approved releases.
- Current approved Quiz bank in Staging: en→en 63 fill-blank; en→ms 63 fill-blank; en→zh 262 across fill-blank, knowledge, word-definition and Chinese-translation types.
- The two U3.6 English Quiz draft packs contain 128 en→en and 134 en→ms questions. They remain draft-only and are not imported into Staging's approved Quiz bank; do not represent them as available in the preview.
- The U3.6 English Flashcard phrase authoring pack contains 36 draft phrases and is not loaded by the runtime. Flashcards currently derive from the English Dictionary plus the existing 25 curated multiword expressions.
- The Staging and Production Supabase issue scans share two existing warnings: leaked-password protection is disabled, and `public.confirm_my_age_eligibility()` is an authenticated-callable SECURITY DEFINER function. Production additionally reports a duplicate index on `public.learning_activity_log`; Staging does not. These are pre-existing environment findings, not introduced by this Phase 7 work; no setting or schema was changed.

## Migration-history reconciliation

Read-only inspection showed Staging had already recorded the two U3.6 migrations under versions `20261212034002` and `20261212034318`, while the feature branch files were named `20261212033612` and `20261212034246`. To keep repository migration filenames aligned with the already-applied Staging history, the two files were renamed to:

- `supabase/migrations/20261212034002_u36_stage_english_catalog.sql`
- `supabase/migrations/20261212034318_u36_multilingual_discovery_rotation.sql`

The SQL bodies were preserved; no database was changed. The production migration list contains neither U3.6 version.

The first disposable CI attempt [#48956830708](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48956830708) exposed hard-coded references to the old filenames in `.github/workflows/quiz-db-foundation.yml`. This was a CI configuration failure, not a SQL/application defect. The workflow references were corrected in commit `c3adf8662d820b0bbb349ce57e31a5a3cb895bab`; the replacement exact-head workflow [#48957008244](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48957008244) passed on head `c3adf8662d820b0bbb349ce57e31a5a3cb895bab`. Both jobs passed, including the U3.6 migration/catalogue SQL assertions, authenticated Quiz RPC integration, authenticated Chromium Quiz runtime, signed-out Flashcards/Preferences, Lessons allowance and Chinese Dictionary/course-switching regressions, plus local Supabase security-advisor execution.

## Automated validation evidence

- **Passed:** U3.6 English Quiz draft structural/curriculum validation, 128 en→en + 134 en→ms records; workflow [#48956934923](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48956934923), head `5b6dd9bfde766f08dd016026ecc10375d6075f46`. This validates schema, unique IDs/prompts, answer option structure, curriculum links and draft status; it is not a language-accuracy review.
- **Passed:** English Dictionary detail focused workflow [#48956072143](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48956072143), head `02930da912ddf32a2727450b70ff54968e6818aa`: syntax, 7/7 Node and 5/5 Chromium.
- **Passed:** U3.6 English Games content workflow [#48955969131](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48955969131), head `a1ea5059462e20f6ac9278807b85552a550a0999`. Later changes were morphology documentation/tests and migration filenames, not Games runtime/content.
- **Passed:** disposable local Supabase Auth/RPC integration on the migration-aligned feature branch, workflow [#48957008244](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48957008244), exact head `c3adf8662d820b0bbb349ce57e31a5a3cb895bab`. Both jobs passed; the migration filename mismatch is resolved and U3.6 English catalogue/Discovery SQL assertions passed.
- No independent linguistic accuracy review was performed, in accordance with the owner's instruction.

## Owner bug-check checklist

1. Dictionary: search new English headwords, open details, check Word Forms/Word Family visibility and switch English→Chinese→Malay→English without stale text.
2. Lessons: open English lessons at all three levels, change translation language while in relevant pages, navigate between lesson/library/practice views, and check progress/completion behaviour.
3. Daily Learning: open Topics, Applications, Discovery and Revision; verify selection refresh, daily availability, session completion and return/navigation behaviour.
4. Quiz: use the available approved Staging banks (en→en, en→zh, en→ms where offered); test start, answer, feedback, resume, submit and review. U3.6 Quiz draft packs are not yet available in the Staging approved bank.
5. Flashcards: test all available Recall modes, timer end, next round, exit/return, session restoration and translation switching. The 36-phrase draft pack is not loaded.
6. EducationTile: test Q/T/L/B/R, all three English support-language pairs, tile selection/replacement, correct/incorrect feedback, transition timing, leave/resume and Recent Games.
7. Account/privacy: sign in/out, account switch, saved-word isolation and cross-device sync only with Staging accounts/data; never use a Production account to test writes.
8. Desktop and mobile: check layout, keyboard/focus operation, animations, scrolling and overflow.

Report bugs with the page/feature, selected course and translation, exact action sequence, expected result and actual result. Do not send linguistic correctness feedback as part of this bug-only pass; that review is deferred until after the Production release.

## Recovery point and outstanding work

- Application branch/head: `u3.6-phase6-games-expansion` / `c3adf8662d820b0bbb349ce57e31a5a3cb895bab`.
- Documentation branch: `docs/master-development-record`.
- Phase 6.5 remains complete. Phase 7 is in progress; owner browser review and resolution of any reported defects remain outstanding.
- Phase 8 release readiness, live Supabase migration, README/What's New release update, main merge and Production deployment have not started and require the applicable explicit owner approval.
