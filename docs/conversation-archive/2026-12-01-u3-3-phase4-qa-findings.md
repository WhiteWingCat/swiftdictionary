# SwiftDictionary U3.3 — Phase 4 QA findings

**Date:** 2026-12-01  
**Feature branch:** `u3.3-phase-4-content-pipeline`  
**Feature head:** `eabf2602415a9e2ddf12fa51673e49814467bd90`  
**Staging Supabase:** `ivatvkfrtifgfheeaelj`  
**Pages preview:** https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev  
**PR:** #29 (draft; not merged)

## Confirmed defect

The private implementation `private.get_my_active_educationtile_game_impl()` returns the open tile's nested question with question type, prompts, hints, answer language and options, but omits `question_id`, `explanation_learning` and `explanation_translation`.

The Games client restores that nested object in `enterActiveSession()`. The preview UI then reads `q.question_id` to render the per-question feedback reference. If the user refreshes while a pending-review preview question is open, the question can resume but its ID is missing/undefined. After answering the resumed question, its explanation is also unavailable to the feedback panel.

**Required fix:** extend the active-session restore payload with the question ID and both explanation fields; add a regression test for refresh/resume in preview mode and assert that the preview ID and explanation remain available after answer submission. Keep answer keys private; do not add correct answers to the active-session payload.

## Checks passed

- Staging question bank: 720 rows; all `status='preview'` and `review_status='pending'`; zero approved.
- Six language pairs; each has 30 Q, 30 T, 30 L and 30 B; each type has 10 per difficulty.
- No duplicate question IDs or duplicate learning prompts within a pair/type.
- All prompts, explanations, topic IDs/labels, translations and answer-language codes populated.
- Q questions: four unique options, unique option IDs, correct option ID resolves to one option, option translations populated.
- T questions have boolean answer values; L/B questions have non-empty accepted answers and required blank markers.
- Provenance: 576 EducationTile-original, 36 Lesson reuse and 108 Quiz reuse; reused rows retain source revisions.
- Public EducationTile RPCs deny anon execution and allow authenticated execution. Private implementation functions use SECURITY DEFINER with empty search_path.
- GitHub Actions run 46656722173 passed. The 19 Games runtime contract tests, Pages routing/artifact checks, Games hub browser smoke, U3.2 lifecycle regression and 41 Flashcards browser tests passed.

## QA limitations

The Games browser smoke is hub-focused and CI runs a local mocked app/backend. It does not prove live authenticated EducationTile gameplay against the deployed staging Pages preview. Direct browser access to the deployed preview was unavailable during this session. Therefore OAuth, live RPC gameplay, actual win/loss and allowance settlement, mobile visual rendering and assistive-technology behaviour remain unverified by this pass and require owner staging review / a live authenticated browser test.

## Safety and state

No staging question rows were modified. No questions were approved. No production database, `main`, production Pages deployment or Cloudflare project settings were changed. PR #29 remains draft. Apply the fix on the existing feature branch and staging project only; do not merge or deploy to production without explicit owner approval.
