# U3.10 — Japanese Preparation & Performance Update: finalized plan

**Date finalized:** 2026-12-14  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Status:** Owner-approved planning direction; application implementation has not yet been authorized.  
**Predecessor record:** [U3.10 planning kickoff](2026-12-14-u3-10-japanese-preparation-planning.md)

## 1. Purpose and boundaries

U3.10 prepares SwiftDictionary's architecture, data contracts, search/input foundation, multilingual integration and measured performance for the later U4.0 Japanese Expansion. It is not the full Japanese content launch.

The update has two equally important outcomes:

1. Make the application safely extensible for Japanese across the existing language ecosystem.
2. Measure and improve real performance bottlenecks without guessing that the PWA itself is responsible for reported lag.

Japanese remains inactive and unavailable as a normal production course during U3.10. Any Japanese fixtures or prototypes must be clearly isolated from production learning content and must not alter user preferences or existing course state.

## 2. Confirmed owner decisions

### Curriculum

- Japanese will combine practical everyday language with a JLPT-aligned progression from N5 through N1.
- JLPT levels organize progression; they do not replace practical situations, natural expressions or contextual vocabulary.

### Multilingual integration

- Existing courses English, Simplified Chinese and Malaysian Standard Malay must all integrate with Japanese.
- Required language relationships are Japanese↔English, Japanese↔Simplified Chinese and Japanese↔Malaysian Standard Malay, in the directions required by both course learning and translation-language selection.
- Japanese must not be isolated as a fourth course with English as its only translation language.
- Same-language Japanese immersion may be an optional additional mode, not a substitute for the cross-language requirements.
- Preserve all existing non-Japanese language-pair behaviour.

### Accuracy and human review

- During development, ChatGPT is responsible for maximizing practical accuracy using research, reliable sources, contextual linguistic analysis, automated validation and AI-assisted screening.
- Human linguistic review takes place only after the update is live. Expert language users will inspect content gradually through the live website and provide corrections over time.
- Human review must never be a development, merge or deployment blocker. Do not create a pre-release human-review queue, human-approval status or human-review publication gate.
- Machine checks must be described honestly; AI-screened content is not expert-certified.
- No unapproved paid AI provider, translation API or recurring service may be introduced.

## 3. Final phase plan

The phases are sequential workstreams on one cumulative U3.10 application branch. Do not create a separate branch for each phase. Reorder tasks only when a dependency or verified finding requires it, and record the reason.

### Phase 1 — Reconfirm baseline and map dependencies

**Work**
- Start from the then-current `main`; inspect branch inventory and reuse/close only branches whose status is verified.
- Re-read the canonical MDR and applicable latest archives before implementation.
- Reconfirm source fingerprints and map language assumptions across registry, adapters, content loader, feature loader, selectors, Dictionary, Lessons, Daily Learning, Quiz, Flashcards, EducationTile, saved words, preferences, progress, allowances, history, cache keys, PWA manifest and build output.
- Complete the backend inventory: language catalogue relationships, explicit course checks, foreign keys, triggers, functions/RPCs, views, policies, session contracts and migration history.
- Establish comparable performance baselines for Windows Edge and Chrome in normal browser and installed-PWA modes. Record cold and warm startup/navigation, first useful interaction, request count, compressed transfer size, script/data loading, long tasks, layout shifts and memory/DOM indicators where tooling permits.
- Distinguish repeatable application bottlenecks from local device, browser, network, cache or test-environment effects.

**Acceptance**
- A dependency map identifies every confirmed three-language assumption and its affected feature/backend contract.
- Performance measurements are reproducible enough to compare before and after; missing metrics are explicitly marked unavailable rather than estimated.
- Existing user data, active sessions, language preferences and PWA cache boundaries are documented as protected contracts.
- No application or database write is made during this audit phase.

### Phase 2 — Performance and loading improvements

**Work**
- Use Phase 1 evidence to prioritize the highest-impact bottlenecks.
- Keep the initial shell and Dictionary path lean; lazy-load only the selected language package and active feature assets.
- Reduce avoidable duplicate requests, repeated parsing/processing, oversized synchronous work and unnecessary rerenders where evidence supports the change.
- Preserve safe versioned public asset caching and HTML revalidation. Never cache private account data as shared public assets.
- Investigate PWA-specific startup/update/navigation behaviour separately from ordinary browser behaviour.
- Avoid broad rewrites where a targeted correction can safely resolve the measured problem.

**Acceptance**
- Every claimed improvement is supported by a like-for-like before/after measurement or a clearly scoped functional result.
- No material regression in startup, navigation, first interaction, memory growth or existing feature behaviour.
- Unresolved performance limitations and measurement caveats are recorded. Do not claim that the PWA is the cause unless the evidence isolates it.

### Phase 3 — Multilingual architecture and pair integration

