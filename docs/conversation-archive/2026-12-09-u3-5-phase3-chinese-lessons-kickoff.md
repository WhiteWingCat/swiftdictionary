# 2026-12-09 — U3.5 Phase 3 Chinese Lessons capacity and curriculum kickoff

## Owner direction

- Owner asked whether Chinese permanent Lessons can reach at least 40+ entries, comparable to Malay, and explicitly initiated Phase 3.
- Adopt the verified Malay permanent lesson count as the target: **72 permanent Chinese lessons**. This meets and exceeds the requested 40+ capacity and keeps the language libraries comparable.

## Baseline audit

- Read the current U3.5 plan, MDR Section 2 standing rules, Phase 2 final archive and archive index.
- Current `main` Chinese source `data/chinese-lessons.js` contains **17 permanent lessons**: Beginner 7, Intermediate 5, Advanced 5. The existing Chinese lesson suite contains 112 practice questions.
- Malay permanent content consists of the base `data/malay-lessons.js` plus expansion assets 02–08. Each asset contributes nine lessons (three per difficulty), for **72 total**: 24 Beginner, 24 Intermediate and 24 Advanced.
- Chinese therefore needs **55 new lessons** to reach 72.

## Approved curriculum target

Final Chinese distribution:

| Difficulty | Existing | Add | Final |
|---|---:|---:|---:|
| Beginner | 7 | 17 | 24 |
| Intermediate | 5 | 19 | 24 |
| Advanced | 5 | 19 | 24 |
| **Total** | **17** | **55** | **72** |

Curriculum coverage should be progressive and practical:
- Beginner: pronunciation and character literacy, greetings, personal information, numbers/time, daily routines, food, shopping, transport, family, health, study and basic sentence patterns.
- Intermediate: measure words, aspect and particles, complements, direction/result, comparisons, clauses, sentence order, contextual vocabulary, short reading and narration.
- Advanced: register and nuance, cohesion, argument and evidence, source/media literacy, idioms in context, editing, formal correspondence and practical writing.

## Content and technical requirements

- Preserve the current Chinese lesson object contract and difficulty arrays.
- Every Chinese text block must carry accurate tone-marked Hanyu Pinyin aligned with the exact Chinese wording and English support. Do not rely on character-by-character pinyin substitution for connected speech or polyphonic readings.
- Each lesson should include original Chinese explanations, points, examples, common mistakes, a useful breakdown and several practice questions with four plausible options and verified answer indices, following the existing lesson schema.
- Add Malaysian Malay support translations for all new Chinese lesson IDs through the existing translation contract. Preserve Chinese–Chinese and Chinese–English support and immediate selector refresh.
- Integrate Dictionary vocabulary only when it naturally supports the lesson objective. Do not force the entire Dictionary catalogue into Lessons.
- Keep permanent Lessons distinct from Daily Learning. Preserve existing lesson IDs, progress, resume state, allowance accounting, saved words and account isolation. No migration is presumed.
- Keep lesson data lazy-loaded with the existing Chinese Lessons package; do not increase the initial HTML shell.
- Automated validation is not independent native-speaker certification. The owner previously approved AI-assisted content for live community review; retain provenance and do not claim human review.

## Branch and release safety

- Created `u3.5-phase3-chinese-lessons` from current `main`.
- Documentation remains on `docs/master-development-record`.
- No application content changes had been committed at this kickoff checkpoint.
- No Supabase migration/schema/RLS/RPC/configuration or data write, Staging preview/data change, main merge or Production deployment.
- Do not provide a Staging preview until the owner requests it and later U3.5 release gates permit it.
- Static educational content adds no new personal-data processing or payment functionality. Continue the Malaysia PDPA and general legal-risk screen if the scope changes; this is not legal advice or compliance certification.

## Next work

1. Inspect the existing lesson renderer, Malay support-language resolver, content-loader and focused Chinese Lessons validators/browser tests.
2. Build the 55 lessons in coherent, reviewable curriculum tranches while preserving the 72-lesson final distribution.
3. Add structural/pinyin/practice/translation checks and verify language switching, same-language pairs, progress persistence and responsive rendering.
4. Complete Phase 3 exit evidence before Phase 4. Human linguistic review, wider cross-feature QA and Staging/release approval remain later phases.

## Recovery point

- Repository: `WhiteWingCat/swiftdictionary`
- Application branch: `u3.5-phase3-chinese-lessons`
- Documentation branch: `docs/master-development-record`
- Current Chinese baseline: 17 permanent lessons / 112 practice questions.
- Target: 72 permanent lessons (28 / 23 / 21).
- Phase 3 status: initiated; curriculum capacity approved; implementation not yet committed at this kickoff checkpoint.
