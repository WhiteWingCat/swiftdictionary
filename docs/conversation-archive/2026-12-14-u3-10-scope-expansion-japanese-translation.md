# U3.10 Scope Expansion — Japanese Translation Integration

Date: 2026-12-14

## Owner clarification

The owner clarified that U3.10 is not only an architecture-preparation milestone for a future Japanese learning course. The immediate purpose is to implement Japanese as a translation language throughout the existing SwiftDictionary learning ecosystem.

The existing learning courses remain:
- English
- Simplified Chinese
- Malaysian Standard Malay

Japanese is an additional target translation language for those courses. The Japanese learning course itself remains inactive and hidden; this scope does not authorize launching Japanese as a learning course.

## Required translation coverage

1. **Dictionary:** headwords, meanings, senses, examples, usage/context notes and related explanatory information.
2. **Lessons:** permanent lessons, instructions, topics, summaries, explanations, examples, practice prompts, answer choices and feedback.
3. **Daily Learning:** Daily Topics, Applications, Discovery and Revision content where present in each existing course.
4. **Quiz:** question prompts, answer options, supporting translations, explanations, result/review messages and relevant instructions.
5. **Games:** Flashcards and EducationTile prompts, choices, hints, explanations, feedback and game instructions.
6. **Application interface:** navigation, selectors, loading states, prompts, confirmations, errors, notifications, account and preference controls, Dashboard, achievements, history, analytics, help, onboarding and informational pages/panels.

Translations must preserve source-learning content where it is pedagogically required (for example, English sentence-completion questions must retain the English sentence while Japanese instructions explain the task). Japanese text must not overwrite the source language or answer identity.

## Operational decisions

- Japanese remains hidden from normal selection until the appropriate release approval.
- No staging preview is required for this translation-focused work unless an implementation defect genuinely requires owner testing.
- Human linguistic review is post-release follow-up and is not a development blocker.
- Automated linguistic/structural validation, source accuracy research, contextual consistency, content completeness, and technical regression remain development responsibilities.
- No production or staging database writes/migrations, merge, or deployment are authorized by this scope clarification alone. Prepare and validate migration changes separately, then follow the MDR approval gates.

## Read-only Production inventory snapshot

The following counts were retrieved with read-only SQL on 2026-12-14 to establish the active content target. They are a snapshot, not a permanent quota.

| Learning course | Permanent lessons | Daily Topics | Daily Applications | Daily Discovery |
|---|---:|---:|---:|---:|
| English | 72 | 56 | 50 | 186 |
| Simplified Chinese | 72 | 6 | 7 | 93 |
| Malaysian Standard Malay | 72 | 120 | 120 | 93 |

Production Quiz bank currently contains approved question records for these existing course/translation combinations:
- English: en (63), ms (63), zh (262)
- Malay: en (183), zh (183)
- Chinese: en (648), ms (648)
- 88 Chinese/en questions are retired and are not part of the active translation target.

Production EducationTile bank currently contains 240 approved questions for each of the nine existing learning/translation combinations (en, zh, ms × en, zh, ms). Japanese target translations therefore need a separate Japanese translation path for each of the three learning courses; the source bank must not be mutated or exposed prematurely.

The English base Dictionary source file identifies 1,316 headwords and 1,931 senses; English expansion batches are additional. Full per-course Dictionary totals and all supplemental content totals still require a repository inventory before final completeness can be claimed.

## Implementation direction

- Keep the current cumulative U3.10 application branch.
- Add Japanese support as explicit en→ja, zh→ja and ms→ja target pairs without activating Japanese in the language selector.
- Reuse the existing content-package/translation overlay architecture where safe; do not force every feature into one incompatible data shape.
- Quiz and EducationTile source/answer records are private database content. Japanese target translations must be added through reviewed migration/seed design and existing server-side RPC contracts, not by exposing answer keys in public static assets.
- Flashcards should reuse the Japanese Dictionary translation data where its card type is dictionary-derived; custom/curated card sets require their own explicit translations.
- Keep a per-feature/per-course coverage report. Missing translations must be visible in validation and must never be counted as complete.

## First implementation checkpoint

The application branch has implemented:
- Japanese Dashboard achievement, analytics, history, EducationTile and Practice Insights copy;
- a reusable keyed Japanese UI localization runtime for the shell and marked interface surfaces, including safe restoration of original copy and scoped exact-copy translation for dynamic UI;
- initial Japanese permanent Lesson content for three English lessons, including translated practice prompts and preserved answer indexes/options;
- Japanese Dictionary translation overlay support and an initial sample tranche across English, Chinese and Malay;
- Japanese Quiz interface glossary and Games/Flashcards localization hooks;
- initial Japanese Daily Learning field-selection support for titles, body text, prompts, options and explanations, plus Japanese activity labels and status messages.

**Verified checkpoint:** GitHub Actions run 49282422969 completed successfully against application commit 14573109ae381ee54939d7ab65004807877de339: 94 tests passed, 0 failed, 0 skipped. That run included the Dashboard, UI localization, Lesson and Dictionary changes. Daily Learning support code, its additional test, and further Japanese activity/status copy were added after that verified commit. The latest application head is bab776556df23770462f45ff2473cf588ad5b928; U3.10 language foundation regression run 49283075414 is queued for that exact head. These later changes must not be described as passed until that run completes.

This is an initial tranche, not completion of the full coverage target. No staging or production database was modified.


## Second implementation checkpoint — 2026-12-15

The cumulative application branch has progressed beyond the initial foundation:

- Expanded the Japanese UI exact-copy catalogue across Dictionary filters, Lessons, Quiz, Dashboard, account preferences, learning-history controls, installation guidance and EducationTile/Flashcards analytics. The existing keyed localization mechanism still restores original copy when the selected translation language changes and scopes exact-copy translation to marked UI surfaces.
- Expanded Japanese Dictionary content to six English headwords (aberration, ability, abiotic, ablation, abrogate, abscission), six Chinese headwords (一, 三, 上, 不, 两, 中) and four Malay headwords (ada, air, ajar, anak). The Chinese 中 and Malay air/anak records preserve their source sense counts; the overlay maps each translated definition and example by sense index. This is still a small initial tranche against the full dictionary corpus.
- Added complete initial Japanese permanent-Lesson translations for one English, one Simplified Chinese and one Malaysian Standard Malay source course tranche set: three English lessons, Chinese zh-b-pinyin-foundations and Malay ms-b-greetings. Translated practice prompts/options retain source question counts, option counts and answer indexes.
- Extended regression tests for the new UI copy, Dictionary records, and Chinese/Malay Lesson content. These tests are committed but have not yet been confirmed by a new exact-head GitHub Actions run.

### Regression evidence and remaining verification

- U3.10 language foundation workflow run 49283075414 completed with 95 passed / 1 failed on commit bab776556df23770462f45ff2473cf588ad5b928. The only failure was a stale assertion in tests/u3-10-japanese-daily-learning.test.cjs expecting the removed expression translationLanguage !== snapshot.learningLanguage; the failure was in the test contract, not a runtime assertion. The test was updated in commit 7b3632991357932a819dbc228ab801c89927a721 to assert Japanese support-language selection without assigning Japanese as a learning course.
- Subsequent UI, Dictionary and Lesson implementation/test commits advanced the branch to bf90d17c93feb1419037a7a89b6d671ae55cdef3. No exact-head CI result is currently verified for that later head. Do not describe these later additions as passing until a run on the current head completes.
- No Staging or Production database writes, migrations, language activation, merge, preview or deployment occurred.
- Quiz and EducationTile question-bank translation content and their private server-side migration/rollback design remain outstanding. Daily Learning currently has Japanese field-selection support but still needs actual per-course translated content. Full Dictionary, Lessons and interface coverage remain incomplete.


### Follow-up regression correction — 2026-12-15

- Exact-head workflow run 49439402797 on application head `bf90d17c93feb1419037a7a89b6d671ae55cdef3` failed during JavaScript syntax checking before tests ran. The cause was a missing comma between two English Dictionary translation records in `data/languages/japanese-dictionary-translations.js`, introduced while adding the expanded tranche.
- Corrected the object separator in commit `f3ddc1bfa0c0d7f3f0b3966cc2bb8cf690ab1193`. Read-back confirms the separator is now present. A workflow run against this corrected head has not yet been observed; syntax and test success must remain unclaimed until verified.
- No further data or production changes were made.


## Third implementation checkpoint — Japanese Daily Learning tranche (2026-12-15)

- Added `data/languages/japanese-daily-learning-translations.js` with initial Japanese support content for all three existing learning courses. Current first tranche covers English: three Daily Topics, one Daily Application (two questions), and one Daily Discovery item; Simplified Chinese: two Daily Topics and one Daily Application (two questions); Malaysian Standard Malay: two Daily Topics, one Daily Application (one question), and one Daily Discovery item.
- Added explicit `en|ja`, `zh|ja`, and `ms|ja` Daily Learning asset routing. The runtime applies the translation records by stable content ID, adding Japanese title/body/example fields and Japanese question prompts, option support text and explanations without changing the source questions or answer indexes. Dictionary-derived/curated Daily Discovery pools receive the same overlay path.
- Daily Learning still has extensive untranslated records, including the full Chinese and Malay Discovery pools, many English topics/applications/discovery entries and adaptive Revision content. This is a starting tranche, not a completeness claim.

### Verified regression

- GitHub Actions run **49440481352** completed successfully on application head `d8cffe116350d851ecdb8e356afbd528e58ef755`: **101 tests passed, 0 failed, 0 skipped**. This includes the expanded Japanese UI, Dictionary, Lessons and Daily Learning tests, JavaScript syntax checks and the Japanese content validator fixture.
- No Production/Staging database writes, migrations, Japanese language activation, staging preview, merge or deployment occurred.


### Daily Learning content expansion — second tranche (2026-12-15)

- Expanded the Japanese Daily Learning pack to **17 topics, 7 applications and 4 discovery entries** across English, Simplified Chinese and Malaysian Standard Malay. The second tranche adds five English topics, four Chinese topics, one Malay topic, two Chinese Applications, two Malay Applications and two Malay Discovery entries.
- The application translations retain source-language grammar/character/classifier material as the tested content and provide Japanese prompts, glosses and explanations alongside it. Original question counts, source option identities and answer indexes remain unchanged.
- GitHub Actions run **49440804936** passed **101/101 tests** (0 failed, 0 skipped) on current application head `1fd3352e9d8b90ddb71d8515b767d43971c157a4`. This exact-head run includes the second tranche and all prior Japanese foundation tests.
- Remaining Daily Learning gaps: most of the English, Chinese and Malay topic/application/discovery pools remain untranslated, and adaptive Revision content still needs a Japanese support path.


## Fourth implementation checkpoint — Dictionary tranche and backend content inventory (2026-12-15)

### Dictionary implementation

- Added ten further Japanese Dictionary records per existing course: English (abundant, accept, access, accretion, accurate, achievable, achieve, acoustics, active, actually), Simplified Chinese (也, 买, 了, 二, 人, 从, 他, 会, 住, 你), and Malay (baik, baca, bahasa, bantu, besar, boleh, buku, datang, dengan, kawan).
- Cumulative Japanese Dictionary sample coverage is now **16 English, 16 Chinese and 14 Malay headwords**. Multi-sense entries preserve source sense order/count and each translated sense has Japanese definitions and examples. The detail view now localizes part-of-speech/sense labels while retaining original source `part` values for filtering and sorting.
- GitHub Actions run **49441627568** passed **103/103 tests** (0 failed, 0 skipped) on exact application head `cd159989ec335862481657d129e082d782f9e396`.

### Read-only private question-bank inventory

The following was inspected against Production project `pzymiesazmpyvnfvsbsc` using SELECT-only queries. No rows or schema were changed.

| Learning course | Quiz approved rows | Quiz unique source content | EducationTile approved rows | EducationTile unique source content |
|---|---:|---:|---:|---:|
| English | 388 | 262 | 720 | 468 |
| Malay | 366 | 303 | 720 | 487 |
| Simplified Chinese | 1,296 | 1,234 | 720 | 488 |
| **Total** | **2,050** | **1,799** | **2,160** | **1,443** |

