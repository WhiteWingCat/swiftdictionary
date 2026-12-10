# U3.6 Phase 0 — English content, runtime and feasibility audit

**Audit date:** 2026-12-10  
**Status:** Substantial read-only inventory completed; Phase 0 remains OPEN pending focused runtime and content-source reconciliation  
**Application baseline:** `main` at `301997e3d8ee9efa7c27f57a975c6e68663d0035`  
**Database evidence:** read-only Production queries; no writes or migrations  
**Scope:** English Dictionary, permanent Lessons, Daily Learning, Quiz, Flashcards/Recall, EducationTile, British/American representation, provenance/licensing and performance architecture

## 1. Executive findings

The current English Dictionary contains **1,316 unique headwords** (810 baseline + 506 expansion records). English permanent Lessons total **20**. Production's English Daily Learning catalogue lists 28 Topics, 25 Applications and 93 Discovery IDs; Revision is adaptive. Production has **388 approved English Quiz questions** across en→en, en→ms and en→zh, and **720 approved EducationTile questions** across the same three pairs.

The largest strategic gap is not simply a low raw word count. The existing content model has no explicit British/American variant metadata, dialect-labelled IPA, or variant selection preference. Several English learning banks are also uneven across translation pairs. Daily Learning Discovery has a source-to-catalogue discrepancy that needs targeted investigation before its 93-item catalogue count can be treated as 93 usable runtime records.

No application code, branch, content, database, Staging environment, hosting configuration or Production deployment was changed.

## 2. Evidence and reconciled inventory

### 2.1 English Dictionary and vocabulary

| Measure | Current source evidence |
|---|---:|
| Baseline English headwords | 810 |
| U2.9 expansion headwords | 506 |
| Combined unique headwords | **1,316** |
| Duplicate headwords across those source arrays | 0 |
| Baseline entries with explicit sense arrays | 302 |
| Baseline explicit senses | 657 |
| Baseline entries without explicit sense arrays | 508 |
| Expansion entries with explicit sense arrays | 506 |
| Expansion explicit senses | 766 |
| Total explicit senses in source | 1,423 |
| Baseline examples | 1,637 |
| Expansion examples | 1,014 |
| Records missing IPA in either source array | 0 |
| Records with fewer than two examples in either source array | 0 |

The baseline's 508 entries without an explicit sense array are adapted at runtime to a single fallback sense; they are not 508 missing definitions. The 506 expansion entries have explicit sense arrays. The baseline category metadata covers all 810 baseline words; expansion entries carry categories in their records. The source records have no CEFR/difficulty field and no explicit `variant`, `british`, `american`, `uk`, `us` or dialect-specific pronunciation fields. Each entry has one `phonetic` string.

A non-exhaustive spot-check found inconsistent standalone spelling coverage: `organize`, `analyze` and `program` exist without their corresponding `organise`, `analyse` and `programme` headwords; `favourite` exists without `favorite`; and neither `color/colour` nor `center/centre` appeared as headword pairs. This is not a whole-catalogue pair audit, but it confirms that the current schema/content does not yet provide systematic UK/US parity.

The historical candidate inventory has 660 candidates, 185 duplicate rejections, 506 authored records and 154 remaining candidates (snapshot dated 2026-11-24). The 154 are an editorial shortlist, not an approved U3.6 target.

### 2.2 Permanent Lessons

- Production catalogue and source manifest: **20 English Lessons**.
- Level distribution: **8 Beginner / 6 Intermediate / 6 Advanced**.
- The base file contains 17 lesson records; the U2.9 expansion contributes three.
- The English manifest records Malay support translations for **17 of 20** lessons; practice prompts are marked source-language-pending. This is a real translation-coverage gap to include in Phase 1.
- Lesson records have no explicit British/American variant field. Existing lessons should be audited for examples, spelling and usage before any duplicate curriculum is proposed.

### 2.3 Daily Learning

Read-only Production `private.learning_content_catalog` counts:

