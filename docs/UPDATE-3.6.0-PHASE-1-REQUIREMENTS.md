# U3.6 Phase 1 — English Expansion requirements and content contract

**Date:** 2026-12-10  
**Status:** Phase 1 proposal complete; awaiting explicit owner approval  
**Documentation branch:** `docs/master-development-record`  
**Application baseline:** `main` at `301997e3d8ee9efa7c27f57a975c6e68663d0035`  
**Scope:** English Dictionary, British/American variety support, permanent Lessons, Daily Learning, Quiz, Flashcards/Recall, EducationTile, translation coverage, provenance, performance and acceptance requirements.

## 1. Executive proposal

Phase 1 converts the closed Phase 0 inventory and the owner's expansion targets into an implementable specification. The proposed outcome is:

- At least **2,000 unique English Dictionary headwords** (minimum +684 net-new from 1,316).
- **72 permanent English Lessons**, distributed 24 Beginner / 24 Intermediate / 24 Advanced (up to +52 from the current 8/6/6).
- At least **56 Daily Topics, 50 Daily Applications and 186 Daily Discovery records**; Revision remains adaptive.
- Full English-course translation support for **English, Simplified Chinese and Malaysian Standard Malay**. This includes dictionary definitions/senses and examples, learning materials, and the selected support-language text used by activities.
- British and American English treated as first-class varieties of one English course. Shared vocabulary is represented once; genuinely different spellings, vocabulary, pronunciation and usage are labelled and linked.
- Quiz and Games expanded only where the audit identifies meaningful coverage gaps. Existing 720 approved English EducationTile questions already provide 240 per pair and all Q/T/L/B types, so the proposal prioritises variety fairness and quality over adding arbitrary volume.

**Authorization boundary:** This is a requirements proposal only. No application code, content pack, database, migration, Staging, Production, hosting, preview or deployment was changed. Phase 2 must not begin until the owner explicitly approves this proposal.

## 2. Confirmed owner targets and baseline

| Area | Phase 0 baseline | Proposed minimum | Net addition |
|---|---:|---:|---:|
| Unique English Dictionary headwords | 1,316 | 2,000+ | +684 minimum |
| Permanent English Lessons | 20 (8/6/6) | 72 (24/24/24) | +52 |
| Daily Topics | 28 | 56+ | +28 |
| Daily Applications | 25 | 50+ | +25 |
| Daily Discovery | 93 | 186+ | +93 |
| Daily Revision | Adaptive | Remain adaptive | No fixed bank |
| English Quiz | 388 approved | Coverage-led; see §8 | Not fixed |
| English EducationTile | 720 approved | Retain 240 per pair as floor | Only evidence-led additions |
| English Flashcards | 1,341 raw candidates | Dictionary-derived; quality/eligibility-led | Follows Dictionary |

Dictionary headwords are counted after full-catalogue deduplication. A UK/US spelling pair that shares one lemma/concept is one vocabulary concept, not two headwords for quota padding. Distinct lexical items such as regionally different words may remain separate searchable headwords and be linked as variants.

## 3. English variety model

### 3.1 Proposed learner behaviour

**Recommendation for owner approval:** Keep one English course and provide an English-variety preference with three values: **Both (default), British English, American English**. The setting is separate from the translation-language selector.

- Both displays shared content once and labels UK/US differences side by side where useful.
- British English prioritises UK spelling, IPA, vocabulary and usage while still showing a valid US counterpart.
- American English prioritises US equivalents while retaining a clearly labelled UK counterpart.
- A preference change refreshes dependent Dictionary, Lessons, Quiz, Flashcards and EducationTile content without requiring unrelated navigation.
- Existing users with no saved variety preference resolve to Both; no account migration is required if the preference can remain a local/account preference using the existing preference mechanism. Any schema requirement must be separately assessed and owner-approved.

This is a recommendation, not an already-approved UI decision.

### 3.2 Content contract

