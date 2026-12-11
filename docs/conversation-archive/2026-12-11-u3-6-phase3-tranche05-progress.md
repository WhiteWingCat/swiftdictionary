# 2026-12-11 — U3.6 Phase 3 tranche 05 English Lessons progress

## User direction
The owner requested continuation with another substantive batch. Continue on the existing application feature branch; do not create a branch merely because the phase changes.

## Application changes
- Application branch: `u3.6-phase2-english-dictionary`.
- Added 15 permanent English Lessons in `data/english-lessons-u3-6-tranche-05.js`.
- Added Malaysian Standard Malay translation extension: `data/languages/english-u3-6-lessons-ms-tranche-05.js`. Simplified Chinese lesson translations are registered by the English tranche asset.
- Topics: subject/object pronouns; there is/are; future perfect and future perfect continuous; modal deduction; question tags; relative-pronoun omission; -ed/-ing adjectives; used to/would; causative have/get; nominalisation; mixed/inverted conditionals; concession; participle clauses; counterarguments/rebuttals; register and genre.
- Current catalogue: **62/72** — Beginner 22, Intermediate 21, Advanced 19. Remaining: 10 (2 Beginner, 3 Intermediate, 5 Advanced).
- Updated `js/core/content-loader.js` with lazy-load registrations and content version `u3.6.0-phase3-l5`.
- Updated manifest permanent lesson count and tranche 05 translation metadata.
- Expanded focused test expectations and its coverage list to all 42 new records across tranches 01–05, including unique IDs, level totals, English/Chinese/Malay body fields, arrays and practice data.

## Content/translation status
- Each tranche 05 lesson contains five key points, five examples, three mistake notes and five practice items.
- Chinese and Malay teaching prose and practice prompts are machine-assisted drafts. English examples/options remain where they test English grammar.
- Some generic guidance and reused option patterns require editorial review for lesson-specific fit. Independent language review remains pending.

## Verification boundary
- Static GitHub content inspection confirmed the manifest count, loader registrations, translation file registration, 15 tranche records and expected level counts.
- Node tests and browser/device regression have not been run; do not claim they pass.
- No staging preview, Supabase operation/migration/write, Production change, PR, merge or deployment occurred.
