# U3.6 scope clarification — British and American English plus Daily Learning, Quiz and Games

**Date:** 2026-12-10

## Owner decisions

The owner confirmed:

1. SwiftDictionary should support both British English and American English.
2. U3.6 should expand English content in Daily Learning, Quiz and Games, in addition to Dictionary/vocabulary and permanent Lessons.

## Design principles to carry into requirements

- Both varieties are first-class. Do not silently treat one as the only correct standard.
- Shared vocabulary should remain shared where possible. Represent variant differences as labelled spelling/pronunciation/usage/example metadata or linked variants rather than needless duplicate headwords.
- Label UK/US pronunciation and IPA/audio variants accurately; never fabricate missing pronunciation or audio.
- Variant-aware assessments must accept valid British and American answers. A question targeting a particular variety must make that context clear.
- Keep English variety selection separate from translation-language selection.
- Daily Learning coverage includes existing Topics, Applications, Discovery and Revision where applicable.
- Quiz coverage includes question types, levels/difficulty, supported translation pairs, answer keys, distractors and variant correctness.
- Games coverage includes Flashcards/Recall and EducationTile Q/T/L/B/R, with attention to repetition, useful variety and content balance.
- Do not mechanically double all content to create UK and US copies. Phase 0 evidence should determine which items are shared and which genuinely need variant-specific treatment.

## Open design questions

- How learners select/display their preferred English variety (preferred default, both shown, or a per-course switch).
- IPA conventions and whether audio is available or feasible for both varieties.
- Evidence-based content targets for Dictionary, permanent Lessons, Daily Learning, Quiz and Games.
- Distribution by learner level, question/game type, translation pair and variety.

## Authorization boundary

This is a scope/requirements clarification only. Phase 0 remains read-only. It does not authorize application changes, bulk content generation/import, database writes/migrations, Staging preview, Production changes or release. Phase 1 targets and detailed behaviour require owner review.

## Recovery point

- Plan: `docs/UPDATE-3.6.0-DEVELOPMENT-PLAN.md`
- Master record: `docs/MASTER-DEVELOPMENT-RECORD.md`
- Phase 0 remains the next active work item.
