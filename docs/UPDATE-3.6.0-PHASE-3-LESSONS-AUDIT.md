# U3.6 Phase 3 — English permanent Lessons audit and implementation handoff

**Date:** 2026-12-11  
**Status:** 72 permanent English Lessons authored; Phase 3 verification and earlier tranche QA remain open; Phase 4 Daily Learning expansion started  
**Application baseline:** `main` at `8690c5afaae5c698294036a23033db707d275507`  
**Feature branch:** `u3.6-phase2-english-dictionary` (continuous U3.6 application branch; no phase-specific branch)  
**Scope:** Permanent English Lessons only. Daily Learning is the next separate phase.

## 1. Confirmed target

- Current English permanent Lessons: **20** (Beginner 8 / Intermediate 6 / Advanced 6).
- Target: **72** (Beginner 24 / Intermediate 24 / Advanced 24).
- Net additions required: **52**.
- Preserve every existing lesson ID and all account progress identity.
- English is an independently authored curriculum, not a translation of Chinese or Malay lessons.
- Each lesson must provide English learning content and complete Simplified Chinese and Malaysian Standard Malay support for topic/title, summary, explanation, examples, key points, mistakes and practice prompts/options/feedback.
- British/American English remains a separate preference from the selected translation language. Shared teaching content is not duplicated; regional distinctions are labelled where relevant.

## 2. Source/runtime findings

Inspected current `main` at `8690c5afaae5c698294036a23033db707d275507`:

- `data/languages/english-lessons.js` is the English base catalogue.
- `data/english-lessons-expansion.js` appends the existing U2.9 curriculum records to the base catalogue.
- `js/core/content-loader.js` loads English Lessons lazily and flattens the three difficulty arrays into the lesson package while preserving the difficulty.
- `data/languages/malay-lesson-translations.js` contains a machine-assisted Malay support map for English and Chinese lesson records. Its header explicitly says human Malaysian Standard Malay review is pending.
- `data/languages/english-lessons.js` contains legacy Chinese lesson translations; these need a full field-level coverage audit, especially practice prompts/options and feedback.
- `lessons.js` owns the existing lesson rendering, practice, progress, allowance and translation selection behaviour. It should remain the runtime behaviour source; new content should be additive.
- `content/languages/en/manifest.json` still records 20 permanent lessons and a Malay translation coverage declaration of 17 lessons with only topic/title/summary/explanation fields and practice prompts marked source-language-pending. This manifest is stale relative to later Malay support assets and must be reconciled only after exact field-level validation.
- The content loader currently resolves Chinese support from `SWIFT_ENGLISH_LESSON_TRANSLATIONS` and Malay support from `SWIFT_LESSON_TRANSLATIONS_MS.en`. Same-language English must render source content once, without duplicate translation text.

## 3. Curriculum completion plan

Add 52 stable new IDs across three levels, with exactly 24 lessons per level after integration.

**Beginner additions (16):** sound and spelling patterns; articles and countability; pronouns and determiners; present continuous; past simple; future forms; question forms and negation; prepositions of place/time; adjectives and adverbs; comparatives/superlatives; quantifiers; everyday collocations; polite requests; shopping and services; transport and directions; practical reading and short messages.

**Intermediate additions (18):** present perfect contrasts; past continuous and narrative sequence; modal verbs; passive voice; reported speech; first/second/third conditionals; relative clauses; gerunds and infinitives; phrasal verbs; collocations and dependent prepositions; word formation; linking and cohesion; register; workplace email; explaining processes; opinions and evidence; common confusables; UK/US usage awareness.

**Advanced additions (18):** complex clauses and inversion; participle clauses; hedging and stance; precise near-synonyms; connotation and register; idioms and figurative language; argument structure; evaluating evidence; academic style; professional communication; discourse markers; paraphrase and synthesis; editing for concision; critical reading and media literacy; formal writing; presentation and debate; regional vocabulary; integrated reading/writing.

The final titles and IDs must be checked against the actual existing catalogue before authoring. This curriculum map is a coverage plan, not permission to add duplicate objectives or shallow template lessons.

## 4. Required lesson content contract

Every new record must include:
- Stable unique ID, difficulty, topic and topic/category mapping.
- Clear measurable learning objective expressed in the title/summary.
- Substantive explanation with accurate form, meaning, context and useful exceptions.
- At least five key points and at least five natural, varied example sentences.
- Common mistakes with corrected forms and explanations.
- At least five practice questions with plausible distractors, one unambiguous correct answer and answer index validation.
- Complete Simplified Chinese and Malaysian Standard Malay translations for every displayed field, including practice questions/options/feedback.
- AI-assisted provenance and review-pending metadata at batch or item level. Do not claim native-speaker review.