| English activity | Active catalogue IDs | Notes |
|---|---:|---|
| Daily Topic | 28 | Beginner 10 / Intermediate 12 / Advanced 6 |
| Daily Application | 25 | Beginner 9 / Intermediate 12 / Advanced 4 |
| Daily Discovery | 93 | Catalogue IDs only; not proof of 93 complete runtime payloads |
| Daily Revision | Adaptive | No fixed content catalogue; selected from learner activity/revision evidence |

The 28 Topic and 25 Application IDs reconcile with the English arrays in `daily-learning.js`. However, the English `dailyDiscoveryVocabulary` array currently contains **39 explicit word payload records**, while the same file declares `DAILY_DISCOVERY_SCHEDULE_POOL_SIZE = 93` and the Production catalogue lists 93 Discovery IDs. The database catalogue is an ID/topic allowlist and stores no answer-level content, so its 93 rows cannot independently prove that 93 complete payloads exist.

The Daily Learning module's pool helpers call `dailyContentFor(...)`; no definition was found in the module or the inspected shell, feature-loader, content-loader, content-package or language helper files. The module also contains a legacy Discovery backlog array that is not referenced elsewhere in the file. This is a **static runtime-wiring/content-reconciliation risk**, not yet a browser-confirmed defect. A focused exact-head browser test and source-to-catalogue reconciliation are required before relying on the 93 count.

### 2.4 Quiz

Production's private Quiz bank contains **388 approved English questions**:

| Translation selection | Total | Composition |
|---|---:|---|
| English → English | 63 | 63 fill-blank; 23 Beginner / 20 Intermediate / 20 Advanced |
| English → Malay | 63 | 63 fill-blank; 23 Beginner / 20 Intermediate / 20 Advanced |
| English → Chinese | 262 | 114 knowledge, 70 Chinese-translation, 63 fill-blank, 15 word-definition |
| **Total** | **388** | |

English→Chinese difficulty totals are 79 Beginner / 82 Intermediate / 101 Advanced. English→English and English→Malay currently have only fill-blank question types in Production; knowledge and word-definition coverage is concentrated in English→Chinese. This is the clearest Quiz expansion/balance gap.

The authoring JSON `content/quiz/questions.en-zh.draft.json` contains 229 questions (144 knowledge + 15 word-definition + 70 Chinese-translation); its manifest also says 229, with 199 previously approved and 30 draft-only. The README still says 214 (129 + 15 + 70), so its count is stale and should be corrected when U3.6 implementation documentation is authorized. The live 262 en→zh rows reconcile as the 199-question approved subset plus 63 English typing/fill-blank rows.

The typed-answer-key table has 63 English keys per translation selection. Only three keys per pair currently contain accepted alternatives (3 strings for en→en, 3 for en→ms, 6 for en→zh). These generic alternatives are not labelled as UK/US spellings. The Quiz bank schema has no explicit English-variant field; accepted alternatives provide a possible mechanism but do not establish variant fairness.

### 2.5 Games — Flashcards/Recall and EducationTile

**Flashcards / Recall**
- English cards are generated from the selected English Dictionary package plus **25 curated multiword-expression candidates**; there is no separate English flashcard-bank file.
- The candidate pool is dictionary-derived (1,316 English entries) plus those phrase candidates. This is not a claim that every card is eligible for every Recall mode.
- The English→Malay support-gloss source contains **73 translated headwords** and is marked machine-assisted draft; untranslated cards are excluded. This is a substantial translation-coverage limitation.
- English card records have no explicit UK/US variant metadata. Mode-by-mode eligible counts, especially Malay Translation and Sentence Recall, still need a focused audit.

**EducationTile**
- Production contains **720 approved and review-approved English questions**: 240 each for en→en, en→ms and en→zh.
- Each pair has 60 Q, 60 T, 60 L and 60 B questions; each concrete type has 20 per difficulty level. R is a runtime random resolver, not a separate bank.
- Across all English pairs, 600 are original EducationTile questions, 108 reuse Quiz questions and 12 reuse Lessons content (16.7% total reuse). Reuse is recorded in `source_kind`.
- The three checked-in English draft packs contain 120 questions each (360 total), with 30 per type and 40 per level per pair. They are draft authoring files and must not be confused with the 720 approved Production rows.
- The Production schema has accepted-answer fields but no explicit British/American variant field. Variant-aware answer acceptance and question wording therefore remain editorial/QA requirements.

