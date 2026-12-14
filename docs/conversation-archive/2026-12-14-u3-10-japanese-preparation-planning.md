# U3.10 Japanese Preparation & Performance Update — planning kickoff

**Date:** 2026-12-14  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Status:** Planning draft; owner scope confirmation required before application implementation.

## Owner request

The owner started planning **U3.10 — Japanese Preparation & Performance Update**, ahead of the separately planned U4.0 Japanese Expansion. This session is read-only for application and database systems. It does not authorize a feature branch, Japanese course activation, content promotion, Staging preview, Production write, migration, merge or deployment.

## Canonical authority and archives reviewed

- `docs/MASTER-DEVELOPMENT-RECORD-v2.md` — canonical current MDR and standing rules.
- `docs/MASTER-DEVELOPMENT-RECORD.md` — explicitly marked historical/superseded; not used as current authority.
- `docs/conversation-archive/INDEX.md` — current chronological archive index.
- `2026-12-12-roadmap-revision.md` — confirms U3.10 is Japanese Preparation & Performance Update and U4.0 is Japanese Expansion.
- `2026-12-13-u3-9-planning-start.md` and `2026-12-13-u3-9-pwa-priority-decision.md` — platform decision history and PWA-first scope.
- `2026-12-13-u3-9-engineering-pass.md` — PWA implementation, privacy/cache boundaries and unclassified performance-lag follow-up.
- `2026-12-14-u3-9-daily-learning-pool-follow-up.md` — recent Daily Learning initialization and cache-chain corrections.

The canonical MDR's one-application-branch-per-update rule, documentation branch separation, evidence-led verification, risk-based regression, low-cost/privacy-first constraints, no-Production-write/merge without explicit approval, and no-preview-unless-requested rules apply.

## Repository baseline inspected

Current `main` application files were fetched read-only. Relevant source fingerprints:

- `index.html`: blob `bae88cc55a683d819ec39b497e50f14b8b81a350`.
- `js/core/language-registry.js`: shared registry currently registers only `en`, `zh`, and `ms`. Its capability metadata already distinguishes English/Malay whitespace tokenization, Chinese character-aware tokenization, pronunciation and morphology adapters, and the Chinese single-Han grid.
- `js/core/content-loader.js`: blob `352563aea5642a5f9297a0cfd1c2d24538c24778`. Its version and asset maps are keyed only by `en`, `zh`, and `ms`. Dictionary assembly branches for English and Chinese and otherwise falls back to Malay. Lesson translation overlays explicitly handle the current en/zh/ms combinations. Daily Learning source selection has a Chinese-versus-Malay branch; Flashcards has Chinese-specific curated data and a Malay dictionary-derived path. Adding `ja` to the registry alone would therefore be unsafe and incomplete.
- `js/core/feature-loader.js`: blob `2819c9833f2f8245740081f5b5affeae2b783df4`. Feature loading already takes the selected course and translation codes and delegates content loading, which is a useful shared foundation; its downstream content contracts still need generalization.
- `index.html` course and translation selectors are hard-coded to English, Simplified Chinese and Malay. The app description and PWA manifest description likewise name only those three courses.
- `build.sh` contains explicit Cloudflare Pages cache-version rewrites and prunes internal docs, tests, migrations and draft content from published artifacts. Any future runtime asset additions must be reflected in the build/cache contract and artifact-hygiene tests.

### Read-only database baseline

Production project `pzymiesazmpyvnfvsbsc` and Staging project `ivatvkfrtifgfheeaelj` were inspected without writes.

- Both `public.languages` catalogues currently contain active `en`, `ms`, and `zh` only; there is no `ja` row.
- Production `saved_words.course` has a check constraint limited to `en`, `zh`, and `ms`.
- Production `lesson_progress.learning_language` and `lesson_practice_results.learning_language` have equivalent three-course checks.
- User preferences reference `public.languages`; Quiz bank/session language fields and Daily Learning/activity language fields also reference the language catalogue in the inspected schema.
- The table inventory confirms RLS is enabled on the inspected public user/data tables. This was not a complete policy/RPC audit and does not authorize schema changes.
- The migration-reconciliation follow-up for U3.6 remains an operational item in the canonical MDR; do not attempt a new migration workflow or repair as part of this planning pass.

The schema therefore has both extensible language-catalogue relationships and explicit legacy course constraints. A Japanese implementation needs a complete inventory of constraints, triggers, RPC validation/allowlists, views, and client query assumptions before designing additive migrations.

## Japanese-specific research findings

