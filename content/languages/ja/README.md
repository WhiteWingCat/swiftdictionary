# Japanese source-course preparation and U4.0 expansion

**Current status:** U3.10 Japanese target-language content is present in Production for the existing English, Simplified Chinese and Malaysian Standard Malay courses. Japanese remains inactive as a separate learning course. U4.0 source-course implementation has started with a in-progress, explicitly non-runtime Japanese Dictionary source catalogue.

## U4.0 Japanese source-course implementation

### Japanese Lessons source package

The in-progress Japanese Lessons catalogue is `content/languages/ja/lessons/source-content.json`:
- 76 original source lessons retained: 15 estimated N5, 15 estimated N4, 16 estimated N3, 20 estimated N2 and 10 estimated N1.
- Accuracy review corrected the N5 self-introduction name template, separated planned intention (`つもりです`) from scheduled plans (`予定です`), clarified causative particles and honorific roles, corrected the N3 cause/result topic label, refined the N2 `うえで` examples and clarified the N1 `に至る` construction. No lessons were removed.
- 228 practice questions, with three answer-keyed questions per lesson.
- N5 foundations include greetings, self-introduction, core sentence patterns, demonstratives, location particles, time, polite verbs, adjectives, requests, plans, existence, object marking, desire, ongoing actions and time/place ranges.
- N4 expansion covers past events, plain forms, comparisons, counters, giving/receiving, action examples, ability, opinions, reasons, polite prohibitions, past experiences, advance preparation, lack of necessity, advice and limited quantities. N3 expansion covers conditionals, causative and causative-passive forms, honorifics, indirect quotation, cause and effect, contrast, changing habits, regret, certainty, expectations, necessity, logical conclusions, concessions, proportional change and paraphrasing. N2 expansion covers formal concession, partial negation, unavoidable action, conditional response, topic scope, accompanying change, discovered results, risk, outcomes after long processes, evidence-based reasoning, emphasis, strong contrast, limitation, prior preparation, procedural prerequisites, factual grounds and difficult hypothetical situations. N1 expansion covers reaching outcomes, unavoidable changes, evidence-based decisions, combined factors, conformity to standards, unconditional scope, concession, parallel activities and unavoidable emotional or social reactions.
- Each lesson includes Japanese explanations, key points, examples with kana readings and romaji, common learner mistakes, and practice explanations.
- JLPT bands are internal curriculum estimates, not official exhaustive classifications. The Japanese source package remains Japanese-only. Its English, Simplified Chinese and Malaysian Standard Malay overlays are stored separately in revision-pinned target-language catalogues and are loaded only in the gated branch preview. An earlier read-only Staging audit found 228 queued translation jobs (76 lessons × three target languages). Those jobs were not claimed, processed or modified. The complete English, Simplified Chinese and Malaysian Standard Malay overlays were subsequently authored directly in the repository, independently of the Translation Bus, and are now included in the read-only branch preview. This direct-authoring approach is complete for Japanese Lessons; the Translation Bus queue remains untouched by this package.

The dedicated validator is `scripts/japanese/validate-japanese-lessons.mjs`; its regression suite is `tests/japanese-lessons-source.test.mjs`. The workflow `.github/workflows/u4.0-japanese-lessons-validation.yml` validates the source package and answer keys on relevant branch changes.

The runtime adapter remains disabled in Production and is available only through an explicit read-only staging preview:
- `scripts/japanese/export-japanese-lessons.mjs` converts the canonical source package into the existing three-tab Lessons contract.
- `data/japanese-lessons-u4.0.js` is generated from the source package; N5/N4 map to beginner, N3 to intermediate, and N2/N1 to advanced. The existing difficulty tabs are retained, with a Japanese-only JLPT level filter so learners can select N5 through N1 directly. Each practice record is adapted to the runtime's `q/options/answer` shape while retaining the source answer index.
- `js/core/content-loader.js` registers the Japanese Lessons asset and source package. Japanese example cards preserve the original Japanese phrase and display its kana reading underneath. The outbound English, Simplified Chinese and Malaysian Standard Malay overlays are loaded separately; translated lesson explanations and example sentences do not replace the Japanese source phrase, readings, romaji, practice options or answer indexes.
- On a non-production Cloudflare Pages branch preview, append `?swiftJapaneseLessonsPreview=1` to activate the Japanese learning-course selector. Local development can use the same flag on `localhost` or `127.0.0.1`. Production hostnames cannot activate this preview.
- The preview exposes Lessons only. It hides Daily Learning, redirects away from Dictionary, permits signed-out lesson browsing and practice, and keeps completion state in memory only. It does not query or write Japanese lesson progress, consume an allowance, or update account preferences in Supabase.
- The Japanese language registry and manifest continue to mark the normal learning course inactive and the normal Lessons capability disabled. Preview activation is a separate host-and-query-gated exception, not a Production release.
- `tests/browser/u4-0-japanese-lessons-preview.mjs` and `.github/workflows/u4.0-japanese-lessons-preview-browser.yml` exercise the actual page in Chrome: signed-out browsing, all JLPT filters, lesson reading, answer checking, local completion and the absence of Supabase writes.
- Run `node scripts/japanese/export-japanese-lessons.mjs --check` to verify that the generated runtime asset exactly matches the canonical source package.


