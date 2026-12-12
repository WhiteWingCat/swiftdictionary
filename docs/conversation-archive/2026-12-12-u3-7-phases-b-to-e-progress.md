# U3.7 Malay Expansion — implementation checkpoint: Dictionary through Games (2026-12-12)

## Owner direction

The owner authorized the first U3.7 implementation work on the existing single application branch, with Malay word families as the first priority. The owner then directed continuation to the next workstreams without waiting at a phase boundary. No staging preview was requested. No Production write, migration application, main merge or deployment was authorized.

## Scope and branch

- Application repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.7-malay-expansion` (one branch for the entire U3.7 update).
- Branch base: `main` at `1a2410506423d5ae5c1a0d6d7f07dce107a0c04c`.
- Verified application head at this checkpoint: `979cf45f4315e0055c16982463464c73c38e6f13`.
- PR: none created.
- Exact-head focused GitHub Actions run: [#48976940578](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48976940578) — completed successfully.
- Staging preview: not requested and not created.
- Production/ Staging database writes: none. Repository SQL migration files are preparation only; no migration was applied.

## Implementation

### U3.7-B — Malay Dictionary morphology and word families

- Kept the existing base Dictionary source intact and added a separately loaded U3.7 expansion module.
- Static searchable Dictionary catalogue now contains **867 headwords**, compared with 650 in the repository's base JavaScript catalogue: **217 additional searchable entries**.
- Added **113 curated word-family groups**, including families that previously had related forms present but were not categorized.
- Added learner-facing Malay, English and Simplified Chinese definitions/examples, structured morphology metadata, base-form relationships and search-form handling.
- Covered productive derivation and relevant spelling/allomorph patterns; family membership is not inferred merely from string similarity. Inflection, clitics, particles and unrelated lookalikes remain separate where appropriate.
- Focused tests verify the final headword count, unique/searchable headwords, family identities, morphology structure and alias-collision handling.
- Inventory distinction: the Phase A Production database read found 275 live Malay Dictionary rows, while the repository's base static catalogue has 650 headwords. These are different inventory layers and must not be treated as interchangeable. No database synchronization was performed.

### U3.7-C — Malay Daily Learning

- Expanded Daily Topics from 60 to **120** and Daily Applications from 60 to **120**.
- Each pool has 40 Beginner, 40 Intermediate and 40 Advanced activities.
- Added 60 new Topics and 60 new Applications across two content tranches, with Malay, English and Simplified Chinese learner-facing text.
- Preserved the existing activity contracts and catalogue links; tests cover uniqueness, difficulty balance, localization, question/options completeness, answer indices and catalogue alignment.
- Two additive SQL migration files are present in the application branch for a future approved database release. They have not been applied to Staging or Production.
- Daily Discovery was not expanded or activated in this checkpoint; the Phase A live baseline remains 93 active entries out of 148 catalogue rows.

### U3.7-D — Malay Quiz

- Added a separate U3.7 editorial-draft batch of **144 questions for ms→en and 144 for ms→zh** (288 new draft records).
- Both packs cover all **72 mapped Malay lesson IDs**.
- Per support-language pack: 30 Beginner knowledge + 18 Beginner fill-in-the-blank; 36 Intermediate knowledge + 12 Intermediate fill-in-the-blank; 36 Advanced knowledge + 12 Advanced fill-in-the-blank.
- Added a focused validator for language-pair metadata, Malay/English/Chinese script placement, objective-to-lesson mapping, complete 72-lesson coverage, duplicate prompts, option uniqueness, fill-blank accepted answers, pair parity and release-state safeguards.
- Existing approved Quiz content was not changed. The previous 120-question draft bank per support language remains separately validated.
- U3.7 packs remain `machine_assisted_draft`, `editorial_status: draft`, `release_approved: false`, with staging/production release unauthorized. Human review and explicit release approval are still required.

### U3.7-E — Malay Games

- Expanded EducationTile draft banks:
  - ms→en: 120 → **140** (+20).
  - ms→zh: 120 → **140** (+20).
  - ms→ms: 120 → **136** (+16 native Malay questions).
- Cross-language additions preserve the 80/20 EducationTile-original/Quiz-reuse mix; native Malay additions retain explicit source-pair provenance. Added Q/T/L/B content across difficulty bands.
- Updated the EducationTile inventory README. Across all six directional and three same-language draft packs, the documented inventory is now **1,136 draft questions** (281 Q, 285 T, 285 L, 285 B). This is repository draft inventory, not a Production count.
- Flashcards remain dictionary-backed rather than receiving a separate question-bank migration. The focused Malay Flashcard support/coverage regression passed; no Flashcard content or runtime contract was changed.

## Verification evidence

Exact-head run #48976940578 passed all commands in the focused U3.7 validation workflow, including:

- 25 Node tests covering Malay word-family/Dictionary and Daily Learning/Discovery contracts: 25 passed, 0 failed.
- Existing Malay Quiz bank validator: 120 questions per support language, 240 records total; draft state retained.
- New U3.7 Quiz validator: 144 questions per support language, all 72 mapped lessons covered; passed.
- EducationTile content-validator tests: 14 passed, 0 failed.
- Flashcard Malay support/coverage tests: 19 passed, 0 failed.
- EducationTile structural validators passed for ms→en (140), ms→ms (136) and ms→zh (140); the cross-pack audit also completed successfully.
- No browser, Staging, Production, migration-application, Cloudflare deployment or release verification is claimed by this run.

## Failures found and corrected

The following CI failures were investigated from job logs and corrected before the successful exact-head run:

1. The new Quiz validator initially had malformed newline escaping; its error formatting was corrected and the validator then executed.
2. Quiz draft validation found missing accepted-answer variants and repeated translated distractor labels; accepted answers and English/Chinese distractor text were corrected.
3. EducationTile tests initially asserted the previous 120-question count; the Malay same-language count assertion was updated for the expanded pack.
4. EducationTile validation found missing same-language source-pair provenance and a fill-in-the-letter prompt that exposed its answer; provenance and prompt wording were corrected.
5. The cross-language EducationTile audit found a reused Quiz prompt duplicated an existing EducationTile prompt; distinct source questions were selected for each support-language pack.

These are historical failed checkpoints, not unresolved failures. The latest exact-head run passed.

## Remaining work and gates

- Complete U3.7-F: review all existing navigation prompts and achievements against the final approved Malay inventory. Preserve achievement IDs, earned states, account progress and historical records.
- Complete U3.7-G: risk-based integrated regression, legal/privacy/licensing review, performance review, final application README/What's New preparation, SQL migration history/schema review and rollback plan.
- Review the machine-assisted Malay content with a qualified Malaysian Standard Malay editor/native speaker before any public promotion. CI validates structure and contracts; it does not certify linguistic quality.
- Inspect current Production and Staging migration ledgers and schemas before any migration action. The two Daily Learning migrations remain unapplied.
- Obtain explicit owner approval before any Staging/Production write, preview, main merge or deployment.
- No U3.7 content has been promoted to Production by this checkpoint.

## Recovery point

- Application branch: `u3.7-malay-expansion`.
- Last fully validated application head: `979cf45f4315e0055c16982463464c73c38e6f13`.
- Successful exact-head workflow: [#48976940578](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48976940578).
- Production base remains `main` at `1a2410506423d5ae5c1a0d6d7f07dce107a0c04c`; no application merge occurred.
