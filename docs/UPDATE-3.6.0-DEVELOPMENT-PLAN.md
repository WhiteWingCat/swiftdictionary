## 2026-12-12 — Phase 8 Production migrations applied; release validation in progress

See [Production migration and release preparation archive](conversation-archive/2026-12-12-u3-6-phase8-production-migration-release-preparation.md).

- Owner approved merge and required Production Supabase migration before merge completion.
- Applied Production migrations `u36_english_catalog_production` and `u36_multilingual_discovery_rotation` in sequence. Both returned success and were confirmed in Production migration history.
- Read-only Production verification: English 72 permanent Lessons / 56 Daily Topics / 50 Daily Applications / 186 Discovery; Chinese and Malay Discovery remain 93 each, with unique contiguous rotation slots.
- Preserved live approved content: Quiz counts unchanged; EducationTile remains 240 approved questions for each of nine language pairs (2,160 total); no U3.6 Quiz, Flashcard or EducationTile draft packs were imported.
- README and What's New manifest were updated for 3.6.0. Release-note data/script cache versions and Pages rewrite were aligned.
- Corrected stale release-version assertions in legacy tests and the old Flashcards viability assertion. The U2.9 QA and Cloudflare guard reruns exposed further stale legacy assertions; see archive.
- Application PR #50 remains draft pending exact-head regression reruns. Latest app head at checkpoint: `02547ac4fd2932347fc7994415d6e9aa94f2f47a`. Do not merge until the required exact-head checks pass and the PR is marked ready.
- Independent language-accuracy/native-speaker review remains deferred until after Production release as directed. No certification is claimed.

**Phase 7 Staging bug-acceptance checkpoint — 2026-12-12 (IN PROGRESS):** Owner directs that this phase is for bug checking only; independent English/Chinese/Malay language-accuracy review is deferred until after the update is live on Production `main`. Do not perform or claim editorial/native-speaker review in Phase 7. Continue functional course/translation selector refresh and stale-text checks under standing rule 11. Staging Supabase project `ivatvkfrtifgfheeaelj` is healthy; branch preview target is https://u3-6-phase6-games-expansion.swiftdictionary.pages.dev. Non-main Cloudflare Pages builds are pinned to Staging by `supabase-config.js` and `build.sh`. Read-only Staging checks confirm English catalog 72 lessons / 56 topics / 50 applications / 186 Discovery; 186 unique Discovery rotation slots; and 720 EducationTile preview rows (60 per Q/T/L/B type for en→en/ms/zh). Existing approved Quiz inventory is en→en 63 fill-blank, en→ms 63 fill-blank and en→zh 262 mixed-type. New U3.6 Quiz (128 en→en + 134 en→ms) and 36 Flashcard phrase records remain draft-only and are not runtime-loaded. The two already-applied U3.6 Staging migration versions are reconciled with repository filenames `20261212034002` and `20261212034318`; Production has neither version. Exact-head U3.6 Quiz draft structural validation [#48956934923](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48956934923) passed. Dictionary detail [#48956072143](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48956072143) and Games content [#48955969131](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48955969131) passed on their recorded heads. The first migration CI attempt exposed outdated filename references; corrected in feature branch head `c3adf8662d820b0bbb349ce57e31a5a3cb895bab`; replacement local Auth/RPC CI [#48957008244](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48957008244) was still running at checkpoint. No connected Staging write, Production change, PR, merge or deployment was performed in this session. Owner browser bug review is pending. Detailed record: [Phase 7 Staging bug-focused acceptance](conversation-archive/2026-12-12-u3-6-phase7-staging-bug-acceptance.md).

