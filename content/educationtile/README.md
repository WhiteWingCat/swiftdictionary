# EducationTile content authoring and review

This directory holds **draft-only** EducationTile question packs. It is not runtime content and must never be loaded by the public website directly.

## Required coverage

Supported learning courses and directional support-language pairs:

| Learning course | Support languages |
|---|---|
| English (`en`) | Simplified Chinese (`zh`), Malay (`ms`) |
| Simplified Chinese (`zh`) | English (`en`), Malay (`ms`) |
| Malaysian Standard Malay (`ms`) | English (`en`), Simplified Chinese (`zh`) |

Same-language selections (`en→en`, `zh→zh`, `ms→ms`) are also supported. They use separate native-content packs with prompts, options, answers and explanations in the learning language. Translation-only fields are null/omitted; translated text must never be copied into those fields and presented as native same-language content.

Each of the six directional pairs needs at least 30 unique draft questions in each concrete type Q, T, L and B. R is a runtime resolver and has no independent bank. The structural minimum is 120 per pair and 720 across all six pairs. Meeting the structural minimum does not mean the questions are approved.

The owner-approved source mix is measured across the eligible inventory: 80% newly authored specifically for EducationTile and 20% reused from existing Lessons/Quiz content. For a 120-item minimum pack this is 96 original and 24 reused. Do not classify a copied or lightly reworded existing prompt as original.

## Question types

- **Q:** exactly four distinct options and exactly one correct option ID.
- **T:** one unambiguous factual or grammatical statement with a Boolean truth key.
- **L:** a word with one or more deliberately removed letters in alphabetic scripts (English/Malay), or one or more deliberately removed Han characters in the Chinese course. The prompt must identify the target script/language and preserve enough context to identify the answer unambiguously. Chinese L answers are Simplified Chinese characters, never pinyin substitutions.

For alphabetic-script L prompts, increase the number of removed positions with word length: one for 3–4 characters, two for 5–8, three for 9–10, and four for 11+. Keep the first and final characters visible and distribute missing positions across the interior. Each blank must be represented consistently in both learning-language and support-language prompts. Short single-character Chinese completion prompts remain a single missing character where the accepted answer is one character.
- **B:** a natural sentence with one missing word or phrase. Store the canonical answer and reviewed acceptable variants.

## Pack format

Each pack is a JSON object with:
- `schema_version: 1`, `status: "draft"`, `content_version`, learning and translation language codes (these may be identical).
- `questions[]`: stable question ID, revision, Q/T/L/B type, difficulty, topic, learning prompt/hint/explanation, optional support-language prompt/hint/explanation, answer-language code, typed answer fields, provenance and review state.
- For same-language packs, support-language fields and option `translation_text` are null/omitted; learning text is rendered once. For cross-language packs, all required support-language text remains mandatory.
- `source_kind` is `educationtile_original`, `lesson_reuse` or `quiz_reuse`. Reused rows must include the exact source question/lesson ID and revision.
- `review.status` remains `pending` until language and answer review is complete. A generated draft is never approved automatically.

Answer keys are included only in the private draft authoring files. Do not place these files in public runtime bundles, public schemas, browser fixtures or published JSON assets.

## Current inventory checkpoint (2026-12-01)

All six directional draft packs are now present:

| Pair | Total | Q | T | L | B | Original | Reused |
|---|---:|---:|---:|---:|---:|---:|---:|
| English → Chinese | 120 | 30 | 30 | 30 | 30 | 96 | 24 |
| Chinese → English | 120 | 30 | 30 | 30 | 30 | 96 | 24 |
| Malay → English | 120 | 30 | 30 | 30 | 30 | 96 | 24 |
| English → Malay | 120 | 30 | 30 | 30 | 30 | 96 | 24 |
| Chinese → Malay | 120 | 30 | 30 | 30 | 30 | 96 | 24 |
| Malay → Chinese | 120 | 30 | 30 | 30 | 30 | 96 | 24 |
| **Total** | **720** | **180** | **180** | **180** | **180** | **576** | **144** |

Every pack has 10 questions per difficulty band for each type and an 80/20 original/reuse mix. The cross-pack audit reports no reused source identities shared between directional packs. CI run `46644841084` passed the validator, all six pack checks, inventory reporting and the cross-pack audit.

**Important:** all 720 questions remain draft-only with `review.status: pending`. Human review of language, answer keys, distractors and teaching value, followed by explicit release approval, is still required. No staging import, Supabase write, production change, `main` merge or deployment is authorized by this checkpoint.

## Same-language preview inventory (2026-12-02)\n\nThree same-language packs are present: English→English, Chinese→Chinese and Malay→Malay. Each contains 120 questions (30 Q/T/L/B; 10 per type at each difficulty band). They adapt existing EducationTile-original learning-language material from the same course's cross-language packs; they do not reuse Quiz/Lesson items or copy support-language translations. Every question retains its exact source pair and source question ID in `adapted_from` (and staging `review_notes`). Translation fields are null/omitted. These are adaptations, not 360 newly authored questions. All 360 items remain `draft`/`pending`; this is a structural staging-content addition, not linguistic or pedagogical approval.\n\n## Workflow