The source course is separate from the U3.10 Japanese translations used by existing courses. U4.0 source records are Japanese-only; English, Simplified Chinese and Malaysian Standard Malay lesson overlays are complete for all 76 lessons. The 76-card catalogue is `content/languages/ja/lessons/card-translations.json`; the 73-lesson detailed supplement is `content/languages/ja/lessons/detail-translations.json`, merged at runtime with the original three detailed records in `data/languages/japanese-lessons-outbound-translations.js`. Generated target overlays are in `data/japanese-lessons-u4.0-translations.js`. The signed-out branch preview includes all three target languages; it remains read-only and is not a Production activation. Keep these translations separate from immutable Japanese source records and do not use the Translation Bus for this authored package.

The Japanese source catalogue is `content/languages/ja/dictionary/source-content.json`:
- Quality remediation batch 24 adds five contextual Kanji character records (次, 回, 県, 庁, 舎), aligned furigana and character-component links for the corrected `次回` and `県庁舎` headwords. The package now contains 82 character records. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-24`.
- Quality remediation batch 23 repairs 49 batch-04 time, duration, frequency and scheduling entries with specific definitions and natural examples; it also corrects the malformed `つぎかい` headword to standard `次回` (じかい). Readings are kana-only and affected revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-23`.
- Quality remediation batch 22 corrects the malformed `けんちょうしょ` headword to the standard `県庁舎` (けんちょうしゃ), keeping its definition and contextual example aligned; the source revision is incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-22`.
- Quality remediation batch 21 repairs 48 public-facility, transport, school and location entries with specific definitions and contextual examples; kana readings and romaji are aligned. Affected revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-21`.
- Quality remediation batch 20 repairs 30 batch-04 descriptive adjectives with sense-specific definitions and contextual example sentences; kana readings and romaji are synchronized. Affected source revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-20`.
- Quality remediation batch 27 repairs 29 additional batch-03 education and workplace records with word-specific Japanese definitions, contextual examples, aligned kana readings and refreshed romaji. Each corrected definition is word-specific and each example is contextual, with aligned kana readings and romaji.

The U4.0 source-only validator is `scripts/japanese/validate-japanese-source-content.mjs`. It checks character/word identity, kana and romaji fields, contextual kanji readings, furigana alignment, parts of speech, conjugation classes, estimated JLPT bands, provenance, unique headwords and reciprocal character/compound relationships. It rejects embedded translation payloads. Use `--min-headwords=1000` only for final release-candidate validation.

Japanese Dictionary presentation direction:
- Character-centred compact grid, with meaningful standalone kanji records as tiles and complete compound vocabulary explored through Related Words.
- Keep full compound headwords independently searchable.
- Display the canonical Japanese written form regardless of supplementary display preferences.
- When romaji assistance is enabled, place it directly below the Japanese text.
- Show supplementary hiragana, katakana and furigana in the expanded word panel according to user preferences.
- Reuse the existing SwiftDictionary page appearance and responsive Dictionary grid conventions; do not introduce a Japanese-only visual theme.


### Japanese Daily Learning source package

The new Japanese-native Daily Learning catalogue is `content/languages/ja/daily-learning/source-content.json`:
- 20 Daily Topics covering practical usage from estimated N5 through N1.
- 20 Daily Applications with 60 answer-keyed questions and Japanese explanations.
- 93 Daily Discovery vocabulary records, with kana readings, Japanese definitions, contextual examples and usage notes. The exact 93-item pool matches the existing server-side Discovery rotation contract (three scheduled entries per day).
- Daily Revision is adaptive rather than a separate static list. It derives 20 revision topics from the application catalogue and learner outcomes, and uses date-and-slot revision identities accepted by the server catalogue validator.
- The runtime adapter generates `data/japanese-daily-learning.js`; the content loader is prepared to fetch it for the Japanese course. The Japanese course remains inactive and Daily Learning remains runtime-disabled.
- The package is Japanese-source-only. English, Simplified Chinese and Malaysian Standard Malay translations remain separate Translation Bus outputs and are not embedded in the source catalogue.
- Validator: `scripts/japanese/validate-japanese-daily-learning.mjs`; tests: `tests/japanese-daily-learning-source.test.mjs`.

## U3.10 Japanese support for existing courses

U3.10 implements Japanese as a **translation/support language** for the existing English, Simplified Chinese and Malaysian Standard Malay courses. This is separate from the Japanese source-course package described by this directory. Dictionary, Lessons, Daily Learning and UI-localization assets are in `data/languages/japanese-*.js`; Quiz and EducationTile use private approved translation overlays. These do not add Japanese as a learning course. A client-side cache-version defect meant some browsers could show the Japanese selector while running pre-U3.10 renderers. U4.0 PR #61 refreshes the affected asset URLs and Cloudflare Pages rewrite rules; the fix requires no translation regeneration or database migration.

Latest verified feature-branch content checkpoint (U3.10 Japanese Dictionary completion; application branch `u3.10-japanese-preparation-performance`, 2026-12-18):

- Japanese Dictionary support is **complete across all three full runtime catalogues**: English **2,414/2,414 entries and 3,029/3,029 senses**; Simplified Chinese **1,710/1,710 entries and 1,849/1,849 senses**; Malaysian Standard Malay **3,848/3,848 entries and 3,870/3,870 senses**. The exact full-runtime audit loads 101 source assets and reports zero missing or partial entries/senses in every course.
- The final Malay tranches 51–54 add 159 source-linked Japanese entries. A dedicated regression verifies all 159 records against the exact Malay source; the exact runtime audit verifies the combined English, Chinese and Malay catalogues.
- Permanent Lessons: **72/72** in each of the three existing courses.
- Daily Learning: English **28 topics / 25 applications**, Chinese **6 / 7**, Malay **60 / 60**; English adaptive Revision has five translated topics.
- Daily Discovery: English **95/95**, Chinese **93/93**, Malay **93/93**.
- Private Quiz translation overlays: **117 English, 120 Chinese and 108 Malay** source questions. A read-only Production source-revision audit confirmed all 345 overlay IDs/revisions map to approved canonical question rows and meet the existing per-difficulty minimums. Staging imports only 333 approved revisions; nine retired and three missing source revisions are skipped.
- Private EducationTile translation overlays: **120 per course**, with **30 per Q/T/L/B question type per course**. Staging's preview/pending source rows are eligible only under its existing status constraint; Production remains approved-only.
- UI localization: **527** unique dynamic English-copy catalogue entries, with regression checks for registered messages, keyed HTML/JavaScript attributes and standalone information pages.
- Flashcards support Japanese Dictionary-derived cards and Japanese-translated custom-card/session snapshots.

The earlier English and Simplified Chinese completion tranches are retained in the history below. The final Malay completion checkpoint supersedes the earlier partial Malay counts. Exact-head U3.10 language foundation run **50211216102** passed **454/454 tests**, zero failures and zero skips, on application commit `35928d9c1e200589a1c4f0c9b4652f8faa8fc800`; its full-runtime audit confirms zero missing or partial Dictionary records across all three courses. The PWA contract passed on run **50210913644**, including service-worker/offline fallback and Cloudflare Pages preview smoke checks. The latest exact-head language-foundation rerun on commit `eefbfd5ecab5d21db55a3b020eaf70842de0177c` also passed **454/454 tests** in run **50212766053**. Subsequent changes are limited to CI path coverage and removal of a duplicate test assertion; the new exact-head regression suite is rerunning.

The overlay validator reported **19 content batch files / 705 rows**; all **26 U3.10 migration files** passed migration/content validation with no duplicate versions or content errors. The local Supabase/Auth/RPC integration previously passed on a disposable Staging-bootstrap schema. A read-only Production audit on 2026-12-19 confirmed that all active approved Japanese Quiz overlays have exact source revisions: English 117, Chinese 120 and Malay 108. The 34 additional stale Chinese Quiz overlay rows belong only to retired source questions. EducationTile has 120 active approved overlays per course (30 per Q/T/L/B type), all matching current source revisions. No database write or migration is needed to repair the client cache defect. Japanese remains inactive as a learning course; its translation-target records are already present in Production. The Translation Bus source enqueue remains disabled, and no paid provider activation was used. AI-assisted translation and automated QA do not constitute human linguistic certification; human review remains post-release follow-up.

## Record requirements

**Legacy U3.10 fixture contract only — not the U4.0 Japanese source schema.** The deterministic validator `scripts/japanese/validate-japanese-content.mjs` preserves the earlier translation-required preparation fixture. Do not use this en/zh/ms-required structure for U4.0 source-course authoring. U4.0 source records use `scripts/japanese/validate-japanese-source-content.mjs` and the source-only package above. The legacy fixture validator's historical requirements were:

- A stable `ja.`-prefixed ID, NFC-preserved Japanese `word`, and a kana `reading`.
- One or more part-of-speech tags. Verbs and adjectives require an explicit conjugation class.
- A JLPT band N5–N1 marked `estimated`, with confidence and rationale. These bands are curriculum estimates, not official JLPT vocabulary lists.
- Explicit headword translations into English, Simplified Chinese and Malaysian Standard Malay, each with its own translation provenance/licence record.
- At least one sense with non-placeholder English, Simplified Chinese and Malaysian Standard Malay translations.
- Non-placeholder headword translations in English, Simplified Chinese and Malaysian Standard Malay. Every translated text value is stored in NFC.
- A separate `translationProvenance` record for each of `en`, `zh` and `ms` on Japanese source entries. This metadata applies to headword, sense and example translations unless a more specific field-level override is supplied; it must not be inferred from the Japanese source entry's licence. For incoming English/Chinese/Malay→Japanese translations, record headword provenance at `translationProvenance.ja` and each sense's provenance at `senses[].translationProvenance.ja`.
- Optional furigana segments must concatenate exactly to the headword and full kana reading. Example sentences and inflected forms, when present, require NFC text, readings and all three support-language translations for examples.
- Source `provenance`: source type, source name, licence and licence status for the Japanese entry itself. Each target-language translation has its own `translationProvenance` entry using the same schema. Third-party/model-assisted material requires verified rights and source/attribution or model-version metadata before it can enter a content package. In particular, do not assume that a source dictionary's rights extend to its non-English translations.

## Japanese source expansion batches

- Batch 03 adds 574 lexical records (650 total in the current authoring package, including the original 76 pilot entries). This is an in-progress source-only expansion; the new entries contain no reviewer-owned English, Chinese or Malay translations and are not runtime-enabled. Linguistic review and Translation Bus output remain separate follow-up work.



## Japanese Dictionary filters

The source catalogue now carries stable `categories` topic IDs on every lexical entry. The prepared filter module `japanese-category-filters.js` exposes four independent facets:
- **Topics:** daily life, food, home/objects, people, time, places, nature, health, education, communication, work, culture, technology, travel, finance, sports, grammar, qualities, verbs, onomatopoeia and interjections.
- **Part of speech:** nouns, verbs, i-adjectives, na-adjectives, adverbs, conjunctions and interjections.
- **JLPT curriculum band:** estimated N5 through N1; never presented as official exhaustive vocabulary classification.
- **Writing system:** kanji-containing, kana-only and katakana entries.

The source validator now enforces the allowed topic IDs and word-class tags. The filter module is intentionally **prepared but not runtime-loaded** while Japanese remains inactive as a separate learning course. This avoids affecting the existing English, Chinese and Malay course interfaces or their U3.10 Japanese translation overlays. It can be activated with the Japanese Dictionary source exporter/runtime integration.

## JLPT alignment

The JLPT has five levels (N5–N1), but the official FAQ explains that the vocabulary/kanji/grammar `Test Content Specifications` lists are no longer published after the 2010 revision. Therefore:
- Treat N5–N1 as estimated curriculum bands, never as an official exhaustive vocabulary list.
- Calibrate bands against the official summary of linguistic competence required at each level and official sample-question formats.
- Design for communicative competence, not vocabulary memorisation alone; the JLPT assesses language knowledge alongside reading and listening.
- Do not reproduce official practice-workbook questions or third-party passages without checking the relevant copyright and permission requirements.

Official references:
- JLPT FAQ on the discontinued Test Content Specifications: https://www.jlpt.jp/e/faq/
- JLPT levels and communicative competence: https://www.jlpt.jp/e/about/points.html
- Official practice workbooks and copyright notes: https://www.jlpt.jp/e/samples/sampleindex.html

## Linguistic and storage rules

- Preserve display/source text in NFC. NFKC compatibility folding is search-only; never overwrite source text with folded text.
- Store kana readings explicitly. Romaji is optional support metadata, not a replacement for kana.
- Record conjugation class for verbs and adjectives; do not infer full morphology from word segmentation.
- The current `Intl.Segmenter("ja-JP", { granularity: "word" })` adapter provides word segmentation only. It does not provide POS tagging, lemmatization, conjugation analysis or authoritative readings. Furigana must be supplied as explicit segments; the validator checks surface/readings alignment but does not generate it.
- Keep all six directed pairs explicit: ja→en, en→ja, ja→zh, zh→ja, ja→ms and ms→ja. Coverage in one direction never implies coverage in the reverse direction. For en/zh/ms→ja, the source-language package must carry entry-level `headwordTranslations.ja` plus `translationProvenance.ja`, and per-sense `senses[].translations.ja` plus `senses[].translationProvenance.ja`; registering ja→source does not create the reverse records.

## AI-led linguistic screening checklist

During development, run an AI-assisted accuracy pass over each batch and its neighbouring context. This is a screening aid, not expert certification. Check at least:

- Headword spelling, kana reading, kanji selection and context-specific readings; do not assume one reading per kanji.
- Okurigana, rendaku, long vowels, small kana, sokuon and common orthographic variants.
- Part of speech and conjugation class; distinguish godan, ichidan, irregular, suru/kuru, i-adjectives and na-adjectives.
- Transitive/intransitive verb pairs, particles, counters, auxiliaries, politeness level and register.
- Sense boundaries and natural example sentences; avoid merging homonyms or treating a context-specific gloss as universal.
- Japanese/Chinese cognates and false friends; Simplified Chinese support must not be a literal character-by-character gloss.
- Malaysian Standard Malay wording rather than Indonesian-only vocabulary; English and Chinese translations must preserve the Japanese sense and register.
- Furigana segment alignment, sentence readings and punctuation.
- JLPT band rationale as an estimated curriculum placement, not an official classification.
- Duplicate headwords/senses, missing translations, placeholder text and inconsistent metadata.

When evidence is uncertain, lower the confidence and record the uncertainty instead of inventing a reading, grammatical rule, source or official JLPT classification.

## QA and review

- Deterministic validation checks structure, Unicode normalization, required translations, estimated JLPT metadata, conjugation metadata and provenance/licensing.
- AI-assisted linguistic screening is a separate development QA step and must not be described as expert certification.
- Human linguistic review is post-release follow-up. The validator does not require a human-review approval status and rejects only misleading pre-release review-gate metadata.
- No third-party corpus or translation model may be imported without recording the exact source/version and verifying the applicable licence, attribution and redistribution terms.

Run the U4.0 source validator with:

```sh
node scripts/japanese/validate-japanese-source-content.mjs content/languages/ja/dictionary/source-content.json
```

For a release-candidate package, add `--min-headwords=1000`. The older `tests/fixtures/japanese-content-valid.json` fixture validates only the legacy U3.10 translation-required contract and is not shipped as Japanese course content.


## Japanese word families

The source package now contains nine curated shared-kanji word families linking 34 existing lexical headwords. Each family identifies a representative word, the shared character, member headword IDs, and explicit Japanese relationship notes. The word links are also exposed through each member's `wordFamilyIds` and `relatedWordIds` so a future Japanese detail panel can present them in the same discoverable Related Words pattern used elsewhere in SwiftDictionary. Families are curated explicitly; membership is never inferred from substring matching. Family links do not count toward the unique lexical headword total.

Current source content version: `u4.0-ja-source-batch-04-family-01-quality-batch-29`.


## U4.0 Japanese Lessons

The Japanese Lessons source package is `content/languages/ja/lessons/source-content.json`.

- The first authoring batch contains 10 everyday Japanese N5 lessons and 30 practice questions. Topics cover greetings, self-introduction, noun sentences, demonstratives, location particles, time and routines, polite verb forms, adjectives, requests/permission and plans/invitations.
- The curriculum is organized across estimated JLPT N5–N1 bands. These are internal teaching placements, not official exhaustive JLPT grammar or vocabulary lists.
- Each lesson has a stable `ja.lesson.n5.*` ID, positive source `revision`, topic/category metadata, Japanese explanations, key points, examples with kana readings and romaji assistance, common mistakes, and deterministic multiple-choice answer indexes.
- Japanese example phrases, readings and romaji are learning-source material. Translation Bus outputs for English, Simplified Chinese and Malaysian Standard Malay must remain separate reviewer-owned records; do not embed translations into the Japanese source package.
- Package-level source provenance is recorded alongside a positive revision on each lesson. The validator checks NFC Japanese text, kana readings, romaji format, answer indexes, lesson identity, estimated JLPT bands, provenance and the source-only translation boundary.
- This first batch is authoring content only. It is not loaded into the runtime and does not activate Japanese as a learning course.

Validate with `node scripts/japanese/validate-japanese-lessons.mjs` and run `node --test tests/japanese-lessons-source.test.mjs`.


## U4.0 Japanese source — Translation Bus preparation

- `scripts/translation/export-japanese-dictionary-sources.mjs` exports revision-pinned Japanese lexical words and Kanji character records into the existing U3.11 JSONL envelope. Word payloads retain the established headword/part-of-speech/definition/sense contract; character payloads carry character meanings and reading metadata. Guarded full export covers all 1,794 words and 82 characters (1,876 records).
- The exporter requires an explicit stable-ID list. Full-catalogue export is blocked unless the internal diff-mode guard is set; unknown IDs, duplicate IDs, missing senses/examples and oversized payloads fail closed.
- `scripts/translation/detect-changed-japanese-dictionary-sources.mjs` compares revision-pinned Japanese exports across two Git refs, emits changed source envelopes and withdrawal records, and rejects translatable payload changes without a source revision bump. It is a local diff detector only; the output is not enqueued automatically.
- `.github/workflows/u4-0-japanese-source-diff.yml` runs that detector on Japanese source/exporter changes and uploads changed/removed JSONL artifacts only. It has read-only repository permission and no OIDC, Supabase credentials, enqueue step or publication path.
- Validate a selected export without queue writes using `node scripts/translation/export-japanese-dictionary-sources.mjs --ids-file <ids.txt> --out <sources.jsonl>` followed by `node scripts/translation/enqueue-content.mjs <sources.jsonl> --dry-run`.
- The offline review harness `scripts/translation/smoke-japanese-source.py` uses the pinned U3.11 local translator, LaBSE similarity gate, semantic reviewer and target-language fluency reviewer on ten actual Japanese source records for English, Simplified Chinese and Malaysian Standard Malay. It records generation/review throughput and acceptance/rejection, without Supabase, queue, publication or paid inference API access.
- The representative model run is a separate CI opt-in and must be reported from its uploaded artifact. A deterministic test with fake models validates the harness wiring but is not translation-quality evidence.


## Japanese source-quality remediation status (2026-12-24)

- Batch 28 repairs 26 batch-03 body, health and medical vocabulary records with lexical Japanese definitions and contextual example sentences; example kana readings and romaji were refreshed, and source revisions incremented.
- Exact committed audit baseline after batch 28: 1,794 unique lexical records; 451 generic/template definitions and 506 placeholder/template examples remain (957 field-level findings). The previous exact-head baseline was 1,009 findings, so this batch removes 52.
- The strict audit remains a release blocker until all findings are resolved. The audit's deterministic pattern tests are not a substitute for linguistic review; continue expanding detection carefully and inspect ambiguous records individually.

- Batch 29 repairs 28 planning, study, reading and school/technology tool entries with word-specific definitions and contextual examples. The exact audit baseline after this batch is 425 generic definitions and 478 placeholder examples remaining (903 total findings).


### Quality remediation batch 30

- Corrected 20 batch-03 entries across society, culture, education, employment, politics, law and public life.
- Replaced generic definitions with word-specific Japanese explanations and memorisation-only examples with contextual sentences.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 405 generic definitions and 458 placeholder examples (863 findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-30`.


