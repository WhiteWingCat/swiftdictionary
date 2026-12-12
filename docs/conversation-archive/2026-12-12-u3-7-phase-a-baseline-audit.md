# U3.7-A — Malay Expansion baseline audit and target-setting checkpoint

**Date:** 2026-12-12  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Application baseline:** `main` at `1a2410506423d5ae5c1a0d6d7f07dce107a0c04c`  
**Documentation branch:** `docs/master-development-record`  
**Scope:** Read-only Phase A audit. No application branch, source edit, Staging write, Production write, migration, preview, merge or deployment was performed.

## Owner-approved scope and exclusions

U3.7 contains four content workstreams: Malay Dictionary morphology/word families (primary), Daily Learning, Quiz and Games. After all four are validated, a final consistency pass must update affected existing navigation prompts and achievement descriptions/content/criteria while preserving earned states and progress. Malay Permanent Lessons expansion and a new Lessons unlock/benefit system are explicitly excluded. The latter belongs to U4.1.

## Repository and runtime baseline

### Malay Dictionary

- Runtime source: `data/languages/malay-dictionary.js`.
- Static inventory: **275** `ms.dict.*` entry IDs.
- Only **25** entries currently declare an explicit `morphology` object and `searchForms` field in the source. These objects contain **188** listed form strings in total (forms can repeat across entries; this is not a distinct-word count).
- The catalogue already contains related-word lists, aliases and individual derived headwords. Therefore 25 explicit morphology objects are not a complete measure of existing morphological coverage; the audit must reconcile base entries, independently searchable derived entries, `related`, `searchForms` and `morphology.forms` before proposing additions.
- Existing U3.0 dictionary translation overlays and manual overrides are separate assets. New Malay headwords/forms require appropriate English and Simplified Chinese support and accurate detail/search integration, without replacing existing content.
- Existing provenance labels describe original drafts and pending human review. Do not describe the material as DBP/PRPM-certified or native-speaker-reviewed.

### Daily Learning

Production `private.learning_content_catalog` read-only inventory:

| Activity | Active Malay records | Total Malay catalogue records |
|---|---:|---:|
| Daily Topic | 60 | 60 |
| Daily Application | 60 | 60 |
| Daily Discovery | 93 | 148 |
| Permanent Lesson (reference only; excluded from expansion) | 72 | 72 |

The repository source `data/malay-daily-learning.js` includes Topics, Applications and a scheduled Discovery pool. Preserve current activity types, rotation/scheduling, course/translation pairs, allowances and progress. The 55 inactive Discovery catalogue rows must be reconciled against current source/runtime behaviour before changing activation or treating them as missing content; no activation change is authorized by this audit.

### Quiz

Production `private.quiz_question_bank` read-only inventory for learning language `ms`:

| Translation language | Approved fill-blank | Approved knowledge | Total |
|---|---:|---:|---:|
| English | 63 | 120 | 183 |
| Simplified Chinese | 63 | 120 | 183 |
| **Combined** | **126** | **240** | **366** |

Counts are aggregated across Beginner, Intermediate and Advanced. Existing approved questions must be preserved. Repository draft packs `content/quiz/questions.ms-en.draft.json` and `content/quiz/questions.ms-zh.draft.json` each contain 120 draft knowledge questions; these are not equivalent to the live approved inventory and must not be promoted merely because they validate locally. Existing validator: `scripts/quiz/validate-malay-question-bank.mjs`.

### Games

Production `private.educationtile_question_bank` read-only inventory for Malay:

- Three translation pairs: ms→en, ms→ms and ms→zh.
- Each pair has four EducationTile types (Q/T/L/B), three difficulties and 20 approved/review-approved questions in each type/difficulty cell.
- **240 questions per translation pair; 720 approved questions total.**
- Existing Games runtime also includes Flashcards. Its content source and selection are dictionary-backed/user collection-aware rather than the EducationTile bank; treat it as a distinct runtime contract, not as a fourth EducationTile question type. Verify Malay Flashcards mode eligibility, translations, examples and selector refresh before changing any shared dictionary data.

### Navigation and achievements

- Existing achievement presentation is in `dashboard.js`; the current implementation defines **20** achievement identities with localized titles/descriptions and course-aware progress presentation.
- The existing Malay achievement copy includes a fixed claim that all currently published Malay Permanent Lessons can be completed, plus course-specific lesson and activity thresholds. Do not alter reward rules or earned states. After content expansion, compare every displayed description/criterion against the final approved inventories and existing calculation logic.
- Existing navigation prompts and introductions are rendered across the application (including `index.html` and feature modules). A complete string/behaviour inventory belongs in the final U3.7 consistency pass after the four content workstreams, not in this initial target-setting audit.