## 5. Regression and safety gates

Focused tests must verify:
- Exact 24/24/24 difficulty totals and 72 unique stable IDs.
- No duplicate IDs or topic/objective padding.
- All required English fields and all zh/ms translation fields, including every practice option and feedback field.
- Correct answer indices and distinct/plausible distractors.
- en→en renders no duplicated translation block.
- en→zh and en→ms render correct field-level translations.
- Switching course/translation selections refreshes Lessons and active lesson detail without unrelated navigation; switching back restores the original selection.
- Existing lesson progress IDs, resume, completion, allowance, typing practice and signed-in account isolation remain intact.
- Desktop/mobile responsive behaviour, accessible focus and reduced-motion behaviour for any changed UI.
- New content stays in lazy-loaded assets; no large lesson catalogue is added to the initial HTML shell.

Risk-based regression should reuse the existing U3.4 Lessons browser workflow and add only targeted content/translation coverage. Do not run unrelated historical full-app suites by default.

## 6. Current gaps and sequencing

- Existing 20 lessons are retained; no ID rewrite or progress reset is allowed.
- The existing English manifest's 17/20 Malay field declaration is not sufficient proof of current field-level completeness. Audit actual runtime records against translation maps before updating counts.
- The dictionary has reached 2,270 headwords, but the U3.6 retained-catalogue translation audit still has a separate backlog of 1,302 legacy headwords without paired Malay/Chinese translated examples. This does not change the Lessons target; keep the dictionary translation remediation separately tracked and do not silently mark it complete.
- No Staging preview, Supabase write/migration, Production change, PR, merge or deployment is authorized by this phase handoff.
- Daily Learning expansion is Phase 4 and follows the Lessons content/runtime acceptance.

## 7. Recovery point

- Plan: `docs/UPDATE-3.6.0-DEVELOPMENT-PLAN.md`
- Approved requirements: `docs/UPDATE-3.6.0-PHASE-1-REQUIREMENTS.md`
- Latest MDR: `docs/MASTER-DEVELOPMENT-RECORD.md`
- Feature branch: `u3.6-phase3-english-lessons`, based on current `main` commit above.

## 8. Implementation checkpoint — 2026-12-11 (updated)

- Owner correction: use the established continuous feature-branch workflow. All U3.6 application work remains on `u3.6-phase2-english-dictionary`; do not create phase-specific branches. The accidentally created `u3.6-phase3-english-lessons` branch is not used. MDR documentation remains on `docs/master-development-record`.
- Added **12** new stable-ID lessons with paired Simplified Chinese and Malaysian Standard Malay support. Current catalogue is **32/72**: Beginner 16, Intermediate 8, Advanced 8. This preserves the approved 24/24/24 final distribution; 40 new lessons remain.
- Beginner additions (8): adjective/adverb choice; comparative/superlative forms; time/place prepositions; future forms; adverbs of frequency; can/could; imperatives and instructions; basic connectors.
- Intermediate additions (2): defining/non-defining relative clauses; gerund/infinitive verb patterns.
- Advanced additions (2): paraphrasing/synthesis; argument/evidence.
- Every new record contains English teaching content, at least five practice questions and answer-index validation requirements; zh/ms assets translate all displayed content and practice prompts/options. The source answer key remains authoritative. Machine-assisted translations await independent language review.
- Added tranche 04 with 15 additional permanent lessons: 4 Beginner, 6 Intermediate and 5 Advanced. The new tranche is lazy-loaded by `js/core/content-loader.js`; the manifest now records 47 lessons and cache version `u3.6.0-phase3-l4`. The focused Node test now asserts 47 unique records and level totals 20/14/13. The tranche includes Chinese and Malaysian Standard Malay title/summary/explanation and localized practice prompts; topic labels, key points, examples and mistakes remain in English, and answer-choice strings remain in English where they test English forms. **Translation/content quality remains incomplete:** the tranche's key points, examples and mistakes are currently source-language text rather than fully translated; it also has only three key points, three examples and two mistakes per lesson, below the approved minimum of five points, five examples and three mistake notes. Do not treat this tranche as acceptance-ready until those fields are completed and validated.
- Static inspection confirmed English assets load after the existing expansion, and Malay support assets load after the base Malay lesson map. Frozen Malay translation maps are extended by replacing the root object safely.
- **Not Run:** Node tests, Chromium/browser/device regression; no CI run was observed for the branch commits. Independent language review remains pending.
- No Staging preview, Supabase operation/migration/write, PR, merge, Production change or deployment occurred.

