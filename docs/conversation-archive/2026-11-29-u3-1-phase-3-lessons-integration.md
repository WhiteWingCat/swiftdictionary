# SwiftDictionary Update 3.1 — Phase 3 Lessons Integration

Date: 2026-11-29
Status: Lessons integration implementation complete; content deferred to Phase 5.

## Branch and scope
- Feature branch: feature/update-3.1-phase-3-lessons
- Base main commit: a303ed30cce32f271e10369783caa45103e579ae
- Final Phase 3 branch head: 4710bbcf16033f61f8a1b13adb48b4d284bf7e3a
- Main, Live Supabase, staging Supabase and production deployment were not modified.

## Implementation
- Added a shared Lesson typing module with NFC/whitespace normalisation, Unicode default case-fold for English/Malay, case-sensitive Simplified Chinese, 128-code-point input bound and exact canonical/curated-alternative matching.
- Added typed-item validation for stable IDs, language, exactly one blank marker, expected/accepted answers, optional hint, provenance and approved review status.
- Enforced per-language readiness of at least 10 approved items across at least 3 Lesson units. Duplicate IDs fail readiness.
- Integrated a single accessible input and explicit Check answer button into Lesson practice. No Enter-key submit handling; Chinese IME candidate confirmation is not treated as submission.
- Added unlimited retries, first-try/retry aggregate counting, optional hint after first incorrect attempt and combined MC/typed completion progress.
- Extended existing aggregate RPC calls with combined question count and first-try count; no new database schema/RPC/allowance was introduced.
- Added typed answer display to completed Dashboard Lesson review.
- Raw input and normalized last-check state remain transient in memory and are cleared when leaving/closing Lesson or switching course. No answer text is persisted.
- Added responsive dark-panel styling, focus visibility, live feedback, reduced-motion support and Malay/Chinese control labels.

## Content gate
A read-only source audit of English, Chinese and all Malay permanent Lesson packages found zero typed-practice records. The UI remains intentionally hidden for all three languages until Phase 5 supplies the approved minimum per language. Existing MC packs and translations are unchanged.

## Tests
GitHub Actions run 46226716888 passed on final Phase 3 head:
- 8 dedicated Lesson typing tests passed.
- 108 full architecture/content regression tests passed.
- Runtime syntax, content export/validation and Cloudflare build-routing checks passed.

No real-browser/manual interaction test was performed; Phase 6 will cover browser/device/accessibility checks after content is ready.

## Next steps and restrictions
Phase 4 secure Quiz integration is next. Phase 5 authors typed content and activates only languages meeting the threshold. No staging DB, preview, Live migration, production deployment or main merge is authorised by this phase. No preview before Phase 5 completion and Phase 6 internal verification.