Retain the current English entry identity and legacy fields for compatibility. Add optional, versioned metadata rather than replacing the existing word/definition/phonetic shape in one breaking change.

Proposed logical fields:

- `variantPolicy`: `shared`, `variant-specific` or `linked-variant`.
- `variants.uk` / `variants.us`: optional spelling/display form, IPA, pronunciation notes, usage labels and variant-specific examples.
- `variantLinks`: stable links between genuine UK/US lexical equivalents; links must not merge different senses or parts of speech.
- `searchAliases`: accepted spelling aliases so either spelling finds the shared entry.
- `variantSource` and `variantReviewStatus`: provenance and review state for each non-shared assertion.

Legacy `phonetic` remains a fallback only when the pronunciation is genuinely shared or no dialect-specific pronunciation has been supplied. Do not relabel an unverified legacy IPA as both UK and US. Do not create audio or IPA by inference.

### 3.3 Variant correctness

- UK and US spellings are both valid unless a question explicitly tests a stated variety.
- Typed Quiz answers and EducationTile accepted-answer lists must accept valid alternatives, including inflection and spelling variants where grammatically valid.
- If a task asks for a particular variety, the prompt must state that variety and distractors must not make the other standard appear universally incorrect.
- Examples, collocations, grammar notes and definitions must identify genuine regional differences, not superficial stylistic preferences.
- Maintain a whole-catalogue pair audit (not only a spot sample) for common spelling and vocabulary pairs.

## 4. Translation matrix and minimum completeness

English variety and translation language are independent axes.

| English course | Selected translation | Behaviour |
|---|---|---|
| English | English | Native English content; no duplicated English translation block |
| English | Simplified Chinese | Chinese support text for every required content unit |
| English | Malaysian Standard Malay | Malay support text for every required content unit |

### 4.1 Dictionary

For every new headword and every authored sense:

- English headword, part of speech, concise definition and contextual usage.
- Simplified Chinese translation of each sense.
- Malaysian Standard Malay translation of each sense.
- At least two natural English example sentences per entry, with context-appropriate Chinese and Malay translations for both examples.
- Variant-specific spelling/IPA/usage/example labels where needed.
- Category, useful related vocabulary, and source/provenance/review metadata.

Existing records that are retained but lack Malay support must be completed as part of the relevant approved translation tranche. The current dictionary already has Chinese sense translations; the Phase 2 audit must preserve and validate them while adding/validating Malay coverage. Translation overlays may remain separate lazy-loaded assets; the contract is about rendered completeness, not forcing translations into the base English package.

No word is considered translation-complete merely because a language label changed or a generic fallback string appeared. Context and sense alignment must be checked. For same-language English, render the source content once and avoid duplicate translation columns.

### 4.2 Permanent Lessons

- Target 72 lessons: 24 per difficulty.
- Every lesson includes English learning content plus Simplified Chinese and Malaysian Standard Malay support for title/topic, summary, explanation, examples, key points and practice prompts/options/feedback.
- Preserve stable lesson IDs and existing progress identity. Additive lesson IDs only; do not rewrite old IDs or reset progress.
- Existing 17/20 Malay lesson support records are incomplete; all retained lessons must reach full field-level coverage, not only title/summary coverage.
- Lesson content should remain an independently authored English curriculum, not a translation of Chinese or Malay lessons.

### 4.3 Daily Learning

- Topic/Application/Discovery payloads must support the selected translation language in the same feature context.
- Additions must be useful, varied, level-appropriate and compatible with existing daily assignment persistence, local-day reset and completion allowances.
- Keep Revision adaptive and do not create a fixed Revision bank merely to satisfy a count.
- Verify all 186+ Discovery IDs correspond to complete, reachable runtime payloads; source/catalogue count equality alone is insufficient.

### 4.4 Quiz and Games