Unique-content figures are deduplicated by source learning content and relevant metadata, not simply by row ID. Quiz fingerprints include source lesson/topic/difficulty, question type, answer language, learning prompt, options, correct option ID and learning explanation. EducationTile fingerprints include topic metadata, difficulty/type, answer language, source kind, learning prompt/hint, options, answer metadata and learning explanation.

### Backend constraints discovered

- Quiz question IDs are target-pair-specific (for example, English source rows have distinct `...-en-...`, `...-ms-...` and legacy `quiz-...` IDs). `private.quiz_question_bank` uses `(question_id, revision)` as its primary key and references `public.languages(code)` for language codes. A Japanese target cannot safely be added by overwriting an existing pair row; the migration design must preserve existing pairs and maintain unique question/session identity.
- Quiz session snapshots already store target prompt/options/explanation text. The payload intentionally withholds correct-option IDs and explanations until completed review; Japanese support must preserve that server-side answer-key boundary.
- EducationTile uses pair-specific question IDs and `(question_id, revision)` identity. Its question-bank checks constrain learning, translation and answer language codes to `en`/`zh`/`ms`; its session table also constrains learning and translation codes. A Japanese translation target should expand only the target-language checks; learning-language and answer-language checks must remain limited to the three existing courses.
- The Quiz language foreign key requires an inactive `ja` registry row before Japanese-target bank rows can be stored. This remains behind the release gate and must be coordinated with the existing preference-write guard so Japanese cannot be selected as a learning course.
- No migration was created or applied, no Production/Staging writes were made, and no answer keys were placed in public static assets. The Quiz/EducationTile migration and RPC work remains pending; the next safe step is to prepare the full additive design and private translation data batches for explicit release approval.


### Dictionary detail-label refinement — 2026-12-15

- Dictionary translation records can now provide an explicit Japanese part label; the overlay uses it when present and falls back to a source-language-specific mapping otherwise. This allows Chinese entries such as 也/买 to identify their actual grammatical role instead of receiving only the broad “Chinese vocabulary” label. The renderer localizes entry and sense labels without modifying the source labels used by search/category filters.
- The regression was re-run after this refinement. GitHub Actions run **49441856168** passed **103/103 tests** (0 failed, 0 skipped) on exact application head `68a52e5b1ea022a93f4fcda0da7e6ede557aedf8`.


### Chinese Dictionary contextual detail localization — 2026-12-15

- Extended the Japanese Dictionary overlay and detail renderer for Chinese-course entries: Japanese translations now cover character-structure explanations and related-word/context lists. Related Japanese terms are rendered as Japanese text rather than being incorrectly passed through the Chinese pinyin renderer. The modal also localizes the pinyin label, character-structure heading/note, related-word heading, pinyin-family heading and word-form/word-family headings when Japanese is the selected target.
- These additions are additive: source Chinese breakdown/related strings remain intact, and Japanese fields are used only when the Japanese translation target is selected.
- GitHub Actions run **49442158770** passed **105/105 tests** (0 failed, 0 skipped) on exact application head `667d1c095d513bfa5c69635356f025e5b9972844`.


## Fifth implementation checkpoint — permanent Lessons and adaptive Revision (2026-12-15)

- The application branch now includes additional Japanese permanent Lessons: six English lessons (`b-sentence`, `b-present`, `b-articles`, `b-countable-nouns`, `b-greetings-polite-expressions`, `b-places-getting-around`), three Simplified Chinese lessons (`zh-b-pinyin-foundations`, `zh-b-greetings-introductions`, `zh-b-pronouns-basic-sentences`), and five Malay lessons (`ms-b-greetings`, `ms-b-basic-sentence-order`, `ms-b-personal-information`, `ms-i-imbuhan-meN`, `ms-i-penjodoh-bilangan`). The test suite was expanded to check these IDs and preserve practice/answer structure.
- Added four further Japanese Chinese Daily Application packs covering negation, question particles, time expressions and the two uses of 了. Daily Learning coverage now includes 11 applications in addition to 17 topics and 4 discovery entries.
- Added Japanese adaptive Revision support for five common English review topics: verb tenses, sentence basics, nouns/articles, nouns/quantity and collocations. The runtime applies Japanese titles, examples, question prompts, option support and explanations to revision material while retaining the original answer indexes. Malay and Chinese revision items inherit Japanese support from their source application records when those records are translated.
- The current application head is `72d57061a9eeb0a639aea847fae78d14673c5d6b`. Exact-head regression run **49442727182** is queued; do not claim these latest additions passed until that run completes. Earlier verified head remains `667d1c095d513bfa5c69635356f025e5b9972844` at 105/105.
- No database writes/migrations, language activation, staging preview, merge or deployment occurred.


### Adaptive Revision and Lesson answer-choice regression correction — 2026-12-15

- Exact-head run **49442727182** on `72d57061a9eeb0a639aea847fae78d14673c5d6b` failed one Lesson test because it incorrectly required every answer option to contain Japanese script. For language-learning questions, source-language forms such as Malay `membaca` are the material being tested and must remain unchanged; only the instruction/prompt and explanation are translated. The test now checks Japanese prompts/explanations, non-empty source answer choices, unchanged option counts and unchanged answer indexes.
- Current application head is `23877c8ad9a0ea9f74aa15901fbb4551b668d645`. Exact-head regression run **49443100798** is pending; no pass is claimed for this head yet.


### Exact-head regression recovery and Revision verification — 2026-12-15

- Run **49443363052** completed successfully on application head `82bb287119c5f9bffc64cdec711180e998e7c074`: **110 tests passed, 0 failed, 0 skipped**. The run includes JavaScript/module parsing, focused UI/Dictionary/Lessons/Daily Learning tests, the Japanese content-validator readiness check and the test-only Japanese contract fixture.
- The Lesson test now accepts the valid explanation field shapes while checking Japanese lesson copy and preserving source-language answer choices, option counts and answer indexes. It no longer assumes that every tested word/form must itself be Japanese.
- Adaptive Revision translations are wired through the same Japanese content overlay, including idempotent option support mapping. The five English Revision topic records are covered by tests.
- Current application checkpoint: Dictionary 26 English / 21 Chinese / 19 Malay headwords; permanent Lessons 6 English / 3 Chinese / 5 Malay lesson IDs; Daily Learning 17 topics / 11 applications / 4 discovery entries plus five English adaptive Revision topics.
- No Production/Staging writes or migrations, Japanese language activation, staging preview, merge or deployment occurred.


## Fifth backend inventory addendum — Flashcards and target-language guards (2026-12-15)

Read-only Production inspection expanded the private content migration scope beyond Quiz and EducationTile:

- **Flashcards:** `private.flashcard_cards.translation_language_code` and `private.flashcard_sessions.translation_language_code` have checks limited to `en`/`zh`/`ms`. Their source fields (`flashcard_cards.language_code` and `flashcard_sessions.learning_language_code`) must remain limited to the three existing learning courses. The generic `translation_text` field can hold Japanese card support text; `flashcards.js` already selects it when the card's `translation_language_code` matches the selected target, and dictionary-backed cards use `definitionJa`/`translationJa`/`headwordTranslations.ja`.
- **EducationTile:** only `translation_language_code` checks on the question bank and session tables should expand to include `ja`; `learning_language_code` and `answer_language_code` remain `en`/`zh`/`ms`. Q options use stable option IDs and source text, with `translation_text` available for Japanese support. T items preserve `expected_boolean`; L/B items preserve source-language `accepted_answers`.
- **Quiz:** the question-bank and session translation codes reference `public.languages`; new Japanese target rows require an inactive `ja` registry row. MCQ options already carry stable `id`, `learning_text` and `translation_text` fields. Correct option IDs and typed-answer keys remain private; answer language stays the learning course language.
- **Preference safety:** Production `public.user_preferences` has no language-value guard today. Its current triggers cover timezone changes and `updated_at`, while RLS lets users insert/update their own preference row. Before an inactive `ja` registry row is inserted, an additional guard is required: always reject `learning_language='ja'` until U4.0, and permit `translation_language='ja'` only when the Japanese target is activated at the U3.10 release gate and the learning course is one of `en`/`zh`/`ms`. Any direct Flashcards write path should also reject inactive target codes.
- Source-course checks on `private.learning_content_catalog.language_code`, `public.lesson_progress.learning_language`, `public.lesson_practice_results.learning_language`, Quiz answer-language snapshots and EducationTile learning/answer fields must not be expanded to `ja` as part of U3.10.

No schema or data writes were made. The additive migration sequence must install preference/write guards first, add the inactive language row only when approved, then add target-only checks and private Japanese content. Release activation remains a separate explicit gate.


### English Daily Learning advanced tranche and exact-head verification — 2026-12-15

- Added ten further English Daily Topics covering frequency adverbs, separable phrasal verbs, word formation, negative prefixes, first/second conditionals, inversion, modal certainty and idioms.
- Added ten English Daily Applications for quantity expressions, collocations, frequency adverb position, phrasal-verb placement/meaning, word families, prefixes, conditionals and modal certainty.
- Current Japanese Daily Learning sample coverage is now **27 topics, 21 applications and 4 discovery entries** across English, Chinese and Malay, plus five English adaptive Revision topics.
- GitHub Actions run **49443785809** passed **111/111 tests** (0 failed, 0 skipped) on exact application head `849c08cc74ff434b6349470a242b164cbd830c34`. This includes all current Japanese Dictionary, Lessons, Daily Learning, UI and contract-validator tests.
- No Production/Staging database writes or migrations, Japanese activation, staging preview, merge or deployment occurred.

## Sixth implementation checkpoint — content expansion and backend audit (2026-12-15)

- Exact-head U3.10 regression run **49443363052** passed **110/110 tests** on 82bb287119c5f9bffc64cdec711180e998e7c074; the separate Daily Learning language-pool regression **49443363005** passed **10/10**.
- A further content batch was then added. Exact-head U3.10 run **49443562510** passed **111/111 tests** (0 failed, 0 skipped) on ca529950aa6236976c030f6eb42b5040a0d1c7f9; Daily Learning pool run **49443562533** passed **10/10**. This includes the 10-topic/10-application Malay Daily Learning tranche.
- The current branch subsequently added a further English Daily Learning tranche (10 topics and 10 applications) on head 0d1e3829e773185081ade9af4845cc0ca3b4c65c; its exact-head U3.10 run **49443804386** is queued and has not yet been counted as passed.
- Current Japanese content coverage at the last verified checkpoint:
  - Dictionary: 26 English, 21 Simplified Chinese and 19 Malay headwords; multi-sense definitions/examples are mapped, and Chinese entries also have Japanese structure/related-word details.
  - Permanent Lessons: six English, three Simplified Chinese and five Malay lesson IDs. The regression preserves source-language answer options, option counts and answer indexes; Japanese is applied to prompts and lesson explanations.
  - Daily Learning before the newest English tranche: English 13 topics/11 applications, Chinese 6 topics/7 applications, Malay 23 topics/23 applications, plus four Discovery entries and five English adaptive Revision topics. The new English tranche raises English Daily Learning coverage to 23 topics/21 applications once its exact-head run passes.