**Work**
- Replace scattered three-language assumptions with explicit registry/adapter capabilities and data-driven loading where justified.
- Define language roles clearly: learning-course language, translation/support language, source language and target language must not be conflated.
- Support the three required Japanese-connected language relationships in both relevant directions. Preserve existing en/zh/ms pairs.
- Generalize the content contracts behind Dictionary, Lessons, Daily Learning, Quiz, Flashcards and EducationTile without forcing all languages into identical linguistic behaviour.
- Keep language packages independently versioned and lazy-loaded. Do not download unused language data.
- Ensure selectors and dependent content refresh correctly when either course or translation language changes, including switching away and back.

**Acceptance**
- The architecture can represent Japanese↔English, Japanese↔Simplified Chinese and Japanese↔Malaysian Standard Malay without adding isolated special-case routing to every feature.
- Existing English, Chinese and Malay behaviour remains intact.
- Both selector directions refresh all affected content and do not leave stale labels, translations, explanations, feedback or cached records.
- Japanese remains disabled/hidden from normal production course selection until U4.0 activation is separately approved.

### Phase 4 — Japanese linguistic, data and search foundation

**Work**
- Define a versioned Japanese lexical record contract covering headword/lemma, writing variants, kana readings, kanji readings, segmented furigana alignment, parts of speech, inflection/conjugation class, forms, examples, contextual translations, provenance and machine-validation evidence.
- Keep inflectional forms distinct from derivational families and semantic/related-word relationships.
- Model Japanese as mixed hiragana, katakana and kanji text; do not reuse the Chinese single-Han grid or assume whitespace separates words.
- Prototype and test IME composition, kana/kanji/romaji aliases, okurigana, dakuten/handakuten, small kana, long-vowel marks, iteration marks and Unicode canonical equivalence.
- Preserve original display text. Use NFC for canonical comparison where appropriate; any compatibility folding must be search-only and must not overwrite stored text.
- Evaluate tokenizer and dictionary candidates for linguistic quality, browser footprint, update/maintenance burden and licence compatibility.

**Acceptance**
- Fixtures demonstrate correct handling of the identified Japanese script, reading, composition and normalization cases.
- Search does not corrupt IME composition or stored/display text.
- The selected data/search approach has a documented rationale, footprint and maintenance/licensing implications.
- No unlicensed dataset, tokenizer or derived content is included in the shipped application.

### Phase 5 — Multilingual content quality, provenance and backend readiness

**Work**
- Define translation records around concepts/senses and explicit source/target directions; do not assume every translation is one-to-one or silently pivot through another language when context may be lost.
- Design the content validation pipeline:
  - deterministic schema, field, language-pair, duplicate, reference, Unicode and terminology checks for every new/changed record;
  - AI-assisted semantic and linguistic screening for wrong sense, mistranslation, unnatural phrasing, grammar/register, terminology and Japanese reading/conjugation issues;
  - research and correction of flagged or uncertain results before release;
  - versioned source, content revision, rule/model version, assessment timestamp and issue evidence;
  - incremental revalidation only when relevant content, source, rule, model or pair contract changes.
- No human review queue or human sign-off is included before release.
- Audit every database constraint, catalogue dependency, trigger, RPC allowlist, query, progress key and session field that may need Japanese support.
- Design additive and reversible migrations only after the audit. Preserve RLS, account isolation, existing records and rollback capability.
- Review each dictionary, example, furigana, kanji and tokenizer source independently for licence, attribution, ShareAlike/derivative obligations, privacy and redistribution.
- Reuse an existing feedback/reporting path for post-release expert corrections if suitable. Do not add new personal-data collection or retention without a separate privacy and owner approval.

**Acceptance**
- Every content batch passes deterministic validation; flagged machine-check issues are investigated and corrected or explicitly documented as known limitations before release.
- AI-screened is never described as human-verified or native-speaker-certified.
- Provenance and licence obligations are recorded for every included external source.
- A complete migration impact map and proposed migration/rollback design exist before any schema change.
- Human review is explicitly post-release and cannot block release readiness.

### Phase 6 — Focused regression and release readiness

**Work**
- Add fixture-based tests for Japanese data contracts, Unicode, IME, readings, morphology and search.
- Test the required Japanese-connected language relationships and selector refresh in both directions.
- Run risk-based regressions for changed features and direct dependencies. Expand to cross-feature checks when shared contracts, selectors, auth, account data or persistence are affected.
- Verify existing English, Chinese and Malay Dictionary, Lessons, Daily Learning, Quiz, Flashcards, EducationTile, saved words, progress, allowances and active sessions.
- Recheck Windows Edge/Chrome browser and installed-PWA performance against Phase 1 baselines.
- Verify production artifact hygiene, cache-version rewrites, PWA public-only caching and absence of draft/test/internal assets.
- Prepare README/release documentation as required by the standing workflow. Japanese must not be presented as launched in U3.10.