- Every English question/game prompt must declare or inherit its learning and translation language pair correctly.
- English→English must render native English content without fake translation text.
- English→Chinese and English→Malay must provide complete support-language prompts/explanations/options where the existing UI contract requires them.
- Do not expose private Quiz/EducationTile answer keys in public assets. Preserve authenticated server-side answer-key handling and review/session contracts.
- Flashcard translation cues must be complete for the supported pair; Malay Sentence Recall remains gated on reviewed Malay example translations.

## 5. Dictionary and curriculum editorial requirements

### 5.1 Dictionary selection

The +684 minimum should prioritise high-utility gaps rather than exhaust the historical 154-candidate backlog indiscriminately. Proposed order:

1. Common everyday and conversational vocabulary that is absent from the searchable catalogue.
2. High-value multi-sense words and common collocations.
3. Phrasal verbs, fixed expressions and common word families where they add distinct learner value.
4. Education, work, digital life, travel, services and practical international vocabulary.
5. Carefully selected academic/advanced vocabulary after core coverage.

Do not pad with inflections, obscure specialist terms or duplicate spelling variants. Re-audit all 1,316 existing entries for duplicate lemmas, missing common senses, incomplete translations, weak examples and UK/US spelling counterpart links before finalising the new-word queue.

### 5.2 Proposed 72-lesson curriculum map

Each level has 24 lessons. The sequence should progress from foundational language use to nuanced communication; exact lesson titles and IDs are authored in Phase 3.

- **Beginner (24):** sound/spelling awareness; parts of speech; articles and countability; pronouns/determiners; core present and past forms; questions/negation; basic sentence patterns; time/quantity; adjectives/adverbs; prepositions; everyday collocations; requests/politeness; home, food, shopping, transport, health, school and work vocabulary; short messages and practical reading.
- **Intermediate (24):** tense/aspect contrast; modals; passive and reported speech; conditionals; relative clauses; gerunds/infinitives; phrasal verbs; collocations; word formation; comparison/degree; linking/cohesion; register; email and workplace communication; explaining processes; narrative and opinion; common confusables and regional usage.
- **Advanced (24):** complex clauses and inversion; hedging/stance; precise near-synonyms; idioms and figurative language; argument/evidence; academic and professional register; nuance and connotation; discourse markers; editing and paraphrase; presentation/debate; critical reading/media literacy; formal writing; regional vocabulary/usage; synthesis and integrated communication.

Curriculum map must cross-reference learning objectives, dictionary vocabulary, Daily Learning themes and Quiz/Games items without forcing identical content across features.

## 6. Daily Learning targets and quality rules

Minimum counts are 56 Topics, 50 Applications and 186 Discovery payloads. The target is a floor, not permission to publish weak material.

- Keep Beginner/Intermediate/Advanced distribution balanced against learner demand; avoid leaving Advanced materially underrepresented.
- Topic and Application records need distinct objectives, substantive instructions/examples, clear completion criteria and selected-language translations.
- Discovery should mix useful vocabulary, phrases, collocations, phrasal verbs and contextual facts; do not reactivate the Cambridge-linked legacy backlog without separate source/licensing review.
- Validate rotation/repetition across dates and accounts using the existing assignment rules; do not change allowance/reset semantics.
- Keep all assignment and completion state account-scoped and preserve unfinished work across local midnight as the existing contract requires.

## 7. Quiz and Games expansion proposal

### 7.1 Quiz

Production currently has 388 approved questions: 63 en→en, 63 en→ms and 262 en→zh. The first two pairs are fill-blank only.

**Recommended minimum exit criteria (not a hard total quota):**

- At least 120 approved, unique questions per pair (en→en, en→ms, en→zh), subject to the existing session-selection and no-repeat rules.
- At least three meaningful question types per pair.
- en→zh and en→ms include fair translation questions; en→en instead uses native vocabulary, grammar/usage, context and variant-awareness tasks.
- Every difficulty has a viable session pool; difficulty and question-type mix are balanced rather than achieved by repeated templates.
- en→zh's existing 262 approved questions are retained if they pass QA; do not delete valid content to force pair-count symmetry.
- Expand beyond these floors only when new items add distinct objectives and the distractor/review quality remains high.