- Remaining Daily Learning content is substantial: English still has five topics and four applications after the newest tranche; Malay has 37 topics and 37 applications not yet represented in the Japanese pack; Chinese has its six topics and seven applications covered, but its full Discovery pool remains outstanding. The 93-entry Chinese and 93-entry Malay Discovery pools must be translated or safely connected to the Japanese Dictionary overlay; a small sample must not be described as full coverage.
- Read-only Production schema/RPC audit identified release-gate work still required:
  - public.languages contains only en, zh and ms. private.quiz_question_bank has foreign keys from both learning and translation language codes to public.languages, so Japanese question rows require an inactive ja registry row before any such rows can be staged.
  - Quiz answer_language_code constraints correctly remain limited to the actual learning/answer languages (en, zh, ms); Japanese is a support/translation target, not a new learning/answer language. English, Chinese and Malay Quiz RPC implementations still hard-code allowed translation codes and pair selection. These must be extended to Japanese while preserving existing Chinese-translation question-type semantics and answer language.
  - private.educationtile_question_bank has hard-coded en/zh/ms checks for learning and translation codes; its start_my_educationtile_game_impl also rejects Japanese. The EducationTile review-status check currently has only pending, in_review, needs_revision and approved, and approved rows require approved_at. The trigger/approval contract must be reconciled with the owner's explicit rule that human review is post-release and never a development/release blocker. Do not falsely label AI-generated translations as human-reviewed; design an explicit automated-QA pass/provenance state before any Japanese EducationTile rows are activated.
  - Quiz and EducationTile content remain private database content; do not copy answer keys into public static translation assets. Preserve question IDs, revisions, correct-option IDs, answer-language codes, accepted answers, source provenance and server-only session snapshots.
- No Production or Staging writes, migrations, language activation, staging preview, merge or deployment were made. The PR remains draft. Japanese remains hidden, and no Japanese learning course is being launched.


### English Daily Learning advanced tranche regression — 2026-12-15

- Added a dedicated regression test for the ten advanced English Daily Topics and ten Daily Applications added in tranche 04. It verifies Japanese topic title/body/example copy, Japanese question prompts/explanations, two questions per application, three options per question and non-empty source-language answer choices.
- GitHub Actions run **49443804386** passed **112/112 tests** (0 failed, 0 skipped) on exact application head `0d1e3829e773185081ade9af4845cc0ca3b4c65c`.

## Seventh implementation checkpoint — Daily Learning expansion and source QA (2026-12-15)

- Exact-head U3.10 run **49444454365** passed **118/118 tests** (0 failed, 0 skipped) on application head **7737fad08d7004d217be815d109cc2cfd32bfe22**.
- The separate Daily Learning language-pool regression **49444454448** was still queued at this checkpoint; do not claim it passed on this head until its job completes.
- English Daily Learning now matches the complete static source inventory: **28/28 topics and 25/25 applications**. Chinese coverage is **6/6 topics and 7/7 applications**. Malay coverage is **40/60 topics and 40/60 applications**; 20 topics and 20 applications remain outstanding.
- Five source Malay Daily Learning answer-key mismatches were corrected after checking option order and semantics: advanced clothing 1→0 (waterproof jacket); lunch 2→3 (makan tengah hari); direction 3→2 (kanan); rainy-day clothing 2→3 (baju hujan); school tool 3→2 (pemadam). Tests assert the corrected indexes. Japanese options retain source order and learning-language terms.
- Dictionary and permanent Lesson sample coverage remains 26 English / 21 Chinese / 19 Malay headwords and six English / three Chinese / five Malay lesson IDs. This is not complete Dictionary or Lessons coverage.
- Chinese and Malay Discovery still need full coverage of their 93-entry active pools. Quiz/EducationTile question-bank translations and RPC support remain unimplemented.
- No Production or Staging writes/migrations, Japanese activation, staging preview, merge or deployment occurred. PR #58 remains draft; Japanese remains hidden and no Japanese learning course is being launched.


## Sixth implementation checkpoint — broader course pools and Malay Discovery fallback (2026-12-15)

- Added Japanese support for the complete current English Daily Learning source inventory: **28 topics and 25 applications**. The regression enumerates every English topic/application ID in `daily-learning.js` and requires a Japanese translation record for each.
- Added the final Malay advanced Daily Learning tranche, bringing the current Malay pool to **60 topics and 60 applications**. Its regression verifies Japanese titles/bodies/examples, Japanese application prompts/explanations, source question counts/options and the semantically correct answer indexes.
- The current Chinese Daily Learning pack contains **6 topics and 7 applications**; Chinese Daily Discovery has an initial Japanese tranche for **25 of 93** approved character entries.
- Added a Dictionary-to-Discovery fallback for Malay dictionary-derived Daily Discovery entries. The Japanese Daily Learning overlay now reuses `SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms` for a matching dictionary word, including Japanese headword, definition, examples and part label. The current Japanese Malay Dictionary sample has **29 headwords**, so 29 of the 93 dictionary-derived Discovery words are covered through this path; the remaining words still need translation records.
- GitHub Actions run **49444828850** passed **121/121 tests** (0 failed, 0 skipped) on exact application head `7a69a07eed2cfe39a995808196e953b3cd077789`.

## Eighth implementation checkpoint — full Malay Daily Learning and Discovery coverage (2026-12-15)

- Exact-head U3.10 regression run **49445848047** passed **127/127 tests** (0 failed, 0 skipped) on application head **7632a24e818a4693efdd3f5ba77322bff35f6d34**.
- The separate Daily Learning language-pool run **49445848068** was queued at this checkpoint.
- Daily Learning topic/application coverage is now complete for the source inventories: English **28/28 topics and 25/25 applications**, Chinese **6/6 topics and 7/7 applications**, Malay **60/60 topics and 60/60 applications**.
- Discovery coverage is still uneven: Malay's complete **93/93** approved words now have Japanese Dictionary headword/definition/example mappings; Chinese has **10/93** Discovery characters mapped; English has **10/93** direct Japanese Discovery records (plus two Dictionary-backed words). Continue Chinese and English Discovery in measured batches; do not imply full coverage.
- Current Japanese Dictionary sample records include 26 English headwords, 31 Chinese characters and all 93 Malay Discovery headwords. Permanent Lesson sample coverage remains six English, three Chinese and five Malay IDs. Complete English/Chinese/Malay Dictionary and permanent Lesson coverage remains outstanding.
- Five Malay Daily Learning source answer-key corrections are retained and regression-tested. No Production or Staging writes/migrations, Japanese activation, staging preview, merge or deployment occurred. PR #58 remains draft; Japanese remains hidden and is not a learning-course launch.
- Quiz and EducationTile question-bank translation data/RPC support remain outstanding; the read-only schema/RPC and automated-QA/human-review findings recorded in the prior checkpoint still apply.


## Ninth implementation checkpoint — English permanent Lessons and Discovery expansion (2026-12-15)

- Added Japanese permanent Lesson translations for English source IDs `b-verb-combinations` and `i-perfect`. These cover everyday verb–noun collocations and descriptive adjectives, plus present perfect, present perfect continuous and past perfect usage.
- The new lesson translations include **18 practice items** in total. Direct source-to-target checks confirmed both lesson IDs exist, practice counts and option counts match the English source, answer indexes are unchanged, and all practice prompts contain Japanese text.
- Added Japanese translations for ten more English Daily Discovery records: `bewildered`, `scarce`, `benevolent`, `conventional`, `credible`, `deliberate`, `distinct`, `efficient`, `elaborate` and `evident`. The English direct Discovery tranche now contains **40 records** (prior 30 + 10 new); each new record has Japanese title, body, definition, examples and usage tip.
- Updated `tests/u3-10-japanese-lesson-translations.test.cjs` and `tests/u3-10-japanese-daily-learning.test.cjs` to assert the new coverage and preserve practice answer/option identity.
- Latest application-branch commits for this checkpoint: lesson translation `5d0709cdb56a50f53a2d4de1fcee5dce67b30f71`, lesson test `3052a266f1707be446c9c0fad5a2f815cf330769`, present-perfect lesson `00c2479c96cc8d1fb52bcde689ddc435e37effb0`, separator correction `5d5a4de9ee109b88022d9aee025ee425ea5db906`, lesson test update `c928c9c26661a09d1b2515f2616011b9c3e049ef`, Daily Discovery translation `a38c821197cf26d6f5df5da9ef06e987bf258431`, terminology refinement `5d37f2999cf1b3a57fafe8f84a0fe5c455e99d10`, and Daily Discovery test `aa34a6e7fac8e813acd74f07758018afc85a88ac`.
- The latest translation and test files were read back from the feature branch and JavaScript syntax-compiled successfully. Targeted in-memory checks confirmed all 18 lesson practice prompts and ten Discovery records. The last full GitHub Actions pass remains run **49444828850** on earlier head `7a69a07eed2cfe39a995808196e953b3cd077789`; no Actions run is currently associated with the new commits, so the latest head must not be described as having a full CI pass.
- No Supabase writes/migrations, Production or Staging changes, Japanese activation, staging preview, merge or deployment occurred. PR #58 remains draft. Japanese remains hidden as a translation target and is not a learning-course launch.


## Tenth implementation checkpoint — English Daily Discovery expansion (2026-12-15)

- Added ten further Japanese English Daily Discovery records: `exceptional`, `flexible`, `hesitant`, `humble`, `immense`, `intricate`, `logical`, `modest`, `obscure` and `optimistic`.
- Direct Japanese English Discovery coverage is now **50 records**. Each new entry has Japanese title, explanatory body, definition, two example sentences and usage notes.
- Added a dedicated regression test for all ten new records. Read-back syntax checks passed for both translation and test files; targeted in-memory checks confirmed Japanese text in every required field and both examples.
- Latest application commits: `857576b43b1eede849b9d1beee660e09e565deef` (ten translations), `e022e0ea2cdaf46b50004b2785e45bc366303e46` (terminology refinement), and `d47087185d455e1b29b111e648c824bc81407cc1` (regression test).
- Latest-head U3.10 Actions run **49447658870** was queued for commit `d47087185d455e1b29b111e648c824bc81407cc1` at the time of this checkpoint. The earlier 121/121 result remains the last completed full U3.10 pass until this run finishes.
- No Supabase writes/migrations, Production or Staging changes, Japanese activation, staging preview, merge or deployment occurred. PR #58 remains draft.


## Eleventh implementation checkpoint — Malay Dictionary / Daily Discovery bridge (2026-12-15)

- Added ten Japanese Malay Dictionary headword records: `baik`, `baca`, `bahasa`, `bantu`, `besar`, `boleh`, `buku`, `datang`, `dengan` and `kawan`. The entries include Japanese headwords, part-of-speech labels, one or more translated senses and Japanese examples.
- Because Malay Daily Discovery is dictionary-backed, these records extend its reusable Japanese support from 29 to **39 of 93** approved words without duplicating translation records in the Daily Learning pack.
- Added regression coverage for all ten dictionary records. The updated dictionary pack and test file were read back and syntax-compiled; targeted runtime checks confirmed all ten records have Japanese headwords, senses, definitions and examples.
- Latest application commits: `ce0e9ea281b6af7fc946a0d4eb8d482808b045e1` (dictionary entries) and `2e0fd43280a91f2b953e16d1a098bee25c56a02c` (regression test).
- Latest-head U3.10 Actions run **49447890108** was queued on commit `2e0fd43280a91f2b953e16d1a098bee25c56a02c`. The prior 121/121 pass is not evidence for this latest head; wait for the new run.
- No Supabase writes/migrations, Production or Staging changes, Japanese activation, staging preview, merge or deployment occurred.


## Twelfth implementation checkpoint — source-sense parity correction (2026-12-15)

- The U3.10 Actions run **49447890108** completed with 132/134 passing and two failures in existing Japanese Malay Dictionary source-sense parity assertions: `bahasa` and `boleh` each had two source senses but only one Japanese sense.
- Inspected the actual Malaysian Standard Malay source records and corrected both Japanese entries to preserve both senses, including separate definitions and examples for language/style and ability/permission respectively.
- Correction commit: `6a8ac0d6f84a67bb58a3bba31d8e59d163377c8d`. A new exact-head U3.10 Actions run **49448088419** is in progress on that commit. Do not treat the earlier failed run as a pass; await this rerun.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred.


## Thirteenth implementation checkpoint — full Malay Discovery coverage verified (2026-12-15)

