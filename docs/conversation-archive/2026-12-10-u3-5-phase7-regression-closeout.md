# U3.5 Phase 7 — regression closeout and deferred privacy/legal readiness

**Date:** 2026-12-10  
**Scope:** exact-candidate risk-based browser regression, accessibility audit, responsive/lazy-loading checks, full-suite failure triage, and owner-directed privacy/legal placeholder disposition.

## Owner direction

The owner requested completion of regression and closure of Phase 7. The owner also directed that privacy/legal readiness must not block Phase 7: use an explicit placeholder for the unknown public operator name and contact email where possible; otherwise defer publication/readiness and continue. The public operator name and contact email will be supplied later.

This is a phase-gate deferral, not a legal approval, compliance finding, or permission to publish incomplete legal text.

## Candidate and branch state

- Consolidated application candidate remains `u3.5-phase6-linguistic-qa`; the candidate branch includes the Phase 2–6 deliverables and the Phase 7 accessibility/language fixes.
- PR [#38](https://github.com/WhiteWingCat/swiftdictionary/pull/38) restored Malay–Malay selector support and the Chinese Lessons legacy-catalogue fallback, and added focused regressions; it was merged into the candidate.
- PR [#39](https://github.com/WhiteWingCat/swiftdictionary/pull/39) added the candidate-specific regression harness; it was merged into the candidate.
- PR [#41](https://github.com/WhiteWingCat/swiftdictionary/pull/41) added axe-core coverage and corrected two accessible control names; it was merged into the candidate.
- PR [#40] (the full historical browser-suite workflow) remains unmerged. Its failed run is recorded below and is not treated as a passing gate.
- The candidate is two commits behind current `main`, but the two intervening main commits only remove accidentally published internal archive files. They do not change application runtime files. The candidate remains isolated from `main`; no main merge or release action occurred.

## Regression evidence

### Passed

1. Candidate-specific Phase 7 workflow [#48326285697](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48326285697): completed successfully. The candidate browser regression suite passed **21/21 Chromium tests**, including the lesson-detail accessible-name relationship, Flashcards modal keyboard lifecycle, all nine en/zh/ms course/translation pairs, phone/tablet/desktop overflow, mobile Lessons/Quiz/Dictionary, EducationTile viewport preservation, lazy feature loading, constrained search timings, Chinese Pinyin Family, Chinese Lessons Malay and Chinese–Malay Quiz coverage. JavaScript syntax checks also passed.
2. Main-based accessibility verification [#48325799165](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48325799165): completed successfully with **17/17 Chromium tests**, including accessibility, all nine language pairs, responsive layouts, EducationTile scroll preservation, lazy loading and constrained search latency.
3. PR #41 reports its exact branch-head accessibility workflow passed the keyboard regressions, axe-core audit and **25 focused language-pair/responsive/lazy-loading tests**. Axe reported **no critical or serious violations** across Dictionary, Lessons, Quiz, Games hub and the Flashcards setup modal. Moderate landmark/heading warnings remain documented; no claim of zero axe findings is made.
4. Candidate responsive checks at 360×800, 768×1024 and 1280×900 found no horizontal overflow in Dictionary, Lessons, Quiz or Games hub.
5. Lazy feature/content loading checks passed. The source-level privacy/dependency comparison found no new external host/URL, common analytics SDK marker, `sendBeacon` or WebSocket compared with `main`.
6. Constrained 4× CPU Dictionary search timings at 412×823 on the candidate were English p50/p75 0.7/1.2 ms, Chinese 1.0/1.4 ms and Malay 0.8/1.2 ms. These are test-handler timings only, not full-page performance or real-user metrics.

### Full historical suite — failed, triaged, not used as the Phase 7 acceptance suite

The experimental full-suite run [#48327776566](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48327776566) completed with **204 passed, 20 failed and 28 skipped**. The failures were inspected. They cluster in older release-specific fixtures/assertions that no longer match the consolidated application: assumptions that Malay translation must be disabled, a hard-coded 17-lesson coverage count where the candidate exposes 19 legacy coverage rows, old Dashboard/active-language selectors and fixtures, an obsolete Quiz refresh control, historical visual assertions, and a timeout in a legacy filter-panel test. The run also surfaced older environment/mock timing assumptions.

These failures are not silently counted as passed, and no claim is made that the entire historical browser suite is green. Under MDR Section 2 rules 15–16, historical suites are not routine acceptance criteria when their assertions are unrelated or stale; regression is selected by changed dependency surface. The current Phase 7 candidate-specific, language-pair, responsive, lazy-loading and accessibility suites are the acceptance evidence. PR #40's full-suite workflow is not merged and is not required for ongoing CI.

## Privacy/legal placeholder and publication boundary

- The existing internal `docs/legal/PRIVACY-NOTICE-DRAFT.md` remains **INTERNAL DRAFT — NOT FOR PUBLICATION**.
- Its operator and contact fields are explicitly marked `[PUBLIC OPERATOR NAME — TO BE PROVIDED BY OWNER]` and `[PUBLIC CONTACT EMAIL — TO BE PROVIDED BY OWNER]`. The draft is not linked from the live website and is not an effective notice.
- The Terms page remains a publication placeholder. No legal identity, email address, legal basis, retention period, processor contract, cross-border transfer basis or DPO conclusion has been invented.
- Per the owner's 2026-12-10 direction, privacy/legal publication readiness is **DEFERRED / NOT A PHASE 7 BLOCKER**. It remains a pre-publication and Phase 8 owner/legal review item. This does not mean the service is PDPA-compliant or legally cleared.

## Explicitly not run / deferred

- Physical-device screenshots and hands-on visual inspection on actual phone/tablet hardware: **NOT RUN**. The available evidence is Chromium viewport regression, not physical-device certification.
- Real assistive-technology/screen-reader testing: **NOT RUN**. Keyboard focus lifecycle and axe-core checks passed within their stated scope.
- Full cold/warm mobile and desktop LCP/CLS/long-task/DOM/heap/transfer-byte measurements: **NOT RUN**. Only the constrained search handler timings above are available.
- Runtime network, cookie/storage and provider-log capture under production configuration: **NOT RUN**. Static source scan is not runtime privacy evidence.
- Live Supabase, Staging database, Production database, migration/import, Cloudflare preview, main merge and Production deployment: **NOT RUN / NOT AUTHORIZED**.

## Phase 7 disposition

**Phase 7: COMPLETE — risk-based candidate regression passed, with the above manual and legal items explicitly deferred.** The accessibility defects found in the initial audit are fixed and browser-verified. No release-blocking defect was identified in the executed candidate regression scope. The 20 failures from the optional historical full-suite run remain visible as failed legacy assertions and are not represented as a green full-suite result.

**Phase 8: NOT STARTED.** It still requires a separately authorized consolidated Cloudflare Pages preview, owner review of the exact candidate, any approved isolated staging work, and explicit release authorization. No Production action is implied by Phase 7 closure.

## Recovery point

- Application candidate: `u3.5-phase6-linguistic-qa`.
- Documentation branch: `docs/master-development-record`.
- Phase 7 candidate regression: [workflow #48326285697](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48326285697).
- Main-based accessibility/responsive verification: [workflow #48325799165](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48325799165).
- Full historical suite failure: [workflow #48327776566](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48327776566).