This implies a likely first focus on en→en and en→ms, where the current 63-question banks are below the proposed 120 floor and lack type diversity. The exact number of new questions is set by the approved content audit, not a fixed batch quota.

### 7.2 Flashcards / Recall

- Continue deriving English cards from the English Dictionary plus curated multiword expressions; avoid a second duplicated dictionary.
- New dictionary records must be eligible for English, Chinese and Malay definition/translation cues where the data exists.
- Maintain four-distinct-choice/distractor uniqueness and duplicate-cue filtering; report actual runtime eligible pools by mode and pair, not raw source totals.
- Malay Sentence Recall must continue to require a reviewed Malay example. Do not remove the review gate to inflate counts.
- Expand reviewed Malay examples as part of the content QA workflow; the Phase 0 baseline has only 43 reviewed Malay examples across the 1,341 raw candidates.

### 7.3 EducationTile

- Current approved English bank: 720 total, 240 per pair, all Q/T/L/B types (60 each per pair/type); R remains runtime random selection.
- Retain 240 per pair as the current minimum floor. No blanket numerical increase is recommended before variant fairness, no-repeat viability and full-difficulty coverage are tested.
- Audit the existing 720 questions for UK/US answer validity, pair translation completeness, prompt duplication and objective reuse. Add content only where those checks identify a meaningful gap.
- Preserve the established source mix and traceability for reused Quiz/Lessons questions. R is not a separate authoring bank.

## 8. Provenance, review and licensing contract

Every new dictionary/lesson/activity item must carry machine-readable metadata at item or batch level:

- Stable content ID and revision.
- Source kind: original SwiftDictionary-authored, adaptation, or third-party-derived.
- Source reference and licence/attribution where third-party material is used; do not add Cambridge-linked material without separate review.
- Authoring method: human-authored, AI-assisted, or mixed.
- Review state: draft, structurally validated, language-reviewed, answer-reviewed, approved for live review, or independently human/native-speaker reviewed.
- Review basis/date/reviewer where available; never invent a reviewer identity or imply native-speaker certification.

AI-assisted material may be clearly identified as AI-assisted and approved for live community review under the existing owner-approved policy. Structural validation and owner approval do not equal independent native-speaker verification or legal certification. Unresolved or weak content stays draft/hidden rather than being guessed into production.

## 9. Performance, privacy and implementation contracts

- Preserve language- and feature-scoped lazy loading. Keep the initial HTML shell unchanged by large content additions; do not bundle all English dictionary/lesson/activity content into `index.html`.
- Load only the selected English course package and active feature content. Translation overlays for zh/ms should be loaded only when selected/needed and cached with immutable versioned assets.
- Keep private Quiz/EducationTile answer banks and authoring files out of the Cloudflare Pages production artifact.
- Dictionary word-grid search remains free and unlimited.
- Do not introduce analytics, tracking, external translation services, paid APIs, new personal-data fields or recurring infrastructure costs.
- Prefer no schema migration. If a persistent UK/US preference or content catalogue change genuinely requires a migration, document exact tables/RPC/RLS impact and request separate explicit approval. Never write to Production or Staging during Phase 1.
- Performance acceptance must compare like-for-like current-main and candidate cold/warm runs on desktop and constrained mobile: initial HTML/compressed transfer, requests, JS/CSS/data transfer, startup/navigation timings, long tasks, layout shift, DOM and heap where available. Phase 0 exact-main runtime metrics are Not Run; do not claim a baseline pass until measured.
- Malaysia PDPA and general international privacy/age/cross-border, copyright/licensing and consumer/payment risk checks remain required. This content-only scope is not legal advice or certification.

## 10. Implementation sequence after approval