- A later source-to-pack audit found that the earlier progress estimate of 29/93 Malay Discovery words was stale and incomplete. The complete Japanese Dictionary pack already contains Japanese records for all **93/93** approved Malay Daily Discovery source words.
- The five hyphenated catalogue slugs (`terima-kasih`, `pasar-raya`, `balai-polis`, `pejabat-pos`, `lapangan-terbang`) map to actual dictionary headwords with spaces; the runtime builds Discovery items from the source headword, so the exact Japanese lookup key is available.
- The temporary additional Malay Dictionary block created in the previous checkpoint duplicated existing records and overrode richer multi-sense translations. It has been removed. The earlier claims that this block increased coverage from 29 to 39 are withdrawn; the existing pack's actual coverage is 93/93.
- Expanded `tests/u3-10-japanese-daily-learning.test.cjs` to load the real 650-entry Malay Dictionary, resolve every approved Discovery slug using the runtime's slug normalization, and assert Japanese headword presence, exact source-sense parity, Japanese definitions and examples for all 93 records.
- Targeted in-memory audit result: **93 approved slugs, 93 source matches, 93 Japanese translation records, zero missing, zero sense-count mismatches**. Updated test and dictionary files pass syntax compilation.
- Latest exact-head U3.10 Actions run **49448404165** is in progress on application commit `4fff3eec43c7304d925f555d6ef04205656802df`; await completion before claiming the new full-catalogue test passed in CI.
- No Supabase writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred.


## Fourteenth implementation checkpoint — full-catalogue test harness correction (2026-12-15)

- U3.10 Actions run **49448404165** failed only in the newly expanded all-93 Malay Discovery test. The source audit itself showed the full 93/93 pack coverage; the test helper's incorrectly escaped Unicode combining-mark class removed the letter `u` from plain ASCII words, so the valid source word `bantu` could not match its slug.
- Simplified the test slug normalizer to match the runtime's ASCII slug transformation for this approved Malaysian Standard Malay catalogue. The correction is in commit `c864796eb43b4dd15502776c6e3013be634c16a5`.
- The separate in-memory source audit remains: 93/93 approved words resolve to source entries and Japanese translations, with zero missing records and zero sense-count mismatches. Await a fresh exact-head Actions result for the corrected test.
- No production code or Japanese translation content changed in this correction; no database writes/migrations, staging preview, activation, merge or deployment occurred.


## Fifteenth implementation checkpoint — exact-head regression green (2026-12-15)

- Latest exact-head U3.10 Actions run **49448663961** passed **133/133 tests** (0 failed, 0 skipped) on application commit `c864796eb43b4dd15502776c6e3013be634c16a5`.
- The pass includes the expanded all-93 Malay Daily Discovery source-to-Japanese mapping test, verifying every approved slug resolves to a real dictionary source entry, every source sense has a Japanese definition and examples, and source/target sense counts match.
- The Japanese content validator reports readiness with no shipped corpus configured (`entriesChecked: 0`), and its test-only valid fixture passes (`entriesChecked: 2`, no errors). This does not represent a full live Japanese corpus validation.
- The two preceding failures were resolved: the Malay Dictionary records preserve all source senses, and the test-only slug normalizer now matches the runtime's ASCII behavior.
- No database writes/migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


## Sixteenth implementation checkpoint — Chinese Daily Discovery expanded to 60/93 (2026-12-15)

- Added ten Japanese Simplified Chinese Daily Discovery character records: `进`, `京`, `净`, `九`, `就`, `考`, `渴`, `客`, `课` and `块`. Each includes Japanese title, explanatory body, definition, example, learning tip and related-word notes.
- Chinese Daily Discovery Japanese coverage increased from **50/93 to 60/93**. The remaining 33 source characters still require Japanese support.
- Added dedicated regression coverage against the real Chinese Daily Learning source catalogue, including Japanese script checks and preservation of source example counts. Targeted in-memory checks passed for all ten new entries.
- Exact-head U3.10 Actions run **49448911905** passed **134/134 tests** (0 failed, 0 skipped) on application commit `1c86f75f7fceef70d5e142ab45776ddaf33051a0`. The Japanese validator test fixture also passed.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


## Seventeenth implementation checkpoint — Chinese Daily Discovery expanded to 70/93 (2026-12-15)

- Added ten further Japanese Simplified Chinese Daily Discovery records: `老`, `累`, `冷`, `六`, `楼`, `马`, `么`, `妹`, `名` and `拿`. The translations cover polyphonic readings where relevant, contextual meanings, Japanese examples, tips and related terms.
- Chinese Daily Discovery Japanese coverage is now **70/93**; 23 source characters remain untranslated.
- Added a dedicated source-linked regression test for the ten entries. Targeted checks confirmed Japanese fields and matching source example counts.
- Exact-head U3.10 Actions run **49449099421** passed **135/135 tests** (0 failed, 0 skipped) on application commit `417d18ef1ee534dd7d9064a85c3791c61313a762`.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


## Eighteenth implementation checkpoint — Chinese Daily Discovery expanded to 80/93 (2026-12-15)

- Added ten Japanese Chinese Daily Discovery records: `奶`, `男`, `难`, `脑`, `您`, `旁`, `跑`, `朋`, `票` and `七`.
- Chinese Daily Discovery coverage is now **80/93**; 13 source characters remain untranslated. The new entries include Japanese meanings, contextual explanations, examples, tips and related terms.
- Added source-linked tests preserving source example counts. Syntax and targeted in-memory checks passed for all ten new records.
- Latest exact-head U3.10 Actions run **49449305673** is queued on application commit `e969e0b69f3b13024c7bd1665317a1bb30c8261c`. The previous full pass remains 135/135 on the 70/93 checkpoint; do not claim CI success for 80/93 until this run completes.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred.


## Nineteenth implementation checkpoint — 80/93 Chinese Discovery regression passed (2026-12-15)

- Exact-head U3.10 Actions run **49449305673** passed **136/136 tests** (0 failed, 0 skipped) on application commit `e969e0b69f3b13024c7bd1665317a1bb30c8261c`.
- This pass includes the 80/93 Chinese Daily Discovery Japanese tranche and its source-linked example-count regression. The Japanese content validator's test fixture also passed.
- No database writes/migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


## Twentieth implementation checkpoint — Chinese Daily Discovery completed (2026-12-15)

- Added the final thirteen Japanese Chinese Daily Discovery character records: `期`, `气`, `汽`, `球`, `热`, `认`, `商`, `绍`, `什`, `师`, `十`, `时` and `识`.
- Japanese Chinese Daily Discovery coverage is now **93/93**. The final tranche includes polyphonic distinctions such as 期, 什 and 识, with Japanese explanations, examples, tips and related terms.
- Added final-tranche checks and an all-93 source-catalogue regression asserting Japanese titles/bodies/definitions, source example-count parity and Japanese examples for every approved character.
- Targeted source audit: 93/93 source records have Japanese translations and zero example-count mismatches.
- Exact-head U3.10 Actions run **49449622647** passed **138/138 tests** (0 failed, 0 skipped) on application commit `97f4018a1aee44a74feadb1a8956445a2b7481e9`.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


## Twenty-first implementation checkpoint — English Daily Discovery expanded to 60 (2026-12-15)

- Added ten further Japanese English Daily Discovery vocabulary records: `abundant`, `accessible`, `accurate`, `adaptable`, `adjacent`, `cautious`, `compelling`, `competent`, `considerate` and `consistent`.
- Direct English Daily Discovery Japanese coverage is now **60 records**. Each new record has Japanese title, explanation, definition, examples and usage notes.
- Added dedicated tests for all ten records. Read-back syntax compilation and targeted checks passed.
- Latest exact-head U3.10 Actions run **49449855527** is queued on application commit `28627732988c7388074ba87a2db7bee9e3d05c0b`. The last completed full pass remains 138/138 on the prior Chinese-complete checkpoint; await this run for the 60-record English checkpoint.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred.


## Twenty-second implementation checkpoint — English Discovery 60-record regression passed (2026-12-15)

- Exact-head U3.10 Actions run **49449855527** passed **139/139 tests** (0 failed, 0 skipped) on application commit `28627732988c7388074ba87a2db7bee9e3d05c0b`.
- The run includes the ten new English Daily Discovery entries and their dedicated Japanese field/example assertions. Chinese and Malay Daily Discovery remain fully covered at 93/93 each.
- No database writes/migrations, staging preview, Japanese activation, merge or deployment occurred.


## Twenty-third implementation checkpoint — English Daily Discovery expanded to 70 (2026-12-15)

- Added ten further Japanese English Daily Discovery vocabulary records: `persistent`, `profound`, `remarkable`, `resourceful`, `sincere`, `sufficient`, `temporary`, `transparent`, `unique` and `worthwhile`.
- Direct English Daily Discovery Japanese coverage is now **70 records**. The new entries include Japanese definitions, contextual explanations, examples and usage notes.
- Added dedicated tests for all ten records. Read-back syntax compilation and targeted content checks passed.
- Latest exact-head U3.10 Actions run **49450114474** is pending on application commit `eb4d061779eed71c5a4733b4ffb26810b868e2c9`. The last completed full pass remains 139/139 on the prior 60-record English checkpoint.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred.


## Twenty-fourth implementation checkpoint — English Discovery 70-record regression passed (2026-12-15)

- Exact-head U3.10 Actions run **49450114474** passed **140/140 tests** (0 failed, 0 skipped) on application commit `eb4d061779eed71c5a4733b4ffb26810b868e2c9`.
- The run includes the ten new English Daily Discovery vocabulary records and their Japanese field/example assertions. Direct English Discovery coverage is 70 records; Chinese and Malay Discovery remain 93/93 each.
- No database writes/migrations, staging preview, Japanese activation, merge or deployment occurred.


## Twenty-fifth implementation checkpoint — English Discovery 80-record regression passed (2026-12-15)

- Exact-head U3.10 Actions run **49450361863** passed **141/141 tests** (0 failed, 0 skipped) on application commit `f164d63f47a7aaa37567809c87b898d0a445a6dc`.
- The run includes ten additional English Daily Discovery records and their Japanese content assertions. Direct English Discovery Japanese coverage is now 80 records; Chinese and Malay remain 93/93 each.
- No database writes/migrations, staging preview, Japanese activation, merge or deployment occurred.


## Twenty-sixth implementation checkpoint — English Daily Discovery completed at 95/95 (2026-12-15)

- Added the final five Japanese English Daily Discovery records: `comprehensive`, `astounding`, `intriguing`, the suffix word-formation insight and the natural-collocation usage insight.
- Direct English Daily Discovery Japanese coverage is now **95/95**. Chinese and Malay Daily Discovery are also complete at 93/93 each.
- Added an all-95 regression that reads the current English Discovery IDs from the real runtime source and verifies Japanese title/body plus definition/examples/tip for vocabulary records or example copy for usage insights.
- Read-back syntax checks passed; in-memory coverage audit found 95/95 records with no missing IDs.
- Latest exact-head U3.10 Actions run **49450719518** is queued on application commit `a1926b18b7ff371c45cdda00ecfe488f4460bada`. The previous full pass remains 141/141 on the 80-record English checkpoint; await the new run for this complete-catalogue test.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred.


## Twenty-seventh implementation checkpoint — all three Daily Discovery catalogues regression green (2026-12-15)

- Exact-head U3.10 Actions run **49450719518** passed **143/143 tests** (0 failed, 0 skipped) on application commit `a1926b18b7ff371c45cdda00ecfe488f4460bada`.
- The run includes the full English Daily Discovery Japanese catalogue test (95/95), the full Chinese character catalogue test (93/93), and the full Malay dictionary-backed catalogue test (93/93).
- All three existing-course Daily Discovery catalogues now have complete Japanese translation coverage. This does not imply that all Dictionary headwords, permanent Lessons, Quiz banks, EducationTile banks, or UI surfaces are complete.
- No database writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


## Twenty-eighth implementation checkpoint — English permanent Lessons completed (2026-12-15)