- Japanese text must be modelled as a mixed writing system, not as a one-character-per-word Chinese grid. The Japanese Ministry of Justice learning guide describes hiragana, katakana and kanji, alongside Roman letters and numbers, and notes small kana and special marks. See https://www.moj.go.jp/isa/content/001403060.pdf.
- Japanese dictionary/search cannot assume whitespace token boundaries. A morphological tokenizer or a deliberately constrained pre-tokenized/curated approach must be evaluated. MeCab-compatible dictionary choices are not interchangeable from a licensing perspective: available UniDic versions are described with GPL/LGPL/BSD options, while IPADic has a separate BSD-like licence. See https://registry.opendata.aws/cotonoha-dic/.
- JMdict/EDICT data is available under CC BY-SA 4.0, with attribution and ShareAlike obligations for adapted/derived material. Its exact source/version and redistribution form must be reviewed before inclusion; the licence is not a blanket licence for every Japanese data source. See https://www.edrdg.org/edrdg/licence.html.
- Unicode recommends canonical normalization for comparing canonically equivalent text. NFC is the general-purpose choice; NFKC removes compatibility distinctions and can lose information. Search-only compatibility folding, if needed, must be explicit and must not overwrite stored/display text. See https://www.unicode.org/faq/normalization.html and https://www.unicode.org/reports/tr15/.
- Japanese-specific modelling should cover headword/lemma, kana readings, kanji readings, okurigana, furigana alignment, part of speech, inflection/conjugation class, polite/plain forms, particles and counters. Pitch accent may be a later optional metadata field, but must not be fabricated or treated as complete without a suitable source.

## U3.10 proposed workstreams — draft, not owner-approved scope

1. **A — Current baseline and dependency map:** inventory current shell/runtime sizes, lazy-loaded assets, all language-dependent branches, adapters, UI selectors, feature contracts, database constraints/RPCs, PWA caching and artifact output. Record exact baselines and recovery points.
2. **B — Performance investigation:** establish comparable cold/warm baselines for Windows Edge and Chrome in browser and installed-PWA modes, plus representative mobile viewport checks. Measure compressed transfer/request counts, startup and first-interaction timing, route transitions, script parse/evaluation, long tasks, layout shift, memory/DOM growth and constrained CPU/network behaviour. Distinguish source size from actual transfer/runtime evidence. Set targets only after the baseline is measured.
3. **C — Multilingual architecture readiness:** replace scattered three-language assumptions with explicit registry/adapter capabilities and data-driven feature loading where justified. Audit dictionary lookup/render/sort, search, translations, Lessons, Daily Learning, Quiz, Flashcards/EducationTile, saved words, preferences, progress, allowances, history, cache keys and selector refresh. Keep language assets lazy-loaded; do not download unused courses.
4. **D — Japanese data and linguistic contract:** define a versioned Japanese dictionary record contract for headword, script variants, kana readings, kanji readings, segmented furigana, parts of speech, inflection class/forms, examples, translations, provenance and validation evidence. Keep lexical inflections distinct from derivational word families.
5. **E — Japanese search/input prototype:** test IME composition behaviour, kana/kanji/romaji aliases, okurigana, dakuten/handakuten, small kana, long-vowel mark, iteration marks, Unicode canonical equivalence, and safe search-only compatibility handling. Evaluate tokenizer/dictionary candidates for quality, browser footprint, update strategy, redistribution terms and maintenance cost.
6. **F — Data provenance/licensing/privacy:** compare Japanese dictionary, kanji, example-sentence, furigana and tokenizer sources individually. Record exact versions, licences, attribution, ShareAlike/derivative obligations, data provenance and source-specific editorial or attribution obligations. Prefer original Chinese/Malay translations or separately licensed sources rather than assuming JMdict provides a complete multilingual translation layer. No paid API or recurring service is assumed.
7. **G — Persistence/backend readiness:** map every course-code check, FK, trigger, RPC allowlist, Quiz bank/session contract, activity table and progress key. Design additive/reversible migrations only after the audit; preserve all existing user data and RLS/account isolation.
8. **H — Focused regression and release readiness:** add fixture-based Japanese Unicode/IME/search/morphology tests and cross-language selector/persistence tests; run risk-based tests for shared code; compare performance against the measured baseline; verify PWA cache boundaries and production artifact hygiene. Keep production release and migration gates separate.

## Recommended boundaries

