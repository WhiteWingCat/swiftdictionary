# SwiftDictionary U3.4 — Phase 6 QA continuation and test-harness correction

**Date:** 2026-12-08  
**Application branch:** `u3.4-development`  
**Documentation branch:** `docs/master-development-record`  
**Production main:** `87a8b864350001a6a5ecad364b4f9e715fc3a402` (unchanged)

## Owner request

The owner asked to finish the remaining U3.4 Phase 6 issues. Phase 6 remains a targeted Games consistency, accessibility, mobile visual QA and performance-readiness phase. It must not be marked complete until the actual responsive screenshot review and like-for-like desktop/mobile performance comparison are accepted.

## Required rules and source records reviewed

Read MDR Section 2 in full before implementation, followed by:
- `docs/development-plans/U3.4-development-plan.md`
- `docs/development-plans/U3.4-phase-0-feasibility-report.md`
- `docs/conversation-archive/2026-12-07-u3-4-phase5-closeout-and-phase6-mobile-performance.md`
- `docs/conversation-archive/INDEX.md`

The owner-approved U3.4 cumulative branch exception remains in force. No new phase branch was created. No Production merge/deployment, Supabase migration/schema/data/RLS/RPC/configuration operation or staging data operation was performed.

## Verified starting state

- Phase 5 remains COMPLETE; OWNER ACCEPTED.
- Phase 6 remains IN PROGRESS.
- The initial Phase 6 focused Games run completed on commit `5cc7599f10dadddfda17230e17bcc6876e4d2313`:
  - EducationTile/Games hub: **13/13 Passed**.
  - Flashcards timing/transition/mobile: **5/5 Passed**.
  - The 5-second answer-feedback interval and separate 2-second transition contract were retained.
- The same run's responsive suite failed one assertion because the test expected the What's New dialog to be visible after deliberately clicking the brand. A persistent startup MutationObserver in the test fixture immediately dismissed the dialog after the click. This was a test-harness defect, not evidence of an application regression.
- That run's performance sample compared an uncompressed local candidate server against Cloudflare-hosted Production. The result is explicitly **Not Accepted / Not Comparable** and must not be used to claim a regression or improvement.
- Earlier responsive geometry checks on commit `fa6475eb6526694dd4581bc597b196990821bd11` passed at 320/360/375/390/430/768/1024/1440 CSS-pixel widths, but the screenshots included a visible mock-testing overlay and are not complete visual sign-off.

## QA harness corrections committed

1. Commit `9d2d1716714c66e07e58a38e27529e0917e2ba96` updates `tests/browser/u3-4-phase6-live.spec.js`:
   - Startup auto-dismiss is explicitly limited to first-run overlays during page preparation.
   - The test disables that startup-only behavior after the brand/release-notes initialization completes, so subsequent intentional brand clicks can open What's New.
   - Performance sampling expands to three cold and three warm trials per desktop/mobile profile and records medians for transfer bytes, request counts, startup milestones, LCP, CLS, long tasks and DOM nodes.
   - The performance report documents the synthetic lab and browser-cache limitations.
2. Commit `d64a0b23920a4f19db7509476a7d413c7e28ca9c` changes the Phase 6 workflow to serve the candidate locally and prepare a local baseline checkout.
3. Commit `24f4ab2479f8692e08c4c8df22a08a9306a76042` explicitly fetches the exact Phase 0 Production baseline commit before creating its detached worktree. This avoids relying on the shallow checkout containing an unrelated historical commit.
4. The new performance test requires both candidate and baseline to use loopback hosting. Both use the same Python HTTP server implementation, Chromium, viewport profiles and CPU/network throttling. Baseline is the exact Phase 0 Production source commit `87a8b864350001a6a5ecad364b4f9e715fc3a402`; candidate is the exact U3.4 commit under test. This removes the prior local-versus-Cloudflare hosting mismatch.

## Latest verification checkpoint

Workflow [#47956795594](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47956795594) (run 58) was observed **in progress** on commit `24f4ab2479f8692e08c4c8df22a08a9306a76042` at the time of this archive update.

The run contains:
- focused EducationTile/Games hub and Flashcards timing regressions;
- the rendered responsive audit, shared-shell/dialog checks and screenshots;
- like-for-like desktop/mobile cold/warm measurements against the local Phase 0 source checkout.

No result from this in-progress workflow is claimed as passed. Inspect its final job conclusions, logs, screenshots and JSON report before closing Phase 6. If it exposes an application defect, reconstruct the specific defective component and preserve its behaviour; if it exposes a test defect, correct the harness and rerun only the justified focused workflow.

## Remaining Phase 6 acceptance gates

| Gate | Status at archive time |
|---|---|
| EducationTile/Games regression | Passed 13/13 on commit 5cc7599 |
| Flashcards timing/transition/mobile regression | Passed 5/5 on commit 5cc7599 |
| Startup What's New dialog regression | Corrected in test harness; fresh run pending |
| Responsive/mobile/tablet screenshot audit | In progress; inspect artifact from run 58 |
| Shared account/selector/About/What's New/loading/notification checks | In progress; inspect artifact and final run |
| Dashboard lazy-loading assertions | In progress; verify no Dashboard assets in initial Dictionary path |
| Comparable performance medians | In progress; inspect report and compare all profiles |
| Production/main merge or deployment | Not authorized; not performed |
| Supabase/Staging/Production changes | Not authorized; not performed |

The screenshot audit must cover the approved 320, 360, 375, 390, 430, 768, 1024 and 1440 widths, and visually inspect the actual screenshots rather than relying on geometry assertions alone. Review mobile orientation where practical. Verify no overlap, clipping, horizontal overflow, old Quiz UI, or inaccessible scroll/focus states.

The performance gate must compare candidate and Phase 0 source under identical local serving conditions. Review cold and warm mobile/desktop medians, compressed/encoded transfer, request count, startup/load milestones, LCP, CLS, long tasks, DOM nodes and heap where available. These are synthetic browser-lab results, not a guarantee of real-user performance. Any worse metric must be quantified and explained; no performance improvement may be inferred from source size alone.

## Recovery point

- Application branch: `u3.4-development`
- Latest QA commit: `24f4ab2479f8692e08c4c8df22a08a9306a76042`
- Current workflow: [#47956795594](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47956795594)
- Candidate preview: https://u3-4-development.swiftdictionary.pages.dev
- Phase 0 comparison source: `87a8b864350001a6a5ecad364b4f9e715fc3a402`
- Production main remains unchanged.

**Phase 6 is not closed.** Update this record and MDR only after the current workflow is complete and its artifacts have been inspected.