- Added Japanese translations for the remaining nine English permanent Lessons: `i-phrasal`, `i-collocations`, `i-word-families`, `i-conditionals`, `a-inversion`, `a-idioms`, `a-hedging`, `a-near-synonyms` and `a-mixed-conditionals`.
- English permanent Lesson Japanese coverage is now **17/17**. The new entries translate lesson topic/title/summary/explanation, all learning points, examples, common mistakes and every practice prompt/option while preserving source practice counts, option counts and answer indexes.
- Added an all-17 source-linked regression. Targeted read-back checks confirmed 17/17 source IDs, no practice-count mismatches, and valid syntax.
- Exact-head U3.10 Actions run **49451272743** passed **144/144 tests** (0 failed, 0 skipped) on application commit `0dc107ee0edf8aeb83168f40aea0dd5295ac4d3f`.
- Daily Discovery remains complete: English 95/95, Chinese 93/93 and Malay 93/93.
- No database writes/migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


## Twenty-ninth implementation checkpoint — Simplified Chinese permanent Lessons 8/72 (2026-12-15)

- Added Japanese translations for five more Simplified Chinese permanent Lessons: `zh-b-numbers-dates-time`, `zh-b-common-actions`, `zh-b-places-getting-around`, `zh-b-questions-negation` and `zh-b-family-relationships`.
- Simplified Chinese permanent Lesson coverage increased from 3 to **8 of 72**. The entries include Japanese topic/title/summary/explanation, learning points, examples, common mistakes and all practice prompts/options.
- All five lessons retain their original six practice questions, four options per question and correct-answer indexes. Source-linked checks and syntax validation passed.
- Latest exact-head U3.10 Actions run **49451660694** is pending on application commit `ec4f81a4d35e89df7ba523c5754b4f3b20a09e09`. The last completed pass remains 144/144 on the earlier English Lesson-complete checkpoint.
- No database writes/migrations, staging preview, Japanese activation, merge or deployment occurred.


## Thirtieth implementation checkpoint — five more Chinese permanent Lessons added (2026-12-15)

- Added Japanese translations for five Simplified Chinese beginner Lessons: `zh-b-daily-routines`, `zh-b-food-meals`, `zh-b-shopping-prices`, `zh-b-clothing-colours` and `zh-b-transportation`.
- Each translation includes the topic, title, summary, explanation, learning points, examples, common mistakes and all six practice questions with four Japanese options each. The original source answer indexes and per-field item counts are preserved.
- Chinese permanent Lesson Japanese coverage is now **13/72** (previously 8/72). English remains 17/17; Malay remains 5/72 at this checkpoint.
- Added a source-linked regression for all five new lesson IDs, Japanese script presence, practice/option counts and answer-index parity. The first exact-head run, **49453258988**, failed because the existing Japanese lesson registry is frozen and the new tranche attempted to mutate its frozen Chinese map. This was an implementation defect, not a content assertion failure.
- Corrected the extension to clone the frozen registry/map and publish a new frozen registry. The correction is in application commit `805c01f68a5d88e1a9c811f7b3164509c8d10212`; an additional immutability assertion is in `b65af88fca541f57c4938a7610fd144af7f5423d`. **No exact-head CI run has yet verified these corrective commits**; the 49453258988 failure must not be counted as a pass.
- No Supabase writes/migrations, Production or Staging changes, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


### Follow-up correction to the Chinese Lesson registry extension

- Review of the failed-run stack trace showed that cloning only the outer registry was insufficient: the existing nested `zh` map was also frozen. The extension now clones that nested map before adding the five records, then publishes both the updated map and registry as frozen objects.
- Added explicit assertions that both the registry and its Chinese translation map remain frozen after extension.
- Latest corrective application commits: `791a9bd3b40ce82ee932480f5650f11ed9f16ef0` and `460f83aea5bb2a33706b6298969915db95d33c92`.
- These commits have been read back from the application branch. No exact-head CI result is available yet; regression remains unverified.


## Thirty-first implementation checkpoint — Chinese Lesson regression fixture corrected (2026-12-15)

- The next push-triggered exact-head run, **49453682795**, reached the expanded lesson tests. The five new Chinese Lesson translation checks passed, but an older test named “first eight Chinese permanent Lessons” failed because its fixture referenced `zh-b-tones-pronunciation` and `zh-b-character-basics`, IDs absent from the actual source catalogue.
- Replaced those stale fixture IDs with the real source lessons `zh-b-greetings-introductions` and `zh-b-pronouns-basic-sentences`. The source catalogue's first eight IDs are now the IDs asserted by that test.
- The workflow now also includes a push trigger for `u3.10-japanese-preparation-performance` so branch updates can run the exact-head regression. The corrected test commit is `31e1a097d6b223413d636367fb145f67d2d80efd`; a subsequent workflow metadata refresh is `3e5f99f8546beeeaab184886873de92053b202d9`.
- **The corrected fixture has not yet received a successful exact-head Actions result.** Run 49453682795 remains a failure and must not be counted as a pass.
- Current Chinese permanent Lesson coverage remains **13/72**. No database writes/migrations, staging preview, Japanese activation, merge or deployment occurred.


## Thirty-second implementation checkpoint — Simplified Chinese permanent Lessons 18/72 (2026-12-15)

- Added Japanese translations for five more Simplified Chinese beginner Lessons: `zh-b-calendar-appointments`, `zh-b-school-study`, `zh-b-home-rooms`, `zh-b-hobbies-free-time` and `zh-b-body-health`.
- Each includes Japanese topic/title/summary, explanations, learning points, examples, common mistakes and all six practice prompts with four options. Source field counts and every answer index are preserved.
- Simplified Chinese permanent Lesson Japanese coverage is now **18/72**. English remains 17/17 and Malay remains 5/72.
- Added a source-linked regression for all five records, Japanese-script checks, item-count parity, option-count parity and answer-index parity. Read-back confirmed all ten newly added Chinese Lesson IDs (tranches 02 and 03) exist in both the Japanese pack and test file and in the real 72-item source catalogue.
- Exact-head U3.10 regression run **49453952362** is queued on application commit `8f40da9b691c9f89d2564ea4658374ba706e4238`. Await completion before claiming regression success.
- No Supabase writes/migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains draft.


### Regression result — Simplified Chinese permanent Lessons 18/72

- Exact-head U3.10 run **49453952362** passed **147/147 tests**, 0 failed, 0 skipped, on application commit `8f40da9b691c9f89d2564ea4658374ba706e4238`.
- This run includes the frozen-registry extension, corrected initial Chinese source-ID fixture, both new five-lesson tranches, and the Japanese content validator fixture.
- Chinese permanent Lesson Japanese coverage is 18/72; English is 17/17 and Malay is 5/72.


## Thirty-third implementation checkpoint — all local Malay permanent Lesson assets translated (2026-12-15)

- Added Japanese translations for the four remaining lessons in `data/malay-lessons.js`: `ms-i-kata-ganda`, `ms-a-ragam-bahasa`, `ms-a-wacana-penanda` and `ms-a-penyuntingan`.
- The local Malay permanent Lesson asset now has Japanese translations for **9/9 source records**. Each translation covers the available topic/title/summary/explanation/points/examples/mistakes and practice content, preserving source field counts, practice counts, option counts and answer indexes.
- Exact-head U3.10 Actions run **49454228105** passed **148/148 tests**, 0 failed, 0 skipped, on application commit `309d64b0c343dd02e9ccc5ae52465f419daa2456`.
- Important inventory distinction: the read-only Production `private.learning_content_catalog` has 72 active Malay permanent-lesson IDs, while the local `data/malay-lessons.js` asset contains only these nine full lesson objects. The catalog stores IDs/topic mappings, not lesson bodies. The remaining 63 registered content IDs still need their actual source content located before they can be translated; no text has been fabricated from IDs alone.
- No Supabase writes/migrations, staging preview, Japanese activation, merge or deployment occurred.


## Thirty-fourth implementation checkpoint — Malay permanent Lesson expansion 02 translated (2026-12-15)

- Added Japanese translations for all nine lessons in `data/malay-lessons-expansion-02.js`: daily routines, time and days, food ordering, action aspect, prepositions, conjunctions, passive voice, discourse cohesion and reasoned arguments.
- Japanese translation coverage across the 72-record Malay permanent Lesson source set is now **18/72**: the nine foundation records plus these nine expansion-02 records.
- Added source-linked tests for Japanese script, source field/item counts, all three practice prompts, option counts, original answer indexes and frozen map integrity.
- Exact-head run **49454865279** passed **149/149 tests**, 0 failed, 0 skipped, on application commit `94dca91897dd330a2abb2cb9ffc29c40802bac16`.
- Also added Japanese translations for all nine lessons in expansion batch 03 (family, directions, shopping, comparison, intensifiers, compound sentences, sentence variation, paraphrasing and critical reading). That tranche is in commits `ea9f21fa90dfc68a397ac6d9826cf1bf19b0b9f3` and `84f94180f7d5777517c1957d54d4e3387e05d5d8`; exact-head run **49454988454** is pending. Do not count expansion 03 as verified until it passes.


## Thirty-fifth implementation checkpoint — Malay permanent Lessons 27/72 verified (2026-12-15)

- Added Japanese translations for all nine lessons in `data/malay-lessons-expansion-03.js`: family, places/directions, shopping/prices, comparison, intensifiers, compound sentences, sentence variation, paraphrasing and critical reading.
- Malay permanent Lesson Japanese coverage is now **27/72**: nine foundation records plus expansion batches 02 and 03.
- The source-linked regression checks all lesson fields, Japanese script, field counts, practice counts, option counts and original answer indexes.
- Exact-head run **49455119198** passed **150/150 tests**, 0 failed, 0 skipped, on application commit `a569d12a5dfdb41e95de8769b0271c7fefef2aa6`.
- Added the next nine Japanese Malay Lessons from expansion batch 04 (weather/clothing, transport/travel, health/appointments, reported speech, modality/obligation, relative clauses, register/audience, editing and proposal writing). Commits: `34f38097410661ecf26ee25fd6eabe82a8411cda` and `65728d397d29896daa960d3ed304a47b3c916d33`. Exact-head run **49455267006** is queued; batch 04 is not yet counted as verified.


## Thirty-sixth implementation checkpoint — Malay permanent Lessons 36/72 verified (2026-12-15)

- Added Japanese translations for all nine lessons in `data/malay-lessons-expansion-04.js`: weather/clothing, transport/travel, health/appointments, reported speech, modality/obligation, relative clauses, register/audience, editing/error correction and proposal/persuasive writing.
- Malay permanent Lesson Japanese coverage is now **36/72**: foundation plus expansion batches 02, 03 and 04.
- The first batch-04 run found untranslated malformed source distractors. These are now shown as quoted malformed Malay with Japanese explanations, preserving the source's pedagogical distinction without leaving raw untranslated distractors.
- Exact-head run **49455374758** passed **151/151 tests**, 0 failed, 0 skipped, on application commit `ba24b4d576c1ffd9a01340abec256eeededb2177`.
- No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.


### Regression result — Malay permanent Lessons 36/72

- Exact-head run **49455374758** passed **151/151 tests**, 0 failed, 0 skipped, on application commit `ba24b4d576c1ffd9a01340abec256eeededb2177`.
- This validates the nine expansion-04 Japanese lesson records and the prior foundation/expansion-02/03 content.
- Added the next nine Japanese Malay Lessons from expansion batch 05 (home/household, school/learning, feelings/opinions, conditionals, quantifiers/classifiers, cause/effect, data/statistics, formal correspondence and ethical/inclusive language). Commits: `c955471ad01b81867fd2c5f6bac97a132054af5e` and `11178dee8ef1e61bec3c45e6817e5b4b28b09cad`; exact-head run **49455597732** is queued.


## Thirty-seventh implementation checkpoint — Malay permanent Lessons 45/72 verified (2026-12-15)

