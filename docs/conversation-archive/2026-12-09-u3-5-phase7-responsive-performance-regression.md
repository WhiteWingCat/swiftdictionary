# U3.5 Phase 7 — responsive, accessibility, language-pair and performance regression results

**Date:** 2026-12-09  
**Verification branch:** `u3.5-phase7-accessibility-verify` (based on current `main`)  
**Latest passing run:** [GitHub Actions #48325799165](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48325799165)  
**Candidate-specific harness:** [PR #39](https://github.com/WhiteWingCat/swiftdictionary/pull/39), test-only, target `u3.5-phase6-linguistic-qa`

## Final main-based verification

Run #48325799165 passed **17/17 Chromium tests** and passed `node --check` for `lessons.js`, `flashcards.js` and the Phase 7 regression spec. Selected passing coverage:

- Lesson detail region's `aria-labelledby` target resolves to the generated visible lesson heading.
- Flashcards setup modal moves focus inside, traps Tab/Shift+Tab, closes on Escape and restores focus to its trigger.
- Custom language selectors and all nine en/zh/ms learning/support pairs, including English–English, Chinese–Chinese and Malay–Malay.
- Mobile Lessons help/activity controls, mobile shell, Dictionary detail navigation, Quiz difficulty navigation, banners and answer-card overflow.
- EducationTile document scrolling preserves viewport position when answers rerender.
- Feature-loading test confirms inactive feature scripts are not loaded on the cold Dictionary path and are loaded once on demand.
- Hanzi Writer remains unloaded on the cold Dictionary path and is requested after opening a Chinese word detail.
- Precomputed Dictionary search semantics and constrained mobile search latency.

## Responsive viewport measurements

Tested Dictionary, Lessons, Quiz and Games hub at three CSS viewport sizes. In all 12 page/viewport combinations, document and body scroll widths stayed below viewport width; no horizontal overflow was detected.

| Viewport | Document/body width | Result |
|---|---:|---|
| 360×800 phone | 350 px | PASS |
| 768×1024 tablet | 758 px | PASS |
| 1280×900 desktop | 1270 px | PASS |

These are headless Chromium viewport checks, not screenshots or tests on physical devices.

## Constrained Dictionary search timings

Measured at 412×823 with Chrome DevTools Protocol CPU throttling set to 4×. Timings are JavaScript input/render-handler durations measured by the existing browser test, after warm-up; they are not end-to-end network latency or page LCP.

| Course | p50 | p75 | Samples |
|---|---:|---:|---:|
| English | 0.8 ms | 1.6 ms | 96 |
| Chinese | 0.2 ms | 0.7 ms | 72 |
| Malay | 0.7 ms | 1.0 ms | 96 |

## Test-fixture corrections

- An initial accessibility run failed the lesson test because the mock sign-in helper did not wait for the required About acknowledgement and authenticated account hydration. The helper was corrected to await the mock acknowledgement and signed-in account state; both accessibility tests then passed.
- An initial broader run passed 16/17; the remaining existing Hanzi Writer test clicked the mobile-only filter opener without checking whether the selector was already visible, then did not wait for the Chinese content package. The test setup was corrected to use the visible selector when necessary and await the package. The next run passed 17/17.
- The candidate branch was inspected separately and already contains the same-language selector implementation/tests and both accessibility fixes. To avoid merging a main-based application branch over candidate-specific files, PR #39 adds only three new test/workflow files. Candidate-specific CI is the remaining verification step.

## What this does not establish

- No physical-device screenshots, screen-reader tests or axe/other dedicated automated accessibility-engine run.
- No full cold/warm page-load LCP/CLS/long-task/memory profile, full compressed transfer-byte accounting or real-world network benchmark.
- No runtime network/cookie/storage inspection against production configuration.
- No legal certification or conclusion that PDPA does or does not apply.

Phase 7 remains **IN PROGRESS**. Privacy/legal readiness remains blocked pending owner/legal review of operator identity/contact, Privacy Notice, DPO applicability, cross-border transfers, processor terms, retention/data portability and breach response. Exact candidate regression remains pending PR #39.

## Exact U3.5 candidate verification

- Candidate-only verification PR [#39](https://github.com/WhiteWingCat/swiftdictionary/pull/39) added two dedicated Phase 7 Playwright specs and a workflow; it was merged into `u3.5-phase6-linguistic-qa` as `ba77beb91101f0348398a74d3977679c8d638034`. Only new test/workflow files were added; no application files were changed.
- Exact candidate workflow [#48326285697](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48326285697) passed **21/21 Chromium tests** plus JavaScript syntax checks on the candidate PR merge ref.
- Additional U3.5 candidate-specific coverage passed: Chinese Dictionary Pinyin Family at narrow mobile width; Chinese Lesson title/topic/summary in Malaysian Malay; Chinese–Chinese Pinyin, Chinese–English translation, Chinese–Malay Pinyin and Chinese–Malay translation Quiz questions.
- Candidate 4× CPU / 412×823 Dictionary search p50/p75: English 0.7/1.2 ms; Chinese 1.0/1.4 ms; Malay 0.8/1.2 ms.
- The candidate branch now retains the test harness for repeatable Phase 7 regression. `main` remains unchanged.

Privacy/legal review remains the outstanding Phase 7 blocker. Physical-device screenshots, screen-reader testing, full page-load LCP/CLS/long-task/memory and compressed transfer-size measurements, production-config network/storage inspection and broader full-suite regression remain incomplete.