### Quality remediation batch 31

- Corrected 20 batch-04 food and drink entries, including beverages, grains, seasonings and common condiments.
- Replaced category-level definitions and repetitive shop-order examples with specific Japanese meanings and contextual sentences.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 385 generic definitions and 438 placeholder examples (823 findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-31`.


### Quality remediation batch 32

- Corrected 20 batch-04 household storage, tableware and kitchen-tool entries.
- Replaced generic category definitions and repeated room-existence examples with word-specific meanings and practical contextual sentences.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 365 generic definitions and 418 placeholder examples (783 field-level findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-32`.


### Quality remediation batch 33

- Corrected 20 batch-03 public-life, government, community and social-relationship entries.
- Replaced broad category definitions and memorisation-only examples with specific Japanese meanings and contextual sentences.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 345 generic definitions and 398 placeholder examples (743 field-level findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-33`.


### Quality remediation batch 34

- Corrected 20 batch-03 communication, language-services, methods and public-policy entries.
- Replaced generic definitions and memorisation-only examples with word-specific explanations and contextual Japanese sentences.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 325 generic definitions and 378 placeholder examples (703 field-level findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-34`.


### Quality remediation batch 35

- Corrected 20 batch-04 conjunction and discourse-marker entries covering explanation, contrast, cause, result, addition and sequence.
- Replaced broad category definitions and repetitive sentence templates with precise usage explanations and natural contextual examples.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 305 generic definitions and 358 placeholder examples (663 field-level findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-35`.

- Follow-up wording review corrected the definitions for それで and それに; the audit baseline is now 305 generic definitions and 358 placeholder examples (663 findings).


### Quality remediation batch 36

- Corrected 20 batch-03 economics, production, finance, employment and organisational-management entries.
- Replaced broad category definitions and memorisation-only examples with specific Japanese explanations and contextual usage.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 285 generic definitions and 338 placeholder examples (623 field-level findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-36`.


### Quality remediation batch 37

- Corrected 21 batch-03 entries covering support, protection, securing resources, probability, policy promotion, avoidance, continuity, compliance, implementation and organisational foundations.
- Replaced generic category definitions and memorisation-only examples with specific Japanese explanations and contextual sentences.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 264 generic definitions and 317 placeholder examples (581 field-level findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-37`.


### Quality remediation batch 38

- Corrected 20 batch-04 entries covering hypothetical expressions, probability and certainty, discourse comparison, cords, adhesive tape and common hand tools.
- Replaced generic category definitions and repeated sentence templates with precise Japanese usage notes and contextual examples.
- Refreshed kana readings and romaji and incremented source revisions.
- Strict-audit baseline after this batch: 244 generic definitions and 298 placeholder examples (542 field-level findings). The strict gate remains enabled.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-38`.


### Quality remediation batch 39

- Corrected 18 batch-04 food entries across sea vegetables, seasonal vegetables, beans, herbs and cooking ingredients with specific Japanese definitions and natural culinary examples.
- Refreshed kana readings, romaji and source revisions. The audit fell from 542 to 506 field-level findings (226 generic definitions and 280 placeholder examples).
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-39`.


### Quality remediation batch 40

- Corrected 20 batch-03 abstract vocabulary entries covering reasons, purposes, causes, effects, possibility, necessity, importance, complexity, accuracy, detail, concepts, fundamentals and conditions.
- Replaced generic definitions and memorisation-only examples with meaning-specific explanations and contextual sentences; refreshed kana readings, romaji and source revisions.
- Expected audit baseline: 206 generic definitions and 260 placeholder examples (466 field-level findings), pending exact-head CI confirmation.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-40`.


### Quality metadata correction batch 41

- Corrected the Hepburn romanization of the contextual example for `せいかく`: the small `っ` before `ち` is represented as `t` (`itchi`), not `c` (`icchi`). The example kana and Japanese definition remain unchanged; the source revision and catalogue version were advanced.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-41`.


### Quality metadata correction batch 42

- Corrected the full romanized example for `せいかく`, preserving the vowel before the small `っ` and using `t` before `ち`: `...seikakuniitchishimashita`.
- Added an exact source-contract assertion to prevent this romanization regression. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-42`.


### Quality remediation batch 43

- Expanded the audit to recognise the generic abstract-word template used across batch 03. This exposed 33 additional generic definitions that the previous audit did not count.
- Corrected the remaining 13 records using that template, covering growth, development, progress, improvement, expansion/reduction, increase/decrease, limits, problem-solving, response, judgement and decisions.
- Replaced the generic definitions and memorisation-only examples with word-specific Japanese explanations and contextual sentences; refreshed kana readings, Hepburn romaji and source revisions.
- Expected expanded-audit baseline: 246 generic definitions and 247 placeholder examples (493 field-level findings), pending exact-head CI confirmation.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-43`.


### Quality remediation batch 44

- Corrected 35 batch-04 adjectives and descriptive words covering emotions, physical sensations, sound, cleanliness, safety, usefulness, personal qualities and behaviour.
- Replaced category-level definitions and the repeated “this room is…” sentence template with precise meanings and natural contextual examples.
- Refreshed kana readings, Hepburn romaji and source revisions.
- Expected expanded-audit baseline: 211 generic definitions and 212 placeholder examples (423 field-level findings), pending exact-head CI confirmation.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-44`.


### Quality remediation batch 45

- Corrected 42 batch-04 conversational expressions, including greetings, thanks, apologies, meal expressions, farewells, requests, agreement, hesitation and surprise.
- Replaced the generic interjection-category definition and repeated “said the word in conversation” example with usage-specific Japanese explanations and natural dialogue contexts.
- Refreshed kana readings, Hepburn romaji and source revisions.
- Expected expanded-audit baseline: 169 generic definitions and 170 placeholder examples (339 field-level findings), pending exact-head CI confirmation.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-45`.


### Quality remediation batch 46

- Corrected 44 batch-04 mimetic and descriptive expressions covering dampness, fear, movement, pace, disorder, quantity, taste, rainfall, wind and sudden changes.
- Replaced the generic onomatopoeia-category definition and the repeated rain sentence with specific explanations and examples that demonstrate each expression's actual usage.
- Refreshed kana readings, Hepburn romaji and source revisions.
- Expected expanded-audit baseline: 125 generic definitions and 126 placeholder examples (251 field-level findings), pending exact-head CI confirmation.
- Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-46`.


### Quality remediation batch 47
- Replaced 52 repeated/template example sentences across batch 03 and batch 04 with contextual, word-specific Japanese examples. Kana readings and romaji were refreshed; each modified word revision was incremented.
- Current deterministic CI audit baseline after batch 47: 125 generic definitions and 74 placeholder examples remain (199 findings). Strict audit remains a release blocker until corrected.


### Quality remediation batch 48
- Replaced 49 generic category definitions with word-specific Japanese lexical explanations across batch 03 and batch 04. The existing example sentences were retained and independently contextualised in batch 47.
- Current deterministic CI audit baseline after batch 48: 76 generic definitions and 74 placeholder examples remain (150 field-level findings). The strict audit remains a release blocker until all remaining findings are corrected.

- Batch 48 also triggers a fresh CPU-only Japanese source review sample (10 actual source records per target language) via the pinned local models; the result must be inspected before claiming reviewer accuracy or throughput.


### Quality remediation batches 49–50
- Repaired 25 adverb/verb entries with specific Japanese definitions and contextual examples, then corrected every corresponding kana reading and romaji field. Each source revision was incremented.
- Current deterministic CI audit baseline after batch 50: 51 generic definitions and 49 placeholder examples remain (100 field-level findings). All remaining findings are confined to batch 04. The strict audit remains a release blocker until corrected.


### Quality remediation batch 51
- Replaced the remaining 51 generic definitions in batch 04 (objects and verbs) with word-specific Japanese explanations. All 1,794 headwords remain unique; no target-language translation fields were modified.
- Current deterministic CI audit baseline after batch 51: 0 generic definitions and 49 placeholder examples remain (49 field-level findings). Remaining findings are example-sentence templates only.


### Quality remediation batches 52–53
- Replaced the remaining 49 generic verb examples with word-specific Japanese sentences covering transport, movement, transfers, communication, transactions, collaboration, and interpersonal actions. Kana readings and romaji were refreshed, and source revisions incremented.
- Verified by strict GitHub Actions audit run 51538089958 on commit 15f095c5dcba54c55ed2505fd925b55e9a5fe39d: 0 generic definitions, 0 placeholder examples and 0 total findings across all 1,794 records. The duplicate-content regression also passed, confirming 1,794 unique definitions and 1,794 unique example sentences.

### Additional duplicate-content check
- A full-catalogue scan found 1,794/1,794 unique Japanese definitions and 1,794/1,794 unique example sentences. Added a regression test to prevent verbatim copy/paste duplication across headwords.


### Japanese Lessons source-quality remediation batch 11
- Corrected one duplicated N5 example and two duplicated N2/N1 practice questions with lesson-specific contexts; incremented the three affected lesson revisions.
- Added a regression test requiring all 228 example phrases and all 228 practice questions to be unique across the 76 lessons.
- Updated the Lessons package content version to `u4.0-ja-lessons-n5-n4-n3-n2-n1-batch-11`. Japanese Lessons remain source-only, in-progress and not runtime-enabled.

### Staging Translation Bus recovery — 2026-12-26
- Synchronized the Japanese Dictionary and Lessons source packages with the verified U4.0 inventory: 1,794 lexical words, 82 Kanji character records and 76 Lessons.
- Staging source-revision reconciliation completed for English, Chinese and Malay. The worker bridge and local CPU worker now share QA profile 40, combining kana-homophone context checks with target-script field repair.
- Staging queue processing is resumed with a hard cap of 200 jobs per worker slot per run and the existing shared daily attempt budget. This is operational metadata only; no runtime publication is implied by the source inventory scan.

### Japanese Lessons outbound card translations — 2027-01-01
- Added a separate card-translation catalogue at `content/languages/ja/lessons/card-translations.json` for all 76 canonical Japanese Lessons across English, Simplified Chinese and Malaysian Standard Malay: 228 target-language lesson-card records.
- Each record translates the lesson title and summary while preserving the Japanese source lesson ID and keeping the immutable Japanese source package free of embedded translations.
- The first three lessons retain their separately authored expanded detail translations in `data/languages/japanese-lessons-outbound-translations.js`. The remaining 73 lessons still require translated detail fields (topic, explanation, learning points, example usage notes, common mistakes, practice questions and practice explanations).
- The new exact-source regression checks all 76 lesson IDs against all three targets, rejects missing or unchanged title/summary values, checks source answer-key integrity, and verifies manifest status. Exact-head workflow run 53133717291 passed the Japanese source validator, generated runtime asset check, source regression, outbound translation regression and Translation Bus source-export test.
- These translations are author-authored catalogue content only. They are not yet loaded into the signed-out staging preview; the preview remains read-only and continues to disclose en/zh/ms lesson translations as pending until the full detail package is complete and runtime integration is separately validated.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 01)
- All 76 Japanese lesson cards have English, Simplified Chinese and Malaysian Standard Malay titles/summaries (228 card records) in `lessons/card-translations.json`.
- Detailed translations now cover 8/76 lessons per target (24 lesson-target records): the first three complete records remain in `data/languages/japanese-lessons-outbound-translations.js`; five additional N5 lessons are authored in `lessons/detail-translations.json`.
- The additional batch translates topic, title, summary, explanation, learning points, example-sentence translations, common mistakes, practice prompts and explanations. Original Japanese examples/readings/romaji and practice options/answer indexes remain unchanged.
- The new runtime asset `data/japanese-lessons-u4.0-translations.js` combines the existing first three detailed records, the new N5 detail batch and all 76 card records. The Japanese Lessons content loader loads this asset only for the Japanese course; the Lessons runtime selects the matching en/zh/ms overlay and falls back to the card title/summary catalogue where detailed content is not yet translated.
- Staging preview remains branch/query-gated and read-only. All three targets are marked partial until all 76 detailed lesson records per target are complete. No Translation Bus queue operation, database write, Production activation or merge was performed.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 02)
- Added detailed Japanese-to-English, Simplified Chinese and Malaysian Standard Malay translations for five more N5 lessons: polite requests/permission, intentions and plans, existence/location, the object particle を, and expressing wants with たいです.
- Cumulative detail coverage is 13/76 lessons per target (39 lesson-target records), including the three earlier records in the original outbound catalogue. All 76 lesson cards remain translated in all three targets (228 card records). 63 lessons still need detailed translations per target.
- Regression checks now include both N5 detail batches and verify field counts, example coverage, practice question/explanation coverage, preservation of source answer choices and answer indexes, merged runtime coverage, and card fallback for all 76 lessons.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 03)
- Completed detailed translations for the final two N5 lessons (ongoing actions/habits and から/まで ranges) and began the N4 curriculum with past events, plain forms and comparisons.
- Cumulative detail coverage is now 18/76 lessons per target (54 lesson-target records), including all 15 N5 lessons and the first three N4 lessons. The remaining detail backlog is 58 lessons per target. All 76 card titles/summaries remain complete across English, Simplified Chinese and Malaysian Standard Malay.
- The detailed overlay continues to preserve the source Japanese examples, kana readings, romaji, practice choices and answer indexes while translating the explanatory and practice-support text.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 04)
- Added detailed translations for five N4 lessons covering counters and quantities, giving/receiving verbs, たり～たり activity examples, ability/possibility, and expressing opinions with と思います.
- Cumulative detail coverage is 23/76 lessons per target (69 lesson-target records): all 15 N5 lessons and eight N4 lessons are now translated. The remaining backlog is 53 lessons per target. All 76 lesson cards remain translated in all three targets.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 05)
- Added detailed translations for five N4 lessons covering reasons (から/ので), polite prohibitions (ないでください), past experience (たことがある), advance preparation (ておく), and lack of necessity (なくてもいい).
- Cumulative detail coverage is 28/76 lessons per target (84 lesson-target records): all 15 N5 lessons and 13 N4 lessons are now translated. The remaining detail backlog is 48 lessons per target. All 76 lesson cards remain translated in all three targets.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 06)
- Completed the remaining two N4 lessons (advice with ほうがいい and limitation with しか～ない), completing all 15 N4 detailed lesson translations. Added the first three N3 lessons: conditionals, causative forms and causative-passive forms.
- Cumulative detailed coverage is 33/76 lessons per target (99 lesson-target records): all 15 N5, all 15 N4 and three N3 lessons. Remaining detail backlog: 43 lessons per target. All 76 lesson cards are translated in English, Simplified Chinese and Malaysian Standard Malay.
- N3 causative and causative-passive translations retain distinctions between permission, instruction, compulsion, and the relevant particles; they are not flattened into a single generic “make” meaning.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 07)
- Added five N3 detail translations covering respectful/humble language, indirect quotation, cause and result, contrast, and changes in ability or habits.
- Cumulative detailed coverage is 38/76 lessons per target (114 lesson-target records): all 15 N5 lessons, all 15 N4 lessons and eight N3 lessons. The remaining detail backlog is 38 lessons per target.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 08)
- Added detailed translations for five further N3 lessons: regret (ばよかった), strong certainty (に違いない), expectation (はずだ), lack of necessity (ことはない), and logical conclusions (わけだ).
- Cumulative detailed coverage is 43/76 lessons per target (129 lesson-target records): all 15 N5 lessons, all 15 N4 lessons and 13 N3 lessons. Remaining detail backlog: 33 lessons per target.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 09)
- Completed all 16 N3 detailed lesson translations across the three target languages. Added the first two N2 lessons, covering concessive contrast with ものの and partial negation with とは限らない.
- Cumulative detailed coverage is 48/76 lessons per target (144 lesson-target records): all 15 N5, all 15 N4, all 16 N3 and two N2 lessons. Remaining detail backlog: 28 lessons per target.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 10)
- Added five N2 detail translations covering unavoidable actions (ざるを得ない), adapting to conditions (に応じて), formal topic marking (に関して), accompanying effects (に伴って), and discoveries from trying an action (たところ).
- Cumulative detailed coverage is 53/76 lessons per target (159 lesson-target records): all 15 N5, all 15 N4, all 16 N3 and seven N2 lessons. Remaining detail backlog: 23 lessons per target.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 11)
- Added five N2 detail translations covering risk warnings (かねない), results after long processes (末に), evidence and foundations (に基づいて), additional emphasis (ばかりか), and strong contrast (どころか).
- Cumulative detailed coverage is 58/76 lessons per target (174 lesson-target records): all 15 N5, all 15 N4, all 16 N3 and 12 N2 lessons. Remaining detail backlog: 18 lessons per target.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 12)
- Added five N2 detail translations covering limitation (にすぎない), strong identification (にほかならない), preparation before an event (に先立って), steps and perspective (うえで), and evidence-based reasons (ことから).
- Cumulative detailed coverage is 63/76 lessons per target (189 lesson-target records): all 15 N5, all 15 N4, all 16 N3 and 17 N2 lessons. Remaining detail backlog: 13 lessons per target.