## 9. Next implementation

Continue on `u3.6-phase2-english-dictionary` until the exact 24/24/24 distribution is reached (40 further lessons), then complete field-level translation QA and focused browser regression before Phase 4 Daily Learning.


## 10. Implementation checkpoint — 2026-12-11 (tranche 04)

- Added 15 permanent English lessons on the existing application branch; total is now **47/72** (Beginner 20 / Intermediate 14 / Advanced 13).
- New topics: countable/uncountable nouns; articles; past continuous; possessives; present perfect experience; past perfect; zero/first conditionals; passive voice; reported statements; gerunds after prepositions; inversion; mandative subjunctive; cleft sentences; academic hedging; parallel structure.
- Updated lazy-load registration, English manifest count/cache version and focused test expectations.
- Quality gate remains open: key points/examples/mistakes need expansion to the approved minimums and full zh/ms translation. Browser regression and Node execution remain unrun. No staging, Supabase, production, PR, merge or deployment activity.
- Continue on `u3.6-phase2-english-dictionary`; next work must complete the 25 remaining lesson IDs and close content/translation quality gaps before Phase 3 acceptance.


## 11. Implementation checkpoint — 2026-12-11 (tranche 05)

- Added 15 further permanent English Lessons on the existing feature branch. Catalogue is now **62/72**: Beginner 22, Intermediate 21, Advanced 19; 10 remain (2 Beginner / 3 Intermediate / 5 Advanced).
- Tranche 05 topics: subject/object pronouns; there is/are; future perfect and future perfect continuous; modal deduction; question tags; relative-pronoun omission; -ed/-ing adjectives; used to/would; causative have/get; nominalisation; mixed/inverted conditionals; concession; participle clauses; counterarguments/rebuttals; register and genre.
- Added tranche 05 English asset and separate Malay translation extension. Updated lazy-loader/cache version to `u3.6.0-phase3-l5`, manifest count to 62 and focused test coverage to include tranche 05 IDs and translation arrays.
- Each new record has five key points, five examples, three mistake notes and five practice items. Translation fields are machine-assisted drafts. Practice option wording and example sentences remain in English where they test English grammar; the localized practice prompts and teaching prose are translated. Some generic guidance/option patterns still require editorial review for lesson-specific fit.
- Node tests and browser/device regression have not been run. No staging, Supabase, Production, PR, merge or deployment actions occurred. Continue on `u3.6-phase2-english-dictionary`.

## 9. Final Lessons and Phase 4 checkpoint — 2026-12-11

- Final tranche 06 added 10 lessons and reaches 72 total, exactly 24 per level. New lesson IDs: `b-demonstratives`, `b-possessive-determiners-pronouns`, `i-indirect-questions`, `i-narrative-past-perfect`, `i-adjective-preposition-patterns`, `a-ellipsis-substitution`, `a-stance-reporting-verbs`, `a-metadiscourse-signposting`, `a-evidence-qualification`, `a-lexical-precision-colligation`.
- Added tranche 06 English and Malay assets, loader registration, manifest count/version and expanded focused test coverage. The final 10 each have five points, five examples, three mistakes and five practice items with integer answer indices; zh/ms teaching fields and practice prompts are present.
- **Phase 3 is not closed yet:** earlier tranche 04 still has three points/examples and two mistake notes per record. Its first practice item's malformed options/answer shape has been corrected. Some older tranches still have localized practice prompt/option gaps. Latest exact-head CI is not yet verified; browser/device regression and independent language review remain Not Run.
- Phase 4 Daily Learning tranche 01 added 5 Topics, 5 Applications and 10 Discovery words with zh/ms support fields. Current catalogue totals are 33/30/103 against approved floors 56/50/186. Continue adding unique, balanced content without changing assignment/session or allowance logic.
- Main-tree safety recovery: a feature-only tranche 04 repair was briefly written to default main by mistake, then removed immediately. Comparing main baseline `8690c5afaae5c698294036a23033db707d275507` to revert commit `cdd7111a0ab52dadef4ca6ff2cfc75e135e8b2e4` returns zero changed files. Feature repair is on the intended feature branch.
