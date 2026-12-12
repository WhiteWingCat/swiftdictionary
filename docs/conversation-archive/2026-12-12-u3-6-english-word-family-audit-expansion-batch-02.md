# 2026-12-12 — U3.6 English word-family audit and expansion batch 02

## Owner direction

The owner requested continued expansion of English word families and specifically identified that existing dictionary words with valid family relationships were not consistently categorised. The work therefore covered both new family groups and a full-catalogue audit for missing members.

## Application branch and scope

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Exact application head: `121a480ea6b73dd9be9546e55edf4c3e198de3da`.
- Searchable English dictionary remains **2,414 unique headwords**; this batch does not add or duplicate dictionary headwords.
- Word Family catalogue now contains **162 curated families / 480 distinct member words**.

## Audit and implementation

- Audited the canonical 810-word English base package, 506-word legacy expansion and all 17 U3.6 English dictionary tranches (2,414 unique searchable headwords).
- Compared existing family membership against valid prefix, suffix and derivational relationships. Candidate matches were manually filtered; superficial spelling matches and false segmentations were not accepted as families.
- Added **53 new curated families** and extended **14 existing families** with already-searchable dictionary entries.
- Newly covered groups include believe/believable, collaborate/collaboration, hesitate/hesitation, improve/improvement, motivate/motivation, prevent/preventive, require/requirement, resent/resentful, weak/weakness, wonder/wonderful, teach/teacher, manage/manager, play/player, visit/visitor, work/worker, pay/payment, integrate/integration, regulate/regulation, ecology/ecological, hierarchy/hierarchical, acknowledge/acknowledgement, demonstrate/demonstration, evaluate/evaluation, confidence/confident, curious/curiosity, choose/choice, express/expression, solve/solution, come/outcome and empathy/empathetic.
- Existing families were extended where the dictionary already held missing members, including achievable, independent, interdependent, reliability, accuracy, efficiency, understanding, misunderstanding, familiarity, effect, friend, respectful, place, act, reaction, interaction, product, reproduction and think.
- Removed duplicate family categories for perform/performance, inform/information, productive/productivity and active; consolidated their related members into the canonical groups. Removed the incorrectly grouped construction set (construct, contract, destruction, instruction and instructor) because those words do not form one valid family.
- Updated the English Dictionary detail asset cache to `wf20`.
- Strengthened `tests/english-dictionary-detail.test.mjs` to require at least 162 families and 470 distinct member words, verify newly discovered relationships, confirm every member resolves to a searchable dictionary entry or a complete family detail record, and reject duplicate members across different families.

## Validation

- Focused U3.6 Games content tests: **passed** on the exact final head.
- English Dictionary content/translation validators and focused Node tests: **passed** on the exact final head.
- English Dictionary Chromium browser regression: **passed** on the exact final head.
- Exact-head workflows:
  - Games content validation [#48940484434](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48940484434) — Flashcards Chromium regression in exact-head workflow [#48940487875](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48940487875) was still running at archive creation; do not report it as passed until completed.
  - Dictionary/Lessons/Daily Learning validation [#48940484403](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48940484403) — passed, including Chromium Dictionary regression.

## Release and data boundaries

- No Supabase Staging or Production database writes, migrations or queries.
- No PR, main merge, Production deployment or new Pages deployment.
- No dictionary headword count change.
- New family members reuse existing searchable headwords; no new family-only definition records were introduced.
- Keep the branch available for continued English family and vocabulary expansion.