1. Author independently for each learning language. For cross-language packs, support-language text must be written for the selected support language, not copied from machine-translated support overlays. For same-language packs, author native learning-language text and leave support-language fields empty.
2. Select reused items from the existing approved Quiz/Lessons inventory only after source prompt, revision, language, difficulty and answer are checked. Keep source provenance.
3. Run `node scripts/educationtile/validate-content.mjs <pack.json>`. The validator checks at least 10 questions per difficulty band for every type, confirms answer-language metadata matches the learning course, rejects duplicate accepted answers after Unicode normalization, and flags visible answers in L/B prompts (whole-token matching for English/Malay; exact character matching for Chinese).
4. Run the six-pair inventory report and verify the 80/20 split, type counts, difficulty coverage, source IDs and duplicate scans.
5. Review prompts, distractors, canonical answers, variants, translations and explanations. Chinese prompts/options must be checked for Simplified Chinese and pinyin leakage; Malay must be Malaysian Standard Malay, not Indonesian.
6. Keep everything in draft status until an explicit content approval/release gate. Phase 4 authoring does not authorize Supabase imports, staging approval, preview, Production writes or deployment.

## Quality policy

- Never pad counts with duplicates, weak paraphrases, unreviewed machine translation or low-quality generated questions.
- Q distractors must be plausible but clearly wrong in context; the correct answer must be unique. The four support-language option renderings must also remain distinct so translation does not collapse distractors into the same visible answer.
- T statements must test a single proposition and avoid subjective, time-sensitive or context-dependent claims.
- L must not have several equally valid completions. For English/Malay, remove letters from the written word; for Chinese, remove one or more Han characters from a taught word or phrase. Avoid ambiguous short forms and do not use pinyin as a substitute for Chinese characters.
- B must have one defensible answer; include variants only when grammatically and semantically equivalent.
- Avoid cultural stereotypes, political persuasion, sensitive personal data, copyrighted exercises and third-party copied text.
- Keep difficulty progression meaningful: Beginner is concrete and common; Intermediate combines rules/context; Advanced tests nuance, register, complex forms or close semantic distinctions.
- Keep within-session no-repeat and cross-feature exposure rotation in the backend; authoring IDs/revisions must remain stable.

## U3.5 Phase 5 Chinese supplemental packs (2026-12-09)

Three separate additive draft packs are stored under `content/educationtile/phase5/` so they do not overwrite or masquerade as the original 120-question authoring packs.

| Pair | Existing Staging baseline | Phase 5 supplement | Planned total after separately authorized import |
|---|---:|---:|---:|
| Chinese → English | 240 | 60 | 300 |
| Chinese → Malaysian Malay | 240 | 60 | 300 |
| Chinese → Chinese | 240 | 60 | 300 |

Each cross-language supplement contains 48 new EducationTile-original items and 12 source-attributed Quiz-reuse candidates (80/20). It has 24 Q, 12 T, 12 L and 12 B items, with 20 items per difficulty. The source IDs for the two cross-language pairs are distinct. The same-language supplement has 60 native Chinese questions (15 per type); its `adapted_from` links point to the new Chinese–English EducationTile-original items. It contains no fabricated support-language fields.

The supplemental packs are validated separately by `scripts/educationtile/validate-phase5-expansion.mjs` because they are additive batches rather than replacements for the 120-question base packs. `scripts/educationtile/report-phase5-expansion.mjs` audits source identity and the planned 300-question inventory.

All 180 Phase 5 additions remain `draft` with `review.status: pending`. The existing Staging 240-question banks were not modified or queried for writes. No Phase 5 import, approval, promotion or Production change has been made; a separate owner authorization is required before any Staging write or preview.

## U3.6 English EducationTile approved-bank audit (2026-12-11)

A read-only audit of the connected Production bank was performed; no database rows were changed.

| Approved English learning pair | Approved questions | Q/T/L/B | Per-type difficulty distribution | Original / reused |
|---|---:|---:|---:|---:|
| English → English | 240 | 60 each | 20 per type at each difficulty | 216 / 24 |
| English → Malaysian Malay | 240 | 60 each | 20 per type at each difficulty | 192 / 48 |
| English → Simplified Chinese | 240 | 60 each | 20 per type at each difficulty | 192 / 48 |
| **Total** | **720** | **180 each type** | **20 per type/difficulty/pair** | **600 / 120** |

All 720 records are approved with review_status=approved. The cross-language pairs have complete prompt and explanation translations; all Q option translations are present. The audit found no malformed Q option sets, missing L/B accepted answers, duplicate normalized prompts, or reused source identities shared between the three pairs. Source reuse remains attributable to its Quiz/Lesson source IDs.

### English variant fairness and minor data hygiene

- The approved B items that test the spelling variant use both “sceptical” and “skeptical” as accepted answers in both English→English and English→Malay. Neither spelling is unfairly rejected.
- Two approved cross-language Q prompts used the US-only spelling “canceled”; the spelling was incidental to the collocation question, not the answer. The U3.6 draft records have been revised to “called off” (revision 2) to avoid making a regional spelling choice part of the prompt. Production remains unchanged; promotion of these revisions requires the normal release approval.
- 24 approved English→English Quiz-reuse rows contain redundant English text in support-language columns. This is a non-blocking legacy metadata inconsistency; same-language runtime display is not dependent on those duplicate fields. The current same-language draft pack follows the null/omitted support-field rule.
- No blanket bank expansion is justified by this audit: the approved English pairs already meet the 240-question floor with balanced Q/T/L/B and difficulty coverage. Further additions should be driven by a demonstrated topic or regional-coverage gap, not count inflation.

All new draft revisions remain draft/pending. The Production audit was read-only. No Staging or Production write, content import, approval, merge or deployment was performed.
