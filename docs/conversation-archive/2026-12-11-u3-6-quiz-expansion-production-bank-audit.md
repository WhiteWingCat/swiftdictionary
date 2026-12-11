# U3.6 Quiz expansion — read-only Production bank and runtime contract audit

**Date:** 2026-12-11  
**Application baseline inspected:** `u3.6-phase2-english-dictionary` at `059f8f9e778ef6bc7e30f6cb215c5fac115f5d3e`  
**Database inspected:** Production Supabase, read-only only

## Production inventory

A read-only query of `private.quiz_question_bank` confirms the English-learning pair inventory:

| Pair | Approved unique questions | Source lessons | Topics | Objectives | Types |
|---|---:|---:|---:|---:|---|
| English → English | 63 | 17 | 13 | 63 | fill_blank only |
| English → Malaysian Standard Malay | 63 | 17 | 13 | 63 | fill_blank only |
| English → Simplified Chinese | 262 | 17 | 13 | 30 | fill_blank, knowledge, word_definition, chinese_translation |

All three English pairs have Beginner, Intermediate and Advanced supply. The English→English and English→Malay pairs remain under the U3.6 recommended 120-question minimum and have no question-type variety. English→Chinese already exceeds 120 and has four types; preserve its 262 approved records and audit quality rather than forcing a symmetric count.

A separate schema inventory showed 2,183 total Quiz bank rows across all learning/support-language pairs, not 2,183 English-course questions. Do not use the total table row count as an English bank figure.

## Runtime/schema gap identified for fair Malay translation questions

The live `private.quiz_question_bank` currently constrains `question_type` to `knowledge`, `word_definition`, `chinese_translation` and `fill_blank`. Its `quiz_question_bank_answer_language_by_type_check` allows `answer_language_code='zh'` only for `chinese_translation`; all other types must use the learning language.

The current `quiz.js` explicitly treats only `chinese_translation` as a translation-answer type and `fill_blank` as typed input. Therefore the approved U3.6 requirement for fair English→Malay translation questions cannot be met by simply authoring rows or relabelling the existing type. Phase 5 must implement a symmetric Malay translation type (e.g. `malay_translation`) end-to-end: database constraints, authenticated session selection/snapshot, answer-key redaction/scoring, question rendering, result review, validator/exporter, and focused regression tests. Keep answer keys private and preserve existing Quiz lifecycle, allowance, session resume, and same-day no-repeat semantics.

## Curriculum dependency

Production currently has 17 active English permanent-lesson mappings used by the existing English Quiz bank. The U3.6 candidate curriculum contains 72 permanent English Lessons, but its new catalog mappings have not yet been migrated to Production. New Quiz drafts should be authored against the complete 72-lesson candidate curriculum and should only become eligible after the additive lesson catalog migration is applied in the correct release sequence. No database migration or write was performed here.

## Recommended Phase 5 work plan

- Keep the 262 approved English→Chinese records; audit and preserve them unless specific quality defects are proven.
- Raise English→English and English→Malay from 63 to at least 120 approved/unique candidate records each (57 additional records per pair as the initial floor), subject to objective coverage and the existing runtime eligibility/no-repeat checks.
- English→English: retain fill-blank and add at least two meaningful MCQ types such as knowledge-in-context and word-definition/precision.
- English→Malay: retain fill-blank, add knowledge/usage questions and the new dedicated Malay-translation answer type so the pair has genuinely assessed Malay translation rather than only Malay helper text.
- Balance difficulty and topics; preserve four distinct plausible options, one defensible correct answer, useful bilingual explanations, lesson/objective alignment, UK/US variant fairness, and original SwiftDictionary provenance.
- Keep all new material draft until structural validation, independent review where available, and the owner-approved live/staging release gate. Do not infer linguistic certification from automated tests.

## Verification and boundaries

- Production Supabase queries were read-only: schema inspection, constraint inspection and aggregate bank counts only.
- No insert/update/delete, migration, branch operation, staging action, Production deployment or app code change was performed as part of this audit.
- The current Daily Learning rendered UI regression is a separate outstanding gate: CI run #265 is running on application head `059f8f9e778ef6bc7e30f6cb215c5fac115f5d3e`. Runs #263 and #264 exposed test-fixture/expectation issues; their logs were used to correct the fixture and assertions. Do not call #265 passed until the exact-head job completes successfully.