- Added Japanese translations for all nine lessons in `data/malay-lessons-expansion-05.js`: home/household, school/learning, feelings/opinions, conditionals, quantifiers/classifiers, cause/effect, data/statistical language, policy/formal correspondence and ethical/inclusive language.
- Malay permanent Lesson Japanese coverage is now **45/72**: foundation plus expansion batches 02–05.
- Exact-head run **49455741190** passed **152/152 tests**, 0 failed, 0 skipped, on application commit `fcf89b24fa4c72a646d50957938b2293a1d5ef0f`.
- Added Japanese translations and source-linked tests for the next nine lessons in expansion batch 06 (food/drink, daily activities, weather/seasons, pronouns/reference, derivation, paragraph development, nuance/stance, source synthesis and revision/proofreading). Commits: `451d49d4e107d4f8bad117416c45391cf35c7752` and `9cd5146f1c7ba59fb14783681ce2cbeaea712c16`; exact-head run **49455859517** is in progress.


## Thirty-eighth implementation checkpoint — Malay permanent Lessons 63/72 verified (2026-12-15)

- Added Japanese translations for all nine lessons in `data/malay-lessons-expansion-06.js`: food/drink, daily activities, weather/seasons, pronouns/reference, derivation, paragraph development, nuance/stance, source synthesis and revision/proofreading.
- Completed Japanese coverage for all nine lessons in `data/malay-lessons-expansion-07.js`: community places, hobbies/free time, asking for help, word order/emphasis, idioms, cause/concession/contrast, counterarguments/rebuttals, ethical quotations and ambiguity/precision.
- Malay permanent Lesson Japanese coverage is now **63/72**: foundation plus expansion batches 02–07.
- Exact-head run **49456310520** passed **154/154 tests**, 0 failed, 0 skipped, on application commit `4765d1e520c36aa26aec29c6216488f957453a20`. It validates expansion batches 06 and 07 as well as all earlier Japanese lesson tranches.
- The earlier run 49456103169 failed on untranslated malformed distractors in batch 07; those distractors are now rendered with Japanese explanations, and the current exact-head run is green.
- Only expansion batch 08's final nine Malay permanent Lessons remain. No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.


## Thirty-ninth implementation checkpoint — all Malay permanent Lessons translated (72/72) (2026-12-15)

- Added Japanese translations for all nine final lessons in `data/malay-lessons-expansion-08.js`: transport/directions, shopping/quantities/prices, time/routines, active/passive voice, compound/complex sentences, formal correspondence, source credibility, register/genre and argument structure.
- Japanese translations now cover **all 72/72 Malaysian Standard Malay permanent Lessons** across the foundation asset and expansion batches 02–08.
- Added source-linked regression coverage for the final batch, including field counts, Japanese script, practice counts, option counts and answer-index parity.
- The first final-batch run identified untranslated malformed Malay distractors; these are now shown as Japanese explanations of the malformed wording. No untranslated malformed distractor is intentionally left in the final test corpus.
- Exact-head run **49456614645** passed **155/155 tests**, 0 failed, 0 skipped, on application commit `431ae3cb30021c818e4e85bf98ed8743fe007803`.
- No Supabase Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.


## Fortieth implementation checkpoint — Simplified Chinese permanent Lessons 27/72 verified (2026-12-15)

- Added Japanese translations for nine further Chinese permanent Lessons: weather/seasons, directions/location, asking for help, describing people, town places, phone/messages, measure words, grammar particles and time expressions.
- Simplified Chinese permanent Lesson Japanese coverage is now **27/72**. Malaysian Standard Malay permanent Lessons are complete at **72/72**; English remains 17/17.
- The new tranche preserves all source field counts, six or seven practice questions per lesson, four options per question and original answer indexes. Chinese examples and target terms remain visible alongside Japanese explanations.
- Exact-head run **49456901504** passed **156/156 tests**, 0 failed, 0 skipped, on application commit `3eea3c1daab81e0454576e87c5f4c10ee7e4115b`.
- No Supabase Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.


## Forty-first implementation checkpoint — Simplified Chinese permanent Lessons 36/72 verified (2026-12-15)

- Added Japanese translations for nine intermediate Chinese permanent Lessons: comparisons, paired sentence structures, object measure words, direction complements, result complements, 过-experience, event sequencing, cause/effect and degree complements.
- Simplified Chinese permanent Lesson Japanese coverage is now **36/72**. Malay remains complete at 72/72; English remains 17/17.
- All source explanation/points/example/mistake counts, practice counts, four-option counts and answer indexes are preserved.
- Exact-head run **49457155310** passed **157/157 tests**, 0 failed, 0 skipped, on application commit `b89c1f87f281ad5feccdd98b84e857c619d5db35`.
- No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.


## Forty-second implementation checkpoint — Simplified Chinese permanent Lessons 45/72 verified (2026-12-15)

- Added Japanese translations for nine more intermediate Chinese permanent Lessons: 把 construction, 被 passive, conditionals, concession/contrast, simultaneous actions, comparison degree, duration/frequency, modal particles and topic-comment structure.
- Simplified Chinese permanent Lesson Japanese coverage is now **45/72**. Malay remains complete at 72/72; English remains 17/17.
- All lesson field counts, practice counts, option counts and answer indexes are preserved.
- Exact-head run **49457553627** passed **159/159 tests**, 0 failed, 0 skipped, on application commit `5ddc1a230aa13b0debcb8709f59d654c959f3067`.
- No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.

## Forty-third implementation checkpoint — Japanese Dictionary expansion and all permanent Lessons translated (2026-12-15)

- Completed Japanese translations for all **72/72 Simplified Chinese permanent Lessons**. English remains **17/17** and Malaysian Standard Malay remains **72/72**. The Chinese additions cover the final advanced Lessons, including formal requests, hedging, argument structure, evidence, media literacy, idioms, nuanced vocabulary, cohesion and independent expression.
- Expanded Japanese Dictionary coverage by another 50 English and 50 Chinese headwords and completed the remaining 39 Malay headwords. Current source-headword coverage is **76/810 English**, **71/206 Chinese**, and **103/103 Malay**. English and Chinese remain partial; Malay headword coverage is complete, while sense-level coverage continues to be checked separately.
- Corrected a Dictionary overlay gap: when a translation record supplies entry-level examples, the overlay now maps those examples to entry.examplesJa while retaining the separate sense-level example mapping. The Malay records now carry distinct entry-level and sense-level Japanese examples to match the actual runtime data contract.
- Added source-linked tests for every new dictionary tranche and for all 72 Chinese permanent Lessons. Lesson regression checks cover source IDs, field counts, Japanese-script presence, practice counts, option counts and answer-index parity.
- Exact-head U3.10 regression for application commit 9f2c64a5094bb87caf21714f02995ab4d783d71d passed as run **49461242903**: **169/169 tests**, 0 failed, 0 skipped. The run includes the 72/72 Chinese permanent Lesson checks, expanded English/Chinese/Malay Dictionary tranches, entry-level and sense-level Malay example parity, and Japanese Dashboard/account/prompt UI-copy checks. An earlier intermediate run exposed an entry-level versus sense-level example-count mismatch; the overlay and fixtures were corrected and the exact-head rerun passed.
- No Supabase Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains a development draft; no production release is authorized by this checkpoint.


## Forty-fourth implementation checkpoint — Dictionary tranche 03 and Quiz interface localization (2026-12-15)

- Added a further **13 English headword translations** and **18 Simplified Chinese character translations** to `data/languages/japanese-dictionary-translations.js`. Each entry includes Japanese headword, definition, contextual example(s), related vocabulary and a contextual breakdown; the source-linked regression verifies source entry presence, sense parity, example-count parity and Japanese-script output.
- Updated the Japanese Dictionary asset cache token to `3.10.0-ja3`.
- Expanded Japanese Quiz interface coverage for history, difficulty descriptions, answer entry/saving, start confirmation, allowance warnings and navigation. Corrected the unavailable-snapshot notice so a Japanese request is explicitly identified as Japanese rather than incorrectly labelled English.
- Added `tests/u3-10-japanese-quiz-ui.test.cjs` and included it in the U3.10 language foundation workflow.
- Exact-head U3.10 regression run **49463911829** passed on application commit **fee131e94674e9bf8cb1d61758a1369250359c08**: **173/173 tests**, 0 failed, 0 skipped. The job also passed JavaScript syntax checks and the Japanese content validator/contract fixture.
- Quiz question/answer content itself is **not yet Japanese-translated in the authenticated Quiz snapshot**. The UI now explains this limitation accurately and preserves the existing session; a Japanese question-content snapshot/import path remains outstanding.
- No Supabase Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains a draft.



## Forty-fifth implementation checkpoint — Flashcards and EducationTile Japanese integration regression (2026-12-15)

- Added `tests/u3-10-japanese-flashcards-support.test.cjs` to exercise the existing Flashcards translation resolver with Japanese support records for English, Simplified Chinese and Malaysian Standard Malay learning courses.
- Verified the resolver prefers Japanese Dictionary definitions, falls back to Japanese headword translations and accepts explicitly selected Japanese custom-card translations.
- Added static integration assertions for Flashcards UI localization and EducationTile Japanese translation/explanation labels. The existing runtime already routes Japanese Flashcards support through `definitionJa`, `translationJa`, `headwordTranslations.ja`, or a Japanese custom-card translation; no redundant runtime rewrite was needed.
- Included the new tests in `.github/workflows/u3-10-language-foundation.yml`.
- Exact-head U3.10 run **49464147275** passed on application commit **83999671039f364c3876e53f230dac28ddb3ac79**: **176/176 tests**, 0 failed, 0 skipped. JavaScript syntax checks and the Japanese content validator/contract fixture also passed.
- EducationTile/Quiz question snapshots still do not have a Japanese question-content import; the tested Games work covers Japanese labels and translation display plumbing, not new database-backed Japanese questions.
- No Supabase Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains a draft.



## Forty-sixth implementation checkpoint — Japanese Dictionary expansion tranche 04 (2026-12-15)

- Added 20 further English headword translations and 20 further Simplified Chinese character translations. Some tranche keys refined/overrode records already present in earlier blocks, so record-definition additions must not be equated with net-new source coverage. At this checkpoint the de-duplicated source-backed totals were **85/810 English** and **81/206 Chinese**; the 39 Malay headwords remained complete from checkpoint 43.
- Tranche 04 covers multi-sense English entries such as *allow*, *appear*, *application*, *appointment*, *approach*, *assume*, *attempt*, *available* and *avoid*, preserving source sense and example counts. Chinese entries include 呢、和、哪、喝、回、在、多、女、她、好、字、学、它、安、家、对、小、少、岁、工; polyphonic/multi-sense entries 和、好、少 preserve their source sense structure.
- Updated the Japanese Dictionary asset cache token to `3.10.0-ja4`.
- Exact-head U3.10 regression run **49464440552** passed on application commit **d49a01684adea0981a3257d6dc9ee4d451f0fed6**: **177/177 tests**, 0 failed, 0 skipped. The tranche test verifies source-entry presence, headword/detail fields, sense parity, example-count parity, overlay application and Japanese-script output. Syntax checks and Japanese content validator/contract fixture also passed.
- No Supabase Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains a draft.



## Forty-seventh implementation checkpoint — English/Chinese Dictionary tranche 05 and coverage accounting (2026-12-15)

- Added **20 source-missing English headwords** and **20 source-missing Simplified Chinese characters** with Japanese headwords, contextual details, related vocabulary, sense definitions and examples. Multi-sense English records (including *believe*, *belong*, *benefit*, *blink*, *blush*, *bold*, *borrow*, *bother*, *boundary*, *brief*, *brood*, *calm* and *caress*) and polyphonic Chinese characters (的、看、要、还) preserve source sense structure.
- Updated the Dictionary cache token to `3.10.0-ja5`.
- Added a source-inventory regression that reports unique source-backed coverage rather than counting duplicate record overrides. Current Japanese Dictionary coverage is **105/810 English** and **101/206 Simplified Chinese**; remaining source gaps are **705 English** and **105 Chinese**. Malay remains **103/103 headwords** from the prior verified checkpoint.
- An intermediate run on the content-only commit failed the new coverage assertion because it still expected the previous 85/81 totals after the 20+20 source additions. The expected coverage and missing counts were corrected; no content or source data was discarded.
- Exact-head U3.10 run **49465050116** passed on application commit **59361f8eb6fb4182b847096596f1ee4810c0bc8a**: **179/179 tests**, 0 failed, 0 skipped. This includes exact source coverage counts, tranche-05 sense/example parity, JavaScript syntax checks and the Japanese content validator/contract fixture.
- No Supabase Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains a draft.



