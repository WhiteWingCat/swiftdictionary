# 2026-12-08 — U3.5 Phase 0 read-only audit

## Owner request

The owner authorized U3.5 Phase 0. The audit was performed as a read-only baseline/feasibility review of current `main`, the U3.5 finalized plan, existing Chinese content/test sources, and aggregate Production/Staging Supabase state.

## Baseline and major findings

- Application baseline: `main` at U3.4 release commit `2e4d9c399d11ff6104ab365fd9fc813f7b8b370b`. No U3.5 implementation branch or open PR exists.
- Chinese Dictionary: 206 base + 519 expanded = 725 unique characters. All have pinyin, examples and related-word strings. Related words are currently rendered as Chinese+pinyin only; examples have no dedicated translation. The existing 206 base records lack source IDs and their provenance remains unaudited.
- Pinyin scan: 299 tone-neutral syllable groups, 188 multi-character groups, 97 slash-reading records; 87 slash-reading records have explicit sense arrays and 10 do not. The `ma` family currently contains `妈 mā`, `麻 má`, `马 mǎ`, `吗 ma` and polyphonic `么 me / ma / yāo`, but lacks `骂 mà`.
- Lessons: 17 permanent lessons and 112 practice questions. Daily Learning: 6 topics, 7 applications and 93 discovery records. Chinese Daily Learning has no Malay translation fields or dedicated Malay translation asset.
- Quiz: Production and Staging each have 208 approved Chinese-course English-snapshot records (128 knowledge, 17 Chinese-translation, 63 fill-blank) and 63 approved Chinese-course Malay fill-blank records. Same-language Chinese display uses the learning-language text already in the session. Malay Quiz support is supplied by a local machine-assisted overlay.
- EducationTile: Production has 720 approved Chinese records across en/ms/zh display translations, Q/T/L/B and three difficulties. Staging has the same 720 records in preview/pending status.
- Flashcards: 1,447 records (519 characters, 904 vocabulary, 24 phrases); all source records are marked draft although runtime consumes the arrays without checking draft status. 1,437 advertise English translation and 71 advertise Chinese translation. Malay support contains 1,447 records but remains machine-assisted and pending human review. Same-language Chinese Translation mode is currently limited to 71 records.
- Malay support overlays: Dictionary 725 entries/825 sense translations; Lessons 17; Quiz 208; Flashcards 1,447. Human review is pending and learning-support translation model licensing remains pending verification. Daily Learning has no Malay support.
- Source licences: CC-CEDICT CC BY-SA 4.0, Unicode Unihan 18.0.0 Unicode License v3, HSK candidate source MIT with OCR/proofreading warning, Hanzi Writer MIT. Existing source notice does not establish provenance for the original 206 Dictionary entries.
- Architecture: Chinese data is loaded on demand by feature/course; Quiz and EducationTile content is server-side/private with RLS and authenticated RPCs. Preserve this. Avoid enlarging the initial HTML shell.
- Performance baseline references are from the archived U3.4 synthetic browser comparison; no new U3.5 browser/performance run was performed.
- U3.4 post-merge Cloudflare Pages Production confirmation remains pending in the existing release closeout record.

## Database inspection and safety

- Read-only project metadata and aggregate SQL queries were used for Production (`SwiftDictionary`, ap-northeast-1) and Staging (`SwiftDictionary Indie Staging`, ap-southeast-1).
- Inspected table schemas and aggregate counts only. No user profiles, saved words, individual sessions, answers or other personal records were queried.
- Both projects have RLS-enabled private Quiz and EducationTile tables. Production/staging migration ledgers differ; no full schema diff was performed.
- No SQL writes, migrations, schema changes, Staging/Production data changes or project configuration changes occurred.

## Full report

See [U3.5 Phase 0 Read-only Baseline and Feasibility Audit](../UPDATE-3.5.0-PHASE-0-AUDIT.md) for the complete inventory, raw source sizes, translation/status details, database group counts, performance evidence, existing tests, licensing/privacy risks and Phase 1 recommendations.

## Phase status and next step

- Phase 0 exit gate: **PASSED**.
- Application implementation: **NOT STARTED**.
- No application branch was created; documentation changes only.
- Recommended Pinyin Family boundary: include characters present in the SwiftDictionary Chinese Dictionary catalogue, and add common missing family members to that catalogue so all displayed characters are searchable/selectable.
- Next: owner confirms that boundary and authorizes Phase 1 requirements/data-contract work.
