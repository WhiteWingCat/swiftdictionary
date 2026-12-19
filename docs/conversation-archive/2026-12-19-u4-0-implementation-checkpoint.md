# U4.0 implementation checkpoint — Japanese target visibility and source batch 01

**Date:** 2026-12-19  
**Application branch:** `u4.0-japanese-expansion`  
**PR:** #61 (draft)  
**Latest verified application head at this checkpoint:** `67d0056975363bdcbc39244c47774c0e34e151ce`

## Owner authorization

The owner authorized U4.0 implementation work and specifically requested that Japanese translations be visible for the existing English, Simplified Chinese and Malaysian Standard Malay courses. This does not authorize main merge, Production deployment, remote database writes or migrations.

## Japanese target-language visibility

Japanese is already registered as a translation target for all three existing courses. U3.10 translation overlays are present; Japanese itself remains inactive as a learning course. The implementation must not activate the Japanese course merely to expose it as a support-language target.

The latest recorded full Dictionary audit shows:
- English: 2,414/2,414 entries and 3,029/3,029 senses.
- Simplified Chinese: 1,710/1,710 entries and 1,849/1,849 senses.
- Malaysian Standard Malay: 3,848/3,848 entries and 3,870/3,870 senses.

Permanent Lessons have 72/72 Japanese translations per course. Daily Discovery has 95 English, 93 Chinese and 93 Malay entries. Private Quiz overlays have 117 English, 120 Chinese and 108 Malay rows; EducationTile has 120 per course.

No translation regeneration or database migration is expected to restore client visibility. PR #61 refreshes stale client asset versions across the main page, content/feature loaders, Dictionary translation overlay, UI-localization assets, standalone pages, Cloudflare Pages build rewrites and service-worker precache.

Browser coverage was added for Japanese Dictionary detail translations in all three courses and Japanese permanent Lesson cards in English, Chinese and Malay. Dictionary tests now wait for the actual `dictionary-grid-pending` bootstrap state to clear before checking card visibility. The first browser failure was a test race against the intentionally hidden loading grid; it was not evidence that the Japanese overlay data was absent.

## Exact validation

The exact-head U3.10 language foundation regression on `67d0056975363bdcbc39244c47774c0e34e151ce` passed **470/470 tests, zero failures, zero skips**.

Exact-head U3.7 targeted cross-feature browser regression run `50469753033` was still in progress at archive time. Its final result must be recorded separately; no claim is made here that the new browser visibility tests passed.

## Japanese source content

The Japanese source-only Dictionary package `content/languages/ja/dictionary/source-content.json` expanded from the five-word pilot to **25 lexical headwords and 24 character records**.

Batch 01 adds contextual readings, explicit furigana segments, Japanese definitions/examples, estimated JLPT bands, source provenance and reciprocal character/compound edges. The source-only validator passed within the 470/470 exact-head regression. Japanese source content remains separate from reviewer-owned Translation Bus outputs.

The manifest and Japanese README now report 25 headwords and 24 character records. The Japanese source course remains inactive, and the source package is non-runtime while U4.0 is in progress. The minimum 1,000 unique lexical headword release target is unchanged.

## Approval boundaries

No Production/Staging database writes, migrations, translation-worker activation, paid provider calls, preview request, main merge or Production deployment occurred. Translation reviewer accuracy must be measured on a representative Japanese sample; no 90% accuracy claim is made from synthetic tests.