## Forty-eighth implementation checkpoint — English/Chinese Dictionary tranche 06 and Windows browser checks (2026-12-15)

- Added **20 further English headwords** and **20 further Simplified Chinese characters** with Japanese definitions, contextual examples, related terms and detailed explanations. Multi-sense English entries such as *certain*, *challenge*, *choice*, *chuckle*, *clarify* and *clutch* preserve source sense/example structure. Chinese 长 preserves its two readings and senses.
- Updated the Dictionary cache token to `3.10.0-ja6`.
- De-duplicated source inventory now reports **125/810 English** and **121/206 Simplified Chinese** Japanese Dictionary headwords, with **685 English** and **85 Chinese** source entries still missing. Malay remains **103/103** headwords.
- An intermediate run on the content-only commit failed because the coverage test still expected the prior 105/101 totals after the 20+20 tranche. The source coverage expectations were updated to 125/121 and the exact-head rerun passed.
- Exact-head U3.10 run **49465297325** passed on application commit **f5b1cbc8c4709461c561ef5881d1b2c178cdea9f**: **180/180 tests**, 0 failed, 0 skipped. Syntax checks and the Japanese content validator/contract fixture passed.
- Windows Chrome/Edge UI-readiness run **49464432082** and main-vs-branch browser comparison **49464432123** both completed successfully with no interaction failures on earlier application commit **eed46d198cd9f09eab1e07d7afbdaa3288a8f041**. The tests used isolated local servers and a 50 ms simulated network delay; they are browser smoke/readiness evidence, not production performance claims and do not include the later tranche-05/06 dictionary content.
- No Supabase Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred. PR #58 remains a draft.


## Forty-ninth implementation checkpoint — course translation scope confirmation and private RPC audit (2026-12-15)

- The owner reiterated that U3.10 is Japanese translation integration for the **existing English, Simplified Chinese and Malaysian Standard Malay courses**, not expansion of their source-language vocabulary. Dictionary work is limited to Japanese translations of existing source headwords.
- Verified permanent Lesson translation coverage in the feature-branch assets and regression suite: **English 17/17, Simplified Chinese 72/72, Malay 72/72**. The Chinese test enumerates every current source lesson and verifies translated fields, examples/practice counts, four-option counts and unchanged answer indexes.
- Verified current approved Daily Learning coverage through the U3.10 regression contracts: English **28 topics / 25 applications**, Chinese **6 topics / 7 applications**, Malay **60 topics / 60 applications**; five English adaptive Revision topics are translated. Daily Discovery coverage is English **95/95**, Chinese **93/93**, Malay **93/93**.
- Japanese Dictionary unique source-headword translation coverage remains **125/810 English**, **121/206 Chinese**, and **103/103 Malay**. This is overlay coverage against existing source dictionary records, not source-course vocabulary growth.
- Read-only Production schema/RPC audit on project pzymiesazmpyvnfvsbsc (PostgreSQL 17.11) confirmed that public.languages contains only active en, ms, zh; no Japanese registry row exists. Quiz question-bank and session answer-language checks remain restricted to en/zh/ms; course-specific authenticated RPCs route English, Chinese and Malay separately. EducationTile question-bank/session constraints restrict learning, translation and answer languages to en/zh/ms; its canonical question key is (question_id, revision), and the active-game RPC sanitizes answer-key fields. Flashcards session language constraints and the server-only learning-content catalogue also remain en/zh/ms.
- Added the feature-branch design artifact docs/engineering/u3-10-private-japanese-translation-design.md (commit e668019e65d045a1c9c091bffb20fc854b264c14). It recommends separate private translation overlays keyed by canonical question/revision and stable option IDs, preserving question identity, answer language, no-repeat/exposure tracking and private answer-key boundaries. It explicitly does not apply migrations or activate Japanese.
- Exact-head application regression run 49465297325 remains **180/180 passed, 0 failed, 0 skipped** on application code commit f5b1cbc8c4709461c561ef5881d1b2c178cdea9f. The design-document commit changes documentation only; no new application code or test result is claimed for that commit.
- PR #58 remains open and draft at feature branch head e668019e65d045a1c9c091bffb20fc854b264c14. Its description was corrected to reflect 72/72 Chinese Lessons, complete current Daily Learning coverage, and the verified Dictionary translation-only scope.
- No Production/Staging database writes, migrations, Japanese target activation, staging preview, merge or deployment occurred. Human linguistic review remains post-release follow-up, not a development blocker.


## Fiftieth implementation checkpoint — private Quiz, EducationTile and Flashcards Japanese integration (2026-12-15)

- Reaffirmed the scope: Japanese is a translation language for the **existing English, Simplified Chinese and Malaysian Standard Malay courses**. No original-course vocabulary expansion and no Japanese learning-course launch.
- Implemented additive private Japanese translation overlays for Quiz and EducationTile, keyed by canonical question ID/revision and stable option IDs. Overlay rows carry translation_method='ai_generated', automated-QA status and QA version; this does not represent human review.
- Integrated Japanese into the three existing private Quiz start/availability paths. English uses its existing en-zh source pool while excluding non-English answer-language questions; Chinese and Malay use their existing source-bank pairs. Question answer languages and answer-key storage remain canonical/private.
- Integrated Japanese into EducationTile question selection, readiness counts and active-game payloads. Source question identity, Q/T/L/B type, option IDs and answer mechanisms are unchanged.
- Added translation-revision snapshots to Quiz session questions and EducationTile active tiles. Existing sessions can continue displaying the exact translation revision they started with even after that overlay revision is retired; new sessions select the current approved revision.
- Extended Flashcards translation target constraints and game-session snapshots for Japanese. Japanese custom cards require Japanese translation text; the start RPC checks that the target language is active. Learning-language restrictions remain en/zh/ms.
- Prepared **13 additive migration files** on the feature branch. They are draft migration files only and have not been applied to Production or Staging.
- Added first two Quiz content batches: **48 Japanese question overlays** total — English 18, Chinese 18, Malay 12. The source question answer languages remain unchanged; overlays do not contain correct-option IDs, accepted answers or other answer keys. This is an initial seed and does not yet meet the full Quiz availability thresholds.
- Added four EducationTile content batches: **144 Japanese question overlays** total — 48 per course. Each course has 12 overlays per Q/T/L/B type (four per type at each difficulty). The current readiness threshold is 30 per type, so each course has reached 40% of the per-type threshold and needs further batches before Japanese EducationTile is ready. The approved self-language source catalogue contains 240 records per course; current overlay coverage is 48/240 per course.
- Source-content screening caught several malformed approved prompts. Those source records were not translated; valid alternatives were selected from the approved catalogue. This is automated/AI-assisted content screening, not a human-review gate.
- Exact-head U3.10 language-foundation regression run **49472054532** passed **240/240 tests, 0 failed, 0 skipped** on feature branch head bd31cbd611f0908c926a40f2a8cfdd3a0607d085.
- PR #58 remains open and draft. Its description now reports the current Quiz and EducationTile seed coverage and the remaining availability thresholds.
- No Production/Staging database writes or migrations, Japanese target activation, staging preview, merge or deployment occurred. Human linguistic review remains post-release follow-up, not a development blocker.


## Fifty-first implementation checkpoint — Quiz batch 03, EducationTile batch 05 and English Dictionary refinement (2026-12-15)

- Added a third private Japanese Quiz content batch: **24 new question overlays**, bringing the total to **72 unique overlays** (English 27, Chinese 27, Malay 18). All existing answer-language codes and canonical question/option IDs remain unchanged. Quiz content is still below the course-specific availability thresholds.
- Added a fifth private Japanese EducationTile content batch: **36 new overlays**, bringing the total to **180 unique overlays** (60 per existing course). Each course now has 15 translations per Q/T/L/B type, five per type at each difficulty. This is **50% of the 30-per-type readiness threshold**; further batches are needed before Japanese EducationTile is ready.
- Added cross-batch regression guards proving that all 180 EducationTile question IDs and all 72 Quiz question IDs are unique across their content migrations.
- The owner added English Dictionary tranche 02 with ten source headwords: abundant, accept, access, accurate, achieve, active, actually, adapt, add and advice. Read-only comparison against the previous overlay revision showed all ten headwords were already represented in earlier Japanese overlay tranches; this is a refinement of existing translations, not a net increase in unique Dictionary coverage. The added translations initially lacked the required Japanese breakdown/related fields. Those fields were completed for all ten entries, and the new tranche regression now passes.
- Unique Japanese Dictionary coverage remains **125/810 English, 121/206 Chinese and 103/103 Malaysian Standard Malay** existing source headwords. No new source-course vocabulary was added.
- Exact-head U3.10 language-foundation regression run **49473215583** passed **253/253 tests, 0 failed, 0 skipped** on feature branch head `0b17ecfea4e0ebca8189d04551f8a94cc6f2f31f`.
- PR #58 remains open and draft. Its description now records 72 Quiz overlays, 180 EducationTile overlays, the 10 English Dictionary refinements, and the remaining content thresholds.
- No Production/Staging database writes or migrations, Japanese target activation, staging preview, merge or deployment occurred. Human linguistic review remains post-release follow-up, not a development blocker.


## Fifty-second implementation checkpoint — EducationTile batch 06 and corrected Dictionary coverage (2026-12-15)

- Added the sixth private Japanese EducationTile content batch: **36 new source-backed overlays**, bringing the cross-batch total to **216 unique overlays** (72 per existing course). Each course now has 18 translations per Q/T/L/B type, six at each difficulty. This is **60% of the 30-per-type readiness threshold**; further content is required before Japanese EducationTile is ready.
- Updated the cross-batch identity regression to cover all six EducationTile migrations and assert 216 unique question IDs, 72 per course.
- Quiz remains at **72 unique overlays** (English 27, Chinese 27, Malay 18), still below its availability thresholds.
- A runtime-accurate Dictionary coverage regression exposed that the English unique coverage is **128/810**, not 150. The test had been updated to an unsupported 150 expectation. The corrected count is 128 translated and 682 missing; Chinese remains **121/206** (85 missing), and Malay **103/103**.
- Audited the English Dictionary translation tranches against the prior overlay: tranche 02's ten headwords were all already represented, so they are translation refinements only. Tranche 07 contains 20 records, of which 17 were already covered and only three add unique coverage: **colleague, comfort and communicate**. Unique overrides are not double-counted.
- Completed the missing Japanese breakdown and related-word fields for all ten tranche 02 refinements after the added regression initially caught the incomplete adapt record. The corrected coverage and tranche tests now pass.
- Exact-head U3.10 language-foundation regression run **49473765552** passed **258/258 tests, 0 failed, 0 skipped** on feature branch head 61426682117825915b69cdeaae03f1366fe779ec.
- PR #58 remains open and draft; its description now uses the corrected Dictionary coverage and reports 216 EducationTile and 72 Quiz overlays.
- No Production/Staging database writes or migrations, Japanese target activation, staging preview, merge or deployment occurred. Human linguistic review remains post-release follow-up, not a development blocker.



## Fifty-third implementation checkpoint — full Chinese Dictionary Japanese coverage and expanded private question banks (2026-12-15)

