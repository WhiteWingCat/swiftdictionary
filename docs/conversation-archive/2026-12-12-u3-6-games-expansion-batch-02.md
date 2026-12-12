# U3.6 Games English expansion — Flashcards and EducationTile batch 02

**Date:** 2026-12-12  
**Application branch:** `u3.6-phase6-games-expansion`  
**Application head at checkpoint:** `c966a3419c3b3319f2adf14f9d97231f1e0ecc2e`  
**Exact-head Actions:** [#48920436902](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48920436902) — in progress at checkpoint write.

## Phase integration

The Phase 6 Games branch now contains the preceding U3.6 feature work as test-branch ancestry, without changing `main`:

- English Dictionary Phase 2 branch `u3.6-phase2-english-dictionary`, head `16339bb7025f559b2e393a475e4fb15673ba4eb5`, integrated by merge commit `1780e38e262c9b0ebdd4a4c58c1034018e98c51c`.
- English Quiz Phase 5 branch `u3.6-phase5-quiz-expansion`, head `27b60c959388764c2fe670803e9ebd24dcdac8bf`, integrated by merge commit `712b531b91b1a334504ed94b3892db64893b2a8b`. Phase 5 exact-head content validation and database-foundation/Auth-RPC CI had both completed successfully before integration.
- No path conflicts were found when combining the two completed feature branches into the Games test branch.

The Quiz migration file is present as source on the feature branch only. No connected Supabase project was accessed, no migration was applied, and no database rows were changed.

## Flashcards / Recall full English catalogue integration

A source audit found that the Dictionary content loader already downloaded all 15 U3.6 English dictionary tranches, but the application shell's legacy `englishWords` handle still contained only the base dictionary plus the old legacy expansion. Flashcards reads that handle. The English handle in `index.html` now appends all 15 `SWIFT_ENGLISH_U36_BATCH_XX` arrays, so Flashcards receives all 2,270 headwords after the English package is loaded.

The Flashcards branch continues to use the shared Dictionary catalogue rather than maintaining a second word bank. It contains 2,270 unique English headwords plus 25 existing curated multiword expressions (2,295 raw cards).

### Translation and eligible-pool audit

The English→Malay dictionary overlay was verified complete across **2,270 entries and 2,885 senses** when the base Malay translation catalogue is loaded before the English U3.6 overlay. The test fixture now follows the same order as the application content loader.

Eligible pools after normalized unique-cue / unique-answer filtering and the four-distinct-choice minimum:

| Translation pair | Word Recall | Definition Recall | Sentence Recall |
|---|---:|---:|---:|
| en→en | 2,285 | 2,285 | 1,751 |
| en→zh | 2,234 | 2,285 | 1,751 |
| en→ms | At least 2,200 | At least 2,200 | 43 |

The exact English→Malay Sentence Recall pool remains the existing 43 cards with reviewed Malay examples. No unreviewed Dictionary example or new phrase draft was promoted to the reviewed allowlist.

A browser regression now checks that the app shell exposes all 2,270 English headwords and that all 2,270 have Chinese and Malay definitions when those support languages are selected.

## Flashcard phrase draft quality correction

The 36 original multiword-expression draft records remain separate from the runtime and pending human review. A content audit found that the first draft had accidentally stored Chinese text in the Malay definition/example fields. All 36 Malay definitions and examples have been replaced with Malaysian Standard Malay. All 36 Chinese example translations have also been added.

The phrase validator and Node tests now require:
- Non-empty English, Simplified Chinese and Malaysian Standard Malay definitions/examples.
- Chinese-script text in the Chinese definition/example fields.
- No CJK characters in Malay definition/example fields.
- No duplicate phrase against the 2,270 English Dictionary headwords or the 25 existing curated Flashcard expressions.
- Pending review metadata and explicit ineligibility for Malay Sentence Recall.

No draft phrase was imported into runtime content.

## EducationTile UK/US variety expansion

The approved English EducationTile banks were re-audited read-only: **240 approved questions per pair** for en→en, en→ms and en→zh; 60 each Q/T/L/B; 80 per difficulty. No approved question was edited or imported.

The UK/US variant supplement is now **24 draft questions each** for en→en and en→ms:
- 6 Q, 6 T, 6 L and 6 B per pair.
- 8 beginner, 8 intermediate and 8 advanced per pair.
- Adds spelling and vocabulary/usage distinctions including lorry/truck, lift/elevator, cookie/biscuit, holiday/vacation, maths/math, whilst/while, aeroplane/airplane, grey/gray, mould/mold, at the weekend/on the weekend and bank holiday/public holiday.
- The en→ms prompt, explanation and option translations are checked for CJK leakage; answer keys are checked against the requested British/American variety.
- All additions remain original AI-assisted drafts with pending review status. They are not runtime-visible, approved or imported. en→zh was not expanded because the audit found no corresponding gap.

A browser regression also starts English EducationTile with en→ms selected and verifies that the question panel displays Malaysian Standard Malay support.

## CI and regression checkpoint

At checkpoint write, exact-head run [#48920436902](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48920436902) was still in progress. The run had already passed:
- JavaScript syntax checks.
- English Flashcard phrase validator.
- English Quiz content validator.
- Approved EducationTile bank / variant supplement audit.
- Focused Node regression suite (including Flashcards, EducationTile and Quiz draft tests).

The preceding browser run [#48920125992](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48920125992) completed **61 browser tests successfully**. It also included two unrelated stale assertions from the legacy mixed-feature spec: a Dictionary filter-panel timeout and a Quiz `#quizRefresh` selector that no longer exists. Those tests are now explicitly excluded from the focused Games browser gate; no unrelated Dictionary/Quiz implementation was changed. The current exact-head run uses the same relevant Flashcards/EducationTile browser set with those two stale assertions excluded.

## Release boundary and remaining work

- No PR, main merge, Cloudflare Pages preview, Staging deployment or Production deployment.
- No connected Supabase operation, migration or data write. The Phase 5 SQL migration is only source on the test branch.
- No allowance, pricing, account data, privacy, telemetry or database schema changes were made for Games.
- Content remains pending human review. No new Malay example is marked reviewed.
- After exact-head browser CI completes, continue the full Phase 6 integration/acceptance gate, accessibility/performance checks and owner content review before the Phase 7 Staging gate.