## Verified live schema and operational constraints

- Production Supabase project `pzymiesazmpyvnfvsbsc` is `ACTIVE_HEALTHY` in `ap-northeast-1`.
- Production migration history was inspected read-only and includes U3.6 generated versions `20261212100708` and `20261212100712`.
- The canonical MDR records an open operational follow-up to reconcile those generated versions with repository migration filename prefixes `20261212034002` and `20261212034318` before the next CLI migration deployment. Do not reapply either migration.
- Live content banks are held in the private schema: `private.learning_content_catalog`, `private.quiz_question_bank` and `private.educationtile_question_bank`. Quiz answer keys remain in the private bank/RPC flow; U3.7 must preserve that boundary.
- Public user progress/session tables include `daily_activity_sessions`, `lesson_practice_results`, `lesson_progress` and `learning_activity_log`. No raw practice answers are needed for these expansions.
- No live database write was performed. No Staging project access or write was needed for this baseline.

## Phase A findings and target-setting decisions

1. **Dictionary is the primary opportunity.** The 275-entry Malay catalogue has only 25 explicitly structured morphology records. This confirms a substantial categorization and enrichment audit opportunity, but does not justify mechanically applying affixes. Next work must inventory all entries and existing derived headwords, then curate linguistically valid families in large validated batches.
2. **Daily Learning already has a substantial baseline.** Targets should be additive and should be set by activity type and language-pair coverage. First reconcile the 55 inactive Discovery catalogue rows to avoid duplicating existing records or unintentionally changing rotation.
3. **Quiz needs broad expansion beyond the existing 366 approved questions.** Expand both support-language pairs consistently, across the supported question types and all three difficulties. Preserve approved questions and existing authenticated runtime/session contracts.
4. **Games already has 720 approved EducationTile questions.** Expansion should be gap-led by topic/type/difficulty and translation pair, not a blanket duplicate count. Flashcards require a separate mode/translation coverage audit.
5. **No numeric additions target is fixed in Phase A.** The verified baseline is now recorded; the next content audits must identify unique, non-duplicate candidates and available coverage before setting achievable numeric targets. This avoids arbitrary quotas and protects linguistic quality.
6. **Do not expand Permanent Lessons.** The 72-record Malay catalogue is reference-only in this audit and remains explicitly out of U3.7 expansion scope.

## Validation plan for subsequent U3.7 work

- Dictionary: full-catalogue reconciliation; morphological analysis for meN-/peN-/beR-/teR-/di-/ke-...-an/-per-...-an and other productive patterns as appropriate; nasal allomorphy and spelling; part of speech, semantic shift, usage/register; duplicate and false-family checks; English/Chinese detail translation; free search/detail rendering and course/translation switching.
- Daily Learning: source/schema validation; duplicate IDs/content; complete en/zh translations; schedule/rotation and active-catalogue reconciliation; allowance/progress preservation; affected reader/browser tests.
- Quiz: schema/type/answer-key privacy checks; pair parity; difficulty and topic/objective coverage; distractor uniqueness and linguistic validity; authenticated RPC, start/resume/submit/history and selector refresh tests.
- Games: EducationTile Q/T/L/B pair/type/difficulty coverage, duplicate/quality checks, answer/feedback contract and allowance tests; separate Malay Flashcards eligibility/translation/example coverage checks.
- Final consistency: all existing navigation prompts and all 20 achievement identities; derive any displayed counts from final inventories; verify selectors away from and back to Malay; preserve earned achievement state and historical progress.

## Checkpoint status

| Item | Result |
|---|---|
| Canonical MDR and U3.7 scope/archive read | **Passed** |
| Application `main` tree and relevant content/runtime files inspected | **Passed** |
| Production migration history and live schema inspected read-only | **Passed** |
| Baseline inventories | **Recorded** |
| Numeric expansion targets | **Deferred until unique-candidate audit** |
| Application source changes | **Not started (not part of Phase A)** |
| Staging/Production writes, migrations, preview, merge, deployment | **Not performed** |

**Recovery point:** application `main` remains `1a2410506423d5ae5c1a0d6d7f07dce107a0c04c`; no application or database state changed.
