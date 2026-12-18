# Language content packages

SwiftDictionary separates shared application infrastructure from independently authored language content. Each package is identified by its ISO-style language code and declares its locale, script, capabilities, content revision, source files, provenance and approval state.

## Package rules

- Keep stable content IDs independent of display text and translation wording.
- Each content record carries `schemaVersion`, `languageCode` and `contentVersion` in the normalized package representation.
- Corrections increment the content revision without changing the stable ID.
- Translations are separate records keyed by source content ID and source/target language; record source revision, translation revision, provenance, workflow status and reviewer reference.
- A source revision change makes its translations stale until reviewed again.
- Keep draft and approved status explicit. Never silently publish draft content.
- A language may be registered as planned before it is active or selectable.
- Preserve language-specific linguistic rules through adapters; do not make the shared UI assume that every language behaves like English or Chinese.

## Current packages

- `en`: English; active in Production.
- `zh`: Simplified Chinese; active in Production; retains single-Han-character grid, Pinyin and stroke-order behaviour. Malay support exists for Dictionary, Lessons, Quiz and Flashcards; Daily Learning coverage remains feature-specific and must not be inferred from the package-level target list.
- `ms`: Malaysian Standard Malay; active in Production across Dictionary, Lessons, Daily Learning, Quiz and Flashcards. The live Daily Learning catalogue includes 120 Topics, 120 Applications and 93 Discovery entries; the Dictionary has 867 searchable headwords. AI-assisted content may receive gradual independent human editorial review after release. That review is not a development, merge or deployment gate.
- `ja`: Japanese; inactive as a learning course and excluded from course selectors. U3.10 enables Japanese as a translation target for existing English, Simplified Chinese and Malaysian Standard Malay courses across the prepared feature overlays. Japanese-source learning packages and reverse `ja→en/zh/ms` pairs remain planned for U4.0; no Japanese source-course corpus has been imported.

## Translation and review rules

- `translationTargets` is a package-level summary, not a guarantee that every feature has complete coverage in every direction. Check the feature-specific source inventory and loader before enabling a pair.
- Translations are directed records. Do not assume that A→B implies B→A, or silently pivot through a third language.
- Human linguistic review is post-release quality follow-up. Deterministic structure, source/provenance and rights checks remain development responsibilities, but a human-review queue must not block an update.
- Record authorship, source and licence for imported or adapted content. Do not imply expert certification before it occurs.

See each language's `manifest.json` for source inventory, feature status, directed pair plans and provenance.