1. **Phase 2 — Dictionary foundation and expansion:** data contract/validator first; full-catalogue dedupe and UK/US audit; +684 minimum unique words; complete zh/ms sense and example translations; lazy package/overlay integration; search and alias regression.
2. **Phase 3 — Lessons:** 72 lessons at 24/24/24; full zh/ms support translations including practice prompts/options; stable IDs and preserved progress.
3. **Phase 4 — Daily Learning, Quiz and Games:** reach daily minimums; add Quiz types/pairs to the recommended floors; maintain EducationTile quality and expand only on evidence; Flashcards mode eligibility and reviewed Malay examples.
4. **Phase 5 — Content/provenance QA:** full uniqueness, language, translation, variant, answer, source, runtime parity and privacy/artifact checks.
5. **Phase 6 — Integration/performance/regression:** risk-based feature/cross-feature testing, selector refresh and same-language paths, desktop/mobile and accessibility; exact performance comparison.
6. **Phase 7 — Staging acceptance:** only after code/content/CI/browser gates pass; isolated Staging, reversible operations and owner review.
7. **Phase 8 — Release:** separate explicit approval; any required Live migration must be approved, applied and verified before dependent main merge; README and What's New updated; Cloudflare Pages deployment verified.

## 11. Acceptance checklist for U3.6

- [ ] 2,000+ unique searchable English headwords; no duplicate padding.
- [ ] UK and US spelling/pronunciation/usage represented and labelled; aliases and linked variants resolve correctly.
- [ ] Each new dictionary sense and its examples have English, Simplified Chinese and Malaysian Standard Malay content.
- [ ] 72 permanent Lessons (24/24/24), with complete zh/ms support for all lesson and practice fields; original IDs/progress preserved.
- [ ] Daily Topics 56+, Applications 50+, Discovery 186+; all IDs map to complete reachable payloads; Revision remains adaptive.
- [ ] Quiz has at least 120 approved unique questions per pair and three meaningful types per pair, or any deviation is explicitly owner-approved with evidence.
- [ ] Flashcards runtime eligibility measured by mode/pair; distinct-choice rules preserved; Malay Sentence Recall only uses reviewed examples.
- [ ] EducationTile retains at least 240 approved questions per English pair with Q/T/L/B coverage and variant-fair answers; extra volume is evidence-led.
- [ ] Course/translation/variety changes refresh dependent content immediately, including en→en, en→zh and en→ms.
- [ ] Provenance, AI-assistance, review and licensing status are traceable; no false native-speaker/legal claims.
- [ ] Production artifact excludes private authoring/answer-key data; feature/language lazy loading remains intact.
- [ ] Focused and cross-feature regression passes; browser/performance results are reported honestly.
- [ ] Staging review and release/migration gates are separately approved.

## 12. Owner decisions requested

Please review and explicitly approve or revise these proposed decisions before Phase 2:

1. English variety selector: Both (default), British English, American English.
2. Dictionary translation completeness: Chinese and Malay translations for every new sense and both example sentences, plus completion of retained records with missing Malay support.
3. Lesson target: 72 lessons (24 per level) with full Chinese and Malay translation coverage for all lesson/practice fields.
4. Daily Learning minimums: 56 Topics, 50 Applications, 186 Discovery.
5. Quiz recommended floor: 120 approved unique questions per pair and at least three meaningful types per pair.
6. EducationTile: retain 240 per pair as the floor; only add where variant/content QA shows a gap.
7. AI-assisted content: retain clear AI-assisted provenance and approval-for-live-review wording; do not claim independent human/native-speaker review.
8. No Production/Staging writes, migrations, preview or deployment until the relevant later approval gates.

## 13. Phase 1 disposition

**Phase 1 proposal: COMPLETE / AWAITING OWNER APPROVAL.** The requirements, curriculum outline, data/translation contracts, UK/US model recommendation, content targets, provenance policy, performance safeguards, Quiz/Games recommendations and acceptance checklist are documented. No implementation or content generation has begun. Phase 2 remains blocked on explicit approval of the proposal above.
