# U3.6 Phase 0 — English content, runtime and feasibility audit

**Audit date:** 2026-12-10  
**Status:** Phase 0 CLOSED for planning; browser/runtime and live-performance checks remain explicitly Not Run and are carried as Phase 1/6 verification gates  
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

The 28 Topic and 25 Application IDs reconcile with the English arrays in `daily-learning.js`. The active English `dailyDiscoveryVocabulary` is assembled from **12 core object records + 81 additional-word tuples = 93 complete runtime payload records**. The `dailyContentFor(language)` helper is defined in `daily-learning.js` and resolves the language package/feature payload. The read-only Production catalogue contains 93 English Discovery IDs matching the source sequence. The earlier 39-record estimate and missing-helper finding were a static audit parsing/search error and are withdrawn. Browser-level execution and content-quality/repetition checks remain Not Run. A separate legacy backlog is unused and contains external source references; it is not part of the active 93-item payload.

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
- English Recall derives **1,316 dictionary entries + 25 curated phrases = 1,341 raw card candidates**. Source-level eligibility is 1,341 for English word/definition/sentence modes with English cues, and 1,341 for English/Chinese/Malay translation cues where the corresponding support text exists. For Malay, all 1,316 dictionary entries and 25 phrases have a machine-assisted Malay definition; however, only **18 dictionary examples + 25 phrase examples = 43** carry reviewed Malay example metadata and qualify for Malay Sentence Recall. These are raw content-support counts, not guarantees that every candidate survives runtime distinct-distractor/duplicate-cue filtering. Machine-assisted text remains pending independent linguistic review.
- English card records have no explicit UK/US variant metadata. Runtime pool-level candidate counts after distractor uniqueness filtering and interactive browser behaviour remain Not Run; the content-support inventory is reconciled at source level.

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

A focused exact-main performance run was not available in this audit environment. Do not infer runtime performance from source sizes; carry the exact-main cold/warm and constrained-mobile benchmark into Phase 6 (before/after comparison) and use a pre-implementation smoke run if a browser runner becomes available during Phase 1.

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
| High | Flashcards | 1,341 English card candidates; Malay definitions cover 1,316 dictionary entries + 25 phrases, but only 43 reviewed Malay sentence examples | Preserve reviewed-example gate; Phase 1 can plan translation/recall expansion; runtime pool uniqueness remains a browser/logic verification item |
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

## 8. Phase 0 exit disposition and Phase 1 handoff

Phase 0 is **CLOSED for planning purposes**. The source and Production inventory is sufficiently reconciled to prepare the detailed Phase 1 curriculum, data contracts, content targets and acceptance criteria. The remaining Not Run items are explicitly carried forward; they are not silently treated as passed:

1. Daily Learning browser execution for Topic/Application/Discovery rotation and completion persistence: **Not Run**. The 93 Discovery source payloads and Production IDs reconcile; the earlier 39-vs-93 discrepancy is withdrawn.
2. Flashcards runtime pool construction, distinct distractor viability and browser behaviour: **Not Run**. Source-level content-support inventory is reconciled: 1,341 English card candidates (1,316 dictionary + 25 phrases); all 1,341 have English examples and Chinese glosses; 1,316 dictionary + 25 phrase records have Malay definitions; 18 dictionary + 25 phrase examples (43 total) are marked reviewed for Malay Sentence Recall. The runtime requires four distinct answer choices and filters duplicate cues, so actual selectable pool sizes must be measured in automated/browser tests. Never relax the reviewed Malay sentence gate to inflate counts.
3. Exact-main browser regression and performance baseline (compressed transfer, request waterfall, CPU/long tasks, heap and mobile network): **Not Run** because no browser/Playwright execution capability was available in this audit session. Repository source sizes and lazy-loading boundaries are recorded separately; they are not substitutes for runtime measurements. Add these checks to Phase 6 and perform an earlier smoke run if the approved Phase 1/2 environment provides a runner.
4. UK/US review: source-level schema and a focused spelling-pair sample confirm no systematic variant model. One IPA field per dictionary record and no explicit variant fields across lessons/Quiz/Games are verified. The sample found existing pairs for practice/practise, but missing counterpart headwords for several common pairs (organize/organise, analyze/analyse, program/programme, favorite/favourite) and neither color/colour nor center/centre. This is a targeted sample, not a claim of exhaustive pair enumeration; Phase 1 must define the systematic variant inventory and linked-variant contract.
5. Provenance: English Dictionary records do not carry per-record source/licence/reviewer fields; the inspected baseline/expansion files do not identify an external English corpus. Treat current English records as legacy owner-maintained content pending source-history confirmation, not as independently licensed or legally certified. New content must carry source/provenance, AI-assistance and review-status metadata. The inactive Cambridge-linked Discovery backlog must not be reactivated without review.
6. Lesson/Quiz documentation gaps remain visible: 17/20 English Lessons have Malay support translations; English→English and English→Malay Quiz pairs have only fill-blank question types; Quiz authoring README count is stale (214 vs source/manifest 229). Correct these only in the authorized implementation/documentation phase.

**Phase 0 exit checks:** source inventory — Passed; Production catalogue/Quiz/EducationTile count reconciliation — Passed; Daily Discovery source/catalogue reconciliation — Passed; Flashcards source-level content-support reconciliation — Passed; dual-variety schema gap assessment — Passed; provenance/licensing risk register — Passed; exact-main browser and performance execution — Not Run; semantic/native-speaker/legal certification — Not Run / out of Phase 0 capability.

**Phase 1 may begin with detailed planning only.** Owner-approved planning targets remain: 2,000+ unique English headwords (+684 minimum from 1,316); aim for 72 permanent Lessons (24 per level; +52 from 20); Daily Topics 56+, Applications 50+, Discovery 186+; Quiz and Games scale by quality and sustainable coverage rather than fixed quotas. British and American English are first-class variants and shared headwords count once. These targets do not authorize implementation, content imports, database writes/migrations, Staging, Production changes or deployment. Phase 1 must produce a complete proposal and return for explicit owner approval before Phase 2 or any implementation.