**Phase 6.5 exit checkpoint — 2026-12-12:** Final evidence-led English Dictionary polish is complete on application head `02930da912ddf32a2727450b70ff54968e6818aa`. The final pass corrected irregular/plural-only noun forms (algae, quanta, axis and x/y-axis compounds; social media excluded as uncountable), removed inflectional `misunderstood` from Word Family while retaining Word Forms coverage, and clarified/localized the resolution and stranger derivation labels. Exact-head focused validation [#48956072143](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48956072143) passed syntax checks, 7/7 Node tests and 5/5 Chromium tests. Phase 6.5 exit gate is met. Residual risk: AI-assisted English/Chinese/Malay language content remains pending independent editorial/native-speaker review; this is recorded for Phase 7 acceptance, not represented as certified. Phase 7 Staging acceptance and Phase 8 release readiness remain not started. No connected Supabase operation/migration, PR, main merge or Production deployment. See [Phase 6.5 morphology polish archive](conversation-archive/2026-12-12-u3-6-phase6-5-noun-morphology-polish.md).

**Latest Phase 6.5 polishing checkpoint — 2026-12-12:** Focused English Dictionary Word Forms polish adds a localized explanation of the `-ing` present-participle/gerund function (and clarifies that it does not independently express future time) in English, Simplified Chinese and Malaysian Malay; localizes the Malay Past participle label; and adds a focused detail-only Node/Chromium workflow. Exact-head focused validation [#48950169424](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950169424) passed at `d4f4d5aa9c8c5306f2bf767550bca3880e2018b8`. Polishing continues; Phase 7 Staging acceptance and Phase 8 release gates are not yet entered. No PR, Staging preview, connected Supabase operation/migration, main merge or Production deployment. See [Phase 6.5 polish archive](conversation-archive/2026-12-12-u3-6-phase6-5-word-forms-polish.md).

**Latest Phase 6.5 polishing checkpoint — 2026-12-12:** English Dictionary Word Forms now explain the `-ing` present-participle/gerund function in English, Simplified Chinese and Malaysian Malay (and clarify that `-ing` alone does not express future time); Malay “Past participle” is localized as `Partisipel lampau`. Word Family morpheme terms such as prefix/suffix/compound/derivation/root and spelling-change notes now follow the selected Chinese or Malay support language while preserving English affix notation. Exact-head focused validation [#48950410869](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950410869) passed at `1d55cea16b955d23094bc8ccaacc3408c5b86746`. Polishing continues; Phase 7 Staging acceptance and Phase 8 release gates are not yet entered. No PR, Staging preview, connected Supabase operation/migration, main merge or Production deployment. See [Word Forms polish archive](conversation-archive/2026-12-12-u3-6-phase6-5-word-forms-polish.md) and [Word Family localization archive](conversation-archive/2026-12-12-u3-6-phase6-5-word-family-morpheme-localization.md).

**Latest Phase 2 checkpoint — 2026-12-11:** The English Dictionary now contains **2,270 unique headwords** (810 baseline + 506 legacy expansion + 954 U3.6 additions). Final tranche 15 added 148 unique entries with Simplified Chinese and Malaysian Standard Malay drafts. GitHub Actions run #162 (workflow run ID 48733662259) passed both validators, 11/11 Node tests and 6/6 Chromium browser tests at feature head `16339bb7025f559b2e393a475e4fb15673ba4eb5`. Content remains AI-assisted draft pending independent language review. No PR, Staging preview, Supabase operation/migration, Production change, main merge or deployment was performed. Retained-catalogue example-translation backlog, British/American variety audit and remaining U3.6 learning-content work remain open. See [final tranche 15 implementation archive](conversation-archive/2026-12-11-u3-6-phase2-tranche-15-final-implementation.md).

**Planning opened:** 2026-12-10  
**Status:** Phase 1 approved; English Dictionary contains 2,414 searchable headwords; Word Family catalogue at 258 families / 699 distinct members; Phase 6 integration and Phase 6.5 polish complete; Phase 7 Staging bug acceptance in progress; Phase 8 release readiness not started  
**Documentation branch:** `docs/master-development-record`  
**Application baseline:** current Production `main` after U3.5 release commit `301997e3d8ee9efa7c27f57a975c6e68663d0035`

## 1. Owner-approved roadmap position

The owner has approved the sequence:

- U3.5 — Chinese Expansion (**complete and released**)
- **U3.6 — English Expansion** (current planning focus)
- U3.7 — Malay Expansion
- U3.8 — Subscriptions
- U3.9 — Japanese preparation and performance
- U4.0 — Japanese Expansion

U3.6's approved purpose is to expand English dictionary content, vocabulary, permanent Lessons, Daily Learning activities, Quiz and Games (including existing Flashcards/Recall and EducationTile experiences where Phase 0 demonstrates a content need), and overall content quality. The English language experience must support both British English and American English.

The high-level direction and the detailed Phase 1 requirements, targets, curriculum structure, language-pair coverage, variant-selection recommendation, feature deliverables and phase acceptance criteria were explicitly approved by the owner on 2026-12-10. Follow the approved requirements document; do not change approved targets without a new owner decision.

## 2. Planning principles and hard constraints

Apply MDR Section 2 in full. In particular:

- Keep dictionary word-grid search free and unlimited; do not place dictionary lookup behind subscription allowances.
- Preserve Google sign-in, sign-out, account switching, account-isolated saved words, cross-device synchronisation, language preferences, Dictionary search and stroke-order functionality.
- Treat English as an independently authored learning curriculum. Do not make English the master curriculum for other languages.
- Verify every course/translation pair, including same-language pairs, and refresh all dependent content immediately when either selector changes.
- Keep language and feature datasets independently packaged and lazy-loaded. Do not increase the initial `index.html` shell with large English content or feature code.
- Prefer free/current infrastructure and avoid new recurring paid services without explicit approval. Do not assume paid Supabase branches/backups are available.
- Use website-built prompts/dropdowns, preserve the established UI language, and verify desktop/mobile and reduced-motion behaviour for changed UI.
- Include Malaysia-specific and international legal/privacy, age, cross-border processing, consumer/payment (where relevant), copyright and content-licensing risk review. This is not legal certification.
- No Production database, Auth, hosting or deployment changes without explicit owner approval. Assess whether migrations are required; do not create them speculatively.
- Use one focused temporary application branch from current `main` per active task. Keep documentation and archives on this docs branch only.
- Use risk-based regression. Report exact test scope and distinguish Passed, Failed, Blocked, Not Applicable and Not Run.

## 3. Approved English variant and activity scope

### British and American English

- Support both variants as first-class English variants; neither is to be silently treated as the only correct English standard.
- Preserve shared vocabulary once where meaning and usage are genuinely shared. Represent spelling, pronunciation, vocabulary, grammar/usage notes and examples as variant-specific metadata or linked variants where they differ.
- Label variant-specific spellings and usage clearly (e.g. colour/color); do not create duplicate headwords solely to represent spelling variants when a linked variant record is more appropriate.
- Pronunciation data must identify its variety (e.g. UK/US IPA and audio where available). Never infer or fabricate pronunciation/audio. Define a consistent IPA convention and validate it in Phase 1.
- Examples, definitions, collocations, phrasal verbs and assessments must not mark a valid variant as incorrect merely because the other variant is used. Where an assessment targets one variant, state or infer that context explicitly and make distractors fair.
- Decide in Phase 1 whether learners choose a preferred variant, see both by default, or can switch per course; audit existing course/translation selectors and avoid confusing variant choice with translation language.
- Support mixed/global English only where the item is genuinely shared or explicitly labelled; do not blur regional differences.

### Learning activity expansion

U3.6 includes content expansion and quality review for:

- Daily Learning: Daily Topics, Daily Applications, Daily Discovery and Revision where the current product supports it. Audit content volume, topic breadth, repeat frequency, level balance, variant suitability, translations and daily assignment/persistence behaviour.
- Quiz: audit question volume and quality by supported English course/translation pair, question type, level/difficulty, answer key, distractors and variant compatibility. Expand only where gaps are evidenced.
- Games: audit Flashcards/Recall and EducationTile (Q/T/L/B/R) coverage, repetition, level/difficulty, variant compatibility and source reuse. Expand only where useful; preserve gameplay and allowance contracts.

The exact number of new items and per-variant/per-pair distribution remain Phase 1 decisions, based on Phase 0 counts, duplicate analysis and learner value. Do not mechanically double shared content to create separate UK and US copies.

## 4. Existing English content — preliminary read-only inventory

The following figures are from the current `main` source files inspected on 2026-12-10. They are inventory clues, **not yet a U3.6-approved baseline or release target**.

### Dictionary and vocabulary

- The archived U2.9 English baseline QA report records **810 unique baseline headwords**, no duplicate headwords, and no entries with fewer than two examples.
- That audit also records 508 entries without an explicit sense array, 302 with explicit senses (657 total explicit senses), 38 missing optional breakdown/related fields, and no category assignments across the baseline at the time of that audit.
- Seven existing editorial expansion batches contain **506 records** in total (20 + 20 + 21 + 19 + 20 + 177 + 229). The generated runtime file `data/english-expansion.js` is 488,826 source bytes and identifies those batches as its source of truth.
- The internal candidate inventory records 660 candidates, 185 existing duplicates rejected, 506 authored and 154 still marked candidate as of 2026-11-24.
- The existing candidate rules require reviewed definitions, part of speech, pronunciation, Simplified Chinese sense translation and examples; reject inflectional variants better represented under a lemma; prefer useful common vocabulary and reject weak entries rather than padding a target.
- Existing source files include English baseline category data, sense/example correction patches and the seven expansion batch JSON files. Their current integration, editorial status, field completeness, provenance and runtime use must be revalidated against current `main` before U3.6 scope is fixed.

### Lessons and learning content

- `data/english-lessons-expansion.js` is present (22,038 source bytes) and identifies itself as a U2.9 curriculum-led English permanent-lesson expansion.
- The current number and level distribution of active English permanent Lessons, practice questions, Daily Topics, Applications, Discovery and other learning materials have **not yet been independently reconciled** against the live runtime and Production content catalogue.
- No current English Quiz, Flashcard or EducationTile content totals are asserted by this preliminary inventory. These require separate source/runtime/Production reconciliation.

### Important interpretation

The 810 baseline and 506 expansion-batch figures come from the U2.9 audit and source inventory. Do not simply add them and announce a current live count. First establish duplicate handling, source-to-runtime mapping, active/approved state, production availability, and whether all expansion records are currently searchable/rendered.

## 5. Phase structure

### Phase 0 — Baseline, gap and feasibility audit (STARTED)

Read-only inspection of current Production `main`, content sources, runtime loaders, tests and (where available) aggregate Production/Staging catalogue metadata.

Audit:

1. English Dictionary headwords, lemmas, parts of speech, senses, IPA/pronunciation conventions, examples, categories, related terms, usage notes, source provenance and duplicate/variant handling.
2. Current U2.9 expansion batches, candidate backlog, baseline correction patches and generated runtime data; reconcile source, build artifact, actual runtime and searchable counts.
3. English permanent Lessons by level, curriculum sequence, objectives, explanation/example/practice quality, translation support, British/American suitability and progress compatibility.
4. Daily Learning coverage (Topics, Applications, Discovery and Revision where applicable), assignment persistence and allowances; identify meaningful content gaps and repeat/rotation patterns.
5. English Quiz content by type/difficulty, English variant and selected translation language; confirm answer-key privacy, RPC/session behaviour, variant-fair evaluation and same-language handling.
6. Flashcards/Recall mode coverage and eligibility; EducationTile Q/T/L/B/R coverage, difficulty balance, source reuse, variant correctness and no-repeat behaviour.
7. Translation matrix for English learning with English, Simplified Chinese and Malaysian Malay support, including English–English same-language behaviour. Confirm actual supported pairs rather than assuming availability. Keep English variant (UK/US) distinct from translation language.
8. Content source licensing, attribution, provenance and editorial status; distinguish owner-approved AI-assisted live-review content from independently human-reviewed content.
9. Existing feature/data contracts, lazy-loading boundaries, package sizes, HTML/JS/CSS/data transfer, current test coverage and regression dependencies.
10. Malaysia PDPA and international privacy/age considerations if U3.6 introduces any new personal-data processing; avoid adding tracking or raw-answer collection without a demonstrated need.

**Phase 0 deliverable:** an evidence-backed inventory, gap register, risk/licensing register, current performance baseline, recommended U3.6 scope options and measurable content targets. Do not start bulk content generation or application implementation before the Phase 0 findings and Phase 1 scope are reviewed.

### Phase 1 — Requirements, curriculum and data contracts

Define the English curriculum and dictionary content contracts from Phase 0 evidence. Set explicit content targets and quality thresholds only after duplicate, demand, source and coverage analysis. Define British/American variant data and UI behaviour, pronunciation conventions, variant-aware editorial rules, language-pair support and editorial/review metadata. Define measurable Daily Learning, Quiz and Games expansion targets based on audited gaps. Preserve compatibility with existing Lessons, Quiz, Flashcards, EducationTile, Daily Learning and Dashboard contracts.

**Exit gate:** owner approval of the detailed scope, content targets, curriculum structure, language matrix, implementation phases and any database/hosting implications.

### Phase 2 — English Dictionary and vocabulary expansion

Implement the approved high-value dictionary/content gaps. Require complete and context-appropriate senses, variant-aware spelling/pronunciation/usage, examples, categories, related vocabulary and source provenance as specified by the approved contract. Maintain free unlimited search, lazy loading, search/index correctness and translation refresh.

### Phase 3 — English Lessons and curriculum expansion

Expand independently authored English learning content against the approved curriculum. Validate level progression, objectives, explanations, examples, practice questions, British/American suitability, learner progress, translation refresh and same-language behaviour.

### Phase 4 — Exercises and learning materials

Expand the approved Daily Learning content (Topics, Applications, Discovery and Revision where applicable), Quiz question banks and Games content (Flashcards/Recall and EducationTile Q/T/L/B/R) according to Phase 1 targets. Only implement feature/code changes where required; this phase is content expansion, not an automatic redesign. Preserve server-side answer privacy, account isolation, session restoration, allowances and existing gameplay/learning contracts. Do not assume every system needs expansion.

### Phase 5 — Automated content, provenance and licensing QA

Validate structure, uniqueness, answer keys, distractors, British/American variant correctness and fairness, pronunciation labels, language correctness, translations, examples, curriculum alignment, Daily Learning assignment suitability, Quiz/Games balance, source/licence attribution and runtime/source parity. Machine-assisted content must be labelled accurately and must not be described as native-speaker certified. Keep unresolved content hidden or clearly pending rather than guessing.

### Phase 6 — Integration, responsive, accessibility, performance and regression

Use focused/cross-feature regression based on actual changed dependencies. Verify variant selection/display alongside selector refresh across all supported English course/translation pairs, same-language paths, Daily Learning assignment/persistence, Quiz sessions and Games sessions; test desktop/mobile layout, accessibility, feature loading and account/data isolation. Measure like-for-like cold/warm performance and initial/feature transfer; report synthetic lab limitations.

### Phase 6.5 — Final polish before Staging

This owner-requested polish checkpoint follows Phase 6 integration and precedes Phase 7 Staging acceptance. Keep scope evidence-led: correct concrete Dictionary, Word Forms, Word Family presentation, translation, accessibility or responsive issues; do not expand unrelated features or repeat full regression by default.

- Identify changed files and direct dependencies before editing.
- Use focused Node and browser tests for the English Dictionary detail UI and the affected language pairs (English, Simplified Chinese and Malaysian Malay).
- Include desktop/mobile and reduced-motion/accessibility checks only where the changed presentation or interaction requires them.
- Do not rerun Lessons, Quiz, Flashcards, EducationTile, authentication, database or full-application suites unless a changed shared dependency or contract creates a real impact.
- Keep Word Family and Word Forms linguistically distinct; `-ing` is a non-finite verb form used as a present participle or gerund, not a future tense. Do not place it under future-tense forms.
- Retain AI-assisted content status accurately; do not claim independent native-speaker certification.
- Localize Word Family morpheme terminology in the selected Chinese/Malay support language while preserving English affix notation; verify support-language switching in the focused Dictionary detail browser regression.
- No Staging preview, database operation/migration, main merge or Production deployment during polishing without the applicable owner approval.

**Exit gate — passed 2026-12-12:** All identified evidence-led polish items are complete; exact-head focused regression passed for the changed Dictionary/Word Forms/Word Family areas (7/7 Node, 5/5 Chromium); unresolved AI-assisted language-review status and residual risks are recorded above. Phase 7 Staging acceptance is now the next phase and has not yet started.

### Phase 7 — Staging acceptance

Only after implementation and automated/integration/browser verification are complete, prepare an isolated Staging preview with the exact tested code/configuration and reversible data operations. No preview should be used as a substitute for unfinished implementation. Obtain owner review and resolve feedback before release preparation.

**Current Phase 7 status — 2026-12-12:** Bug-focused Staging acceptance is in progress. The owner explicitly deferred independent language-accuracy review until after the update is live on Production `main`; do not include editorial certification in this phase. Functional course/translation selector refresh, selected-language rendering and stale-content checks remain in scope. See the latest Phase 7 checkpoint at the top of this plan and [the detailed acceptance archive](conversation-archive/2026-12-12-u3-6-phase7-staging-bug-acceptance.md). Owner browser review and any resulting bug fixes remain outstanding.

### Phase 8 — Release readiness and Production

Reconcile exact-head CI, migrations, content promotion, README and What's New. Apply any required Live Supabase migration only after explicit owner approval and verify it **before** merging dependent application code to `main`. Obtain explicit release approval, merge and verify Cloudflare Pages Production deployment. Keep MDR, plans and archives off `main`.

## 6. Initial open decisions (not assumed)

The following are questions for Phase 0 evidence and Phase 1 owner review, not decisions already made:

- How should learners select/display their preferred English variety (preferred default, both shown, or a per-course switch), and what IPA/audio conventions should be used?
- Which current dictionary gaps matter most: everyday coverage, multi-sense depth, collocations/phrases, phrasal verbs, academic/work vocabulary, pronunciation or contextual usage?
- What are the desired net-new dictionary and vocabulary targets after deduplication and candidate backlog review?
- How should the English curriculum be structured by level and topic, and how many permanent lessons are justified?
- What net-new Daily Learning targets and topic/application/discovery/revision balance are justified by current coverage and repetition?
- Which Quiz and Games (Flashcards/Recall and EducationTile Q/T/L/B/R) content gaps are real, and what per-variant/per-pair/per-difficulty balance is useful without duplicating shared content?
- What English-to-Chinese and English-to-Malay support coverage is required, and which same-language behaviours should apply?
- Which existing U2.9 content can be retained after QA, corrected, enriched or retired rather than duplicated?

## 7. Explicit non-goals and authorization boundaries

- This plan does not authorize application code changes, content imports, database writes, schema/RLS/RPC/Auth changes, migrations, Staging preview, main merge or Production deployment.
- No subscription gating or paid feature work is included in U3.6 by implication; U3.8 remains a separate roadmap item.
- No Japanese or Korean learning-course launch is included; Japanese preparation is later U3.9/U4.0 work.
- No new tracking, analytics collection or personal-data fields are approved by this plan.
- No fixed dictionary/lesson/question volume is approved yet.
- Do not expand the scope to a general UI redesign. Keep any necessary UI changes focused on approved English learning/content workflows.

## 8. Current recovery point

- U3.5 is complete and released to Production as recorded in the MDR.
- U3.6 Phase 6 and Phase 6.5 are complete. Phase 7 Staging bug acceptance is in progress.
- Application branch: `u3.6-phase6-games-expansion`; current recovery head: `c3adf8662d820b0bbb349ce57e31a5a3cb895bab`.
- Staging project: `ivatvkfrtifgfheeaelj`; Production project remains `pzymiesazmpyvnfvsbsc`.
- Owner direction: perform bug-focused acceptance only; defer independent language-accuracy review until after Production release. Keep functional language-selector refresh checks in scope.
- Latest acceptance record: [U3.6 Phase 7 Staging bug-focused acceptance](conversation-archive/2026-12-12-u3-6-phase7-staging-bug-acceptance.md).
- Next task: finish exact-head disposable Auth/RPC integration validation, then owner tests the Staging preview and reports reproducible bugs. Resolve only confirmed defects, re-run affected regression and update the archive. Phase 8 release readiness remains not started.


## Phase 0 evidence checkpoint — 2026-12-10

- Read-only audit report: [U3.6 Phase 0 English content, runtime and feasibility audit](UPDATE-3.6.0-PHASE-0-AUDIT.md).
- Current application baseline: `main` `301997e3d8ee9efa7c27f57a975c6e68663d0035`.
- Reconciled source/Production counts: 1,316 English Dictionary headwords; 20 permanent Lessons (8/6/6); Production Daily Learning catalogue 28 Topics / 25 Applications / 93 Discovery IDs / adaptive Revision; 388 approved English Quiz rows across en→en/ms/zh; 720 approved English EducationTile rows across those three pairs; English Flashcards derive from Dictionary plus 25 curated phrase candidates, with 73 machine-assisted English→Malay support glosses.
- Key gaps: no explicit UK/US variant metadata or dialect-labelled IPA; en→en and en→ms Quiz banks are fill-blank only; only 17/20 Lessons have Malay support translations; Flashcard Malay translation coverage is limited; Quiz authoring README count is stale (214 vs 229 source/manifest).
- Daily Discovery reconciliation corrected: 12 core + 81 additional records = 93 active payloads, matching the 93 Production catalogue IDs; `dailyContentFor(...)` is defined in `daily-learning.js`. The earlier 39-record/missing-helper warning was a static audit parsing/search error and is withdrawn. Browser verification remains Not Run.
- Current-main source sizes and lazy-loading boundaries are recorded in the audit. Exact-main browser/performance measurements remain Not Run; do not substitute historical U3.5 candidate metrics.
- **Phase 0 remains OPEN.** Continue with Daily Discovery wiring/payload reconciliation, Flashcard mode eligibility, exact-main browser/performance baseline, variant-pair audit and provenance review. Do not set numerical expansion targets or start implementation until the audit is reconciled and Phase 1 receives owner approval.
- No application code, Staging, Production data, migration, branch or deployment changed.


## Owner expansion targets — 2026-12-10

These are planning targets to guide Phase 0/1, not authorization for content generation, imports, schema changes, Staging work or Production changes.

- **English Dictionary:** at least **2,000 unique headwords total**. Current baseline is 1,316, so minimum net-new requirement is 684. Count shared UK/US headwords once where possible; represent variant spellings/usage/pronunciation through linked metadata, not duplicate entries.
- **Permanent English Lessons:** aim to match Chinese and Malay at **72 active lessons each**, with 24 Beginner / 24 Intermediate / 24 Advanced if curriculum quality supports it. English currently has 20 (8/6/6), implying up to 52 additions.
- **Daily Learning:** at least double current English catalogue counts: Topics 28→56, Applications 25→50, Discovery 93→186. Explore a larger increase only after resolving Discovery source/runtime reconciliation and demonstrating variety, balanced levels and quality. Revision remains adaptive and should be evaluated by coverage/algorithm quality, not a fixed item count.
- **Quiz and Games:** no arbitrary quota. Expand to a comfortable sustainable amount based on distinct learning objectives, types, translation pairs, difficulty, answer fairness, review capacity and repetition thresholds.
- **British and American English:** both remain first-class. Count shared headwords once; label variant spelling, pronunciation, vocabulary and usage. Accept both valid varieties unless a question explicitly tests one standard.

### Verified benchmarks
A read-only Production query of `private.learning_content_catalog` confirms 72 active permanent lessons for Chinese and 72 for Malay, each split 24/24/24 by level. English has 20 (8/6/6). Current Daily Learning counts are 28 Topics (10/12/6), 25 Applications (9/12/4), and 93 Discovery IDs (no difficulty field). The Discovery discrepancy recorded in the Phase 0 audit must be resolved before treating 186 as an authoring commitment.


## Daily Discovery audit correction — 2026-12-10

A deeper inspection corrected the earlier static audit estimate. The active English Discovery pool is 12 core records plus 81 additional-word records = 93 complete payloads. Production's 93 English Discovery catalogue IDs match the active source sequence. `dailyContentFor(language)` is defined in `daily-learning.js`; the earlier report that the helper was missing and only 39 payloads existed was an audit parsing/search error. Browser-level execution remains Not Run. See the corrected Phase 0 audit report.


## 2026-12-10 — Phase 0 closeout and Phase 1 entry gate

Phase 0 is closed for planning. The evidence-based baseline and unresolved verification limits are recorded in [U3.6 Phase 0 audit](UPDATE-3.6.0-PHASE-0-AUDIT.md). Phase 1 may now prepare a detailed proposal only; it must not change application code, content packages, databases, Staging, Production or hosting.

The proposal must operationalize the owner's targets: 2,000+ unique English headwords (minimum +684), aim for 72 permanent English Lessons (24 per level; up to +52), Daily Topics 56+, Applications 50+, Discovery 186+, and quality-led Quiz/Games expansion. British and American English remain first-class variants; shared entries are counted once. Include a source/provenance contract, explicit human/AI review states, translation-pair matrix, answer fairness, repetition limits, content validation, lazy-loading/performance budgets, regression plan and exact acceptance criteria. Preserve the known limitations: only 43 English→Malay reviewed example sentences are currently eligible at source level; runtime pool viability still needs testing; Daily Discovery browser behaviour and exact-main performance remain Not Run; 17/20 English Lessons have Malay support; en→en/en→ms Quiz banks lack question-type diversity; English source records lack per-record provenance metadata.

**Approval gate:** return the complete Phase 1 proposal to the owner for explicit approval before beginning Phase 2 or making any implementation/content/database change.


## Phase 1 proposal — 2026-12-10 (COMPLETE / APPROVED BY OWNER)

- Detailed requirements and content contract: [U3.6 Phase 1 requirements proposal](UPDATE-3.6.0-PHASE-1-REQUIREMENTS.md).
- Operationalises the owner's 2,000+ unique headword, 72 permanent Lesson (24/24/24), 56+ Topic, 50+ Application and 186+ Discovery targets.
- Defines English → English, English → Simplified Chinese and English → Malaysian Standard Malay support as separate from British/American variety preference. Proposes Both (default), British and American display preference for owner review.
- Requires Chinese and Malay translations for each new dictionary sense and both examples; retained records with missing Malay support are completed. Lesson support covers all lesson/practice fields, not just title/summary.
- Recommends Quiz floors of 120 approved unique questions per pair and three meaningful types per pair, subject to quality/session viability. Retains EducationTile's existing 240 approved questions per pair as the floor; additions remain evidence-led. Flashcard pools must be measured after distinct-choice filtering; Malay Sentence Recall retains its reviewed-example gate.
- Adds UK/US spelling/IPA/usage metadata, variant-fair assessment rules, provenance/review-state requirements, lazy-loading/performance safeguards, privacy/licensing checks and measurable acceptance criteria.
- Owner explicitly approved the proposal on 2026-12-10; Phase 2 is authorized. The original Phase 1 exit gate is satisfied.


## Phase 2 implementation checkpoint — 2026-12-10 (IN PROGRESS)

**Application branch:** `u3.6-phase2-english-dictionary`  
**Checkpoint commit:** `74d17beda7285001f3e97b83bed307e0668c0ca1`  
**Application base:** Production `main` `301997e3d8ee9efa7c27f57a975c6e68663d0035`

- At the earlier tranche-07 checkpoint, seven additive U3.6 tranches contained 175 new unique headwords and the catalogue stood at 1,491. This historical count was superseded by tranche 08 on 2026-12-11; see the latest checkpoint below.
- Every new headword includes an English definition and two examples, Simplified Chinese definition and two Chinese example translations, plus Malaysian Standard Malay headword/definition and two Malay example translations. AI-assisted provenance and draft/review-pending status are explicit; no independent native-speaker review is claimed.
- English manifest declares `en`, `zh`, and `ms` translation targets. The English→Malay overlay remains language/feature-scoped and lazy-loaded. Dictionary detail rendering displays the selected Chinese or Malay example translation below the English example; English→English does not render duplicate translation lines.
- Added British/American linked spelling metadata and searchable aliases for `civilization/civilisation` and `theatre/theater`; the English search adapter indexes aliases and linked variant spellings. The full Both/British/American preference UI and broader whole-catalogue variant audit remain outstanding.
- Added a full U3.6 batch validator, Node regression coverage and an English Dictionary browser regression workflow. At checkpoint `74d17beda7285001f3e97b83bed307e0668c0ca1`, CI passed for the earlier 1,491-word package. The latest 1,516-word validation and Node results are recorded in the 2026-12-11 checkpoint below.
- The legacy English catalogue's example-level Chinese/Malay translation audit is not yet complete. The existing Malay definition overlay is present and the runtime coverage test passed for the then-current 1,491 entries, but this does not certify that every legacy example has a translated counterpart. Continue the retained-catalogue translation audit in Phase 2.
- A draft PR (#49) was briefly opened only to trigger the existing PR regression workflow. GitHub/Cloudflare automatically generated a temporary Pages branch preview; the PR was closed immediately. This was **not** a Staging acceptance preview. No Production deployment or Staging data operation was performed. Do not reopen a PR or request a preview before the Phase 5/7 gates.
- No Supabase migration, Production/Staging database write, application merge or release occurred. Performance benchmarking and mobile-device acceptance remain Not Run and are scheduled for later integration/performance gates.

## 2026-12-11 tranche 08 checkpoint

- Added 25 more English headwords in tranche 08, bringing the full catalogue to **1,516 unique headwords** (810 baseline + 506 legacy + 200 U3.6); **484 additional unique headwords** remain to reach 2,000+.
- Tranche 08 has English definitions/examples, Simplified Chinese definitions/example translations and Malaysian Standard Malay headwords/definitions/two example translations. Draft/provenance status remains explicit.
- Registered the new batch and separate Malay overlay in the manifest and lazy loader; package cache version is now `u3.6.0-phase2-p3`.
- The latest U3.6 validator passed with 1,516 unique headwords, 200/200 Chinese and 200/200 Malay tranche translations, zero failures. All 9 Node regression tests and all 4 English Dictionary Playwright browser checks passed in CI run `48708806573`.
- An initial validation correctly caught duplicate candidates and malformed Malay mappings; all 21 duplicate words were replaced with unused headwords and the translation records corrected before this checkpoint.
- No merge, PR, preview, Supabase migration, Staging/Production write or deployment.

**Phase 2 remains in progress.** Continue toward 2,000+ unique headwords and complete the wider retained-catalogue translation, UK/US preference, and quality audits before moving to later phases.


## 2026-12-11 tranche 10 checkpoint — larger-batch implementation

- Owner reaffirmed the previously agreed batch target of approximately **200 headwords per batch**, provided quality is maintained and no low-quality padding is used.
- Added 200 unique English headwords in tranche 10, each with pronunciation, English definition/examples, Simplified Chinese definition/examples, category and AI-assisted provenance metadata.
- Added exact 200/200 Malaysian Standard Malay headword, definition and two-example mappings. English-placeholder Malay definitions and missing example arrays were corrected before integration; unsuitable verb/adverb examples were rewritten.
- Catalogue reaches **1,741 unique headwords** (810 baseline + 506 legacy + 425 U3.6). **259** additional unique headwords remain to reach 2,000+.
- English package version advanced to `u3.6.0-phase2-p6`; tranche 10 English and Malay assets are lazy-loaded; HTML loader cache-buster updated.
- Static checks passed for 200 unique tranche entries, full-catalogue duplicate-free count, required English/Chinese fields, exact Malay overlay mapping, Malay definitions/examples, zero CJK leakage and lazy-loader wiring. Initial CI findings were corrected by extending the validator and Node regression coverage to tranche 10 and merging tranche 09/10 into the runtime catalogue.
- GitHub Actions run #95 completed successfully: both dictionary validators, all three Node test files and all 4 English Dictionary Playwright browser tests passed. Performance benchmark, real mobile-device acceptance and retained-catalogue translation audit remain outstanding. New translations remain AI-assisted drafts pending independent language review.
- No PR, preview, Staging/Production Supabase operation, migration, database write, merge or deployment occurred. Continue Phase 2 with the remaining 259 entries and the other approved audit/feature work.
- See [tranche 10 archive](conversation-archive/2026-12-11-u3-6-phase2-tranche-10.md).



## 2026-12-11 legacy English translation audit checkpoint

- Audited all 1,316 retained English headwords (810 baseline + 506 legacy expansion). All had Malay definition records with aligned sense counts, but all were missing Malay and Chinese example translations.
- Corrected 14 malformed/incorrect Malay headwords and added 34 Malay plus 34 Chinese example translations, preserving multi-sense mappings.
- Regenerated the English Malay runtime slice from the canonical source and updated relevant cache versions; added regression assertions for the corrections.
- **1,302 legacy entries remain** without Malay/Chinese example translations. Wider headword/definition quality audit remains open.
- New regression assertions and cache-version checks have not yet been verified by a new CI run. No PR/preview, database operation, migration, merge or deployment.
- See [legacy translation audit archive](conversation-archive/2026-12-11-u3-6-legacy-translation-audit.md).



## 2026-12-11 legacy English translation audit — regression closeout

- Audited all 1,316 retained English headwords. All had Malay definition records with aligned sense counts, but all were initially missing Malay and Chinese example translations.
- Corrected 14 malformed/incorrect Malay headwords and added 34 Malay plus 34 Chinese example translations, preserving multi-sense mappings.
- Regenerated the English Malay runtime slice from the canonical source and cache-busted relevant assets. Updated canonical expansion batch 06 for measure, regenerated the runtime expansion from the seven canonical source batches, and aligned validator cache-version expectations.
- GitHub Actions run #107 passed both dictionary validators, all three Node test files and all 4 English Dictionary Playwright browser tests.
- **1,302 legacy entries remain** without Malay/Chinese example translations. Wider headword/definition quality audit remains open. No PR/preview, database operation, migration, merge or deployment.
- See [legacy translation audit archive](conversation-archive/2026-12-11-u3-6-legacy-translation-audit.md).



## 2026-12-11 tranche 11 candidate recovery checkpoint

- Reconciled the original candidate inventory against the current 1,741-word runtime catalogue. All 154 previously marked remaining candidates are already present; the old remaining count is stale and must not be used as a source queue.
- Added a separate 157-word editorial candidate inventory on the feature branch, spanning everyday communication, work/society, learning/ideas, places/travel, nature/science, and technology/media. Candidates are not runtime records and do not change the verified dictionary count.
- The next tranche must author complete English/Chinese/Malay records and pass the existing uniqueness, translation, loader, provenance, Node and browser gates before updating the count. Current verified runtime total remains 1,741; 259 are needed to reach 2,000.
- See [tranche 11 candidate inventory archive](conversation-archive/2026-12-11-u3-6-phase2-tranche-11-candidate-inventory.md).


## 2026-12-11 — tranche 11 runtime implementation and corrective QA

- Added 109 unique English headwords (tranche 11) with IPA, English definitions/examples, Simplified Chinese definitions/examples, categories and provenance.
- Added 109 Malaysian Standard Malay overlays. A post-write audit caught that the first draft had English definitions and Chinese examples in Malay fields; corrected all 109 Malay definitions and both examples before counting the batch as complete. Added IPA for all 109 and removed Latin-script headwords from the Chinese example translations.
- Updated manifest and runtime loader to u3.6.0-phase2-p8, count 1,850, tranche 11 asset registration and cache busting. Updated validator and Node regression tests to cover tranche 11.
- Static verification: baseline 810 + legacy 506 + tranche totals 534 = **1,850**; 1,850/1,850 unique; no duplicates; 109/109 new Malay definitions and example pairs; no CJK characters in tranche 11 Malay fields; no Latin text in tranche 11 Chinese examples.
- GitHub Actions/Chromium run on the corrected current head is not yet confirmed. No PR, preview, database operation, migration, merge or deployment.
- Next: run current-head CI/browser regression, then continue with the 149 still-unique candidates from the 157-word tranche 11 inventory after excluding eight overlaps. At least 151 further unique entries are needed to exceed 2,000.
- See [tranche 11 implementation archive](conversation-archive/2026-12-11-u3-6-phase2-tranche-11-implementation.md).


### Tranche 11 regression closeout — GitHub Actions run #121 (2026-12-11)

- Current corrected feature-branch head: d2c118287f1f05857bd35bfc182061f0d7f6f52a.
- GitHub Actions run #121 passed both dictionary validators, all 10 Node tests across the three dictionary test files, and all 4 Chromium browser regression tests.
- The earlier failing run #120 exposed two issues in sequence: a CJK example left in the Malay translation for accuracy, then a stale test expectation of 1,741 translated entries. Both were corrected. The corrected audit found no CJK in tranche 11 Malay fields and no Latin text in its Chinese examples.
- Tranche 11 is regression-verified. Staging preview and device acceptance are still pending; no PR, database operation, migration, merge or deployment.


## Next dictionary tranche queue

- The 157-word editorial inventory was compared against the 1,850-entry catalogue after tranche 11. Eight overlapping terms were excluded; **149 unique candidate headwords remain**. The next tranche should use this deduplicated pool, maintain a batch size above 100 where quality permits, and include full English/Chinese/Malaysian Standard Malay records with IPA and translated examples.
- Current runtime total: 1,850; at least 151 additional unique entries are needed to exceed the 2,000 target.

- Created the dedicated tranche 12 queue at data/english-expansion-u3-6-candidates-12.json on the feature branch: 149 unique candidates, with eight terms overlapping tranche 11 excluded. This is an editorial queue only and does not change the runtime count.


## 2026-12-11 tranche 12 implementation checkpoint

- Implemented 25 complete English/Chinese/Malaysian Standard Malay dictionary records in runtime tranche 12; current catalogue is 1,875 unique headwords.
- Manifest and lazy loader are on u3.6.0-phase2-p9. Tranche 12 and its Malay overlay are registered and cache-busted.
- Cumulative validator, Node regression and Chromium English Dictionary browser regression passed in GitHub Actions run #128 (feature commit 60c745b8bd13a08a505158705221717052b776df).
- The tranche 12 editorial queue now has 124 unimplemented candidates. At least 125 more unique entries are needed to exceed 2,000. Prioritise a larger-than-100 batch, provided every entry has complete English/IPA/Chinese/Malay content and passes QA.
- No PR, preview, Supabase operation, migration, main merge or deployment. Continue on u3.6-phase2-english-dictionary.


## 2026-12-11 — final English Dictionary tranche 15 closeout

- Added 148 new unique English headwords with IPA, English definitions/examples, Simplified Chinese definitions/examples, and Malaysian Standard Malay headword/definition/examples. Excluded 36 candidates already present in the 2,122-entry catalogue.
- Updated the lazy loader, cache versions and English manifest to `u3.6.0-phase2-p12`; final catalogue count is **2,270 unique headwords** (810 baseline + 506 legacy + 954 U3.6 additions).
- GitHub Actions run #162 passed both validators, 11/11 Node tests and 6/6 Chromium browser regressions at feature head `16339bb7025f559b2e393a475e4fb15673ba4eb5`. Static checks confirm all 148 tranche 15 Malay overlays and Chinese examples are present, with zero CJK leakage in Malay fields and zero untranslated Latin text in Chinese examples.
- This closes the final English dictionary expansion tranche for the 2,000+ target. Wider U3.6 work remains: retained-catalogue translation-example completeness, British/American variety audit, permanent Lessons alignment, Daily Learning expansion, Quiz/Games content and later phase acceptance gates.
- No PR, Staging preview, Supabase operation/migration, main merge, Production change or deployment.
- See [final tranche 15 implementation archive](conversation-archive/2026-12-11-u3-6-phase2-tranche-15-final-implementation.md).


## 2026-12-11 — Games English expansion batch 01 checkpoint

The first evidence-led Flashcards / EducationTile batch is recorded in [the Games expansion archive](conversation-archive/2026-12-11-u3-6-games-expansion-batch-01.md).

- Flashcards: reconstructed the round-pool eligibility function to require unique normalized displayed cues and unique correct answer values after sentence blanking, while preserving the four-choice minimum and the reviewed Malay Sentence Recall gate. Current-main 1,341-card English baseline eligibility: en→en 1,339/1,339/1,333; en→zh 1,329/1,339/1,333; en→ms 1,339/1,339/43 (Word/Definition/Sentence). Recalculate after the separate Phase 2 dictionary branch is integrated.
- Authored 36 AI-assisted multiword-expression drafts with Chinese and Malay support. Cross-checked against the 954 additional Phase 2 English headwords; zero phrase/headword collisions. Malay examples remain pending human review and ineligible for Malay Sentence Recall. No runtime import.
- EducationTile: audited approved migration payloads at 240 per English pair, 60 per Q/T/L/B type and 80 per difficulty; no within-pair duplicate IDs/prompts. Added 12 targeted UK/US variant drafts each for en→en and en→ms; no en→zh additions without an evidenced gap. Existing approved content was not changed.
- Exact-head CI #48766249213 passed both validators, syntax checks and 41/41 focused Node tests. Browser/device, accessibility, performance and full Phase 6 integration regression remain Not Run.
- No PR, Staging preview, database operation/migration, Production change, main merge or deployment. Draft content remains pending review and the Phase 7 Staging gate has not been entered.


## 2026-12-12 — Games English expansion batch 02 checkpoint

See [the batch 02 archive](conversation-archive/2026-12-12-u3-6-games-expansion-batch-02.md).

- The isolated Phase 6 branch now has merge ancestry from the completed Phase 2 English Dictionary and Phase 5 English Quiz branches; no file conflicts. Main remains unchanged.
- Flashcards reads all 2,270 English dictionary headwords after correcting the legacy `englishWords` handle. The English→Malay dictionary overlay covers all 2,270 entries and 2,885 senses. Eligible pools after cue/answer uniqueness and four-choice filtering: en→en 2,285/2,285/1,751; en→zh 2,234/2,285/1,751; en→ms 2,287/2,285/43 (Word/Definition/Sentence). Malay Sentence Recall remains restricted to the 43 reviewed examples.
- Corrected all 36 phrase draft Malay translations and added Chinese examples; validators now enforce Chinese-script fields, CJK-free Malay fields and no duplicate against Dictionary/curated phrases. Draft-only.
- Expanded EducationTile UK/US supplements to 24 each for en→en and en→ms, balanced 6 per Q/T/L/B and 8 per difficulty; added variety-specific answer validation and Malay translation checks. Existing approved 240-question banks unchanged.
- Added browser coverage for all English dictionary headwords, English→Malay EducationTile translations and existing Games interactions. Exact-head CI #48920436902 passed syntax/content checks, 47/47 Node tests and 61/61 relevant browser tests. Only a README pool-count update followed (993f677); no runtime/test source changed after the verified code head. Two unrelated stale legacy assertions are excluded from the focused gate.
- No PR, main merge, preview, Supabase operation/migration or connected database write. Content review remains outstanding; Phase 6 technical/browser/database acceptance is recorded in batch 03.


## 2026-12-12 — Phase 6 Games integration and acceptance batch 03

See [Games expansion batch 03 archive](conversation-archive/2026-12-12-u3-6-games-expansion-batch-03.md).

- Integrated Phase 2's 2,270 English headwords into the Flashcards runtime coverage test and remeasured exact eligible pools: Word Recall en/zh/ms = 2,285/2,234/2,287; Definition = 2,285/2,285/2,285; Sentence = 1,751/1,751/43.
- Corrected same-language EducationTile rendering so translated hints and feedback explanations are suppressed alongside prompt/option translations. Added browser coverage for en→en and en→zh while retaining en→ms coverage.
- Fixed disabled EducationTile answer contrast and made the axe test audit the settled question panel rather than its entrance-animation blend.
- Desktop performance regression passed: 218 ms cold feature-ready / 276,147 bytes for Games+Flashcards scripts; 121 ms warm feature-ready / zero script transfer. Initial page metrics: DOMContentLoaded 142 ms, load 359 ms, 436,394 bytes transferred.
- Desktop browser CI #48924128174: 48/48 focused Node tests and 81/81 browser tests passed. Disposable Supabase CI #48924304161: both jobs passed, including EducationTile empty-bank readiness, six directional pairs, authenticated RPC, shared session guards and quota compatibility.
- Constrained mobile performance test added (390×844, 2× scale, 4× CPU throttle, 3G 150 ms / 200 KB/s). Run #48924673729 passed; mobile cold feature-ready was 2,221 ms, warm 159 ms with zero script transfer, and no horizontal overflow. Phase 6 browser performance acceptance is now complete.
- All new phrase and UK/US variant content remains draft-only and pending human review. No PR, main merge, Staging preview, Supabase connected operation/migration, Production change or deployment.


## 2026-12-12 follow-up — English Dictionary morphology, word families and Daily Learning recovery

- Added a learner-facing verb-form section that distinguishes the `-ing` present participle/gerund from future-time constructions. `will admit` remains the future simple construction; `will be admitting` is future continuous. The helper includes common irregular forms, regular spelling rules, phrasal verbs, and common US/UK spelling variants. A focused follow-up corrected the `-k` insertion rule so only `-ic` endings double with `k` (`panic` → `panicked/panicking`, `arc` → `arced/arcing`).
- Added 13 curated clickable word families (55 unique member links), including `un-`, `in-/im-`, `dis-`, `de-`, `mis-`, `re-` and common suffixes. Relations are curated rather than generated by blindly prefixing every headword. Family-only definitions/examples have English, Chinese and Malaysian Standard Malay fields; these AI-assisted additions remain draft pending language review.
- Fixed the reproduced Daily Learning failure by loading the Daily Learning runtime before its tranche content scripts register, then ensuring language/translation assets. Cache keys were advanced for the runtime/loader and the English Dictionary detail script. Added runtime readiness diagnostics and regression tests.
- Slightly dimmed the Lessons learning content/library/permanent lesson/reader surfaces while retaining the existing palette and readable text contrast.
- Browser regression on application head `468979c2cb0b4662a93c7c6d38c0a029faffdf35` passed **84/84** selected Chromium tests, including both English Dictionary tests and Daily Discovery loader-order coverage. Final spelling-edge correction is on branch head `437d6d29c607280fed5b856b9841b0bc262c9362`; focused Node tests pass; exact-head disposable local Supabase integration [#48933365830](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48933365830) passed 15/15 database foundation steps and 46/46 Auth/RPC integration steps. The final exact-head Chromium job [#48933371549](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48933371549) was still running at this plan update.
- Cloudflare Pages Staging preview for `437d6d2` deployed successfully: https://u3-6-phase6-games-expansion.swiftdictionary.pages.dev. No Staging/Production database writes, no `main` merge and no Production deployment.
- See [the detailed 2026-12-12 follow-up archive](conversation-archive/2026-12-12-u3-6-english-dictionary-families-daily-learning-fix.md).


## 2026-12-12 — Phase 6.5 morphology and Word Family consistency polish

See [the morphology consistency polish archive](conversation-archive/2026-12-12-u3-6-phase6-5-morphology-consistency.md).

- Corrected `singe` → `singeing` and `tinge` → `tingeing`, preserving the final `e` in these `-ing` forms.
- Corrected inconsistent Word Family morphology descriptions for `waterproof`, `overcome`, `income`, `interface` and `resolve`; the latter is described as a historical Latin-root relationship rather than a modern `re-` + `solve` segmentation.
- Fixed plural morpheme localization so Chinese/Malay no longer display malformed English plural endings (for example `后缀es` / `akhiranes`). Added unit and browser coverage.
- Updated family-data and detail-script cache keys. Exact-head focused workflow [#48950994144](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950994144) passed at `bd70420635335a1ce9b9bdb923bdf158bebc40e7`: 5/5 Node tests and 3/3 Chromium tests.
- No PR, main merge, Staging preview, connected Supabase operation/migration, database write or deployment. Phase 6.5 remains in progress; Phase 7 and Phase 8 have not started.

- Extended the localized morpheme vocabulary to cover remaining grammatical metadata used across the curated catalogue, including historical derivation, irregular forms, stem/spelling changes, British/US spelling notes, comparative forms, uncountable nouns and ablaut explanations. Exact phrase matching now uses literal string replacement so punctuation such as parentheses is not interpreted as regex syntax.
- Added an automated audit over all **159 distinct morpheme labels** in both Chinese and Malay. Final exact-head run [#48951446449](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48951446449) passed: **5/5 Node tests and 3/3 Chromium tests** at application head `54eb1a3019ff6c0677c850f6d3b558543d461a8b`.

- Extended the verb spelling-variant coverage for `age` (US `aging` / UK `ageing`) and `queue` (`queuing` / `queueing`), with regression assertions for the past forms. Exact-head focused run [#48951597287](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48951597287) passed again: 5/5 Node tests and 3/3 Chromium tests at `39a2bcbd1fa2736ea81a8aa2c877ff94d2995aa1`.

- Audited the full English headword catalogue for compound/prefixed irregular verbs and added explicit inflections for `undertake`, `overcome`, `undergo` and `misunderstand` (the already-covered `upset` was confirmed). Final exact-head focused run [#48951831114](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48951831114) passed: 5/5 Node tests and 3/3 Chromium tests at `182c711280a9e7ab5d24eab6b55e1cb3afd87034`.


## 2026-12-12 — Phase 6.5 Word Forms edge-case audit

See [the Word Forms edge-case audit archive](conversation-archive/2026-12-12-u3-6-phase6-5-word-forms-edge-audit.md).

- Corrected `dyeing`, `quizzes` and `programmed / programming` forms.
- Corrected singular/plural display for plural dictionary headwords, including `people → person / people`, `criteria → criterion / criteria` and `media → medium / media`, with broader irregular plural reverse mappings.
- Fixed the over-escaped localization-audit regex so the test actually checks all **159 distinct morpheme labels** in Chinese and Malay. Audited the dictionary's **538 verb headwords** against a standard common-irregular inventory; no additional missing common irregular bases were found in that comparison.
- Exact-head focused workflow [#48952892889](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48952892889) passed: **5/5 Node tests and 3/3 Chromium tests** at application head `677e67df640b80288cb0c23d93fb631421e2a05f`.
- No PR, main merge, Staging/Production deployment, connected Supabase operation/migration or database write. Phase 6.5 remains in progress; Phase 7 and Phase 8 remain not started.

- Extended noun-form accuracy to cover Greek-derived `-sis` plurals (`autopoiesis → autopoieses`, `anastomosis → anastomoses`, `hydrolysis → hydrolyses`) and `locus → loci`; marked plural-looking mass/discipline nouns such as `acoustics`, `mathematics`, `statistics`, `politics` and `debris` as non-count in the Word Forms display. Final exact-head workflow [#48953184650](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48953184650) passed at `cffa49451cf932c1a44d3c605a7c5582dfdd0a5f`: **5/5 Node tests and 3/3 Chromium tests**. The intermediate failed run [#48953129116](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48953129116) caught a misplaced plural-rule condition; it was corrected and retested before closeout.

- Added direct browser coverage for the real dictionary modal using plural headwords `criteria` and `media`; added unit coverage for `bacteria`, invariant `species` and `aircraft`. Exact-head workflow [#48953353000](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48953353000) passed at application head `6b43a89b7c4e3df357581d7fda578ed5745c73ac`: **5/5 Node tests and 3/3 Chromium tests**.

- Completed a structural audit of the entire Word Family catalogue: **258 families / 700 member records / 700 distinct words**, with no duplicate members, every family root represented as a member, and no non-base member missing morphology metadata. This confirms the existing root-family coverage rather than adding duplicate roots.

- Added a catalogue-wide Word Forms test covering all **605 English verb headwords**; every entry returns five complete forms. Corrected compound `text message` inflection by inflecting the `message` head, validated against Cambridge and Oxford verb-form references. Latest exact-head workflow [#48954501996](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48954501996) passed: **6/6 Node tests and 3/3 Chromium tests** at `712148d5505a4a9ebe16f6d90a30f7250cac66c7`.


## Phase 7 owner feedback — active-game chrome (2026-12-12)

Implemented the requested header suppression during EducationTile gameplay, Flashcards gameplay and active Quiz tests. The site-wide header is hidden through activity-specific body classes and restored on exit/completion/home/results; activity-local toolbars remain visible. Cache references and the Quiz frontend validator were updated, and focused Playwright assertions were added for all three runtimes. Initial CI #48959099950 exposed a stale Quiz cache-version assertion on earlier head `d12596c`; that validator is now aligned to `p8`. Latest application checkpoint: `4ad7ed35a4ce6ccca2af1f016267be86378cf961`. Final exact-head regression is pending; Phase 7 remains open until it passes. No new Staging preview, DB operation, Production migration, main merge or deployment. Do not begin language-accuracy review until after the Production release. See the Phase 7 active-game chrome archive.


## Phase 7 active-game chrome — follow-up verification

Aligned `build.sh` with the current Flashcards/Games/Quiz/Lessons runtime cache versions and updated stale cache assertions in the Flashcards, account-deletion and Cloudflare guard tests. Corrected the Daily Discovery test's renamed migration reference. Updated the Games account-isolation browser test to perform mock Supabase sign-out directly while the account menu is hidden, asserting header restoration and owner-session resume. Cloudflare guard #48960281535 passed; latest affected Chromium and Auth/RPC regressions remain in progress. Latest app head `cbfcf1ca90103049850d536270f75d6476644540`; draft PR #50 is open but not ready to merge. No Production migration or deployment performed. Phase 7 remains open until exact-head affected browser tests pass.


## Phase 7 acceptance complete — Phase 8 release gate remains open (2026-12-12)

The requested global-header suppression is complete and the affected regressions passed on application head `cbfcf1ca90103049850d536270f75d6476644540`: U3.5 Games hub/EducationTile and Flashcards/Recall browser regression #48960281600; U3.6 English Games content and Flashcards browser regression #48960281603; Quiz/Auth/RPC browser integration #48960281580; Cloudflare routing #48960281535; ACL drift #48960025140. The account-isolation browser test now exercises mock auth sign-out directly while global account controls are hidden. Phase 7 is closed. Draft PR #50 is open as a review-preparation checkpoint, not ready to merge. A separate U2.9 English dictionary QA failure #48959944988 reports that `index.html` does not load the versioned language content loader; this is outside the requested UI change and was not modified. Phase 8 still requires resolution/owner disposition of that gate, README/What's New release notes, Production migration sequencing and explicit owner approval. No Production migration, merge or deployment was performed. Language-accuracy review remains deferred until after the Production release.

- Operational follow-up: Supabase's migration action recorded Production versions `20261212100708` and `20261212100712`, whereas repository migration files retain prefixes `20261212034002` and `20261212034318`. Schema/data are applied and verified; do not reapply. Reconcile local/remote migration ledgers with the Supabase migration-repair workflow before the next CLI-based migration deployment. This is documented in the Phase 8 archive and does not invalidate the current release schema.

- Deployment-target clarification: workflows `48964013682` and `48964115169` are GitHub Pages build/deployment workflows, not Cloudflare Pages. The Cloudflare build-routing guard passed, but Cloudflare Pages Production deployment was not independently verifiable through available tools. README and the Phase 8 archive now state this accurately; confirm Cloudflare's own deployment status/live production version before claiming it deployed.

## 2026-12-12 — Phase 8 release completed; deployment target follow-ups documented

- PR #50 was marked ready after exact-head regressions passed and squash-merged at `009ee170e438ff038f212f181be99e50d9a19063`.
- GitHub Actions `pages build and deployment` for the merge commit succeeded (`48964013682`); the README release-summary update also passed its GitHub Pages workflow (`48964115169`).
- These workflows are GitHub Pages, not Cloudflare Pages. Cloudflare build-routing guard passed, but Cloudflare Pages Production deployment was not independently verified. Confirm via Cloudflare's own deployment status/live production version before claiming Cloudflare deployment.
- Final regression coverage passed: U3.6 Games/Flashcards, U3.5 Games hub/EducationTile/Flashcards, authenticated Quiz/Auth/RPC integration, U2.7 Chinese Dictionary, U2.9 English Dictionary, U3.5 Chinese Dictionary, ACL drift, EducationTile content, U3.6 Dictionary detail, U3.6 Dictionary/Lessons/Daily Learning and Quiz draft validation.
- Production Supabase migrations were applied before merge; live catalogue and approved banks were verified. No U3.6 draft packs were promoted; all four activities remain live.
- Main-branch cleanup removed mistakenly copied MDR/plan/archive files; all project documentation remains on the dedicated docs branch.
- Operational follow-up: reconcile generated Production migration versions `20261212100708` and `20261212100712` against repository migration filenames `20261212034002` and `20261212034318` before the next CLI migration deployment. Do not reapply the SQL.
