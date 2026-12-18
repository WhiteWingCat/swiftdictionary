# U3.10 Japanese Dictionary combined expansion — 300-entry checkpoint

**Date:** 2026-12-17  
**Application branch:** `u3.10-japanese-preparation-performance`  
**Draft PR:** [#58](https://github.com/WhiteWingCat/swiftdictionary/pull/58)

## Owner direction

The owner requested substantially larger combined translation batches because the remaining Dictionary backlog exceeds 5,000 entries. The previous 75-entry tranche approach was too slow. Work therefore shifted to simultaneous English and Malaysian Standard Malay expansion, while maintaining Chinese coverage and all target-only/release restrictions.

## Application changes

Two combined source-linked Dictionary tranches were added:

- Tranche 55: 50 English and 100 Malaysian Standard Malay entries.
- Tranche 56: 50 English and 100 Malaysian Standard Malay entries.
- Total new entries in this follow-through: **300** (100 English, 200 Malay).

Each selected source entry was checked against the runtime source catalogue before authoring. Both tranches add Japanese headwords, definitions, sense examples, part-of-speech labels, breakdown/detail notes and related terms. The tranche-specific regression tests verify source identity, source sense-count parity, example-count parity and Japanese-script translations. These are draft machine-assisted translations; automated checks do not constitute human linguistic review.

The existing Chinese coverage was retained. QA also found and corrected two mixed-script defects in Japanese translation copy (a Devanagari fragment in a Japanese definition and a non-Japanese headword fragment).

## Exact full-runtime coverage

The audit loads 36 runtime source assets and reports:

| Course | Fully translated | Partial | Translated senses | Missing senses | Entries with no Japanese sense |
|---|---:|---:|---:|---:|---:|
| English | 1,111 / 2,414 | 0 | 1,632 / 3,029 | 1,397 | 1,303 |
| Simplified Chinese | 520 / 1,710 | 11 | 609 / 1,849 | 1,240 | 1,179 |
| Malaysian Standard Malay | 1,090 / 3,848 | 0 | 1,112 / 3,870 | 2,758 | 2,758 |

There are **5,240 entries without any Japanese sense** and **5,395 untranslated senses** remaining. The 11 partially translated Chinese entries are not counted as fully translated. Coverage remains partial and fallback behaviour remains in place.

## Verification

- Exact-head U3.10 language foundation regression run **49972966131** passed **399/399 tests**, 0 failed, on application code commit **32665f2189a6ae8f56796f1dac8f1202ba168684**.
- New tranche 55 source parity test passed.
- New tranche 56 source parity and detail-metadata tests passed.
- Full-runtime coverage arithmetic and release-copy assertions passed.
- The missing-Dictionary source export workflow **49972879991** completed successfully on the same translation content snapshot.
- Initial test iterations caught stale cumulative coverage expectations; these were corrected before the passing 399/399 run.
- README, What's New and Japanese support documentation were synchronized in documentation follow-up commit **1801ea8427bef0d0ca6e69058bd52c3fdb4888b9**. This follow-up changed documentation only; the tested application code is unchanged.

## Release boundaries and remaining work

- PR #58 remains open and draft.
- Japanese remains a translation target only, not an active learning course.
- No Production or Staging data/schema writes, migrations, merge to `main`, manual preview approval or deployment occurred.
- Continue larger combined English/Malay Dictionary tranches until coverage is substantially improved; preserve source-sense/example parity and verify full runtime totals after each expansion.
- Continue cross-feature, PWA and Windows performance readiness checks separately. Human linguistic review remains a post-release follow-up and is not claimed as passed.


## Tranche 57 — Simplified Chinese expansion

The next combined-workflow tranche adds **70 Simplified Chinese** source-linked Japanese Dictionary entries. The entries cover common actions, descriptions, objects, language and daily-life vocabulary. Each record includes a Japanese headword, Japanese definition and example, plus part-of-speech, breakdown and related-term metadata.

### Updated full-runtime coverage

| Course | Fully translated | Partial | Translated senses | Missing senses | Entries with no Japanese sense |
|---|---:|---:|---:|---:|---:|
| English | 1,111 / 2,414 | 0 | 1,632 / 3,029 | 1,397 | 1,303 |
| Simplified Chinese | 590 / 1,710 | 11 | 679 / 1,849 | 1,170 | 1,109 |
| Malaysian Standard Malay | 1,090 / 3,848 | 0 | 1,112 / 3,870 | 2,758 | 2,758 |

The combined remaining backlog is **5,170 entries without any Japanese sense** and **5,325 untranslated senses**.

### Changes and verification status

- Translation and coverage-audit update: 655c983fa372209cf1981493461c1ced551a5298.
- Tranche-specific source parity test and README/What's New synchronization: c8ccbcfebb175929835f8bb3168ae2b83389f09b.
- The new test checks the 70 selected source records, Japanese-script definitions/examples, exact source sense counts and exact example counts. Full exact-head workflow verification was pending when this archive checkpoint was written.
- No merge, deployment, Production/Staging migration or data change was performed. PR #58 remains draft.


## Exact-head verification update

- Application head `c207e496c534190266cdb2cdf5549281e0b9749d` passed U3.10 language foundation workflow **49975893749**, **406/406 tests**, zero failures and zero skips. The workflow was updated to include tranches 54–57, so the new 70-entry tranche 57 source-parity test ran in this passing set.
- PWA contract workflow **49975900298** was still running on this same head when this note was recorded. The earlier PWA contract failure was a stale assertion expecting pre-expansion README figures; after updating those assertions, PWA contract passed on the preceding snapshot. Exact-head PWA verification remains pending.


- Final exact-head PWA contract workflow **49975900298** also passed on `c207e496c534190266cdb2cdf5549281e0b9749d`; the stale README coverage assertion was corrected and the release-copy contract now passes. Together with the U3.10 language foundation result (**406/406**), the tranche 57 focused regression set is green.


## Tranche 58 — verified missing-entry expansion

This tranche was revised after its first regression run demonstrated that the initial candidate list included already-translated words. The final set uses missing headwords from the full-runtime audit and adds 60 genuinely untranslated entries: 20 English, 20 Simplified Chinese and 20 Malaysian Standard Malay. The 89 senses added are 38 English, 31 Chinese and 20 Malay.

### Updated coverage

| Course | Fully translated | Partial | Translated senses | Missing senses | Entries with no Japanese sense |
|---|---:|---:|---:|---:|---:|
| English | 1,131 / 2,414 | 0 | 1,670 / 3,029 | 1,359 | 1,283 |
| Simplified Chinese | 610 / 1,710 | 11 | 710 / 1,849 | 1,139 | 1,089 |
| Malaysian Standard Malay | 1,110 / 3,848 | 0 | 1,132 / 3,870 | 2,738 | 2,738 |

The combined backlog is **5,110 entries without any Japanese sense** and **5,236 untranslated senses**. Cumulative source-linked expansion count: **805**.

### Verification

- Tranche 58 source parity test passed in workflow output: all 60 source entries found; source sense and example counts matched; Japanese script was present in translated definitions/examples.
- The tranche 57 cumulative-coverage assertion was then updated to account for the additional 20 Chinese entries.
- PWA contract workflow 49977565354 passed on application head 2c2b812a3ee60d2583051e60000edfa71d404edd. U3.10 language foundation workflow 49977565376 was queued at archive time; final exact-head test result pending.
- No merge, deployment, Production/Staging migration or data change occurred. PR #58 remains draft.


## Tranche 58 final language-foundation verification

- Application head `b95ad3e938cec4dc9a17f3d729b2f2b915590bc8` passed U3.10 language foundation workflow **49977846527**: **407/407 tests**, zero failures, zero skips.
- The passing test set includes tranche 57/58 tests, full-runtime coverage audit, source identity, exact sense and example parity, and the updated cumulative tranche 55/56 expectations.
- Runtime missing-entry audit: English 1,131 translated / 1,283 missing; Simplified Chinese 621 translated (610 full + 11 partial) / 1,089 missing; Malaysian Standard Malay 1,110 translated / 2,738 missing. Combined remaining backlog: **5,110 entries without Japanese senses; 5,236 untranslated senses**.
- PWA contract workflow 49977846642 and additional language integration workflows were running on this head at archive update time.


## Tranche 59 — 60 additional verified missing entries

Added 20 English, 20 Simplified Chinese and 20 Malaysian Standard Malay entries (68 source senses total). The entries are selected from the full-runtime missing-headword audit and preserve each source sense and example count.

### Updated coverage

| Course | Fully translated | Partial | Translated senses | Missing senses | Entries with no Japanese sense |
|---|---:|---:|---:|---:|---:|
| English | 1,151 / 2,414 | 0 | 1,697 / 3,029 | 1,332 | 1,263 |
| Simplified Chinese | 630 / 1,710 | 11 | 731 / 1,849 | 1,118 | 1,069 |
| Malaysian Standard Malay | 1,130 / 3,848 | 0 | 1,152 / 3,870 | 2,718 | 2,718 |

Combined remaining backlog: **5,050 entries without any Japanese sense; 5,168 untranslated senses**. Cumulative source-linked expansion count: **865**.

### Verification

- Application head 2de3a8c5437ee6d196c0c57479be305d888a832c passed U3.10 language foundation workflow **49978644695**, **408/408 tests**, zero failures and zero skips.
- Full-runtime missing-headword audit now reports 1,263 English, 1,069 Chinese and 2,718 Malay entries without Japanese senses.
- PWA contract workflow 49978650313 and Chinese Dictionary phase validation 49978650340 were queued at archive time.
- No merge, deployment, Production/Staging migration or data change occurred. PR #58 remains draft.


## Tranche 60 — 60 more source-linked entries

Added 20 English, 20 Simplified Chinese and 20 Malaysian Standard Malay entries, covering 66 source senses. The headwords are from the latest full-runtime missing-entry sample and each translation retains source sense/example parity.

### Updated coverage

| Course | Fully translated | Partial | Translated senses | Missing senses | Entries with no Japanese sense |
|---|---:|---:|---:|---:|---:|
| English | 1,171 / 2,414 | 0 | 1,719 / 3,029 | 1,310 | 1,243 |
| Simplified Chinese | 650 / 1,710 | 11 | 755 / 1,849 | 1,094 | 1,049 |
| Malaysian Standard Malay | 1,150 / 3,848 | 0 | 1,172 / 3,870 | 2,698 | 2,698 |

Combined remaining backlog: **4,990 entries without Japanese senses; 5,102 untranslated senses**. Cumulative source-linked expansion count: **925**.

### Verification

- Application head 2181cc50bfef0e1af432c04a3f17e86f1120f40c passed U3.10 language foundation workflow **49979336160**, **409/409 tests**, zero failures and zero skips.
- PWA contract **49979336150**, U3.6 English integration **49979336093**, U3.7 Malay content **49979336040**, and Daily Learning regression **49979336025** passed on the same head. Chinese Dictionary phase validation **49979336360** was still running.
- No merge, deployment, Production/Staging migration or data change occurred. PR #58 remains draft.


## Tranche 61 — people, security and technology vocabulary

Added 20 English, 20 Simplified Chinese and 20 Malaysian Standard Malay entries (68 source senses). The headwords were selected from the runtime missing-entry audit and preserve the source sense and example counts.

### Updated coverage

| Course | Fully translated | Partial | Translated senses | Missing senses | Entries with no Japanese sense |
|---|---:|---:|---:|---:|---:|
| English | 1,191 / 2,414 | 0 | 1,745 / 3,029 | 1,284 | 1,223 |
| Simplified Chinese | 670 / 1,710 | 11 | 777 / 1,849 | 1,072 | 1,029 |
| Malaysian Standard Malay | 1,170 / 3,848 | 0 | 1,192 / 3,870 | 2,678 | 2,678 |

Combined remaining backlog: **4,930 entries without Japanese senses; 5,034 untranslated senses**. Cumulative source-linked expansion count: **985**.

### Verification

- Application head c84a4b871f6061a6e778aa996599679f5b99b107 passed U3.10 language foundation workflow **49979966942**, **410/410 tests**, zero failures and zero skips.
- PWA contract 49979972117, Daily Learning 49979972084, U3.6 English integration 49979972123, U3.6 English detail 49979972197, U3.7 Malay content 49979972090, U3.8 Premium foundation 49979972042 and Cloudflare routing 49979971983 passed on the same head.
- Chinese Dictionary phase validation 49979972000 and U3.7 targeted integration 49979972175 were still running. No merge, deployment, Production/Staging migration or data change occurred. PR #58 remains draft.


## Tranche 62 — science and general vocabulary

Added 20 English, 20 Simplified Chinese and 20 Malaysian Standard Malay entries (82 source senses). The selected headwords were confirmed by the full-runtime missing-entry audit, and the tranche-specific test verifies exact source identity, sense count, example count and Japanese-script definitions/examples.

### Updated coverage

| Course | Fully translated | Partial | Translated senses | Missing senses | Entries with no Japanese sense |
|---|---:|---:|---:|---:|---:|
| English | 1,211 / 2,414 | 0 | 1,787 / 3,029 | 1,242 | 1,203 |
| Simplified Chinese | 690 / 1,710 | 11 | 797 / 1,849 | 1,052 | 1,009 |
| Malaysian Standard Malay | 1,190 / 3,848 | 0 | 1,212 / 3,870 | 2,658 | 2,658 |

Combined remaining backlog: **4,870 entries without Japanese senses; 4,952 untranslated senses**. Cumulative source-linked expansion count: **1,045**.

### Verification

- Application head 31870efe0bf01adfbfc40e08c881703347bd9003 passed U3.10 language foundation workflow **49980852570**, **411/411 tests**, zero failures and zero skips.
- PWA contract 49980860000, U3.6 English dictionary/lessons/daily-learning 49980860254 and Supabase migration filename validation 49980860003 passed on this head.
- Chinese Dictionary phase 2 49980859971, Chinese dictionary filter checks 49980860377 and U3.6 English Games validation 49980860274 were still running. No merge, deployment, Production/Staging migration or data change occurred. PR #58 remains draft.


## Malaysian Standard Malay Japanese translation — tranches 01–04

The workstream moved to Malaysian Standard Malay after the Chinese course reached complete Japanese Dictionary coverage.

- Added four source-linked tranches of 50 headwords each: **200 additional Malay entries** and their 200 senses.
- Added each tranche to the `ms|ja` runtime Dictionary asset list. The runtime coverage audit and missing-entry reporter also load the same four assets.
- Each tranche test verifies source identity, headword and definition presence, Japanese-script output, exact sense/example counts, and preservation of the Malay headword in the translated source example.
- The Malay source examples in this section are template-style context statements. The Japanese examples were corrected to translate those source statements faithfully rather than replacing them with unrelated illustrative sentences.
- README and in-app release coverage figures were synchronized.

### Verified runtime coverage at application head `1bbc4f3a692c5382ce0362c03b118a9f4f59e436`

| Course | Fully translated entries | Translated senses | Missing entries/senses |
|---|---:|---:|---:|
| English | 2,414 / 2,414 | 3,029 / 3,029 | 0 |
| Simplified Chinese | 1,710 / 1,710 | 1,849 / 1,849 | 0 |
| Malaysian Standard Malay | 1,390 / 3,848 | 1,412 / 3,870 | 2,458 |

- U3.10 language foundation workflow **50024207051** passed: **443/443 tests**, zero failures and zero skips.
- The full-runtime audit loaded **51 source assets** and confirmed the figures above.
- No merge, deployment, Production/Staging migration or database change was performed. PR #58 remains draft.

## Malaysian Standard Malay Japanese translation — tranche 05 pending verification

- Added another 50 missing Malay headwords (50 senses) in tranche 05, bringing the in-branch authored Malay expansion to 250 entries across tranches 01–05.
- Updated the runtime loader, audit/report source lists, release coverage assertions, README and What's New figures, and the focused regression workflow.
- Current application head: `f7d5912074a7d18bf5ab31af55f736c46e7eb357`.
- Expected coverage after tranche 05: 1,440/3,848 Malay entries and 1,462/3,870 senses. This is an expected count only; exact-head U3.10 regression is pending and must confirm it before it is treated as verified.

- Additional release-copy verification: PWA contract workflow **50024941211** passed on application head `f7d5912074a7d18bf5ab31af55f736c46e7eb357`, confirming the README and in-app coverage assertions for the tranche 05 expected figures. The U3.10 language foundation workflow for that same head was still pending when this archive update was made.

- Tranche 05 exact-head verification completed on application head `f7d5912074a7d18bf5ab31af55f736c46e7eb357`: U3.10 language foundation workflow **50024941407** passed **444/444 tests**, zero failures. Runtime audit confirmed **1,440/3,848** Malay entries and **1,462/3,870** senses translated, with **2,408** missing entries/senses across **52** source assets.
- Added tranche 06 with 50 more source-linked Malay headwords and updated the loader, audit/report scripts, README, in-app release notes and focused tests. Expected cumulative coverage is **1,490/3,848** entries and **1,512/3,870** senses; exact-head regression for current application head `90cd846bdafda328f4df7eeec1a334706965ab84` is queued and not yet verified.

- Tranche 06 and tranche 07 add another **100** source-linked Malay headwords and senses (50 each), bringing the authored Malay additions in this workstream to **350 entries** across seven tranches.
- Runtime loader, audit/report asset lists, cumulative coverage tests, release copy and focused tranche tests were updated through tranche 07. Current expected audit: **1,540/3,848** Malay entries and **1,562/3,870** senses translated, with **2,308** missing entries/senses across **54** source assets.
- Current application head: `532cd269b56ebe00e09bee5f8dcb573bb613e6d0`. Its exact-head language foundation regression is pending; do not treat tranche 06/07 or the 1,540 count as verified until that workflow succeeds.

- Regression checkpoint on head `532cd269b56ebe00e09bee5f8dcb573bb613e6d0`: **445/446 passed**. The only failure was a stale hard-coded expected count (`1,440`) in the cumulative tranche-56 coverage assertion; the runtime audit itself correctly reported **1,540**. Updated the remaining assertion in commit `8dddd01123e6f71fe9d02865a1c02c55b93c7c95`. Exact-head rerun is pending; tranche 06/07 remain unverified until it passes.

- The failed aggregate run on `532cd269b56ebe00e09bee5f8dcb573bb613e6d0` had **445/446 tests passing**; both new tranche 06/07 tests passed and the runtime audit reported 1,540 Malay entries. The only failure was the stale cumulative assertion documented above. It was corrected in `8dddd01123e6f71fe9d02865a1c02c55b93c7c95`.
- Added tranche 08 with 50 further source-linked health and medical vocabulary entries, bringing the authored Malay expansion to **400 entries** across eight tranches. Updated runtime loading, audit/report lists, focused tests and release coverage figures.
- Expected cumulative coverage after tranche 08: **1,590/3,848** Malay entries and **1,612/3,870** senses translated, with **2,258** missing entries/senses across **55** source assets. Current application head `78d0bb1a850a372b0561791c6df1ecdf8ee025fa` is awaiting exact-head regression; do not treat this expected figure as verified until it passes.

- Added tranche 09 with 50 additional source-linked Malaysian Standard Malay health and anatomy headwords, bringing this workstream to **450 authored entries** across nine tranches.
- Loader, runtime audit, missing-entry reporter, tranche regression, README and in-app coverage figures now include tranche 09. Expected cumulative coverage is **1,640/3,848** Malay entries and **1,662/3,870** senses translated, with **2,208** remaining across **56** source assets.
- Current application head `0ec318251f21c20acadfeee74a110a3c08f1541a`; exact-head U3.10 language foundation regression is pending. No Production changes or merge.

- Tranche 08/09 exact-head regression passed on `0ec318251f21c20acadfeee74a110a3c08f1541a`: U3.10 language foundation workflow **50028269987** completed successfully, **448/448 tests passed**, zero failures and zero skips. Full-runtime audit confirmed **1,640/3,848** Malay entries and **1,662/3,870** senses translated, with **2,208** remaining across **56** source assets. English remains 2,414/2,414 and Chinese 1,710/1,710.

- Added tranches 10 and 11, another **100** source-linked Malay headwords and senses, bringing the authored expansion to **550 entries** across eleven tranches. Topics include anatomy, cell biology, genetics, microbiology, environmental science and Malaysian food terms.
- Runtime loading, audit/report source lists, tranche tests, cumulative audit expectations, README and in-app release coverage were extended through tranche 11.
- Expected coverage: **1,740/3,848** Malay entries and **1,762/3,870** senses translated; **2,108** remain across **58** source assets. Current application head `66e9e441ff7946f7ab538bf1f8dd1860d864aa2e` awaits exact-head regression. No Production changes or merge.

- Tranche 10/11 exact-head regression passed on application head `66e9e441ff7946f7ab538bf1f8dd1860d864aa2e`: U3.10 language foundation workflow **50029784201** passed **450/450 tests**, zero failures and zero skips. Runtime audit confirmed **1,740/3,848** Malay entries and **1,762/3,870** senses translated, with **2,108** missing across **58** source assets. English and Simplified Chinese remained fully translated at 2,414/2,414 and 1,710/1,710 respectively.

- Tranche 12 adds another **50** source-linked Malay entries, taking the authored Malay workstream to **600 entries across twelve tranches**. This batch covers business packaging and branding, administration and accreditation, medical specialties, dermatology, blood and organ donation, and clinical care.
- The current expected runtime coverage is **1,790/3,848** Malay entries and **1,812/3,870** senses translated, with **2,058** remaining across **59** source assets. Loader, audit/report lists, focused tests and release coverage assertions have been updated. Current application head `258e8816eb816e4121e5c168916606bbca2a76c2` is awaiting exact-head regression.

- Added tranche 13 with another 50 Malay headwords and senses, bringing the authored Malay expansion to **650 entries across thirteen tranches**. This batch covers skeletal anatomy, metabolism, cardiovascular and endocrine structures, immunology, genetics, molecular biology and AI terminology.
- Expected runtime coverage is now **1,840/3,848** Malay entries and **1,862/3,870** senses translated, with **2,008** missing across **60** source assets. Loader, audit/report lists, cumulative tests, README and release notes include tranche 13. Current application head `48b46510285915b95007fc774909d7e359c8443d` awaits exact-head regression.

- Added tranche 14 with 50 additional Malay Dictionary headwords and senses, bringing the authored expansion to **700 entries across fourteen tranches**. This tranche covers digital infrastructure, networking, data protection, software maintenance, computing hardware and connectivity.
- Current expected coverage: **1,890/3,848** Malay entries and **1,912/3,870** senses translated; **1,958** remain across **61** source assets. Loader, audit/report source lists, focused regression, README and release notes were updated. Current application head `a5e9b66614b0b56ef85941e7311b60d978b83f05` awaits exact-head regression.

- Added tranche 15 with 50 further Malay science headwords and senses, bringing the authored expansion to **750 entries across fifteen tranches**. This batch covers astronomy, spaceflight, atomic structure, chemical bonding, reactions, separation methods and solution chemistry.
- Expected coverage is **1,940/3,848** Malay entries and **1,962/3,870** senses translated, with **1,908** remaining across **62** source assets. Runtime loader, audit/report lists, regression, README and in-app release coverage were updated. Current application head `2c9a0e262cc788a426df480fb313ed508b40cae1` awaits exact-head regression.


## Malaysian Standard Malay Japanese translation — tranche 16

- Added 50 source-linked Malay Japanese Dictionary entries covering climate and environment, flowers and crops, nutrition, physical activity and sports.
- Added the tranche to the `ms|ja` runtime loader, both full-runtime audit/report source lists, focused regression workflow, PWA coverage contract, README and release notes.
- The tranche test checks all 50 source headwords, Japanese definitions/examples, detail metadata, and exact source sense/example parity. The current source examples are the existing template-style context statements; each Japanese example retains the Malay headword and translates the source statement pattern.
- Expected runtime coverage after tranche 16: **1,990/3,848 Malay entries** and **2,012/3,870 senses**, with **1,858** entries/senses still missing. Source assets: **63**. These are expected figures pending exact-head regression.
- Application changes are on `u3.10-japanese-preparation-performance`; no merge, deployment, migration, or Production/Staging data change occurred. Exact-head workflow verification is pending.


## Malay Japanese Dictionary tranches 16–17 — 100-entry follow-through

- Tranche 16 contains exactly 50 source-linked entries (climate/environment, plants/food, nutrition, physical activity and sports). A first draft accidentally included two records beyond the 50-record export boundary; the audit identified the mismatch before treating it as complete. The extra `jaring` and `wisil` records were removed from tranche 16 and reassigned to tranche 17, restoring exact 50-entry boundaries.
- Tranche 17 adds the next 50 source-linked entries (sports rules and terminology, martial arts, hobbies, crafts, fashion and cultural heritage).
- Both focused tests check all selected source headwords, Japanese-script definitions/examples, detail metadata, exact source sense/example parity, and cumulative runtime coverage. Both tranches are included in the loader, runtime audit, missing-entry reporter and CI checks.
- Expected cumulative Malay coverage after both tranches: **2,040/3,848 entries** and **2,062/3,870 senses**, with **1,808** missing entries/senses. Runtime source assets: **64**. These figures remain pending exact-head regression at the current branch head.
- README and in-app release notes have been updated to the expected coverage figures. No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 18 — 50-entry expansion toward 75%

- Added 50 entries covering social sciences, colonial and political history, geography, natural sciences, data science, generative AI and language technology.
- Added the tranche to the runtime loader, coverage audit and missing-entry reporter, focused regression, PWA contract, README and release notes.
- The tranche preserves source sense/example counts and retains the source Malay headword in Japanese examples. Japanese headwords and definitions were drafted with field-specific terminology.
- Expected cumulative Malay coverage: **2,090/3,848 entries** and **2,112/3,870 senses**; **1,758** entries/senses remain. Runtime source assets: **65**. Exact-head regression pending.
- A temporary CI export step is configured to print the next **800** missing Malay headwords from offset 2,090, enabling the remaining work toward the requested 75% threshold. Remove this temporary export step after obtaining the source list.
- No merge, deployment, migration, or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 19 — 50-entry expansion

- Added 50 source-linked entries covering literary devices, language structure, phonetics/phonology, semantics/pragmatics, lexicography and Malay sentence grammar.
- Added tranche 19 to the `ms|ja` runtime loader, audit and missing-entry reporter, focused regression workflow, PWA coverage contract, README and release notes.
- The focused test verifies all 50 source records, Japanese-script definitions/examples, source sense/example parity, and cumulative runtime coverage.
- Expected Malay coverage: **2,140/3,848 entries** and **2,162/3,870 senses**, with **1,708** entries/senses still missing; source assets: **66**. Exact-head CI verification pending.
- The temporary CI missing-headword export has been advanced to offset 2,140 and limit 750. Remove it after the export is retrieved.
- No merge, deployment, migration, or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 20 — 50-entry expansion

- Added 50 source-linked entries covering punctuation, orthography, dictionary terminology, literacy, critical reasoning, research methodology and introductory statistics.
- Registered tranche 20 in the runtime loader, full coverage audit, missing-entry reporter, focused test workflow, PWA contract, README and release notes.
- Focused tests verify source headwords, Japanese-script definitions/examples, exact source sense/example counts and cumulative runtime coverage.
- Expected Malay coverage: **2,190/3,848 entries** and **2,212/3,870 senses**, with **1,658** entries/senses remaining; runtime source assets: **67**. Exact-head regression pending.
- Temporary CI headword export has been advanced to offset 2,190 and limit 700. Remove this diagnostic workflow step and words-only audit option after obtaining the export.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 21 — 50-entry expansion

- Added 50 source-linked entries covering mathematical language, algebra, calculus, geometry, measurement and SI units. The tranche also includes the previously unselected source entry `kata tanya`.
- Registered tranche 21 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests validate source headwords, Japanese-script definitions/examples, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,240/3,848 entries** and **2,262/3,870 senses**, with **1,608** entries/senses still missing; runtime source assets: **68**. Exact-head CI verification pending.
- Temporary CI missing-headword export is set to offset 0 and limit 650, because the export offset indexes the filtered missing-entry list, not the number of translated entries.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 22 — 50-entry expansion

- Added 50 source-linked entries covering SI units, laboratory equipment, titration and stoichiometry, energy, heat transfer, electricity, wave physics and detection technologies.
- Registered tranche 22 in the runtime loader, coverage audit, missing-entry reporter, focused regression workflow, PWA contract, README and release notes.
- Focused tests verify source existence, Japanese-script definitions/examples, detail metadata, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,290/3,848 entries** and **2,312/3,870 senses**, with **1,558** entries/senses remaining; runtime source assets: **69**. Exact-head CI verification pending.
- Temporary CI export is configured to return the first 600 remaining missing headwords; the offset is zero because the script slices the filtered missing-entry list.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 23 — 50-entry expansion

- Added 50 source-linked entries covering optical/electronic components, embedded systems, IoT, quantum computing, digital media, accessibility, cybersecurity, operations and database structures.
- Registered tranche 23 in the runtime loader, coverage audit, missing-entry reporter, focused regression workflow, PWA contract, README and release notes.
- Focused tests verify source records, Japanese-script definitions/examples, detail metadata, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,340/3,848 entries** and **2,362/3,870 senses**, with **1,508** entries/senses remaining; runtime source assets: **70**. Exact-head regression pending.
- Temporary CI exporter now requests the first 550 missing headwords (offset 0); remove after the export is retrieved.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 24 — 50-entry expansion

- Added 50 source-linked entries covering database querying and integrity, resilience, incident response, quality assurance, software testing, version control, software architecture, HTTP and web security.
- Registered tranche 24 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify source headwords, Japanese-script definitions/examples, detail metadata, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,390/3,848 entries** and **2,412/3,870 senses**, with **1,458** entries/senses remaining; runtime source assets: **71**. Exact-head CI verification pending.
- Temporary CI exporter is set to return the first 500 remaining untranslated headwords (offset 0); remove the diagnostic step and words-only mode once the export has been captured.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 25 — 50-entry expansion

- Added 50 source-linked entries covering layered software architecture, computing data units, caching, encoding, Malay phonology and morphology, writing systems, language variation and literary forms.
- The first tranche draft contained 49 entries; the source list check identified the shortfall, and the missing `cerpen` (short story) entry was added before registering the tranche as complete.
- Registered tranche 25 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify 50 source records, Japanese-script definitions/examples, source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,440/3,848 entries** and **2,462/3,870 senses**, with **1,408** entries/senses remaining; runtime source assets: **72**. Exact-head CI verification pending.
- Temporary CI exporter is set to return the first 450 missing headwords from offset zero; remove after retrieving the export.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 26 — 50-entry expansion

- Added 50 source-linked entries covering literary concepts, critical reasoning, research methods, experimental design, statistics, geometry, measurement and emergency safety terminology.
- Registered tranche 26 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify all 50 source records, Japanese-script definitions/examples, source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,490/3,848 entries** and **2,512/3,870 senses**, with **1,358** entries/senses remaining; runtime source assets: **73**. Exact-head CI verification pending.
- Temporary CI exporter now requests the first 400 missing headwords (offset zero); remove after obtaining the export.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 27 — 50-entry expansion

- Added 50 source-linked entries covering emergency response, hospital care, healthcare occupations, construction trades, vocational education, academic qualifications, research and finance/digital assets.
- Registered tranche 27 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify all 50 source records, Japanese-script definitions/examples, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,540/3,848 entries** and **2,562/3,870 senses**, with **1,308** entries/senses remaining; runtime source assets: **74**. Exact-head CI verification pending.
- Temporary CI exporter now requests the first 350 missing headwords from offset zero.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 28 — 50-entry expansion

- Added 50 source-linked entries covering digital payments, e-commerce, sustainability, circular economy, waste management, agriculture, food preservation, food safety, nutrition and physical fitness.
- Registered tranche 28 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify all 50 source records, Japanese-script definitions/examples, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,590/3,848 entries** and **2,612/3,870 senses**, with **1,258** entries/senses remaining; runtime source assets: **75**. Exact-head CI verification pending.
- Temporary CI exporter now requests the first 300 remaining missing headwords (offset zero).
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 29 — 50-entry expansion

- Added 50 source-linked entries covering crafts, fashion and household goods, childcare, assistive technology, web accessibility, AI reliability, misinformation, online safety and social policy/education.
- Registered tranche 29 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify all 50 source records, Japanese-script definitions/examples, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,640/3,848 entries** and **2,662/3,870 senses**, with **1,208** entries/senses remaining; runtime source assets: **76**. Exact-head CI verification pending.
- Temporary CI exporter now requests the first 250 missing headwords (offset zero).
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 30 — 50-entry expansion

- Added 50 source-linked entries covering secondary and community education, learning methods, academic administration, research integrity, open access, copyright concepts, communication and learning differences.
- Registered tranche 30 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify all 50 source records, Japanese-script definitions/examples, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,690/3,848 entries** and **2,712/3,870 senses**, with **1,158** entries/senses remaining; runtime source assets: **77**. Exact-head CI verification pending.
- Temporary CI exporter now requests the first 200 missing headwords (offset zero).
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 31 — 50-entry expansion

- Added 50 source-linked entries covering neurological and cardiovascular conditions, reproductive health, maternal/child care, medical imaging and diagnostics, healthcare professionals, clinical records, and construction administration.
- Registered tranche 31 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify all 50 source records, Japanese-script definitions/examples, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,740/3,848 entries** and **2,762/3,870 senses**, with **1,108** entries/senses remaining; runtime source assets: **78**. Exact-head CI verification pending.
- Temporary CI exporter now requests the first 150 remaining missing headwords from offset zero.
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 32 — 50-entry expansion

- Added 50 source-linked entries covering technical and vocational training, property, deposits and collateral, insurance, workplace safety and health, employment, retirement, financial literacy, corporate responsibility and agricultural waste/crop terms.
- Registered tranche 32 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify all 50 source records, Japanese-script definitions/examples, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,790/3,848 entries** and **2,812/3,870 senses**, with **1,058** entries/senses remaining; runtime source assets: **79**. Exact-head CI verification pending.
- Temporary CI exporter now requests the first 100 remaining missing headwords (offset zero).
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 33 — 50-entry expansion

- Added 50 source-linked entries covering food refrigeration and nutrition, fitness and sports strategy, sponsorship and broadcasting, traditional crafts, archaeology, historical periods, international law, human/consumer/property rights, and lending/finance.
- Registered tranche 33 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes.
- Focused tests verify all 50 source records, Japanese-script definitions/examples, exact source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage: **2,840/3,848 entries** and **2,862/3,870 senses**, with **1,008** entries/senses remaining; runtime source assets: **80**. Exact-head CI verification pending.
- Temporary CI exporter now requests the first 50 missing headwords (offset zero).
- No merge, deployment, migration or Production/Staging data change occurred.


## Malay Japanese Dictionary tranche 34 — 49-entry expansion; requested 75% milestone reached

- Added 49 source-linked entries covering corporate governance, accounting reconciliation, management roles, stakeholder relations, employment relations, branding, data analytics, data quality and statistical inference.
- Registered tranche 34 in the runtime loader, coverage audit, missing-entry reporter, focused regression, PWA contract, README and release notes. The focused test verifies 49 source records, Japanese-script definitions/examples, source sense/example parity and cumulative runtime coverage.
- Expected Malay coverage is now **2,889/3,848 entries (75.04%)** and **2,911/3,870 senses**, with **959** entries/senses remaining. Runtime source assets: **81**. This is an authored expected count pending exact-head CI confirmation.
- The temporary `--words-only` exporter mode and workflow step have been removed. The normal source-record export and full-runtime audit remain.
- The aggregate coverage assertions were advanced from the previous 1,940 checkpoint to 2,889; the README coverage summary was corrected to 959 missing Malay entries and 81 source assets. No merge, deployment, migration or Production/Staging data change occurred.


## Requested 75% milestone — final feature-branch checkpoint

- Cumulative Malay Japanese Dictionary coverage is now **2,889/3,848 entries (75.04%)**, **2,911/3,870 senses**, with **959** remaining. This is 849 additional authored entries since the request checkpoint at 2,040.
- Application branch head: `c61616a6cbc14c1b600fdd24abbfe3c8bf9bb788`; PR #58 remains open, draft, mergeable, based on `main`.
- Exact-head `U3.10 language foundation regression` run **50046844124** and `U3.10 Japanese missing Dictionary source export` run **50046844223** were both still queued at the time of this checkpoint. Do not mark the 75.04% runtime audit or tests as verified until these complete.
- The temporary words-only exporter and workflow step have been removed; normal source export and audit steps remain. The coverage audit JSON newline output was restored.
- No merge, deployment, Supabase migration, or Production/Staging data change occurred.

## Malay Japanese Dictionary tranches 51–54 — complete remaining authored entries (2026-12-18)

- Corrected the earlier coverage checkpoint after inspecting the current feature branch: tranche 50 had already added 50 entries, but js/core/content-loader.js, scripts/japanese/audit-runtime-dictionary-coverage.cjs and scripts/japanese/list-missing-dictionary-entries.cjs stopped at tranche 49. Registered tranche 50 in all three runtime/audit paths and updated the coverage regression. This moved the source-linked count from 3,639 to 3,689 entries (3,711/3,870 senses), with 159 remaining.
- The source-export workflow was expanded to export all remaining source records as a downloadable artifact. The first export attempt on older head 53802317c6bd470861162c7daea5486c764b66af exposed a JavaScript syntax error in tranche 25; the current tranche 25 asset was subsequently syntax-checked. Export run 50209797138 succeeded and provided the full missing-source JSON artifact. The artifact reflected the pre-tranche-50 audit (3,639 translated / 209 missing); the 50 tranche-50 headwords were excluded from the final worklist, leaving 159 source records.
- Added Japanese translation content for all 159 remaining source entries in:
  - data/languages/japanese-malay-dictionary-tranche-51.js — 50 entries;
  - data/languages/japanese-malay-dictionary-tranche-52.js — 50 entries;
  - data/languages/japanese-malay-dictionary-tranche-53.js — 50 entries;
  - data/languages/japanese-malay-dictionary-tranche-54.js — 9 entries.
- Each new record retains the Malay headword, source sense count and example count; definitions and examples are Japanese drafts, with the source headword retained in the Japanese example. All four files passed JavaScript syntax parsing. Added a focused regression that compares the 159 newly added records against the runtime Malay source and asserts complete 3,848/3,848 entry and 3,870/3,870 sense coverage.
- Registered tranches 51–54 in the content loader, runtime coverage audit and missing-entry reporter. Updated the U3.10 language-foundation workflow to syntax-check the new assets and run the aggregate tranche regression. Updated README, in-app release notes and PWA release-copy assertions to describe complete Japanese Dictionary coverage for English, Chinese and Malay.
- Exact-head runtime audit on feature head fbb9c56df7bda7879efb243bb1163b0c9b5987f0 passed: 101 source assets loaded; English 2,414/2,414 entries and 3,029/3,029 senses; Chinese 1,710/1,710 and 1,849/1,849; Malay 3,848/3,848 and 3,870/3,870; zero missing or partial entries/senses. The new 159-entry aggregate source-parity regression also passed. The overall language-foundation suite initially reported 452/454 passing because two legacy assertions still expected 3,689 Malay entries; those assertions were corrected to 3,848 in feature commit 35928d9c1e200589a1c4f0c9b4652f8faa8fc800. The PWA contract passed on run 50210913644, including focused contract tests, Chromium service-worker/offline fallback regression and Cloudflare Pages preview smoke test. The corrected U3.10 language-foundation rerun passed on feature head 35928d9c1e200589a1c4f0c9b4652f8faa8fc800 (run 50211216102): 454/454 tests passed. Its exact-head runtime audit loaded 101 source assets and confirmed Malay 3,848/3,848 entries and 3,870/3,870 senses, English 2,414/2,414 and 3,029/3,029, and Chinese 1,710/1,710 and 1,849/1,849; all three courses have zero missing and zero partial entries/senses. PWA contract run 50210913644 also passed, including real-browser offline fallback and preview smoke tests.
- PR #58 remains draft. No merge to main, Production deployment, Supabase migration, or Production/Staging data change occurred.