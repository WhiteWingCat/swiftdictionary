# U3.6 Phase 0 read-only baseline audit checkpoint

**Date:** 2026-12-10  
**Application baseline:** `main` at `301997e3d8ee9efa7c27f57a975c6e68663d0035`  
**Documentation branch:** `docs/master-development-record`

## Work performed

- Re-read MDR Section 2 standing development rules, the U3.6 plan, the latest scope archive and archive index.
- Inspected current-main English Dictionary/expansion/candidate sources, English Lessons, Daily Learning, Quiz and EducationTile draft packs, Flashcards runtime, language manifest, content loaders, feature loader, Cloudflare Pages build pruning and third-party notices.
- Queried Production Supabase read-only for the English learning-content catalogue, Quiz bank, EducationTile bank and typed-answer alternatives. No INSERT, UPDATE, DELETE, DDL, migration or staging action was performed.
- Confirmed current main commit and source file sizes from the GitHub tree.

## Reconciled results

- Dictionary: 810 baseline + 506 expansion = 1,316 unique headwords, zero duplicates. Baseline has 657 explicit senses across 302 entries; expansion has 766 explicit senses across 506 entries. Both arrays have IPA and at least two examples per record. 508 baseline entries use runtime fallback single-sense adaptation.
- Remaining English Dictionary candidate inventory: 154 (historical 2026-11-24 snapshot; not an approved target).
- Permanent Lessons: 20 total (8 Beginner / 6 Intermediate / 6 Advanced); manifest reports Malay support translations for 17.
- Daily Learning Production catalogue: 28 Topics, 25 Applications, 93 Discovery IDs; Revision is adaptive. Topic/Application difficulty distributions were recorded in the audit report.
- Daily Discovery reconciliation correction: the active English source contains 12 core + 81 additional records = 93 complete payloads; Production's 93 catalogue IDs match the source sequence. `dailyContentFor(language)` is defined in `daily-learning.js`. The earlier 39-record estimate and missing-helper warning were a static parsing/search error and are withdrawn. Browser-level confirmation remains Not Run.
- Quiz Production: 388 approved English questions: 63 en→en, 63 en→ms, 262 en→zh. en→en and en→ms are fill-blank only; en→zh has knowledge, word-definition, Chinese-translation and fill-blank types. Only three typed answer keys per pair currently carry generic accepted alternatives.
- EducationTile Production: 720 approved/review-approved English questions: 240 per pair across en→en, en→ms and en→zh; 60 per Q/T/L/B type per pair, 20 per type/difficulty. Across all English pairs, 600 are original, 108 Quiz reuse and 12 Lesson reuse.
- English Flashcards: dictionary-derived from 1,316 English entries plus 25 curated multiword-expression candidates. English→Malay support has 73 machine-assisted draft glosses; untranslated cards are excluded. Exact mode eligibility counts remain open.
- British/American support: no explicit variety fields or dialect-labelled IPA in Dictionary/Lessons/Quiz/EducationTile/Flashcards schemas. A small spelling-pair spot-check showed inconsistent one-sided/missing pairs.
- Performance: current-main source sizes recorded in the audit. English Dictionary package totals 1,280,579 repository bytes and is loaded through the language content loader; feature scripts are on-demand. Exact-main runtime performance and compressed transfer are Not Run. Cloudflare Pages build removes mock-testing.js and its script reference before publishing.
- Provenance/licensing: English dictionary records lack per-record source/reviewer metadata; no English dictionary corpus licence was identified in the inspected notice/data files. A legacy, unused Daily Discovery backlog contains Cambridge Dictionary references and needs review before reuse. No linguistic/legal certification is claimed.

## Important inconsistencies and gaps

1. Daily Discovery source/catalogue count reconciles to 93; browser-level runtime/quality checks remain Not Run.
2. English Quiz authoring README says 214 questions, while its JSON source and manifest say 229 (199 prior approved + 30 draft-only). Live en→zh count reconciles separately as 199 approved content + 63 typing rows.
3. en→en and en→ms Quiz banks lack knowledge/word-definition variety.
4. Only 17/20 English Lessons have Malay support translations.
5. English→Malay Flashcard translation support is limited to 73 machine-assisted draft glosses.
6. No systematic British/American variant model or answer-fairness metadata exists.
7. Exact-current-main browser and performance baselines remain Not Run.

## Verification and authorization boundary

