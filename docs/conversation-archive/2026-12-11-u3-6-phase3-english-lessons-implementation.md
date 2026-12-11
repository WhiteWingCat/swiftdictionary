# U3.6 Phase 3 — English Lessons implementation checkpoint (2026-12-11)

## Owner correction: branch workflow

The owner explicitly corrected an unnecessary new phase branch. SwiftDictionary development must follow the established continuous feature-branch workflow: continue U3.6 Phase 3 on the existing `u3.6-phase2-english-dictionary` branch; do not create branches merely because the phase changes. MDR documentation remains on `docs/master-development-record`. The mistakenly created `u3.6-phase3-english-lessons` branch is not used for implementation.

## Content implemented

Added twelve permanent English Lessons with stable IDs:
- Beginner (8): adjectives/adverbs; comparative and superlative forms; prepositions of time and place; future forms; frequency adverbs; can/could; imperatives and instructions; basic connectors.
- Intermediate (2): defining/non-defining relative clauses; gerund and infinitive verb patterns.
- Advanced (2): paraphrasing and synthesis; argument and evidence.

Current catalogue: **32/72** (Beginner 16, Intermediate 8, Advanced 8), from the 20-record reconciled baseline. Forty further records remain to reach the 24/24/24 target.

Each new lesson has English teaching content, at least five practice questions, common errors and examples. Each has paired Simplified Chinese and Malaysian Standard Malay translations for all displayed content fields, including practice prompts and option text. The source answer index remains authoritative. These are machine-assisted drafts; independent language review remains pending.

## Runtime and quality changes

- Added `data/english-lessons-u3-6-tranche-01.js` and `data/english-lessons-u3-6-tranche-02.js`.
- Added Malay support assets `data/languages/english-u3-6-lessons-ms-tranche-01.js` and `data/languages/english-u3-6-lessons-ms-tranche-02.js`.
- Updated `js/core/content-loader.js` to lazy-load all three tranches and both Malay support assets, with refreshed English content version.
- Updated `content/languages/en/manifest.json` to register both tranches and the 28-lesson catalogue count.
- Added `tests/u3-6-english-lessons-tranche-01.test.mjs` for unique IDs, per-level counts, full zh/ms body and practice coverage, answer-index bounds, and en→en self-translation bypass.
- A frozen-object extension issue was found during source review and corrected: Malay tranche files now safely replace the frozen translation root with an extended frozen `en` map.

## Verification boundary

- **Static source inspection:** loader asset ordering, cache versions, manifest entries and translation-map extension logic inspected.
- **Not Run:** Node test suite, Chromium/browser regression and device checks. No CI run was observed for the branch commits; no test pass is claimed.
- **Not completed:** independent native-speaker/editor review.
- **Not performed:** Staging preview, Supabase operations/migrations/writes, PR, merge, Production changes or deployment.

## Recovery point

- Continue implementation on `u3.6-phase2-english-dictionary`.
- Phase 3 audit: `docs/UPDATE-3.6.0-PHASE-3-LESSONS-AUDIT.md`.
- Application assets: the two tranche JS files above and their paired Malay translation files.
- Focused test: `tests/u3-6-english-lessons-tranche-01.test.mjs`.