- Completed the remaining 85 Simplified Chinese Dictionary headwords in tranches 07–10. Japanese coverage is now **206/206 (100%)**, with zero missing source headwords. The new records cover directions, family terms, common actions, clothing, weather, nature, household objects, body parts, food, taste and related everyday vocabulary.
- Each new record includes Japanese headword, structure/usage guidance, related words, sense-level definitions and examples. Regression checks preserve every source sense and example count. Entry-level examples are stored separately from sense-level examples; the polyphonic character **背** retains its two reading-specific senses and a distinct top-level example.
- The exact runtime audit now reports **148/810 English**, **206/206 Chinese**, and **147/650 Malaysian Standard Malay** Japanese Dictionary headwords. Remaining source-backed Dictionary gaps are 662 English and 503 Malay; Chinese Dictionary translation coverage is complete.
- The private content validator now checks **19 migration files / 705 rows**: **345 Quiz** overlays and **360 EducationTile** overlays, with 399 option arrays and 306 intentionally null option arrays. Validation returned valid: true and no errors.
- The 360 EducationTile overlays comprise 120 per existing course (English, Chinese, Malay). The migration IDs distribute 30 per Q/T/L/B question type per course, meeting the numerical 30-per-type readiness threshold in the prepared content. This does not activate Japanese or imply that the database migrations have been applied.
- The 345 Quiz overlays are unique across the three existing courses (117 English, 120 Chinese, 108 Malay). This is a content inventory only; per-difficulty runtime availability and release activation remain gated.
- Exact-head U3.10 language-foundation run **49480443814** passed **299/299 tests**, 0 failed and 0 skipped, on feature head 73cef626e729f35a4d8a8759bff307a0ab83842c. This includes all four new Chinese Dictionary tranche tests, exact 206/206 coverage, source sense/example parity, private migration validation, and existing UI/Quiz/EducationTile/Flashcards/runtime safeguards.
- The first run after adding the final Chinese records exposed two stale assumptions: Chinese coverage was no longer partial, and the new records lacked separate entry-level example arrays. Both were corrected; the passing exact-head run confirms the corrections.
- Remaining content work includes English and Malay Dictionary gaps, broader Chinese/English/Malay Daily Learning/Discovery and lesson interface audit, full UI surfaces, Quiz availability threshold verification, performance/PWA checks and final release-gate regression.
- No Production/Staging database writes or migrations, Japanese activation, staging preview, merge or deployment occurred. PR #58 remains a draft and not a release candidate. Human linguistic review remains post-release follow-up, not a development blocker.


## Fifty-fourth implementation checkpoint — expanded English/Malay Dictionary coverage and standalone-page localization (2026-12-15)

- Expanded Japanese Dictionary content by a further 40 English and 40 Malaysian Standard Malay source headwords. Current runtime-backed coverage is **188/810 English**, **206/206 Chinese**, and **187/650 Malay**. Chinese remains complete; English has 622 untranslated source entries and Malay has 463.
- The new English records include multi-sense and specialist vocabulary (e.g. context, counterfactual, deontology, cryosphere, cryptography, cytokinesis, decolonization, diapause and diaspora). Tests preserve each source sense, entry-level example count and sense-level example count.
- The new Malay records include common function words, directions, weather, family, transport, everyday actions and household vocabulary. Japanese entries preserve the source's entry examples, sense count and sense examples.
- Extended shared Japanese UI localization to the standalone Terms, Dictionary Data Sources, Feedback, Premium Plan and Offline pages. Those pages now mark their content as a localization surface, read the existing saved translation-language preference through a shared helper, and load the shared UI localization module. This does not enable Japanese as a learning course. Browser document titles are localized as well; third-party licence texts remain in their original wording.
- Added a catalogue-coverage regression that verifies all 115 unique data-i18n, data-i18n-placeholder and data-i18n-aria-label references in index.html have Japanese message entries. Standalone page wiring, title localization, preference isolation and representative page copy are also covered.
- Exact-head U3.10 language-foundation run **49482363191** passed **309/309 tests**, 0 failed and 0 skipped, on feature head 519bd69eff9a54e6ff61984b5974b9872b182b33. The private content validator returned valid: true across 19 migration files / 705 rows (345 Quiz, 360 EducationTile, 399 option arrays, 306 null option rows).
- The 360 EducationTile overlays comprise 120 per existing course and 30 per Q/T/L/B type per course, meeting the prepared numerical readiness threshold. Quiz has 345 unique overlays (117 English, 120 Chinese, 108 Malay); per-difficulty availability still requires separate verification.
- No Production/Staging database writes or migrations, Japanese activation, staging preview, merge or deployment occurred. PR #58 remains a draft and is not a release candidate. Continue remaining English/Malay Dictionary coverage, daily-learning and lesson audit, Quiz availability verification and final performance/PWA checks.


## Fifty-fifth implementation checkpoint — complete Japanese translations and current readiness audit (2026-12-16)

- Completed the remaining English and Malaysian Standard Malay Dictionary translations. The current feature-branch runtime inventory reports **810/810 English**, **206/206 Simplified Chinese**, and **650/650 Malay** Japanese headwords, with zero missing source entries.
- Completed the permanent Lesson audit: **72/72** source lessons in each existing course have Japanese support. English learning examples and answer targets remain available; Chinese and Malay source practice identity/answer indexes are preserved.
- Daily Learning coverage is complete against the approved current source catalogues: English **28 topics / 25 applications**, Chinese **6 / 7**, Malay **60 / 60**; English adaptive Revision has five translated topics. Daily Discovery covers English **95/95**, Chinese **93/93**, and Malay **93/93**.
- Quiz has **345** private Japanese overlays (English 117, Chinese 120, Malay 108). A read-only Production audit joined every exact overlay question ID/revision to its canonical source row; every match is approved. Approved knowledge-question counts by beginner/intermediate/advanced are English **28/28/34**, Chinese **34/28/34**, and Malay **34/28/34**, meeting existing runtime minima.
- EducationTile has **360** overlays: 120 per course and 30 per Q/T/L/B question type per course. Flashcards supports Japanese Dictionary-derived cards and Japanese custom-card/session snapshots.
- UI localization contains **527 unique dynamic English-copy catalogue keys**. Focused regression covers catalogue resolution, keyed HTML/JavaScript attributes, shell/static references, standalone Terms/Sources/Feedback/Premium/Offline pages, placeholders, accessibility labels and Games/EducationTile copy.
- Exact-head workflow [49705809859](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49705809859) passed **368/368 tests**, zero failures and zero skips, on application commit `54094468877e8e56a6cc1104402da5d0fa044ef7`. The overlay validator passed **19 migration files / 705 rows**, with zero errors. The Japanese contract fixture passed 2 entries with zero errors.
- A read-only Production audit was used only to verify source rows/revisions and readiness; **no Production or Staging writes or migrations occurred**. All 26 U3.10 SQL migration files remain unapplied feature-branch artifacts. Japanese remains hidden/inactive, PR #58 remains draft, and no preview, merge or deployment occurred.
- Remaining work is current-head Windows Chrome/Edge performance and PWA verification, final integration/content audit, and separately approved Staging/release gates. Older browser comparison results are not evidence of current-head performance. AI/automated QA is not human linguistic certification; human review remains post-release follow-up.

## Fifty-sixth implementation checkpoint — Windows A/B, PWA offline correction and migration-ledger audit (2026-12-16)

- Windows Stable-browser A/B ran on Windows Server 2025 with Chrome 159.0.8154.108 and Edge 159.0.4402.55 against isolated main/feature local mocks, 50 ms latency, 10 Mbps download and 5 Mbps upload. Three cold runs, nine warm reloads and three first-search interactions per browser were collected. Cold interactive readiness improved from 4,106 to 3,322 ms in Chrome (19.1%) and 4,095 to 3,331 ms in Edge (18.7%). Warm/search medians were slightly slower on the feature branch (Chrome 133→172 / 63.9→91.4 ms; Edge 139→150 / 79.8→88.4 ms). No page errors, failed requests or long tasks occurred in branch cold samples. These are synthetic local-mock measurements; no blanket performance improvement or physical-PC result is claimed. The Dictionary application files affecting this measurement have not changed since the tested application commit `f5bc58f131d69c011a224434a9c80c176c8ad861`.
- Fixed PWA offline navigation so a stale browser-cached application document cannot mask the fallback: navigation uses `cache: 'no-store'`, and `WorkerNavigator.onLine === false` selects the precached offline page directly. Browser regression passed with Japanese offline heading, retry copy, `lang=ja` and localized document title. Current-head PWA run **49715749234** passed; the isolated-server-stopped offline check also passed in run **49715249714**. The PWA workflow is pinned to Ubuntu 24.04 for the installed Playwright build.
- Fixed the U3.10 migration collision by renaming Quiz translation batch 04 to `20261215261000_u310_japanese_quiz_translation_batch_04.sql`. Added unique 14-digit migration-version validation across all U3.10 SQL files and a duplicate-prefix regression test.
- Exact-head language-foundation run **49715749301** passed **373/373 tests**. Overlay validator passed **19 content batch files / 705 rows** and checked **26 U3.10 migration files**, with no duplicate versions or content errors. Dictionary inventory remains 810/810 English, 206/206 Chinese and 650/650 Malay.
- Read-only Production/Staging audit: both projects are active; neither contains a U3.10 migration in its ledger or `ja` row in `public.languages`. Inspected Quiz bank, EducationTile bank and learning catalogue columns/constraints align except Staging's pre-existing EducationTile status check also permits `preview`; Production does not. Prepared U3.10 EducationTile translations use `approved`, so this specific drift does not conflict with those rows. No database writes or migrations were performed.
- A separate **pre-existing U3.5 migration-history collision** remains in the repository: two old SQL files share local version `20261209150000` (Chinese Quiz selected-translation RPC and Chinese Lessons batch 01). Neither current database ledger contains that version; Staging and Production recorded those historical effects under different version IDs. Rewriting or replaying them without cross-environment reconciliation could repeat already deployed changes. Do not run a broad migration push or rename these legacy files as part of U3.10; require a dedicated reviewed plan and explicit owner approval.
- PR #58 remains draft; Japanese remains hidden/inactive. No preview, merge, deployment, Staging/Production writes or migrations occurred. Release remains gated on legacy U3.5 migration-history reconciliation, final integration review and explicit owner approval. Human linguistic review remains post-release follow-up.

### Final exact-PR-head verification — 2026-12-16

- Documentation-only PR head `710595902d215014d28bfef139b492caa96cd71e` reran the targeted checks: U3.10 language foundation **49716152717** passed **373/373**, and PWA contract **49716152523** passed with the Japanese offline heading, retry label, `lang=ja` and localized title verified. Application code was unchanged after feature head `759f308c1bf093b72eb2bcbd11378a84317813ae`.


## Fifty-seventh implementation checkpoint — U3.5 migration filename collision corrected (2026-12-16)

- A complete feature-branch migration tree inspection corrected the earlier description: the actual duplicate was limited to two files at `20261209150000` (Chinese Quiz selected-translation RPC and Chinese Lessons batch 01). Chinese Lessons batch 02 was already uniquely versioned `20261209153000`.
- Atomically renamed only the Quiz migration to `20261209154000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql`. Lessons batch 01 remains `20261209150000`; batch 02 remains `20261209153000`. No SQL text changed: the renamed Quiz file retained the same Git blob SHA (`bb278dd047410301d3eb08b25cc9374be0531553`).
- Recursive scan of all 164 SQL migration filenames found no duplicate 14-digit versions. The old path is absent, the new path is present, and exact-head language foundation push workflow [49718943497](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49718943497) passed.
- Canonical mapping: Lessons batch 01 `20261209150000`; Lessons batch 02 `20261209153000`; Quiz selected-translation `20261209154000`.
- Read-only recheck: Production ledger still has historical versions `20261210093259`, `20261210093424`, `20261210093428`; Staging has `20261209105043`, `20261209105045`, `20261209105034`. Both environments show 72 Chinese permanent Lesson catalogue rows and the same row checksum `ea32f2fd08b947ae5b88628f1157fa00`; the selected Quiz function set checksum is `723f7b83c4007759e9d9756d80b36278` in both, with matching authenticated-only ACLs.
- No remote migration-history repair or database write was performed. Proposed next step remains a separately approved ledger-only repair: mark each environment's three historical versions reverted and the three canonical versions applied; verify migration lists and `db push --dry-run` per environment. Check the installed/pinned CLI syntax first. No real `db push`, U3.10 application, preview, merge or deployment is authorized by this work.
- PR #58 remains draft and Japanese remains inactive/hidden.