## 3. British and American English support assessment

Current implementation is **not yet a systematic dual-variety model**:

- Dictionary records carry one IPA field and no variety metadata.
- Lesson records do not identify UK/US spelling, usage or pronunciation.
- Quiz content has no variant field; only a small number of typed answers have generic alternatives.
- EducationTile records have accepted-answer arrays but no variety field.
- Flashcards derive from dictionary entries and do not carry a variety label.
- The English language manifest uses the general locale `en`; no learner-level English variety preference is defined in the inspected user-preference schema.

The Phase 1 design must distinguish genuinely shared English from variant-specific spelling, vocabulary, pronunciation, grammar and usage. It should not create duplicate headwords or duplicate all activities. Variant selection/display, default behaviour, IPA convention, audio feasibility and answer-normalisation rules remain owner decisions.

## 4. Runtime architecture and performance baseline

### Source sizes on current `main`

| Asset | Repository bytes |
|---|---:|
| `index.html` | 434,495 |
| English base Dictionary | 765,645 |
| English Dictionary expansion | 488,826 |
| English baseline categories | 26,108 |
| English Dictionary package total | **1,280,579** |
| English Lessons source | 105,204 |
| English Lessons expansion source | 22,038 |
| Daily Learning runtime | 217,980 |
| Flashcards runtime | 155,736 |
| Games runtime | 118,443 |
| Quiz runtime | 55,204 |
| Lessons runtime | 52,010 |

These are repository source-file sizes, not compressed network transfer measurements. The English Dictionary files are loaded through the language content loader when the English Dictionary package is requested. Daily Learning, Lessons, Quiz and Flashcards/Games scripts are feature-loaded on demand. Quiz and EducationTile question banks are served from private server-side tables rather than downloaded as public answer-key JSON files. This architecture should be preserved.

The Cloudflare Pages build removes `mock-testing.js` and its HTML script tag before publishing; its presence in the source tree does not mean it is shipped to Production.

**Performance status**
- Static source-size inventory: **Passed**.
- Lazy-loading architecture inspection: **Passed** (source-level only).
- Exact-current-main cold/warm browser performance, compressed transfer, request waterfall, CPU/long-task, heap and mobile constrained-network measurements: **Not Run**.
- Prior U3.5 synthetic metrics are historical and were measured on an earlier candidate; they are not presented as exact-current-main U3.6 baseline measurements.
- Real-user/Cloudflare-network performance: **Not Run**.

A focused exact-main performance run is still needed before Phase 0 can close. Do not infer runtime performance from source sizes.

## 5. Content provenance, licensing and editorial risk

- The baseline Dictionary file says its records were preserved from U2.9.1; expansion batches are labelled original SwiftDictionary content. The dictionary records themselves do not include per-record source, licence, reviewer or provenance fields.
- The English Dictionary and English expansion do not identify an external corpus or third-party dictionary licence in the inspected English data files. The general third-party notice file does not list an English dictionary corpus.
- The legacy Daily Discovery backlog includes references/URLs to Cambridge Dictionary grammar pages. It is not part of the active 93-record `dailyDiscoveryVocabulary` array and should not be reactivated or republished without a source/use/licensing review.
- The Quiz README says bilingual accuracy review remains required for the authoring pack. Production approval flags and EducationTile review statuses are workflow states; they do not independently certify native-speaker accuracy.
- AI-assisted content and translations still require clearly recorded editorial review. No independent linguistic or legal certification is claimed.
- Malaysia PDPA, international privacy/cross-border processing, age obligations and content licensing remain mandatory planning checks. Phase 0 introduced no new personal-data collection or processing.

## 6. Gap register and priority

