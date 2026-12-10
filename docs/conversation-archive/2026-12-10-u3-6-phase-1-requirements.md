# U3.6 Phase 1 — English Expansion requirements proposal

Date: 2026-12-10
Status: COMPLETE / AWAITING OWNER APPROVAL
Documentation branch: docs/master-development-record
Application baseline: main 301997e3d8ee9efa7c27f57a975c6e68663d0035

## Work performed

Read MDR Section 2 standing development rules in full, the U3.6 development plan, Phase 0 audit and latest U3.6 scope/target archives. Reconciled the Phase 0 findings with the English language manifest, content loader, English Dictionary/Lessons packages, Daily Learning runtime, Quiz authoring contract, EducationTile schema and Flashcards notes.

## Phase 1 proposal

Created docs/UPDATE-3.6.0-PHASE-1-REQUIREMENTS.md with the complete requirements, curriculum outline, translation/data contracts, variant model, provenance policy, performance/privacy safeguards and acceptance checklist.

- Dictionary: at least 2,000 unique headwords (+684 net-new minimum). Every new sense and each of at least two example sentences requires English, Simplified Chinese and Malaysian Standard Malay text. Retained records missing Malay support are included in the completion audit. UK/US spelling variants sharing a concept count once.
- English varieties: one English course with proposed Both (default), British and American preference. Variant-specific IPA, spelling, usage and examples are labelled. No IPA/audio is fabricated. Assessments accept both standards unless a task explicitly targets one.
- Lessons: 72 total, 24 per level, with complete Chinese and Malay support for title/topic, summary, explanation, examples, key points, practice prompts/options/feedback. Existing IDs and learner progress are preserved.
- Daily Learning: 56+ Topics, 50+ Applications and 186+ complete, reachable Discovery payloads. Revision remains adaptive; daily assignment, reset, allowance and unfinished-work semantics remain unchanged.
- Quiz: recommended quality floor of 120 approved unique questions per pair (en→en, en→zh, en→ms), at least three meaningful types per pair and viable difficulty/session pools. The existing 262 en→zh questions should be retained where they pass QA; priority gaps are en→en/en→ms type diversity.
- Games: EducationTile retains its existing 240 approved questions per English pair and Q/T/L/B coverage as the floor; additions require an evidenced gap. Flashcard eligibility is measured after unique cue/four-choice filtering. Malay Sentence Recall continues to require reviewed Malay examples; Phase 0 identified 43.
- Provenance: record source, AI assistance, review status, revision and licence/attribution. Structural validation and owner approval do not imply native-speaker or legal certification.
- Performance/privacy: preserve feature/language lazy loading, private Quiz/EducationTile answer keys, free unlimited Dictionary search and current low-cost infrastructure. No new tracking, personal-data fields, paid services or subscription gates are proposed.

## Contract gaps identified

The English manifest currently lists only zh as a translation target, while runtime Malay overlays exist; English Quiz authoring also labels Malay support unavailable. This inconsistency must be reconciled in implementation and tested end-to-end. It is not proof that Malay translation support is currently complete.

Only 17/20 existing English Lessons have Malay support; practice-level coverage is less complete than summary coverage. English Quiz Production has 63 en→en, 63 en→ms and 262 en→zh questions; the first two pairs are fill-blank only. EducationTile already has 240 per pair and all Q/T/L/B types. English Flashcards have 1,341 raw candidates but only 43 reviewed Malay examples. These facts shape the proposed implementation priorities.

## Verification and boundary

Passed: repository and data-contract inspection; Phase 1 requirements proposal created.
Not Run: application tests, browser tests, performance benchmark, linguistic/native-speaker review and legal certification. These are later implementation/QA gates.
Not performed: application branch, app/content modification, Supabase/Staging/Production writes, migration, preview, hosting change, merge or deployment.

Phase 1 is complete as a proposal only. The owner must explicitly approve or revise it before Phase 2 begins.

## Recovery point

Requirements: docs/UPDATE-3.6.0-PHASE-1-REQUIREMENTS.md
Plan: docs/UPDATE-3.6.0-DEVELOPMENT-PLAN.md
Phase 0 audit: docs/UPDATE-3.6.0-PHASE-0-AUDIT.md
MDR: docs/MASTER-DEVELOPMENT-RECORD.md
