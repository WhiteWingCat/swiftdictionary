# U3.5 closeout and U3.6 English Expansion planning kickoff — 2026-12-10

## Owner direction

The owner confirmed that U3.5 may be marked complete and that planning for U3.6 should begin. The roadmap direction previously accepted is U3.5 Chinese Expansion → U3.6 English Expansion → U3.7 Malay Expansion, followed by U3.8 Subscriptions, U3.9 Japanese preparation/performance and U4.0 Japanese Expansion.

The owner-approved U3.6 high-level scope is to expand English dictionary content, vocabulary, lessons and learning materials. Prior planning did not establish detailed content targets, curriculum design, English variety, language-pair matrix, exact Quiz/Flashcards/EducationTile/Daily Learning deliverables or phase acceptance thresholds. Those remain open for evidence-based planning rather than being invented.

## U3.5 final closeout

U3.5 is **COMPLETE / RELEASED**.

- Live Production Supabase migrations were applied and verified before the main merge:
  - `u3_5_chinese_lessons_batch01` — `20261210093259`
  - `u3_5_chinese_lessons_batch02` — `20261210093424`
  - `u3_5_chinese_quiz_selected_translation_language` — `20261210093428`
- Approved Chinese Quiz content was promoted and reconciled: 440 new zh→en and 585 new zh→ms questions; Production now has 648 approved rows for each pair. The 180 new EducationTile questions remain pending in Staging and were not promoted.
- PR #42 merged into `main` as `5f62f10e7d2f10e5211d9cf5128f520c2e0b108f`; README-only Production status commit `301997e3d8ee9efa7c27f57a975c6e68663d0035`.
- Both Cloudflare Pages Production deployments passed: `7eebe92b-c4f1-43a1-b9cd-77cab5310361` and `bea46071-2251-463e-a3e7-238dcb098e97`.
- Final content inventory: 1,710 Chinese Dictionary characters; 2,116 complete Related Words lexicon records; 3,119/3,506 legacy related-word rows resolved (89.0%), with 387 unresolved/ambiguous rows hidden; 1,676/1,676 Chinese examples covered by complete pinyin or safe suppression; 72 active Chinese permanent Lessons; 648 approved Quiz rows per zh→en and zh→ms pair; 1,483 Chinese Flashcards; 2,160 approved Production EducationTile questions.
- Exact application head `3034ea2` passed the active release gates recorded in the MDR, including Chinese Dictionary, Related Words, U2.7 filters, Phase 7, Games/EducationTile, Flashcards/Recall, English Dictionary/Collections, local authenticated Quiz/Auth/RPC, ACL/allowance and Pages/build-routing checks.
- Direct live HTTP/browser smoke check was **Not Run / environment blocked**; successful Cloudflare Pages deployment checks are the verified deployment evidence, not a claim of live browser smoke testing.
- Remaining follow-ups are explicitly non-release-claim items: 387 unresolved legacy Related Words rows remain hidden; human/native-speaker linguistic review remains outstanding; AI-assisted content is not independently certified; the internal Privacy Notice remains unpublished and legal/privacy publication readiness is not certified; two pre-existing Supabase security warnings remain. Full Argos model regeneration was not completed, while the checked-in deterministic artifact passed validation.
- No further U3.5 Production Supabase change is expected. Future linguistic review and unresolved lexical enrichment should be tracked as follow-up maintenance rather than keeping the released U3.5 milestone open.

## U3.6 preliminary English baseline evidence

A read-only inspection of current `main` found the following existing source assets:

- `data/english-baseline-qa-audit.json` (generated 2026-11-24) reports 810 unique baseline English headwords, zero duplicate headwords, 508 records without explicit sense arrays, 302 with explicit sense arrays and 657 explicit senses total, 38 missing optional breakdown/related fields, and zero baseline category assignments at that audit point.
- Seven `data/english-expansion-batch-*.json` files contain 506 authored records in aggregate (20, 20, 21, 19, 20, 177, 229). `data/english-expansion.js` is the generated runtime asset (488,826 source bytes) and names those batches as its source of truth.
- `data/english-expansion-candidates.json` records 660 candidates, 185 rejected existing duplicates, 506 authored and 154 remaining candidates as of 2026-11-24.
- The existing candidate authoring rules require reviewed definitions, part of speech, pronunciation, Simplified Chinese sense translation and examples; reject unnecessary inflectional duplicates and weak entries; prefer useful vocabulary over padding.
- `data/english-lessons-expansion.js` exists as a U2.9 curriculum-led English permanent-lesson expansion (22,038 source bytes).
- These are historical/source inventory figures, not verified current searchable/live counts. The 810 + 506 figures must not be reported as a confirmed current runtime total until source, duplicate, loader, build artifact and Production state are reconciled.
- Current active English Lessons, Daily Learning, Quiz, Flashcards/Recall and EducationTile counts, supported English translation pairs, editorial status and current performance were not established in this initial pass.

## Standing constraints carried into U3.6

- Dictionary search stays free and unlimited.
- English is an independent curriculum, not a master curriculum for other learning languages.
- Preserve all existing account, authentication, sync, language-selection and learning-session behaviour.
- Verify translation refresh and same-language course/translation pairs.
- Keep large English packages feature-scoped and lazy-loaded; do not bloat the initial HTML shell.
- Use low-cost/free infrastructure; no speculative paid service or paid Supabase branch.
- Legal/privacy and content licensing review is mandatory; machine-assisted content must not be represented as native-speaker certified.
- No Production changes without explicit approval; migrations, if needed, must be tested and applied to Live before dependent main merge.
- Update README/What's New for future Production releases; keep MDR/plans/archives on the docs branch.
- Follow risk-based regression and truthfully report Passed/Failed/Blocked/Not Run.

## Planning and implementation boundary

- Created the U3.6 plan as a documentation-only planning artifact.
- Phase 0 is **STARTED / READ-ONLY**. It will reconcile English dictionary source/runtime/Production state, lessons and daily learning, practice systems, language-pair support, licensing/provenance, test coverage and performance.
- No U3.6 application code, feature branch, database write, migration, Staging preview, main merge or Production deployment was created or performed in this session.
- Phase 1 scope and content targets remain unapproved pending Phase 0 evidence and owner review.

## Recovery point

- Documentation branch: `docs/master-development-record`.
- Plan: `docs/UPDATE-3.6.0-DEVELOPMENT-PLAN.md`.
- Next: complete Phase 0 and present an evidence-backed gap/target recommendation; do not begin bulk content authoring until the owner approves Phase 1.