- U3.10 should prepare architecture, search/input handling, data contracts, licensing/provenance and measured performance; it should not silently become the full Japanese content release.
- Do not expose Japanese as an active course or change user preferences until the owner approves the U3.10 implementation scope and the U4.0 activation/content plan.
- Test fixtures and prototypes may be used to validate the data model, but must remain clearly marked non-production and must not be promoted as a Japanese learning catalogue.
- Preserve English, Chinese and Malay behaviour, saved words, account isolation, progress, allowances, active sessions and the PWA's conservative public-static-only cache policy.
- No paid tokenizer/translation service, new recurring cost, Production/Staging database write, migration, feature branch, preview, main merge or deployment is authorized by this planning kickoff.
- When implementation is authorized, use one U3.10 application feature branch based on then-current `main`; do not create branches per phase. The current branch inventory contains multiple historical U3.5–U3.9/fix branches, so inspect merged/unmerged status and clean only confirmed obsolete branches before creating the new one.

## Owner decisions confirmed

- **Curriculum:** The owner selected a combined approach: everyday Japanese organized around JLPT proficiency levels (N5 through N1). JLPT progression is the organizing framework, while practical everyday vocabulary, expressions and situations remain integral to the learning sequence.
- **Translation/integration:** The owner directed that all existing languages support Japanese translation and integration. The target language-pair matrix must therefore cover Japanese in relation to English, Simplified Chinese and Malaysian Standard Malay, in both directions where the learning experience requires it. Japanese should not be isolated as a standalone fourth course or limited to translating Japanese content into English only. Same-language Japanese immersion can be considered as an additional mode, not a substitute for the requested cross-language support.

## Scalable translation quality and post-release expert feedback

The owner clarified the responsibility split:

- **During development:** ChatGPT is responsible for achieving the highest practical accuracy before release. Use authoritative/reliable sources, careful contextual and linguistic research, automated validation of every record, AI-assisted quality screening, cross-checking where feasible, and targeted correction of detected issues.
- **After release:** Expert language users will review content gradually through the live website and provide corrections/feedback over time.
- **Release policy:** Human review is **not** part of the development workflow and must never block implementation completion, merge or deployment. Do not create a pre-release human-review queue, human-approval status or human-review publication gate.

The development quality process is:

1. **Automated structural validation for every record/batch:** required fields, language tags, pair direction, empty/malformed values, schema/version, duplicate IDs, broken references, Unicode normalization checks that preserve display text, and terminology consistency.
2. **AI-assisted linguistic and semantic screening:** check likely mistranslations, wrong sense/context, unnatural phrasing, grammar/register issues, inconsistent terminology, and Japanese reading/conjugation mismatches. Use independent checks or reliable references where feasible; confidence/risk signals guide further automated investigation but are not proof of correctness.
3. **Research and correction before release:** investigate flagged or uncertain items against reliable sources, compare contextual usage, correct known defects, and rerun the relevant validators. ChatGPT owns this development-stage accuracy work; it must not be deferred to a human approval queue.
4. **Versioned record-level provenance and validation evidence:** retain source/version, translation direction, content revision, validation rules/model version, assessment timestamp and issue flags. Statuses should describe machine checks precisely (for example: pending, structurally valid, AI-screened, needs correction). Do not use a human-verified status as a release requirement or imply that AI-screened content is expert-certified.
5. **Incremental revalidation:** validate new/changed records and recheck old records only when a relevant source, content revision, validation rule, model, terminology policy or language-pair contract changes. Do not repeatedly rescan the entire corpus without a trigger.
6. **Post-release expert feedback loop:** provide a practical way for expert language users to report corrections through or alongside the live website. Triage reports, verify and incorporate confirmed corrections into subsequent content revisions, and add regression fixtures so known mistakes do not recur. This feedback happens over time after release and is not a release gate.

The process should be cost-aware and avoid sending the complete corpus to an external AI service on every release. Evaluate local deterministic checks, bounded batch processing, caching of unchanged assessments, deduplication and selective automated escalation. No external AI provider, recurring cost or paid service is pre-approved.

This strategy applies to all language pairs and future content growth, not only Japanese. It is a development quality requirement for U3.10; human linguistic review is explicitly deferred until after the update is live.
 
## Verification and change boundary

- Canonical MDR and applicable archives: read and reviewed.
- Repository implementation: current `main` source files fetched read-only; language registry/content-loader/feature-loader/course selectors inspected.
- Production and Staging schema/catalogue: read-only inspection only.
- Web research: official Unicode normalization guidance, Japan Ministry of Justice Japanese-language guide, EDRDG licence statement, and tokenizer dictionary licence overview consulted.
- Application tests/performance measurements: **Not Run** — this was a planning and read-only audit, not an implementation.
- Production/Staging writes, migrations, preview, merge and deployment: **Not performed**.
- Recovery point: no application files or database state changed. Documentation changes for this planning kickoff belong only on `docs/master-development-record`.