### Japanese Lessons outbound translation progress — 2027-01-01 (detail batch 13)
- Completed all 20 N2 detailed lesson translations across English, Simplified Chinese and Malaysian Standard Malay. Began N1 with two lessons covering に至る and を余儀なくされる.
- Cumulative detailed coverage is 68/76 lessons per target (204 lesson-target records): all 15 N5, all 15 N4, all 16 N3, all 20 N2 and two N1 lessons. Remaining detail backlog: eight lessons per target.

### Japanese Lessons outbound translation package — COMPLETE (2027-01-01)
- Completed detailed translations for all 76 Japanese Lessons in English, Simplified Chinese and Malaysian Standard Malay: 228 detailed lesson-target records. All 76 lesson cards also have translated titles and summaries in each target (228 card records).
- Coverage includes every JLPT level: N5 15/15, N4 15/15, N3 16/16, N2 20/20 and N1 10/10.
- The detail package translates topics, titles, summaries, explanations, learning points, example sentence translations, common mistakes, practice prompts and explanations. Original Japanese phrases/readings/romaji, practice answer options and answer indexes remain unchanged.
- The Japanese Lessons runtime combines the original three detailed records with the new 73-lesson package, and loads all three target overlays for the Japanese course. The full card catalogue remains a fallback for card text.
- The manifest now marks ja→en/zh/ms complete. Staging preview remains branch/query-gated and read-only. No production database writes, migrations, paid translation service activation, merge or release were performed.
