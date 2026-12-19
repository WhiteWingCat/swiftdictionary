# U4.0 Japanese Expansion planning kickoff — 2026-12-19

## Owner direction and confirmed product decisions

The owner authorized implementation planning for U4.0 Japanese Expansion. This is planning authorization only; it does not authorize application implementation, branch creation, database writes/migrations, previews, production changes, merge or deployment.

The following decisions were confirmed during the planning discussion:

- Japanese is a full learning course, organised around everyday Japanese and estimated JLPT N5–N1 progression.
- U4.0 targets at least 1,000 unique Japanese lexical Dictionary headwords. Character records, senses, examples and relation edges do not count toward the 1,000 headword target.
- Use a character-centred Japanese Dictionary. Browse meaningful kanji-character records as compact grid entries and explore compound vocabulary through Related Words. Keep full compound words independently searchable. Do not pretend every kanji is an independent Japanese word; preserve kana-native words.
- Grid primary text is the canonical Japanese written form regardless of supplementary display preferences. When enabled, romaji is directly below the Japanese text, consistent with Chinese text-above-Pinyin presentation.
- Japanese pronunciation preference means written romaji assistance, not audio playback. Default ON; users may disable it.
- Add Japanese presentation preferences for supplementary hiragana, katakana and furigana. Keep the canonical dictionary form available regardless of those settings.
- Add a Chinese Pinyin preference, preserving current default behaviour for existing users.
- Extend the existing Preferences page and current persistence model.
- All Japanese course panels and UI must match the current SwiftDictionary page appearance. Reuse existing components, colours, gradients, typography, spacing, interaction and responsive conventions.
- The Japanese grid should use existing responsive Dictionary breakpoints as the starting point: five columns on wide screens, four at intermediate widths and two on narrow mobile, then validate with actual Japanese data.
- Japanese source content is the content-authoring responsibility. The Translation Bus reviewer owns translated wording and rejection decisions. Monitor reviewer pass/fail, throughput and rejection trends; do not manually rewrite or override rejected translations without explicit owner permission.
- No paid translation APIs, paid model calls, new recurring services or unapproved production changes.

## Repository baseline

Canonical planning references reviewed:
- `docs/MASTER-DEVELOPMENT-RECORD-v2.md`
- `docs/conversation-archive/INDEX.md`
- U3.10 Japanese content contract, data/tokenization/licensing research and finalized plan archives
- U3.11 Translation Bus progress and ready-for-review checkpoints
- `content/languages/ja/README.md`
- `content/languages/ja/manifest.json`
- `scripts/japanese/validate-japanese-content.mjs`

Current application main head verified on 2026-12-19:
`5331bef87cf3c819b26d1c892da2e04b77e3f029`

PR #60 (U3.11 Translation Bus) was verified through GitHub as merged to main on 2026-12-19 at `5331bef87cf3c819b26d1c892da2e04b77e3f029`. Earlier MDR entries that still described PR #60 as open/unmerged were stale at this checkpoint and require reconciliation. The merged U3.11 code does not mean the translation worker is activated: its Staging source enqueue remains disabled with a five-attempt daily budget, and Production activation/provider operations remain separately approval-gated.

Existing Japanese preparation includes NFC source preservation, NFKC-only search normalization, IME composition-aware search, kana/kanji/romaji fields, explicit furigana alignment, Japanese content validator, and language-specific QA guidance. The current `Intl.Segmenter` Japanese word segmentation is not a morphological analyser and cannot authoritatively determine POS, lemma, conjugation or readings.

The current Japanese source manifest still marks all Japanese learning packages not started. It is separate from U3.10's Japanese translation overlays for existing English, Chinese and Malay courses.

## Plan created

The full implementation plan is:
`docs/development-plans/U4.0-Japanese-Expansion-Plan.md`

It defines the source data model, character/lexical record separation, grid and Related Words, UI and preferences, Translation Bus source integration, course activity content, phases, test coverage, licensing/provenance and approval boundaries.

## Translation architecture clarification

The current U3.10 Japanese content contract expects en/zh/ms translations on Japanese source records. That requirement must be reconciled with the owner's explicit division of work: source content is authored separately and the Translation Bus reviewer owns translations. U4.0 should use source-only Japanese records and revision-aware Bus-generated target translations, with approved translation overlays/catalogue records kept separate from immutable Japanese source content. Do not make the Japanese content author manually fill target-language fields or bypass reviewer rejection.

U3.11's profile-31 smoke tests and live Staging queue test are not a representative Japanese accuracy measurement. The profile-31 sample had mixed outcomes, including Japanese and Malay semantic/fluency rejections. U4.0 must first run a representative Japanese sample and measure acceptance, rejection, retry, throughput and correction workload. The 90% accuracy goal is a target only until measured; no accuracy percentage may be claimed from synthetic fixtures.

## Planning boundary and next step

No application code, branch, content package, migration, database, settings, preview, production deployment or release was changed/created by this planning kickoff. The only changes are documentation on the dedicated MDR branch.

When the owner explicitly authorizes implementation, use one application feature branch for the entire U4.0 update, based on the then-current main. Keep production/staging operations and all release gates separately approval-controlled.