| Priority | Area | Finding | Phase 0 disposition |
|---|---|---|---|
| Medium | Daily Discovery | Source/catalogue count reconciles to 93 (12 core + 81 additional); browser behaviour and quality remain unverified | Exact-main runtime and quality checks required |
| High | British/American model | No explicit variant metadata or dialect-labelled IPA across Dictionary/Lessons/Quiz/Games | Define data contract and answer fairness in Phase 1 |
| High | Quiz | en→en and en→ms have only fill-blank questions; en→zh carries most question variety | Propose balanced per-pair targets in Phase 1 |
| High | Flashcards | Only 73 machine-assisted English→Malay support glosses; mode eligibility not fully audited | Audit mode counts and editorial status |
| Medium | Lessons | Only 17/20 English Lessons have Malay support translations | Decide whether to complete support translations |
| Medium | Dictionary | 508 baseline entries use fallback single-sense adaptation; 154 candidate words remain unauthored; no CEFR field | Audit demand, coverage and level tagging before setting targets |
| Medium | Documentation | Quiz authoring README says 214 while source pack/manifest say 229 | Correct during approved implementation/docs phase |
| Medium | Provenance | No per-record source/reviewer metadata for English Dictionary; legacy Cambridge links in unused backlog | Define provenance/licensing policy before new content |
| Medium | Performance | Exact-main runtime baseline not measured; source packages are sizeable but lazy-loaded | Run like-for-like synthetic benchmark before/after implementation |
| Open | Variant UI/audio | Default, learner selection, IPA and audio policy not decided | Owner decision in Phase 1 |

## 7. Regression and verification status

| Check | Status | Evidence/scope |
|---|---|---|
| Main source baseline | **Passed** | Current `main` head `301997e`; source files and manifests inspected |
| Dictionary uniqueness/shape | **Passed** | Parsed 810 baseline + 506 expansion records; 1,316 unique headwords |
| Dictionary semantic/native review | **Not Run** | Structural checks do not certify definitions or translations |
| Production Quiz counts | **Passed** | Read-only grouped query of private English question bank |
| Production EducationTile counts | **Passed** | Read-only grouped query of private English question bank |
| Production Daily catalogue counts | **Passed** | Read-only grouped query of private content catalogue |
| Daily Discovery runtime behaviour | **Not Run** | Source/catalogue reconciliation passed; no browser execution |
| UK/US answer fairness | **Not Run** | No systematic variant data contract exists |
| Exact-main browser regression | **Not Run** | Phase 0 remained source/data audit only |
| Exact-main performance benchmark | **Not Run** | Source sizes recorded; no exact-head browser metrics |
| Production DB changes | **Not Applicable** | Read-only SELECT queries only; no writes or migrations |
| Staging preview/deployment | **Not Applicable** | Not authorized or needed for Phase 0 |

## 8. Recommended next work before Phase 1

1. Run a focused exact-main Daily Learning browser test to verify that the reconciled 93-item English Discovery pool loads, rotates and displays correctly. Source/catalogue reconciliation is complete; do not treat the earlier 39-vs-93 estimate as a defect.
2. Complete Flashcards mode eligibility counts for en→en, en→zh and en→ms; distinguish dictionary cards, phrase cards, translation coverage and sentence coverage.
3. Run a focused current-main English browser/performance baseline (Dictionary cold load, Lessons, Daily Learning, Quiz session start, Flashcards/Games) and record compressed transfer/resource timings separately from repository bytes.
4. Complete a whole-catalogue UK/US spelling-pair and pronunciation spot-check, then prepare a proposed shared-vocabulary/variant metadata model. Do not infer dialect from an unlabeled IPA string.
5. Audit English lesson translation completeness and Quiz authoring documentation/source provenance.
6. Prepare evidence-based targets for Dictionary, Lessons, Daily Learning, Quiz and Games only after the above findings are reconciled.

**Phase 0 remains OPEN.** No numerical U3.6 expansion target or Phase 1 implementation contract is approved by this audit.
