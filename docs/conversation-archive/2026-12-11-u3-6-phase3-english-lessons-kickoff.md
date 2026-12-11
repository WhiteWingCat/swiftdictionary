# U3.6 Phase 3 — English Lessons expansion kickoff and source audit

**Date:** 2026-12-11  
**Application baseline:** `main` at `8690c5afaae5c698294036a23033db707d275507`  
**Feature branch created:** `u3.6-phase3-english-lessons` from current `main`  
**Documentation commit:** `0fda009f036cf4270882cd28a6802d3de3dd2d9f`

## Owner direction

The owner confirmed that the English Dictionary expansion is complete for its 2,000+ headword target and directed the project to move on to English Lessons and Daily Learning. The approved sequence remains Phase 3 Permanent Lessons, then Phase 4 Daily Learning.

## Approved targets

- Permanent Lessons: 72 total, 24 Beginner / 24 Intermediate / 24 Advanced (current baseline 20: 8 / 6 / 6).
- Daily Topics: 56+ (current baseline 28).
- Daily Applications: 50+ (current baseline 25).
- Daily Discovery: 186+ complete reachable payloads (current baseline 93).
- Revision remains adaptive; no fixed bank should be created to inflate counts.
- All English learning content supports en→en, en→zh (Simplified Chinese) and en→ms (Malaysian Standard Malay).
- British and American English remain first-class varieties and are separate from translation selection.

## Source audit

Read MDR Section 2 standing rules in full, U3.6 plan, Phase 0 audit, approved Phase 1 requirements, owner target archive, English variety/activity scope archive, latest Phase 2 dictionary checkpoint and legacy translation audit.

Inspected current `main` and confirmed:
- English base lesson catalogue: `data/languages/english-lessons.js`.
- Existing additive curriculum: `data/english-lessons-expansion.js`.
- Lazy English lesson asset registration and translation mapping: `js/core/content-loader.js`.
- Existing Malay support translations: `data/languages/malay-lesson-translations.js`.
- Lesson rendering/progress/practice runtime: `lessons.js`.
- English manifest: `content/languages/en/manifest.json`.
- The manifest still reports 20 lessons and only 17 Malay-supported lessons with title/topic/summary/explanation; practice prompts are marked source-language-pending. The manifest is stale relative to the newer runtime support asset and must not be changed until full field-level validation.
- Existing stable lesson IDs and progress identities must be preserved. New records must be additive.
- The U3.6 dictionary has 2,270 unique headwords. A separate retained-catalogue audit still has 1,302 legacy headwords without Malay and Chinese translated examples; this remains tracked separately and is not silently closed by the dictionary count target.

## Implementation plan

Phase 3 adds 52 unique permanent lessons across the three levels, preserving the existing curriculum and runtime. Each new lesson requires a clear objective, substantive explanation, at least five key points and natural examples, common mistakes, at least five validated practice questions, complete Chinese and Malay support for every displayed field, and AI-assisted provenance/review-pending metadata.

The curriculum plan is recorded in `docs/UPDATE-3.6.0-PHASE-3-LESSONS-AUDIT.md`. Content should be authored in large quality-controlled tranches, not generated from shallow templates. Runtime translation selection, en→en deduplication, course/translation refresh, progress, allowance, resume, typing practice, accessibility and lazy loading are acceptance requirements.

Daily Learning remains Phase 4 after Lessons acceptance. The daily target floors are 56 Topics, 50 Applications and 186 complete Discovery payloads; Revision stays adaptive.

## Work completed in this session

- Read and applied the full standing development rules.
- Reconciled the owner-approved Phase 1 requirements and Phase 0 inventory with the current repository source.
- Created the focused feature branch `u3.6-phase3-english-lessons` from current `main`.
- Added the Phase 3 source audit and implementation handoff on the documentation branch.

## Verification and boundaries

- **Passed:** current-main source inspection for lesson package, expansion asset, translation maps, runtime loader, lesson runtime and manifest.
- **Not Run:** new content validators, Node tests, Chromium tests, real-device checks and linguistic/native-speaker review; no new lesson content has yet been committed.
- **Not performed:** Staging preview, Supabase operation/migration/database write, PR, Production change, main merge or deployment.
- The audit is not a claim of completed Phase 3 implementation or language certification.

## Recovery point

- Application branch: `u3.6-phase3-english-lessons`
- Base commit: `8690c5afaae5c698294036a23033db707d275507`
- Phase 3 audit: `docs/UPDATE-3.6.0-PHASE-3-LESSONS-AUDIT.md`
- U3.6 plan: `docs/UPDATE-3.6.0-DEVELOPMENT-PLAN.md`
- Approved requirements: `docs/UPDATE-3.6.0-PHASE-1-REQUIREMENTS.md`
