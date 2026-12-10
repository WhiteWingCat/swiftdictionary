# SwiftDictionary Update 3.5.0 — Chinese Expansion Development Plan

**Status:** PLAN FINALIZED — 2026-12-08  
**Phase 0 status:** COMPLETE — read-only audit, 2026-12-08  
**Phase 1 status:** COMPLETE — requirements/data-contract design, 2026-12-08  
**Phase 2 status:** COMPLETE — **985 net new unique characters** (1,710 total) over the 725-character baseline. Structured detail coverage is **322 characters / 644 Common Contexts / 966 Related Words**. Final thirteenth tranche adds 110 catalogue-audited characters and enriches ten with contexts/related words. Final candidate `318a89066c5e9137e7eef9a36500c77f75239a73` passed syntax, **27/27 Node tests** and **29/29 focused Chromium browser tests** (32.1 seconds) in workflow [#48248793282](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48248793282). The Phase 2 Dictionary exit gate is satisfied.  
**Implementation status:** Phase 2 Dictionary expansion COMPLETE; Phase 3 Chinese Lessons expansion COMPLETE (72 lessons with Malay body and practice support); Phase 4 Chinese Quiz COMPLETE (585 zh→en and 585 zh→ms draft banks, Staging migration/import and authenticated session verification); Phase 5 Chinese Flashcards and EducationTile expansion COMPLETE (1,483-card bank, 180-question EducationTile supplements, exact-head content and Chromium regression passed). Phase 6 automated structural, duplicate and cross-language QA passed on `u3.5-phase6-linguistic-qa`; the owner explicitly approved the documented non-blocking licensing/provenance risk disposition for this release. Phase 6 is COMPLETE. Phase 7 responsive, accessibility, performance, privacy and cross-feature regression verification is COMPLETE on a risk-based candidate-regression basis (2026-12-10); public privacy/legal readiness is deferred and is not a Phase 7 blocker. Human/native linguistic accuracy review is deferred until after the update is pushed to the main website.
**Documentation branch:** `docs/master-development-record`  
**Current status:** Phases 0–7 and the Phase 8 Staging review/technical gates are COMPLETE (2026-12-10). The owner reviewed the consolidated candidate and indicated readiness to merge to `main`. PR [#46](https://github.com/WhiteWingCat/swiftdictionary/pull/46) was squash-merged into `release/u3.5-phase8-preview` only; the consolidated draft [PR #42](https://github.com/WhiteWingCat/swiftdictionary/pull/42) now targets `main` from `release/u3.5-phase8-preview`, head `3034ea287d41a6420ce3f6aca6a056e9fb081c5e`. Cloudflare Pages preview: https://10d57425.swiftdictionary.pages.dev (branch alias https://release-u3-5-phase8-preview.swiftdictionary.pages.dev). The Related Words lexicon contains 2,116 complete records (2,115 CC-CEDICT + 1 FMLD), with 57 contextual overrides; it resolves 3,119/3,506 legacy rows (89.0%), leaving 387 unresolved and hidden. All 1,676 Chinese examples have complete pinyin or safely suppress incomplete readings. Exact-head checks on `3034ea2` passed: Related Words/Node 30/30; Phase 2 Chinese Dictionary 33/33; U2.7 filter 6/6; Phase 7 23/23; Games/EducationTile 13/13; Flashcards/Recall 47/47; English Dictionary/Collections 22/22; local authenticated Supabase Auth/RPC and Quiz foundation; PostgreSQL ACL and U2.7 lesson-start allowance; Cloudflare Pages/build routing. The obsolete Workers Builds integration is retired and is not a release gate. Full Argos model regeneration was cancelled after ~13 minutes without progress; the committed artifact was deterministically corrected and validated directly. This does not claim a fresh full-model regeneration. Production migration/content-promotion authorization remains outstanding; no Production write/migration, main merge or Production deployment has occurred.

Current Flashcard bank: 1,483 cards (519 characters, 904 vocabulary, 60 phrases); mode eligibility Word 1,483, Definition 201, English Translation 1,451, Chinese same-language Translation 227, Sentence 697. Malay definitions cover all 1,483 cards. The 36 Phase 5 phrase examples remain pending drafts and excluded from Sentence Recall; the runtime exposes 639 Malay examples, of which 42 are reviewed/eligible for Malay Sentence Recall. The 180 additive EducationTile questions are imported to isolated Staging as preview/pending-review rows (60 each zh→en, zh→ms, zh→zh), not approved. The Staging preview inventory is 300 questions per pair after combining with the existing 240-question baseline. Privacy/legal publication readiness is deferred by owner direction; the internal privacy draft retains owner-supplied operator/contact placeholders and is not publishable. Human/native linguistic review remains deferred until after the main website push. See the [Phase 7 closeout archive](conversation-archive/2026-12-10-u3-5-phase7-regression-closeout.md) and [Phase 8 Staging preview archive](conversation-archive/2026-12-10-u3-5-phase8-staging-preview.md).

## 1. Purpose

U3.5 expands the Simplified Chinese learning experience across Dictionary, Lessons, Quiz, Flashcards and EducationTile. It builds on the U3.4 application shell and visual system rather than replacing them.

The Dictionary expansion has three explicit owner requirements:

1. **Common-context translations:** show how a character or vocabulary item's meaning is expressed in common lexical contexts, with translations in the currently selected translation language.
2. **Related Words:** show useful vocabulary containing or directly related to the reviewed character, with pinyin, contextual meaning and selected-language translation.
3. **Pinyin Family:** directly below Related Words, show other Chinese characters sharing the same Mandarin pinyin syllable, grouped by tone. The tone is excluded when determining family membership; it is shown when grouping the results.

The owner's example is the `ma` family: `妈 mā` (first tone), `麻 má` (second), `马 mǎ` (third), `骂 mà` (fourth), and `吗 ma` (neutral tone). This is an illustration of the grouping rule, not a claim that these are the only characters in the family.

## 2. Product scope

### 2.1 Chinese Dictionary

- Expand and improve Chinese character and vocabulary coverage based on the Phase 0 inventory and Phase 1 approved content targets.
- Preserve character search and pinyin search, including pinyin without tone marks.
- Keep one character per square in the Chinese word grid; multi-character vocabulary belongs in detail/context sections, not oversized character tiles.
- Preserve pinyin placement beneath the character.
- Improve character and vocabulary definitions to represent common meanings and distinguish senses where context changes the meaning.
- Add **Common Contexts** to character/vocabulary details. Each item should show a natural Chinese word or phrase, its context-specific meaning, and its translation in the active translation language. These are lexical contexts, not a return of the previously removed generic everyday-conversation example-sentence section.
- Add **Related Words** with Chinese vocabulary, pinyin, contextual meaning and active-translation-language translation. Prioritise useful, natural and semantically relevant words over mechanically generated combinations.
- Add **Pinyin Family** immediately below Related Words. Determine family membership by the same standard Mandarin Hanyu Pinyin initial+final syllable with tone removed; group valid characters under first, second, third, fourth and neutral tone headings. Display each character with its tone-marked pinyin and a concise meaning/translation. Make each character selectable to open its Dictionary detail.
- Handle polyphonic characters by associating each verified reading with the appropriate pinyin family and making the reading/context distinction visible. Do not silently choose one reading or create duplicate entries within the same reading group.
- Include neutral-tone characters only when the neutral reading is linguistically valid; do not infer neutral tone from a missing tone mark.
- Refresh all context, related-word and pinyin-family translations when the translation selector changes. Returning to a previous language must not expose stale text.
- Keep the existing Chinese character/stroke-order experience intact. Any change to stroke data or its distribution requires a separate licence and regression review.

### 2.2 Chinese Lessons

- Expand permanent and daily Chinese learning material according to the approved content inventory and curriculum plan.
- Improve vocabulary, grammar/usage explanations, contextual examples and practice variety.
- Keep pinyin associated with the correct Chinese text and preserve the established pinyin-under-character presentation where applicable.
- Ensure lesson content and explanations follow the active translation language, including refresh when the course/translation selection changes.
- Preserve lesson progress, resume state, allowances, saved words and existing navigation.

### 2.3 Chinese Quiz

- Expand the Chinese question bank and improve linguistic accuracy, distractor quality, answer explanations and difficulty balance.
- Include content that tests character recognition, pinyin, contextual vocabulary and meaning distinctions where supported by the audited content model.
- Preserve existing Quiz session lifecycle, answer evaluation, review behaviour, account isolation and secure handling of answer keys.
- Verify all supported Chinese course/translation combinations, including Chinese–Chinese.

### 2.4 Chinese Flashcards and EducationTile

- Expand useful Chinese vocabulary and question coverage without relying on shallow substitutions or excessive repetition.
- Keep Flashcards modes, timing, review, saving and session restoration intact.
- Keep EducationTile Q/T/L/B/R behaviour, feedback timing, board lifecycle, allowance and Recent Games behaviour intact.
- Ensure Chinese content, pinyin, explanations and translations are correct for the selected language pair.
- Preserve the current Games visual design and responsive animation behaviour; this is a content/quality expansion, not an unrequested Games redesign.

## 3. Language and translation contract

- Chinese remains the learning language for this update; supported translation targets are determined from the current application language-pair matrix and verified during Phase 0.
- All currently supported course/translation combinations must continue to work, including same-language pairs (English–English, Chinese–Chinese and Malay–Malay) and the supported cross-language pairs.
- Chinese–Chinese must remain useful: explanations and contextual glosses should be authored in clear Chinese rather than left blank or replaced with English.
- For Chinese-to-English and Chinese-to-Malay, translations must be context-specific and idiomatic, not word-for-word substitutions where those would misrepresent the meaning.
- Pinyin must be standard Mandarin Hanyu Pinyin with correct tone marks, syllable boundaries and reading-to-character alignment.
- Pinyin-family membership is based on the tone-neutral syllable; tone is a display/grouping attribute. Characters with multiple verified readings may appear in more than one family, once per distinct reading.
- All translations and content must refresh after selector changes and when switching back and forth. No stale labels, definitions, explanations, examples or cached content may remain visible.
- No fixed vocabulary/question/lesson counts are invented in this plan. Phase 0 measures the current baseline; Phase 1 sets explicit, testable targets and records the source/content mix before bulk authoring begins.

## 4. Phased delivery plan

### Phase 0 — Read-only baseline and feasibility audit

- Inspect the current `main` release and relevant Chinese Dictionary, Lessons, Quiz, Flashcards and EducationTile source/data modules.
- Inventory existing Chinese characters, vocabulary, definitions/senses, pinyin/readings, related words, translations, lessons, Quiz questions, Flashcards and EducationTile records.
- Measure current coverage for every supported course/translation pair and identify same-language gaps.
- Inspect the current dictionary data model and retrieval path to determine whether context, related-word and pinyin-family data can be represented without a database migration.
- Assess polyphonic-character representation, tone normalization, neutral-tone handling, character variants and duplicate detection.
- Review content provenance and licences, including dictionary/translation sources and any stroke-order assets.
- Record the U3.4 visual, mobile and performance baseline; identify which feature/language assets are already lazy-loaded.
- Produce a gap report, dependency map, risk register and recommended implementation architecture. No application edits, data imports, staging writes or Production changes in this phase.

**Exit gate:** baseline inventory and feasibility report are evidence-backed; no unsupported content-count assumptions remain.

### Phase 1 — Requirements, data contract and content architecture

- Convert the Phase 0 findings into a field-level Chinese content schema and authoring/validation contract.
- Define how a character links to common contexts, related words, pinyin readings, tone groups, meanings and per-language translations.
- Define pinyin normalization and family lookup rules, including polyphonic characters, neutral tone, Unicode normalization and deduplication.
- Set measurable content-volume and coverage targets from the audited baseline; define the 80/20 new-versus-reused content policy only where appropriate and explicitly record source provenance.
- Define automated linguistic validation, publication status and a live-site correction workflow. Per the owner's explicit instruction (2026-12-08), mark AI-assisted Chinese content approved for live publication and community review; do not represent it as independently human-reviewed. Preserve provenance and correction history.
- Record that Chinese Dictionary catalogue expansion is deferred to Phase 2. Phase 1 may define the future target and indexing contract, but must not add characters or vocabulary to the catalogue.
- Choose static/lazy-loaded language packages, indexed lookup or existing backend structures based on evidence. Any proposed schema/RPC/migration change must be documented and separately reviewed before it is applied.
- Finalize the phase-specific UI acceptance criteria using the U3.4 Dictionary design as the visual reference.

**Exit gate:** approved content model, target matrix, provenance/licensing plan, validation rules, owner-directed publication/correction policy and UI behaviour contract. Phase 1 is complete; Phase 2 remains unopened until the owner initiates it.

### Phase 2 — Chinese Dictionary expansion

- Implement the approved data model and content pipeline.
- Deliver Common Contexts, Related Words and the Pinyin Family section in the order and hierarchy specified above.
- Make family characters selectable and ensure navigation opens the correct character and reading.
- Integrate selected-language translations and immediate selector refresh.
- Preserve character grid sizing, pinyin placement, stroke-order functionality, free unlimited search and the U3.4 Dictionary gradient/panel/control visual system.
- Add focused tests for search, detail rendering, context links, related-word relevance, pinyin-family membership, tone grouping and navigation.

**Exit gate: PASSED — 2026-12-09.** The complete Dictionary scope passed static/content checks, **27/27 Node tests** and **29/29 focused Chromium tests** across representative characters, readings, search/detail navigation and translation languages. Evidence: [workflow #48248793282](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48248793282), final head `318a89066c5e9137e7eef9a36500c77f75239a73`.

### Phase 3 — Chinese Lessons expansion

- Owner direction (2026-12-09): bring the permanent Chinese lesson library to **72 lessons**, matching the verified Malay permanent lesson capacity. Main baseline is **17 lessons** (7 Beginner / 5 Intermediate / 5 Advanced); add **55** new lessons to reach 72, distributed as 17 additional Beginner, 19 Intermediate and 19 Advanced lessons (final distribution: 24 / 24 / 24).
- Cover a coherent progression: pronunciation and character literacy; everyday communication; numbers, time, places, food, transport and daily life; core grammar and sentence patterns; contextual vocabulary and reading; intermediate narrative/description; advanced register, cohesion, argument, media and practical writing.
- Each lesson must retain the established Chinese lesson schema, original Chinese explanations/examples, tone-marked pinyin aligned with the exact Chinese text, English support, multiple practice questions with validated answer indices, mistakes/learning tips and lesson breakdown where appropriate.
- Provide Malaysian Malay support-language translations for all new lesson IDs using the existing translation contract; preserve Chinese–Chinese and Chinese–English behaviour and immediate selector refresh.
- Integrate context vocabulary and pinyin consistently with Dictionary data where reuse is linguistically sound; do not mechanically inject all 1,710 Dictionary headwords into lessons.
- Keep permanent lessons separate from Daily Learning. Do not change allowances, lesson progress IDs, database schema/RPCs or existing content identity without a documented need and explicit review.
- Verify all 72 permanent lessons across Beginner / Intermediate / Advanced, practice coverage, course/translation refresh (including same-language pairs), progress persistence, lazy loading and responsive UI.

**Progress (2026-12-09): COMPLETE.** Two batched tranches added 55 lessons, bringing the permanent catalogue to **72 lessons** (24 Beginner / 24 Intermediate / 24 Advanced) with **442 practice questions**. Malaysian Malay support covers all 72 IDs. A translation-quality audit replaced 55 generic summaries/explanations with topic-specific Malay content; the focused validator rejects those placeholders. Two additive allowlist migration drafts cover all 55 new IDs and remain unapplied pending explicit database/release approval. Source validation passed; all 17 baseline lesson records are byte-for-byte unchanged and `lessons.js` progress runtime is byte-for-byte unchanged from main. Focused workflow [#48253881607](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48253881607) passed syntax, content/translation/practice validation, **18/18 Node tests** across three focused files and **12/12 Lessons browser tests**, including Chinese–English, Chinese–Chinese and Chinese–Malay switching and responsive checks. No Supabase migration or Staging/Production data write has occurred.

**Exit gate: PASSED — Phase 3 COMPLETE.** 72 unique permanent Chinese lessons are available across the three difficulty levels; content/schema/pinyin/translation/practice validators pass; focused Lessons browser, same-language selector, responsive checks and the existing-progress-preservation audit pass (all 17 original lesson records and the Lessons persistence runtime are byte-for-byte unchanged; no authenticated save/resume browser test was run because persistence code was not modified). Human linguistic accuracy review is deferred until after the update reaches the main website, per the owner's latest clarification.

### Phase 4 — Chinese Quiz expansion

**Status: COMPLETE — 2026-12-09.** Content, selected-language runtime, Staging imports and authenticated database-backed session verification passed.

- Expanded the Chinese Quiz English-support bank from 145 to **585 questions**: 348 knowledge and 237 Chinese-translation items. Added **440 questions** across all 55 Phase 3 lessons. Difficulty distribution: Beginner 187, Intermediate 193, Advanced 205.
- Added a complete Malaysian Standard Malay support-language bank of **585 questions** across the same 72 Chinese lessons: 348 knowledge and 237 Malay-to-Chinese translation items. Chinese remains the learning and answer language. The selected support language is Malay, not a Malay-learning course with Chinese translation.
- Preserved the original 145 baseline records in the authoring packs. All 72 permanent Chinese lessons have Malay body translations; all 72 have **442 Malay practice prompts and 1,768 translated answer options**.
- Implemented the selected-translation runtime for Chinese Quiz. Availability and session creation filter by the saved/requested support language and accept English, Malay or Chinese. English and Malay sessions each require a fresh support-language-to-Chinese translation item. Authenticated-only function grants and answer-key redaction are preserved.
- Added question validators, Node tests, mocked rendering tests and Cloudflare Pages answer-key artifact hygiene. Draft answer-key source packs remain excluded from preview and Production artifacts.
- **Staging only:** after explicit owner approval, applied the additive selected-translation migration and both additive Phase 3 Chinese Lesson catalogue batches to SwiftDictionary Indie Staging. Staging now has **72/72 active Chinese permanent Lessons**. Imported all 585 zh→en and 585 zh→ms Phase 4 records as draft rows; all 1,170 imported rows remain `status='draft'` with `approved_at IS NULL`. No content was promoted to approved status by these imports.
- Added and executed `supabase/tests/u3_5_chinese_quiz_authenticated_staging.sql` against Staging. Both zh→en and zh→ms passed authenticated Beginner (10), Intermediate (15) and Advanced (20) sessions. The test verified availability, selected-language routing, translation-question inclusion, answer-key protection, resume, answer saving, submission and correct completed review. All six sessions passed; the test transaction rolled back its temporary approvals, test users and sessions.
- Updated and executed `supabase/tests/quiz_translation_language_eligibility_fix.sql` against Staging; selected-language filtering and authenticated-only grants passed.
- Reconciled the legacy zh→ms count: **60 direct fill-blank records** (20 per difficulty) plus **three Beginner sentence-typing additions** (`u31-zh-sentence-ms-001` through `003`, added by U3.1 sentence-answer variants) explain the 63 approved legacy rows.
- Latest exact-head workflow [#48286108456](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48286108456) passed on `eedc49c5322486a56010ebeb01fe1579a65821e8`: **15/15 focused Quiz/Lesson Node tests, 7/7 Dictionary/Lesson inventory tests, 16/16 Chromium tests**, all content validators and the generated-artifact idempotence check. Earlier generation workflow [#48279483141](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48279483141) created and committed the full 585-question Malay bank and 72-lesson practice support.
- AI-assisted content is owner-approved for live community review, not independently human/native-speaker certified. Human linguistic accuracy review is deferred until after the update reaches the main website, per the owner's latest clarification.
- **Release boundary:** no merge to `main`, PR, Cloudflare Pages preview or Production deployment occurred. The 585-question zh→en and zh→ms banks remain drafts. Phase 8 release authorization remains separate.

**Exit gate: PASSED.** Phase 4 is complete. Proceed to Phase 5 — Chinese Flashcards and EducationTile expansion — under the same content, language-pair, privacy and regression rules.

## Phase 5 — Chinese Flashcards and EducationTile expansion

**Status: IN PROGRESS — content batch authored and focused content CI passes; full Chromium Games/Flashcards regression is running.**

### Baseline and constraints

- Chinese Flashcards now contain **1,483 cards** (519 characters, 904 vocabulary, 60 phrases). All cards retain Pinyin.
- Current runtime mode eligibility after the Phase 5 batch: Word **1,483**; Definition **201**; English Translation **1,451**; Chinese same-language Translation **227**; Sentence **697**. Definition cues must not contain the answer and must be unique. Sentence cues must contain the target and remain unique after blanking. One extra vocabulary sentence candidate remains excluded because its answer-blanked cue duplicates an already eligible clue.
- Added 36 context-rich Chinese phrase cards, bringing the phrase bank from 24 to 60. Each new phrase has Pinyin, English translation, a distinct Chinese definition and same-language gloss, and a target-bearing example sentence. Added Malaysian definitions and example translations for all 36; their Malay examples remain unreviewed and are not eligible for Malay Sentence Recall. The 119 existing vocabulary example sentences are synchronized into runtime; 118 are enabled. Four pre-existing duplicate Chinese sentence cues were separated with card-specific sentence examples. The 1,483-card bank now has 697 unique eligible Chinese sentence cues.
- Malay support definitions remain available for all 1,483 cards. The runtime exposes 639 Malay example translations, but only **42** are marked reviewed/eligible for Malay Sentence Recall. The Phase 5 changes do not bypass the `exampleMsReviewed` gate. Machine-assisted Malay examples are not represented as human-reviewed.
- The Chinese Flashcard authoring source and generated runtime carry draft metadata, but the existing runtime does not use that metadata as an approval gate. This is an existing publication contract, not a safety barrier. Phase 5 changes remain on the unmerged feature branch; do not create a preview or release them before Phase 6 automated content/licensing QA and Phase 8 explicit release authorization. Human linguistic accuracy review is scheduled after the main website push.
- Staging Chinese EducationTile baseline: **240 questions per pair** for zh→en, zh→ms and zh→zh (720 total); 60 Q, 60 T, 60 L and 60 B per pair, with 20 per type/difficulty. All Staging rows remain preview/pending.
- Preserve the owner-approved EducationTile 80% original / 20% reused mix, stable source IDs, cross-feature exposure rotation and no-repeat behaviour. Keep answer keys private and retain the existing authenticated RPC/session architecture.
- Preserve Flashcards 60/120-second timing, adaptive memory/answer windows, two-second transitions, manual Next round, session restoration, review/Weak Memory, custom cards, allowances and Games-hub navigation. Preserve EducationTile Q/T/L/B/R semantics, nine-tile lifecycle, feedback/transition timing, allowance and Recent Games.

### Phase 5 implementation

- Expanded the Chinese Flashcard source to **1,483** cards: 519 characters, 904 vocabulary and 60 phrases. Strict eligible mode counts: Word **1,483**; Definition **201**; English Translation **1,451**; Chinese same-language Translation **227**; Sentence **697**.
- Regenerated `data/chinese-flashcards.js` from the canonical source pack. Current source/runtime selected fields match for every card. All 1,483 source records remain draft metadata. Added Malay definitions for all cards and 639 machine-assisted Malay examples; only 42 are reviewed and eligible for Malay Sentence Recall. A focused regression ensures all 36 new phrase examples remain pending/unreviewed.
- Added three supplemental packs under `content/educationtile/phase5/`: 60 zh→en, 60 zh→ms and 60 zh→zh questions. Each cross-language pack has 48 original + 12 Quiz-reuse questions (80/20), with Q24/T12/L12/B12 and 20 questions per difficulty. The same-language pack has 60 native Chinese questions, 15 per type and 20 per difficulty. All 180 remain draft/pending.
- Exact-head content and browser workflow [#48296097546](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48296097546) **PASSED** on `aae696db0a5763b4a6c7173368796b7f7ac82c36`: content validation passed; Chromium Games/EducationTile **13/13 passed**; Flashcards **47/47 in-scope tests passed**. The browser filter explicitly excluded two unrelated legacy tests (Dictionary filter panel timeout and outdated Lessons/Quiz banner assertion); they were not counted as passed.
- Verified same-language Chinese Translation Recall, Malay support/review gating, Flashcards mode selection, 60/120-second timing, feedback/transition separation, Next round, session restoration, Weak Memory/review, Games-hub navigation, account-scoped state, allowance, Recent Games, EducationTile Q/T/L/B/R, five-second feedback, separate two-second transitions, desktop/mobile animation and scrolling. The Phase 5 browser and content exit gates are satisfied.

### Release boundaries

- Phase 5 work is isolated on `u3.5-phase5-flashcards-educationtile`. No merge to `main`, PR, Cloudflare Pages preview, Staging content import, content promotion, Production database change or Production deployment has occurred.
- The 180 EducationTile additions remain draft/pending review. Planned Staging inventory after a future separately authorized additive import is 300 per Chinese pair; this is a projection, not a claim about current Staging rows. The current Staging baseline remains 240 per Chinese pair.
- Phase 6 automated structural/duplicate QA and model/corpus licensing verification are in progress; human linguistic review is deferred until after the main website push. Phase 7 cross-feature translation/performance/responsive/accessibility/privacy regression and Phase 8 Staging/release authorization remain later gates.

**Exit gate: PASSED** — exact-head focused content validators and the Chromium Games/Flashcards regression passed. Same-language/cross-language cases, source/review status and answer-key integrity are explicit; timing, session restoration, allowances, Recent Games and responsive behaviour remain intact.


## Phase 6 — Automated content, duplicate and licensing QA

- Run automated structural and schema checks across the consolidated 1,710-entry Chinese Dictionary, 72 Chinese Lessons, 585 zh→en and 585 zh→ms Quiz questions, 1,483 Flashcards and 180 EducationTile questions.
- Exact-head Phase 6 workflow [#48306346835](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48306346835) passed at `e3a00cc69faca4b6d4819d6bc4b19d29ce7ddff9`: 102 Node tests, 37 Chromium browser tests, content validators and syntax checks. Phase 6 is closed through the plan's expressly permitted owner-approved non-blocking licensing/provenance risk path; exact upstream corpus/component attribution is not represented as fully verified.
- Check for duplicate prompts, duplicate answer options, repeated question IDs, mismatched answer keys, missing support-language fields, malformed Pinyin, wrong-language fields, and content assigned to the wrong feature.
- Verify that generated Malay runtime slices exactly match their source and that unreviewed examples remain excluded from Malay Sentence Recall.
- Verify the licensing and provenance of the Argos Translate models and upstream corpora used to generate Malay support content. Record any unresolved package or corpus licence/attribution issue explicitly; do not mark it verified without evidence.
- Keep all machine-assisted content clearly marked as pending human review; do not describe it as native-speaker certified.
- **Human linguistic accuracy review is not a Phase 6 pre-release task.** Per the owner's clarification, Mandarin readings, contextual meanings, polyphonic entries, neutral tone and idiomatic English/Malay/Chinese translations will be reviewed after the update is pushed to the main website.

**Exit gate: PASSED — Phase 6 COMPLETE.** Automated validators, duplicate checks and focused regression tests passed; no unresolved high-severity structural/content defects remain. The owner explicitly approved a non-blocking licensing/provenance risk disposition for this release. This does not certify that every upstream corpus/component licence was independently verified. Conditions: do not redistribute Argos model binaries or training datasets; retain available CC-BY-4.0 attribution information; transparently identify machine-assisted content; make no claim of independent linguistic or legal certification; require separate licensing review before any future model redistribution. Human linguistic review remains a documented post-main follow-up.

### Phase 7 — Responsive, accessibility, performance, privacy and regression verification

### Phase 7 initial static audit — 2026-12-09

**Audit baseline:** `u3.5-phase6-linguistic-qa` at `e3a00cc69faca4b6d4819d6bc4b19d29ce7ddff9`. This is a source-level audit only; it does not substitute for rendered-device, runtime, network or performance measurements.

**Passed (static evidence):**
- Main document contains one `main` landmark, four labelled `nav` landmarks, a labelled main navigation, 239 unique IDs with no duplicate IDs, and 138 static buttons with visible text or an explicit accessible name. Four daily-preference checkboxes are correctly wrapped in labels; the initial static audit's regex-only label check was a false alarm.
- Custom language selectors expose expanded/selected/option semantics and keyboard handling for ArrowUp/ArrowDown, Home/End, Enter/Space, Escape and focus restoration after selection. Visible focus styling exists in the shell and feature stylesheets.
- Responsive breakpoints and reduced-motion rules exist in the shell, Lessons, Quiz, Dashboard and Games styles/runtime. Feature CSS is loaded on demand. The feature loader and content loader use deduplicated, on-demand loading paths; Chinese Lessons, Quiz and Flashcards packages are not listed as initial external scripts.
- Source-size comparison against `main`: candidate `index.html` is 406,769 JavaScript string characters versus 405,517 on `main` (+1,252); inline CSS is unchanged at 102,461 characters; inline script content is 246,713 versus 245,816 (+897); both have 18 external script references and one stylesheet reference. These are source-character counts, not compressed transfer bytes or browser timings.
- The content loader's listed Chinese Dictionary source assets total approximately 1,136,139 characters; Chinese Lessons 634,794; Chinese Flashcards 933,421. The larger feature content is registered behind language/feature loading rather than all being referenced as initial external scripts. This is architectural evidence only; actual network request timing and transfer sizes remain unmeasured.

**Initial accessibility findings (both implementation-addressed):**
- `lessonDetailPage` declares `aria-labelledby="lessonDetailHeading"`, but the generated lesson-detail `<h2>` in `lessons.js` has no matching ID; the identifier is absent from the static document and generated heading template. The accessible name reference is therefore unresolved when the lesson detail is rendered.
- `flashcards.js` creates five modal/alertdialog patterns with `aria-modal="true"`, but the Flashcards script contains no focus call, focus trap, Escape-key handler or autofocus. Its `flashOverlayRoot` is appended directly to `document.body`, outside the Games wrapper dialog, so the Games wrapper's separate focus trap does not contain these nested Flashcards overlays. Keyboard focus can remain behind or escape the active modal. This requires a focused fix and browser verification.

**Blocked / Not Run (remaining):**
- Actual rendered screenshots and visual inspection on real phone/tablet/desktop devices: NOT RUN. Chromium viewport tests are not device screenshots.
- Screen-reader testing and a dedicated automated accessibility engine (e.g. axe): NOT RUN. Keyboard focus lifecycle has been covered for the tested modals and shared selectors.
- Runtime switching across all nine en/zh/ms pairs passed on the main-based verification branch; exact consolidated-candidate rerun is in progress in PR #39.
- Search latency was measured at 412×823 with 4× CPU throttling (English p50/p75 0.8/1.6 ms; Chinese 0.2/0.7 ms; Malay 0.7/1.0 ms). Full cold/warm desktop/mobile LCP/CLS/long-task/memory and actual compressed transfer-byte measurements remain NOT RUN.
- Lazy feature loading passed its targeted browser check. Full network/cookie/storage inspection against production configuration remains NOT RUN.
- Malaysia PDPA applicability, DPO threshold, cross-border transfer basis/impact assessment, privacy notice, retention/data portability and breach-response readiness remain BLOCKED / OWNER-LEGAL REVIEW REQUIRED.
- Full cross-feature regression beyond the selected risk-based tests and existing Phase 6 suite: NOT RUN.

**Static privacy/dependency follow-up:** Comparing candidate `index.html` against `main` found no new external URL/host; only the versioned content-loader script reference changed. A source scan of the shell, loaders and core learning scripts found no common analytics/tracking SDK markers, `sendBeacon` or WebSocket use. Existing Supabase JS and Hanzi Writer CDN dependencies remain. Runtime network capture, cookie/storage inspection and PDPA/international transfer assessment are still NOT RUN. See the updated Phase 7 initial audit archive.

**Historical checkpoint — superseded 2026-12-10:** Phase 7 was IN PROGRESS at this audit stage. The accessibility findings have since been fixed and browser-verified; see the Phase 7 regression closeout below. Before implementing a cumulative U3.5 fix branch, preserve the standing branch rule: use a focused branch from current `main` unless the owner explicitly authorizes a cumulative branch based on the Phase 6 candidate. No application code, database, preview or deployment was changed in this audit.


**Historical kickoff status — superseded 2026-12-10.** Phase 7 is now COMPLETE as documented below.

- Test Dictionary, Lessons, Quiz, Flashcards and EducationTile on representative phone, tablet and desktop viewports; inspect actual rendered screenshots for clipping, overlap, overflow, stale UI and interaction defects.
- Test keyboard/focus/accessibility behaviour for new detail sections and pinyin-family character navigation.
- Test all supported course/translation pairs, same-language pairs, language switching in both directions and return-to-previous-language refresh.
- Measure cold/warm mobile and desktop performance on constrained and normal profiles: HTML/JS/CSS/data transfer, request count, startup and feature-navigation time, long tasks, layout shift, DOM growth and memory where tooling permits.
- Confirm Chinese content packages remain lazy/on-demand and pinyin-family lookup does not require downloading the entire dictionary.
- Run risk-based focused, cross-feature or full regression according to the changed dependency surface; report each check as Passed, Failed, Blocked, Not Applicable or Not Run.
- Review Malaysia PDPA applicability, international privacy/age considerations, content/data licensing and cross-border processing where relevant. Do not represent the review as legal certification.

### Phase 7 accessibility remediation progress — 2026-12-09

- Fixed A11Y-01 by assigning `id="lessonDetailHeading"` to the generated lesson-detail heading referenced by `#lessonDetailPage[aria-labelledby]`.
- Fixed A11Y-02 at implementation level by adding a shared Flashcards body-level modal focus manager: initial focus, Tab/Shift+Tab trap, Escape-to-existing-close-action and focus restoration.
- Added Playwright coverage in `tests/browser/u3-5-phase7-accessibility.spec.js` and a focused workflow `.github/workflows/u3-5-phase7-accessibility.yml`.
- The focused fix branch was created from current `main`; PR [#36](https://github.com/WhiteWingCat/swiftdictionary/pull/36) was merged into `u3.5-phase6-linguistic-qa` only. Candidate integration commit: `8273ac193b42d249fe5f6c7e8bc9941f91b08e4b`. `main` application files remain unchanged.
- Source reinspection confirms both implementation changes are present, and the changed `lessons.js`, `flashcards.js` and Playwright spec each passed a JavaScript V8 syntax parse. No GitHub Actions run or status check was returned for the candidate integration commit; the workflow's `node --check` step and Playwright browser tests are still **NOT RUN / UNVERIFIED**. These findings are implementation-addressed but browser-verification-pending, not closed.
- Full details: [Phase 7 accessibility remediation archive](conversation-archive/2026-12-09-u3-5-phase7-accessibility-remediation.md).

### Phase 7 execution update — 2026-12-09

- Both initial accessibility defects are implementation-addressed: the generated lesson detail heading now matches its `aria-labelledby` target; Flashcards body-level modals now manage initial focus, Tab/Shift+Tab trapping, Escape and focus restoration.
- The first focused run exposed a mock-auth fixture race (About acknowledgement was not awaited); the fixture was corrected to wait for the acknowledged mock account. A separate old Hanzi Writer test attempted to click the mobile-only filter opener on desktop and did not wait for the Chinese content package; that test setup was corrected to use the visible selector and await package readiness.
- Main-based Phase 7 verification run [#48325799165](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48325799165) passed **17/17 Chromium tests** including accessibility, all nine language pairs, responsive layouts, EducationTile scroll behaviour, lazy loading, Chinese stroke-order lazy loading and constrained search latency. This is evidence on the `u3.5-phase7-accessibility-verify` branch based on `main`, not yet the consolidated Phase 6 candidate.
- Responsive viewport audit passed at 360×800, 768×1024 and 1280×900 for Dictionary, Lessons, Quiz and Games hub. Document/body widths were 350/350, 758/758 and 1270/1270 respectively; no horizontal overflow detected.
- Under 4× CPU throttling at 412×823, Dictionary search p50/p75: English 0.8/1.6 ms; Chinese 0.2/0.7 ms; Malay 0.7/1.0 ms. These are browser-test render timings, not real-user benchmarks or full page-load performance metrics.
- Candidate source inspection confirms the same-language pair support and accessibility implementations are present in `u3.5-phase6-linguistic-qa`. A test-only verification harness was opened in [PR #39](https://github.com/WhiteWingCat/swiftdictionary/pull/39), targeting the candidate branch without modifying application code; exact-candidate Chromium evidence subsequently passed; see the 2026-12-10 Phase 7 regression closeout below.
- Static privacy scan found no new external host, common analytics SDK marker, `sendBeacon` or WebSocket compared with `main`. Existing Supabase JS, Google OAuth and Hanzi Writer CDN/provider flows remain.
- Privacy review found the Terms page is still an explicit publication placeholder and no standalone Privacy Policy link/page was found in the main shell. PDPA applicability, DPO threshold, cross-border processing/transfer basis, processor contracts, retention, data portability and breach-response requirements remain unresolved. These are deferred pre-publication / Phase 8 owner-legal review items, not Phase 7 blockers per the owner's 2026-12-10 direction. See [Phase 7 privacy and PDPA risk review](conversation-archive/2026-12-09-u3-5-phase7-privacy-risk-review.md). An internal [Privacy Notice draft](legal/PRIVACY-NOTICE-DRAFT.md) has been prepared on the docs branch with explicit owner/legal confirmation placeholders; it is not published, not linked from the website and not an approved legal notice.

### Exact consolidated-candidate regression — 2026-12-09

- Test-only PR [#39](https://github.com/WhiteWingCat/swiftdictionary/pull/39) was merged into `u3.5-phase6-linguistic-qa` as commit `ba77beb91101f0348398a74d3977679c8d638034`. It adds only two Phase 7 Playwright specs and a workflow; no application code, content, Supabase, or deployment configuration changed.
- Candidate workflow [#48326285697](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48326285697) passed **21/21 Chromium tests** and JavaScript syntax checks on the candidate PR merge ref before merge. It covers both accessibility fixes, all nine language pairs, phone/tablet/desktop overflow, mobile Lessons/Quiz/Dictionary, EducationTile viewport preservation, feature lazy loading, constrained search timings, Chinese Pinyin Family, Chinese Lessons in Malay and Chinese–Malay Quiz content.
- Exact candidate constrained-search timings at 412×823 / 4× CPU: English p50/p75 0.7/1.2 ms; Chinese 1.0/1.4 ms; Malay 0.8/1.2 ms. These remain test-handler timings, not full page-load performance.
- Candidate-responsive measurements match the main-based audit: document/body width 350/350 at 360 px, 758/758 at 768 px, and 1270/1270 at 1280 px; no horizontal overflow in the tested feature shell pages.
- The candidate verification harness is now retained on the candidate branch for repeatable regression. `main` remains unchanged. A complete browser-suite workflow is being added through test-only PR [#40](https://github.com/WhiteWingCat/swiftdictionary/pull/40); the latest run [#48327776566](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48327776566) is in progress. The workflow excludes the live-preview-only visual test because no preview URL has been authorized or created; environment-gated Phase 6 live/performance tests remain skipped when their URLs are absent.

**Exit gate (satisfied 2026-12-10):** no unresolved release-blocking correctness, security, accessibility, responsive or tested performance regressions within the risk-based candidate scope; evidence is tied to the exact candidate. Privacy/legal publication readiness is explicitly deferred by owner direction to pre-publication / Phase 8 review, not treated as a Phase 7 blocker.

### Phase 7 closeout — 2026-12-10

**Status: COMPLETE — risk-based exact-candidate regression accepted.** This closeout supersedes the earlier Phase 7 IN PROGRESS / privacy-blocked checkpoints above.

- Candidate workflow [#48326285697](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48326285697) passed 21/21 Chromium tests and syntax checks on the consolidated U3.5 candidate. Coverage: both accessibility fixes, all nine en/zh/ms course/translation pairs, phone/tablet/desktop overflow, mobile Lessons/Quiz/Dictionary, EducationTile viewport preservation, lazy feature loading, constrained search timings, Chinese Pinyin Family, Chinese Lessons Malay and Chinese–Malay Quiz rendering.
- Main-based verification [#48325799165](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48325799165) passed 17/17 Chromium tests. PR #41's axe-core audit passed with no critical/serious violations across Dictionary, Lessons, Quiz, Games hub and Flashcards setup modal; moderate landmark/heading warnings remain. Responsive checks at 360×800, 768×1024 and 1280×900 found no horizontal overflow in Dictionary, Lessons, Quiz or Games hub.
- Optional historical full-suite run [#48327776566](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48327776566) failed with 204 passed, 20 failed and 28 skipped. Logs were inspected; failures reflect stale historical fixtures/assertions (legacy Malay-disabled assumption, 17-vs-19 lesson support count, old Dashboard/Quiz selectors and style expectations, and one timeout). They are not counted as passed; no application defect was confirmed from those stale assertions. The run is not the Phase 7 acceptance gate under standing regression rules 15–16. PR #40 remains unmerged and is not required for the current scoped CI gate.
- **Deferred / Not Run:** physical-device screenshots; screen-reader/assistive-technology testing; full cold/warm LCP/CLS/long-task/DOM/heap/transfer-byte measurements; production-config runtime network/cookie/storage capture. The available 4× CPU search-handler timings are not full-page performance metrics.
- Privacy/legal publication readiness is **DEFERRED / NOT A PHASE 7 BLOCKER** per owner direction. Internal `legal/PRIVACY-NOTICE-DRAFT.md` contains `[PUBLIC OPERATOR NAME — TO BE PROVIDED BY OWNER]` and `[PUBLIC CONTACT EMAIL — TO BE PROVIDED BY OWNER]`; it remains unpublished, unlinked and not legally approved. PDPA scope, DPO screening, transfers, processor terms, retention/rights and breach response remain pre-publication / Phase 8 review items. No legal compliance claim is made.
- No Staging/Production database or configuration changes, migrations/imports, main merge, Pages preview or Production deployment occurred.
- Full evidence and failure triage: [Phase 7 regression closeout archive](conversation-archive/2026-12-10-u3-5-phase7-regression-closeout.md).

### Phase 8 — Staging review and release authorization

**Status: STAGING REVIEW ACCEPTED; exact-head automated regression SATISFIED. Production migration/content-promotion authorization remains pending.**

- Candidate branch: `release/u3.5-phase8-preview`; draft [PR #42](https://github.com/WhiteWingCat/swiftdictionary/pull/42), current head `3034ea287d41a6420ce3f6aca6a056e9fb081c5e`. PR #42 targets `main`; no main merge has occurred. PR #46 was merged into the release branch only.
- Latest Cloudflare Pages Staging preview: [exact commit preview](https://10d57425.swiftdictionary.pages.dev); [branch preview](https://release-u3-5-phase8-preview.swiftdictionary.pages.dev). The preview routes to isolated SwiftDictionary Indie Staging; Pages and build-routing guard passed.
- Related Words: 2,116 complete records, 3,119/3,506 legacy rows resolved (89.0%); 387 unresolved/ambiguous rows remain hidden. Exact-head artifact/provenance + Node 30/30 and Chinese Dictionary/first-load/Pinyin browser checks passed.
- Chinese example Pinyin: all 1,676 examples have complete pinyin or safely suppress incomplete readings. Related Words, Pinyin Family, cross-language detail translation and first-route loading regressions passed.
- Exact-head CI on `3034ea2` passed: Phase 2 Chinese Dictionary 33/33; U2.7 filters 6/6; Phase 7 23/23; Games/EducationTile 13/13; Flashcards/Recall 47/47; English Dictionary/Collections 22/22; local authenticated Supabase Auth/RPC and Quiz foundation; PostgreSQL ACL and U2.7 lesson-start allowance; Cloudflare Pages/build routing. The obsolete Workers Builds check failed but that disconnected integration is retired and not a release gate.
- The legacy U2.7 category/Pinyin browser test failed twice on `2a08269` because the test helper did not wait for the asynchronously loaded Chinese package's first render. The helper now waits for `aria-busy=false` and the first-page indicator; the U2.7 and Phase 2 suites both pass on the current exact head. No application runtime change was required.
- Staging Quiz content: **497 new zh→en rows and 585 zh→ms rows** are active for review; 88 older English draft revisions remain draft because newer approved revisions already exist. Staging EducationTile: 180 rows are preview/pending-review, 60 each zh→en/ms/zh, combined with the existing 240 per pair (300 per pair). The 180 new rows are not Production-approved.
- Production read-only audit: the three U3.5 migrations below are present in Staging but absent in Production. Production has 17 active Chinese permanent lesson catalogue rows (Staging 72), 208 approved zh→en Quiz rows and 63 approved zh→ms legacy fill-blank rows; it has 2,160 approved EducationTile rows. The 497 zh→en and 585 zh→ms new Quiz rows are not imported/promoted to Production.
- Required Production migrations:
  1. `20261209150000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql` — replaces two private Chinese Quiz RPC implementations to use the selected support language; implementations use SECURITY DEFINER with empty search_path and authenticated-only execute grants.
  2. `20261209150000_u3_5_chinese_lessons_batch01.sql` — additive catalogue entries.
  3. `20261209153000_u3_5_chinese_lessons_batch02.sql` — additive catalogue entries.
  The lesson batches add 55 IDs not currently present in Production. Rollback can restore prior RPC definitions from `20261123122000_swiftdictionary_update_2_8_0_chinese_quiz_runtime.sql` and deactivate/remove the exact 55 catalogue IDs if no dependent data has been added. All three passed Staging application and authenticated session verification. **Do not apply them until the owner explicitly authorizes the Production database action.**
- The 497 zh→en and 585 zh→ms active Quiz rows are a separate Production content-promotion decision; they must not be silently imported as a side effect of the code merge. Keep the 180 EducationTile additions pending until separately approved.
- Human/native linguistic accuracy review remains deferred until after the main website push; AI-assisted content is not independently certified. The internal Privacy Notice remains unpublished with owner-supplied placeholders; legal/privacy publication readiness is not cleared.
- The exact release-readiness archive and Production boundary are recorded in [U3.5 release readiness and Production migration gate](conversation-archive/2026-12-10-u3-5-release-readiness-and-production-migration-gate.md).

**Automated regression exit gate: SATISFIED.** Phase 8 Staging review is accepted. The remaining gate is explicit owner authorization for the three Production migrations and any Quiz content promotion. Merge to `main` and verify the Cloudflare Pages Production deployment only after the approved Production actions have been completed. No Production write/migration, main merge or Production deployment has occurred.




## 5. Design and implementation constraints

- **Owner batch-size requirement (2026-12-09):** plan dictionary expansion in batches of at least 100 distinct, non-duplicate Chinese character entries. Internal commits may be smaller, but each completed/presented content batch should total 100+ characters. Preserve provenance, pinyin/readings, sense quality, en/zh/ms translations and automated validation; never add filler merely to meet the count.

- **Visual continuity:** U3.4 Dictionary is the canonical reference. Preserve its blue-to-purple gradient, raised blue/purple controls, panel depth, readable contrast and responsive spacing. Do not regress to a generic dark global background or white panels.
- **Search:** dictionary lookup remains free and unlimited; do not subscription-gate character, word-grid, pinyin or related-character discovery.
- **Performance:** keep the initial Dictionary shell lean; load only required Chinese data and feature assets on demand. Use indexed/sharded lookup for large pinyin-family and related-word relationships.
- **Data integrity:** preserve account isolation, saved words, preferences, lesson progress, Quiz sessions, Flashcards state, EducationTile state and Supabase RLS/security.
- **Architecture:** prefer existing structures and static/lazy language packages where they meet requirements. Do not introduce paid infrastructure or recurring services without explicit approval.
- **Database:** no Production Supabase schema/data/RLS/RPC/configuration change or migration without explicit approval. No database change is assumed by this plan.
- **Branches:** documentation stays on `docs/master-development-record`; future implementation uses one focused feature branch created from the then-current `main`, unless the owner explicitly approves a cumulative branch. Do not create an implementation branch or modify application code merely to finalize this plan.
- **Hosting:** Cloudflare Pages remains the intended hosting platform. GitHub Pages is not an alternative Production target; its existing publishing configuration remains a separate U3.4 release-closeout item.
- **Scope boundaries:** U3.5 is Chinese Expansion. English expansion, Malay expansion, subscriptions, Japanese preparation and Japanese launch remain in their previously accepted later roadmap positions. Do not silently pull those milestones into U3.5.

## 6. Release roadmap after U3.4

1. U3.4 — UI, Achievements and Quality of Life: merged to `main` on 2026-12-08; post-merge Cloudflare Production confirmation remains a separate closeout check.
2. **U3.5 — Chinese Expansion:** this finalized plan.
3. U3.6 — English Expansion.
4. U3.7 — Malay Expansion.
5. U3.8 — Subscriptions.
6. U3.9 — Japanese preparation and performance.
7. U4.0 — Japanese.

## 7. Current authorization boundary

The owner approved the U3.5 plan and Phases 1–7 are complete. AI-assisted linguistic content is owner-approved for live community review; this is not a claim of independent human/native-speaker verification. Provenance and correction history remain recorded. On 2026-12-10 the owner explicitly authorized Phase 8 and a consolidated isolated Staging preview. The preview uses SwiftDictionary Indie Staging only. No Production Supabase schema/data/RLS/RPC/configuration change, Production migration, main merge or Production deployment is authorized by this Phase 8 preview approval. A separate explicit owner release approval is required for each Production action.


## 2026-12-09 — 153-character batch implementation

- Added 153 new, distinct Simplified Chinese character entries to `data/chinese-dictionary-u3-5.js`, increasing the total catalogue from 854 to 1,007 unique characters (725 baseline + 282 U3.5 additions).
- Each record includes pinyin, English gloss, Chinese explanation, Malaysian Malay definition, a contextual Chinese example, related vocabulary, category and provenance. All are marked owner-approved for live community review under the existing AI-assisted basis, not independently native-speaker certified.
- Updated the Chinese content package version/cache-busting URL and the focused tests; added a browser acceptance test for searching and opening 橘 and switching its related-word translation to Malay.
- Added the source/licence provenance record for the new batch. CC-CEDICT-derived material remains subject to CC BY-SA 4.0 attribution/share-alike requirements; Unihan retains Unicode License v3 notice. No personal data is involved, so no PDPA processing change is introduced by this static content-only expansion.
- Initial workflow #48229845829 failed because two catalogue-count assertions still expected 854; corrected to 1,007 and the new-entry count to 282. Corrected runs #48229906489 and #48229916449 were not yet complete at the time of this note.
- No Supabase, Staging or Production data writes; no Staging preview; no main merge or deployment.


## 2026-12-09 — Phase 2 dictionary expansion and structured-detail continuation

- Added 161 new single-character entries in tranche 8, taking the catalogue to 1,268 unique characters / 543 U3.5 additions.
- Completed structured detail coverage for all 100 seventh-tranche characters. Detail dataset total: 244 characters, 488 Common Contexts and 732 Related Words, each translated to English, Chinese and Malaysian Malay.
- Added explicit reading/sense mappings for 炸、夹、择、降、供、屏、扇、露、绷、刹 in tranche 8.
- Focused workflow #48236990803 passed 17/17 Node tests and 25/25 Chromium tests. Workflow #48237159600 passed 17/17 Node and 25/25 Chromium tests on the latest branch head.
- The eighth tranche uses original AI-assisted drafts approved for live community review; it is not independently human/native-speaker certified or individually line-verified against CC-CEDICT/Unihan.
- No Supabase write/migration, Staging preview/data change, main merge or Production deployment occurred.


## 2026-12-09 — Phase 2 final Dictionary tranche closeout

- Final 110-character tranche added 110 catalogue-audited unique entries. Catalogue: **1,710 unique characters**, including **985 net U3.5 additions**. Structured detail coverage: **322 characters / 644 Common Contexts / 966 Related Words**.
- Final focused workflow [#48248793282](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48248793282) passed syntax, **27/27 Node tests** and **29/29 Chromium tests** (32.1 seconds) on `318a89066c5e9137e7eef9a36500c77f75239a73`.
- **Phase 2 COMPLETE.** Phase 3 — Chinese Lessons expansion — is next, not yet initiated. See the [final Phase 2 archive](conversation-archive/2026-12-09-u3-5-phase2-chinese-tranche13-final.md).


## 2026-12-09 — Phase 4 Malay-support clarification and 72-lesson zh→ms supplement

- Reconciled the owner clarification: this is Malay support within the Chinese course (zh→ms), not Chinese translation in the Malay course and not Malay→Chinese answer content.
- Added 72 zh→ms fill-blank draft questions, one for each Chinese lesson, balanced 24/24/24. Chinese remains the answer language; Malay is the translated prompt/explanation language. The pack uses the established fill-blank contract and owner-approved AI-assisted live-review metadata.
- The new pack is separate from the existing 60 legacy zh→ms rows. The previous 60-vs-63 aggregate discrepancy remains unresolved.
- The new validator, tests and GitHub Actions workflow are committed, but CI has not yet reported a run. No SQL import or Supabase write occurred.
- **Phase 4 Malay support remains IN PROGRESS:** the 72-item pack does not yet mirror all 585 zh-en questions into Malay. The 55 new Chinese Lessons' embedded practice-question prompts/options also remain untranslated to Malay. Do not start Phase 5 until these content gaps and the release gates are addressed.
- The Phase 2 Dictionary and all 72 Chinese lesson-body topic/title/summary/explanation translations do include Malaysian Malay. Embedded practice-question translation is a distinct outstanding Lessons gap.
- Detailed session archive: [U3.5 Phase 4B Chinese-course Malay Quiz support](conversation-archive/2026-12-09-u3-5-phase4b-chinese-quiz-malay-support.md).


## 2026-12-10 — Phase 8 remediation continuation checkpoint

The owner requested completion of the remaining Phase 8 work before preparing a `main` merge. The initial loading flash is now fixed and verified: first-route loading cover is immediate, later navigation retains the 120 ms debounce, and focused Chromium tests passed 16/16 (workflow #48477055239). PR #43 was squash-merged into `release/u3.5-phase8-preview`; this is staging-only.

Related Words enrichment remains in progress on `fix/u3.5-related-word-completeness`. The generator now caches per-gloss Argos translations across terms, retains valid gloss pairs and normalizes obvious adjacent duplicate phrases. Automated acceptance requires at least 2,000 generated records, no incomplete pinyin/en/zh/ms fields, valid scripts, no adjacent duplicate phrases, and full-catalogue coverage of at least 3,000/3,506 legacy rows and 85%. Previous run #19 produced 1,751 records and failed; run #24 (#48475907631) was still generating at this checkpoint and must be reconciled with the latest branch head before any PR. Do not lower acceptance thresholds to force a green run.

Cache invalidation was advanced for the modified Chinese detail renderer and content loader (`p7` / `p2` respectively); HTML build revision is `u3.5-dictionary-p2`. The current HTML source is 429,493 UTF-8 bytes (419.4 KiB), with 269,216 inline JavaScript bytes and 102,427 inline CSS bytes. Prior synthetic browser metrics are historical lab results, not current real-user measurements.

Next gates: finish and inspect the generated lexicon; run Node and focused Chromium tests; integrate only the verified changes into `release/u3.5-phase8-preview`; verify the Pages preview; then prepare (but do not execute) the `main` merge pending explicit owner approval. No Production Supabase changes, migration, main merge or Production deployment are authorized.


## 2026-12-10 — Related Words generator validation update

Run #24 produced **2,085** complete records (2,480 candidates; 395 skipped) and a full-catalogue coverage result of **3,080/3,506 rows (87.8%)**. Structural validation passed; 28/29 Node tests passed. The only failing test caught the malformed Argos Malay phrase `Bukuno kuno` in 旧书. The generator was corrected to normalize this specific token fusion to `Buku kuno`, retaining the duplicate-token quality gate. Workflow #25 [#48477621503](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48477621503) is validating the correction. No output has been promoted or merged yet.


## 2026-12-10 — Latest Phase 8 regression checkpoint

The corrected exact-token duplicate checks are committed on `fix/u3.5-related-word-completeness`. Focused Chromium workflow [#48479005208](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48479005208) passed **17/17**, including the initial loading cover and Chinese Dictionary mobile/translation regressions. Draft PR #44 targets `release/u3.5-phase8-preview` only; its current Pages preview for `f273e65` deployed successfully at [a3d4b80f.swiftdictionary.pages.dev](https://a3d4b80f.swiftdictionary.pages.dev). This preview contains the earlier 2,144-record lexicon; the corrected regenerated inventory is pending CI. Related Words generation workflow #30 [#48478998554](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48478998554) is in progress. Keep the PR draft and do not prepare the main merge until generated-data validation and final-head regression/preview gates pass.


## 2026-12-10 — Phase 8 translation-quality follow-up

PR #44 has been merged into `release/u3.5-phase8-preview` only. The subsequent content audit found 210 records with Argos music-note artefacts; the earlier structural tests did not catch these. Draft PR #45 adds artefact stripping/rejection, regression assertions, and broader browser-workflow path filters for the related lexicon/detail script. Its interim Pages preview for `d5af006` is [41578848.swiftdictionary.pages.dev](https://41578848.swiftdictionary.pages.dev) and still contains the pre-filter data. Regeneration workflow #41 [#48485747357](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48485747357) is still running; rerun against the latest PR head if its push fails due branch drift. Current staging HTML source is 429,872 bytes (419.8 KiB), inline JS 269,595 bytes, inline CSS 102,427 bytes. Latest browser run passed 17/17, but a final-head run is still required. Phase 8 remains open until regenerated data, cache busting, final browser regression and refreshed Pages preview are verified. No main or Production change.


## 2026-12-10 — Clean staging reconstruction

PR #45 must not be merged as-is: its feature branch is stale relative to staging and would remove the immediate first-load loading-cover guard and its browser regression. A clean branch `fix/u3.5-related-translation-artifacts` has been created from `release/u3.5-phase8-preview`, with only the follow-up generator/tests/cache/workflow changes. The original loading fix is preserved. Workflow #42 [#48487594459](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48487594459) is generating the validated lexicon; copy its output to the clean branch, then open a new staging PR and verify browser/Pages. Do not merge PR #45.


## 2026-12-10 — Phase 8 staging preview ready

Clean PR #46 [link](https://github.com/WhiteWingCat/swiftdictionary/pull/46) is open against `release/u3.5-phase8-preview`; stale PR #45 was closed because its branch would revert the immediate-first-load loading-cover guard. The final checked-in Related Words lexicon contains 2,116 complete records (2,115 CC-CEDICT + 1 FMLD), 57 contextual overrides, and resolves 3,119/3,506 legacy rows (89.0%). The whole-artifact audit found and corrected 18 further malformed/semantically corrupted translations; no remaining symbol/formatting artefacts or Han text in Malay remain. Exact-head artifact/provenance and Node workflow #48507090979 passed 30/30 Node tests; exact-head Chromium workflow #48507091031 passed 17/17. Cloudflare Pages preview for commit `cecaddf` deployed successfully: [https://45f1a5f3.swiftdictionary.pages.dev](https://45f1a5f3.swiftdictionary.pages.dev), branch alias [https://fix-u3-5-related-translation.swiftdictionary.pages.dev](https://fix-u3-5-related-translation.swiftdictionary.pages.dev). Current HTML source remains 429,872 bytes (419.8 KiB), inline JS 269,595 bytes, inline CSS 102,427 bytes. Related lexicon is lazy-loaded on first Chinese detail view. Technical gates passed; owner preview acceptance remains pending. No main or Production changes.


Residual coverage: 387/3,506 legacy rows remain unresolved (11.0%) because their terms are absent from the pinned exact-match CC-CEDICT source or fail paired translation quality checks. The resolver omits them rather than exposing incomplete or guessed content. Full coverage requires another compatible licensed lexicon and/or human review.


## Phase 8 final translation-quality correction — SUPERSEDED BY FINAL STAGING CHECKPOINT

Manual sample review found semantic quality gaps beyond the initial structural checks. The final PR #46 candidate includes same-reading gloss aggregation, editorial-parenthetical cleanup, a pinned FMLD fallback, and contextual English/Chinese/Malay corrections for all identified corrupted entries. The strict artifact audit found 18 additional malformed/semantically corrupted rows and these were corrected; the earlier `乖巧` and `一套` fixes are retained. PR #47 and PR #48 were closed as redundant; their relevant corrections are consolidated into PR #46.

Final exact-head metrics: 2,116 records from 2,480 unique terms; 3,119/3,506 legacy rows resolved (89.0%); 364 skipped terms; 57 contextual overrides; 2,115 CC-CEDICT records and 1 FMLD record. Artifact/provenance + Node workflow #48507090979 passed 30/30 Node tests; Chromium workflow #48507091031 passed 17/17. Preview for final commit `cecaddf`: https://45f1a5f3.swiftdictionary.pages.dev. The 387 unresolved rows remain hidden rather than guessed. Owner review is pending. No main or Production changes.

### Consolidation and workflow decision — 2026-12-10

The full offline Argos/CTranslate2 regeneration attempt [#48498275289](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48498275289) ran for approximately 13 minutes without reaching its first batch progress output and was cancelled before validation or commit. To avoid blocking the staging handoff, the existing 2,116-record candidate was corrected deterministically and validated as a committed artifact. The PR CI now runs fast artifact/provenance and Node validation rather than waiting for full model generation. The generator source retains the contextual corrections for a future offline regeneration; a fresh full-model regeneration is not claimed complete.

### Source and attribution

The pinned CC-CEDICT and FMLD sources are both CC BY-SA 4.0. The generated lexicon includes per-record provenance and source counts, and the About dialog visibly attributes both sources, links the licence, and discloses machine-assisted Chinese/Malay explanations.


### Chinese example pinyin follow-up — 2026-12-10

The staging review identified partial pinyin in Chinese Dictionary examples. The 1,676-example audit first found 153 sentences with unmapped characters. Added 137 CC-CEDICT-backed supplemental readings and connected the fallback to all loaded single-character dictionary records; normal and sense-specific renderers now fail closed instead of showing partial pinyin. The full-catalogue Chromium regression passed **18/18**, including the all-example audit (1,676/1,676). Final candidate `cb391ea5e6c4876a7b971f64597480e9910055e5`; Pages preview https://8cd02635.swiftdictionary.pages.dev. PR #46 remains open; no Production changes.