- Production queries were SELECT-only.
- No app code, content, migrations, database rows, branches, Pages configuration, preview or deployment changed.
- No Phase 1 targets or implementation are approved by this checkpoint.
- Phase 0 remains OPEN pending Flashcard mode eligibility, exact-main browser/performance evidence, variant-pair and provenance review. Daily Discovery source/catalogue reconciliation is complete; browser behaviour remains Not Run.

## Recovery point

- Audit: `docs/UPDATE-3.6.0-PHASE-0-AUDIT.md`
- Plan: `docs/UPDATE-3.6.0-DEVELOPMENT-PLAN.md`
- MDR: `docs/MASTER-DEVELOPMENT-RECORD.md`
- Application baseline: `main` `301997e3d8ee9efa7c27f57a975c6e68663d0035`


## Correction note

A deeper follow-up inspection on 2026-12-10 corrected the earlier Discovery count/helper finding. There are 12 core and 81 additional English Discovery payload records (93 total), matching the 93 Production catalogue IDs. The helper is defined in `daily-learning.js`. The earlier discrepancy was a static audit parsing/search error, not a confirmed application defect. Browser execution remains Not Run.


## Phase 0 closeout — 2026-12-10

Phase 0 is closed for planning. The read-only audit reconciled the current English source inventory and Production activity catalogues sufficiently to begin Phase 1 detailed planning.

### Final baseline

- English Dictionary: 1,316 unique headwords (810 baseline + 506 expansion), no duplicates. Owner target: 2,000+ unique headwords, requiring at least 684 net-new records.
- Permanent Lessons: 20 (8 Beginner / 6 Intermediate / 6 Advanced); Chinese and Malay each have 72 (24/24/24). Owner target: aim for 72 English Lessons, up to 52 additions.
- Daily Learning: 28 Topics, 25 Applications, 93 Discovery. Discovery reconciles to 12 core + 81 additional source payloads, with 93 matching Production catalogue IDs. Owner minimums: 56 Topics, 50 Applications, 186 Discovery. Revision remains adaptive.
- Quiz: 388 approved English questions; en→en 63 and en→ms 63 are fill-blank only; en→zh 262 has broader type coverage.
- EducationTile: 720 approved English questions, 240 per en→en/en→ms/en→zh pair; each pair has 60 Q/T/L/B items and R is runtime random selection.
- Flashcards: 1,316 dictionary records + 25 curated English phrases = 1,341 raw candidates. Source overlays support Malay definitions for 1,316 dictionary + 25 phrases. Reviewed Malay example coverage is 18 dictionary + 25 phrase records = 43; unreviewed examples remain excluded from Malay Sentence Recall. Actual runtime candidate pools can be smaller after duplicate cue/four-distinct-choice filtering.

### British/American English

The current schema is not variant-aware: dictionary records have one IPA field and no UK/US labels; Lessons, Quiz, Flashcards and EducationTile have no consistent variant metadata contract. A focused spelling-pair sample found some existing counterpart gaps (e.g. organize/organise, analyze/analyse, program/programme, favorite/favourite; color/colour and center/centre absent). This is not an exhaustive catalogue audit. Phase 1 must define shared headwords, linked spelling variants, dialect-specific IPA/audio conventions, learner preference/display, and fair answer normalization.

### Provenance and risk

English Dictionary records lack per-record source/licence/reviewer fields; inspected base/expansion files do not identify an external English corpus. Do not infer that this proves legal clearance. Require provenance and review metadata for new content. The inactive Cambridge-linked Discovery backlog is not part of the active 93 items and must not be reactivated without review. AI-assisted material is not native-speaker certified. Privacy/legal certification is outside this read-only Phase 0 audit.

### Verification disposition

- Source inventory, Production catalogue counts, Daily Discovery source/catalogue reconciliation, Flashcards source-support reconciliation and variant-schema gap assessment: **Passed**.
- Daily Learning browser runtime, Flashcards runtime pool/distractor viability, exact-main browser regression and compressed transfer/performance metrics: **Not Run**; no browser/Playwright execution tool was available in this audit session. These must be included in Phase 6 and run earlier if a browser runner becomes available.
- Native-speaker and legal certification: **Not Run**.
- Production writes/migrations and Staging/deployment: **Not Applicable**; none were performed.

### Phase 1 boundary

Phase 1 may now prepare the detailed curriculum, data contracts, translation-pair matrix, UK/US handling, provenance/review model, per-area targets, performance budgets, QA and acceptance plan. Owner targets are planning constraints only. No implementation, content import, schema/database change, Staging, Production or deployment is authorized until the Phase 1 proposal is explicitly approved.