**Acceptance**
- Focused tests pass on the exact release candidate; failures are classified as application, test, infrastructure/environment or inconclusive.
- No known critical regression in current courses, accounts, saved data, progress, sessions, selectors or PWA lifecycle.
- Performance outcomes are reported against the measured baseline, including any regressions or inconclusive measurements.
- Japanese remains inactive; U4.0 content launch is not implied.
- Production migration, merge and deployment remain separately approval-gated.

## 4. Cross-cutting technical requirements

### Japanese language model

At minimum, the model must preserve:
- original written form and normalized search representation separately;
- kana readings and kanji readings without assuming a single reading;
- furigana-to-kanji/okurigana segment alignment;
- grammatical category and conjugation class;
- inflected forms separately from derivational families;
- contextual examples and sense-aware translations;
- source attribution, licence and content revision.

Pitch accent is optional and must not be fabricated or represented as complete without a reliable source.

### Translation model

- Use stable concept/sense identifiers where appropriate, with explicit language-specific lexical entries and directed translation relationships.
- Permit multiple valid translations, context labels and register distinctions.
- Preserve the distinction between learning language and the user's selected explanation/translation language.
- Do not treat a missing direct pair as permission for an invisible machine-pivot translation.

### Development QA policy

- Run deterministic checks on 100% of new or changed records.
- Use AI screening to increase coverage and identify likely semantic/linguistic defects; investigate uncertain and flagged cases using reliable references and contextual reasoning.
- Cache assessments against exact content revision and validation/model/rule versions; rerun only when dependencies change.
- Human expert review begins after the update is live and proceeds over time. It is feedback for subsequent corrections, never a pre-release gate.

### Performance policy

- Establish actual baselines before selecting numeric targets.
- Compare equivalent devices, browsers, network conditions, cache states and workflows.
- Report transfer bytes, request counts and runtime metrics separately.
- Optimize measured bottlenecks and preserve the initial shell, Dictionary responsiveness and lazy-loading model.
- Do not claim a speed improvement from source-size estimates alone.

## 5. Explicit non-goals

U3.10 does not include:
- a full Japanese learning-course dictionary, lesson, Daily Learning, Quiz, Flashcards or EducationTile content launch;
- enabling Japanese as a normal production course or changing user course preferences;
- human linguistic review before release;
- a paid translation API, paid tokenizer, recurring AI service or other new recurring service;
- a native Windows executable, Microsoft Store distribution, Android/iOS app packaging or app-store submission;
- authentication redesign, subscription activation or billing changes;
- unrelated redesign of Games or other unaffected UI;
- production database changes, migration, merge, deployment or preview without the required explicit approval.

**Later scope clarification (2026-12-16):** The Japanese-course non-goal remains in force, but the owner clarified that U3.10 must add Japanese as a translation/support target for the existing English, Chinese and Malay courses. This target-only integration does not activate Japanese as a learning course and does not imply the U4.0 Japanese source-course launch.

## 6. Approval and release gates

- **Implementation start:** this finalized plan originally recorded scope and acceptance criteria without itself authorizing implementation. The owner subsequently authorized U3.10 implementation; the cumulative application branch is `u3.10-japanese-preparation-performance` and draft PR #58.
- **Branch:** exactly one cumulative U3.10 application branch from then-current `main`; no phase branches.
- **Staging:** no Staging data/schema/configuration writes or preview unless explicitly authorized.
- **Production database:** no Production migration or data/configuration write without explicit approval after live schema and migration-history inspection.
- **Production release:** no merge to `main` or deployment without explicit owner approval.
- **Preview:** create only when the owner requests it.
- **Costs/privacy:** no new paid/recurring service or new personal-data collection/retention without explicit approval.
- **Documentation:** update the canonical MDR, dated archive and archive index on the MDR branch. Keep internal plans and archives out of the production application branch.

## 7. Definition of U3.10 complete

U3.10 is complete when:
1. the measured performance investigation and evidence-backed optimizations are complete;
2. multilingual architecture can safely represent all required Japanese-connected pairs while preserving current courses;
3. Japanese data, search, IME and licensing foundations are validated by focused fixtures/prototypes;
4. content QA and provenance processes are automated and do not depend on pre-release human review;
5. backend migration impact and rollback design are complete, with any actual migration handled only under separate approval;
6. focused regression and artifact/PWA checks pass on the release candidate;
7. Japanese remains hidden pending U4.0, and all release/deployment approvals are respected.

## 8. Current execution status

- Plan finalized and recorded on `docs/master-development-record`.
- Application implementation: **Not started / not authorized by this plan**.
- Application branch: **Not created**.
- Application tests and performance measurements: **Not run**.
- Staging/Production writes or migrations: **Not performed**.
- Preview, merge and deployment: **Not performed**.
