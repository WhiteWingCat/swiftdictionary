# U3.11 — Multilingual Translation Automation progress checkpoint (2026-12-18)

## Owner-approved intent

The owner approved U3.11 as a silent developer-only update: it must not appear in What's New or other user-facing release announcements. The translation system may automatically publish generated translations after automated QA. Implementation may proceed, but the approval does **not** authorize a Production migration, provider spending, secret configuration, Edge Function deployment, scheduling, merge or release.

## Current implementation branch

- Feature branch: `u3.11-multilingual-translation-bus`
- Head: `216d489ccacca936bbd8f0b6b854965cf7539a55`
- CI run: [50227778535](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50227778535) — passed.
- No PR, merge to `main`, deployment or What’s New change has been made.

## Implemented on the feature branch

1. Private translation queue, language configuration, catalogue and daily-attempt ledger; RLS enabled and browser roles have no direct access to private tables.
2. Idempotent source enqueue, bounded concurrent worker claims, retry/dead-letter handling, lease recovery, source-revision supersession and automatic publication after deterministic QA.
3. Worker stays disabled unless explicitly enabled and configured. Daily job budget defaults to zero; source payloads are capped at 64 KB and provider output at 4,096 tokens.
4. Quiz and EducationTile database triggers enqueue approved source revisions. Their prompts, hints and explanations are translated; answer options remain in their original source rows and are never sent to the translation provider. Withdrawal of an eligible source supersedes pending jobs.
5. A bounded public read-only RPC exposes only QA-passed catalogue records, with at most 200 requested source IDs per call.
6. Dictionary exporters for English, Simplified Chinese and Malaysian Standard Malay follow the runtime asset allow-list, normalize language-owned source text, use stable runtime IDs, and require targeted IDs outside guarded Git-diff mode. Git-ref diff detectors emit only new/changed records and fail if an existing translatable record changes without a source-revision bump.
7. Dictionary runtime client batches/caches catalogue reads, rejects stale source revisions, fills only missing fields, and preserves existing static/manual translations.
8. Permanent Lesson exporters and Git-ref revision detectors cover English, Simplified Chinese and Malaysian Standard Malay. The Lessons loader and renderer can apply published translations while preserving target-language vocabulary, answer values, pinyin/pronunciation and existing static overlays.
9. CI includes Node syntax/fixture tests, Deno type-checking, full source-export/diff checks across the three current source languages, and a disposable PostgreSQL 16 migration/trigger/publication integration test.

## Verification

The passing workflow validated:
- targeted Dictionary export for all three current source languages;
- targeted permanent Lesson export for all three current source languages;
- full catalogue snapshot export and adjacent-Git-ref diff checks for English, Chinese and Malay;
- browser catalogue client batching, caching, invalidation, manual-overlay preservation and stale-revision rejection;
- worker type-checking and static source contracts;
- applying the U3.11 migration to a disposable PostgreSQL 16 database;
- queue idempotency, no self-translation, Quiz/EducationTile enqueue and withdrawal triggers, zero/default daily budget enforcement, public read bounds and QA-passed publication.

The passing disposable database test is not evidence of a remote migration.

## Explicitly not done

- No Production or Staging Supabase schema/data changes.
- No provider selected, API key configured or paid translation call made.
- No Edge Function deployed and no schedule/cron activated.
- No language configuration enabled; daily worker budget remains zero.
- No new Japanese-source Dictionary exporter yet; the active source catalogues remain English, Chinese and Malay pending U4.0 Japanese course content.
- No Daily Learning exporter/runtime integration.
- Quiz/EducationTile source triggers exist, but their published catalogue records are not yet connected to their existing learner-facing overlay readers.
- No Flashcards translation source/runtime integration.
- No human/native-speaker semantic review; deterministic QA is not a guarantee of linguistic correctness.
- No user-facing notice, release note or What’s New entry.

## Next development work

1. Add Daily Learning source export, revision detection and runtime application for Topics, Applications, Discovery and Revision.
2. Connect Quiz/EducationTile published records to their existing translation readers without changing option identity, scoring, sessions or gameplay.
3. Add Flashcards support and audit any remaining content categories.
4. Prepare Japanese source-language support when U4.0 Japanese course content exists.
5. Complete end-to-end tests, then separately request approval before any remote migration, provider/secret activation, scheduled processing, merge or Production release.

## Guardrails

Keep this feature silent. Do not expose translation controls or notices to learners. Keep the feature branch isolated from `main`. No remote or paid action is authorized by this progress checkpoint.
