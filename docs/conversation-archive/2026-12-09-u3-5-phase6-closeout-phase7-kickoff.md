# U3.5 Phase 6 closeout and Phase 7 kickoff

**Date:** 2026-12-09  
**Documentation branch:** `docs/master-development-record`  
**Application baseline:** `u3.5-phase6-linguistic-qa` at `e3a00cc69faca4b6d4819d6bc4b19d29ce7ddff9`  
**Phase 6 exact-head workflow:** [#48306346835](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48306346835) — PASSED

## Owner decision

The owner explicitly approves the proposed non-blocking disposition of the remaining Argos upstream corpus/embedded-component attribution uncertainty for this U3.5 release, subject to all of the following conditions:

1. SwiftDictionary must not redistribute Argos model binaries or upstream training datasets.
2. Available CC-BY-4.0 attribution information must be retained.
3. Machine-assisted content must be transparently identified.
4. The project must not claim independent linguistic certification or legal certification.
5. Any future redistribution of Argos models requires a separate licensing review.

This is an owner-approved release risk decision, not a factual finding that every upstream training corpus, model component or package licence has been independently verified. The Argos maintainer's statement about .argosmodel binary licensing (MIT/CC0) does not itself settle the distinct corpus/component attribution questions. The official package index lacks a per-package licence field; package-specific CC-BY-4.0 references and corpus provenance remain imperfect/incomplete. Preserve that distinction in future documentation.

## Phase 6 closeout

**Status: COMPLETE — 2026-12-09.**

The plan's Phase 6 exit gate explicitly permits either verified model/corpus licensing or an owner-approved non-blocking decision. The owner has now approved the latter with the restrictions above.

Existing automated evidence remains tied to the exact application commit:

- 102 Node tests passed.
- 37 Playwright Chromium browser tests passed.
- Dictionary, Lessons, Quiz, Flashcards and EducationTile content validators passed.
- Generated Malay runtime/source synchronization and JavaScript syntax checks passed.
- Duplicate, answer-key, support-language, pinyin, language-pair and Daily Learning persistence regressions passed.
- No unresolved high-severity structural/content defect was identified by the completed automated QA.

The machine-assisted Malay drafts remain clearly marked pending review. The 36 newly supplemented phrase examples remain excluded from Malay Sentence Recall until reviewed. Human/native linguistic accuracy review is **deferred until after the main website push**, as the owner previously directed; it is not being reported as complete.

## Phase 7 kickoff

**Status: IN PROGRESS — kickoff only; no Phase 7 exit gate is claimed.**

The next verification scope is:

- Actual rendered phone, tablet and desktop inspection of Dictionary, Lessons, Quiz, Flashcards and EducationTile, with screenshots and checks for clipping, overlap, overflow, stale UI and broken interactions.
- Keyboard navigation, focus visibility/management and accessible interaction checks for detail sections and pinyin-family navigation.
- Every supported course/translation pair, including same-language pairs, both-direction selector changes and return-to-previous-language refresh.
- Cold/warm mobile and desktop performance on constrained and normal profiles, including transfer size, request count, startup/navigation time, long tasks, layout shift, DOM growth and memory where tooling permits.
- Verification that Chinese content remains lazy/on-demand and Pinyin Family lookup does not force the full dictionary to download.
- Malaysia PDPA/international privacy, cross-border processing and content/licensing risk screening. This is a project risk screen, not legal advice or certification.
- Risk-based cross-feature regression, with each check explicitly marked Passed, Failed, Blocked, Not Applicable or Not Run and tied to the exact candidate commit.

The Phase 6 application candidate is the initial audit baseline, not a release candidate approved for deployment. Any changes discovered during Phase 7 must be implemented on a focused feature branch and revalidated at its exact head.

## Boundaries preserved

- No Supabase Staging or Production schema/data/RLS/RPC/configuration change, migration, import or content promotion.
- No merge to `main`, PR, Cloudflare Pages preview or Production deployment.
- Phase 8 Staging review and release authorization remain NOT STARTED and require separate explicit owner approval.
- Human/native linguistic review remains post-main.
