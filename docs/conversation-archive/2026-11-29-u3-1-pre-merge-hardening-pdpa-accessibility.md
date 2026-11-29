# SwiftDictionary U3.1 — Pre-merge hardening, privacy and accessibility review

**Date:** 29 November 2026  
**Implementation branch:** feature/update-3.1-phase-5-content  
**Latest implementation head:** dbb7edb7b90215742d0d7848b1ff6a1779cf4f6f  
**Documentation branch:** docs/master-development-record  
**Pull request:** #22, open and unmerged; review-only.  
**Production boundary:** No main changes, production Supabase migrations, production Edge Functions, production Cloudflare settings or production data changes were made.

## 1. Owner request and purpose

The owner asked to continue the remaining work before preparing Update 3.1 for merge. The work focused on pre-merge accessibility hardening, release documentation, Malaysia PDPA/privacy review, security verification and a clear list of remaining release blockers. This session did not merge the PR or perform production operations.

## 2. Feature-branch changes

- Changed Lesson typing question markup to use a labelled question group and a paragraph rather than placing the input inside a heading. The input now references its live feedback region with aria-describedby.
- Added tests for Lesson/Quiz input names, question grouping, live feedback, keyboard focus styles, reduced-motion support and absence of implicit form submission.
- Improved the What's New dialog so Tab/Shift+Tab stay inside the dialog and closing it restores focus to the invoking control.
- Updated README to identify Update 3.1 as a staging-only release candidate, not a production release.
- Prepared versioned What's New content for 3.1.0 and refreshed the release-notes manifest cache key.
- Kept the existing 3.0.1 release history in README; adjusted its test so the latest 3.1.0 What's New manifest does not erase historical release documentation.

Latest U3.1 regression on head dbb7edb passed:
- Lesson typing: 13/13.
- Quiz typing: 19/19.
- Architecture/content suite: 155/155.
- Cloudflare build-routing guard: passed.
- Latest Pages deployment: successful at https://06fa4180.swiftdictionary.pages.dev; stable branch preview https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev.

Cross-version latest-head checks:
- U2.9 English dictionary QA: passed.
- U2.6 ACL drift regression: passed.
- U2.7 Chinese dictionary filter checks: passed.
- U2.3 allowances/Dashboard: still in progress at last inspection.
- U2.5 Flashcards: queued/pending at last inspection.
- Broad Quiz DB/Auth/RPC/browser workflow: PostgreSQL foundation passed; authenticated Chromium Quiz runtime tests were in progress, followed by signed-out Flashcards, Lessons, Chinese Dictionary and local security advisor checks.
- A previous test-equivalent broad workflow passed PostgreSQL foundation, authenticated Quiz browser 26/26, signed-out Flashcards/Preferences 7/7, Lessons allowance/Daily Learning 2/2, Chinese dictionary/pinyin/category/course switching 6/6 and local Supabase security advisor.

Static checks do not replace owner testing on a real Chinese IME, mobile device or assistive technology.

## 3. U3.1 data minimisation and privacy update

Current implementation behaviour was checked against the staging migrations and app code:

- Lesson typed responses are evaluated in the browser; raw Lesson text is not sent to Supabase.
- Quiz typed responses are sent to an authenticated Supabase RPC for server-side grading. The database stores only a correctness flag and answered timestamp; it does not persist raw typed text, a raw-answer hash or accepted-answer list.
- The browser holds the submitted Quiz text temporarily in page memory so the immediate completed-Quiz review can compare the user's response with the expected answer. A page reload does not restore the raw text.
- Supabase transiently processes the Quiz response to grade it. Account-specific API/request logging behaviour remains unverified; do not claim that no provider can ever process or log request data.
- Existing multiple-choice Quiz selection IDs, question/session snapshots and other learning records remain stored as described in the privacy data map.

The bilingual Privacy Notice draft, Terms draft and retention schedule were updated to describe U3.1. They remain working drafts and must not be published before legal review.

## 4. Malaysia PDPA and governance work

- Updated the legal approval register and DPIA screening.
- Created docs/reference/FULL-DPIA-DRAFT-2026-11-29.md as a structured full DPIA working draft. It is not approved and is not a legal opinion.
- Updated the personal-data incident response playbook with the current DBN guidance and corrected circular reference: JPDP's official index identifies Circular No. 1/2025 as Data Breach Notification and Circular No. 2/2025 as DPO Appointment.
- Official guidance reviewed: Section 7 privacy notice guide, DPO appointment criteria, Section 129 cross-border transfer guideline, and DBN guideline. The Privacy Notice must be completed in Bahasa Malaysia and English if Act 709 applies. A TIA/due-diligence assessment is required for the actual cross-border arrangements; do not assume Tokyo/Singapore or global provider processing is automatically compliant.
- DPO screening remains unresolved because regular and systematic monitoring is a standalone criterion. Longitudinal adaptive weak-topic/weak-card recommendations require legal assessment even though analytics and advertising trackers are not intended.
- The 16+ audience and age gate remain unresolved. The design record explicitly says a self-declaration is not proof of age and does not replace parent/guardian consent where Regulation 3(3) applies to 16–17-year-olds. Do not implement or describe a gate as legally sufficient before counsel's advice.
- Public controller identity, monitored contact route, account-specific provider contracts/subprocessors, transfer safeguards, numeric retention periods, access/correction/portability request process, final legal pages and versioned acceptance flow remain open.
- Full DPIA remains recommended before broader public onboarding as a precaution.

## 5. Important account-deletion finding

A read-only Edge Function inventory found:
- Production Supabase project: zero deployed Edge Functions.
- Singapore staging project: delete-account Edge Function active at version 3.

The application source contains a Delete account control, but the required Edge Function is only deployed to staging. Production self-service account deletion is therefore not operational. The Privacy Notice and Terms drafts were corrected so they do not promise production account deletion. Production deployment requires separate explicit owner approval after staging cascade/session testing.

## 6. Supabase security review

Read-only metadata checks were performed; no user rows were read.

| Check | Production Tokyo | Staging Singapore |
|---|---:|---:|
| Public tables with RLS | 13/13 | 13/13 |
| Private tables directly SELECTable by anon/authenticated | 0/14 | 0/16 |
| Anon USAGE on private schema | No | No |
| Authenticated USAGE on private schema | Yes | Yes |
| Health advisor findings | 0 | 0 |
| Security advisor INFO notices | 10 | 12 |
| Security advisor WARN | Leaked-password protection disabled | Leaked-password protection disabled |

Authenticated USAGE on private is part of the current RPC wrapper design. The PostgREST/Data API exposed-schema setting was not independently verified; confirm that private is excluded before release. Staging's two answer-revealing QA helper RPCs are revoked from anon/authenticated. The leaked-password-protection warning was explicitly deferred by the owner and was not changed.

## 7. Outstanding release gates

1. Complete latest-head U2.3/U2.5 cross-version and broad Quiz DB/browser workflows; resolve any failures.
2. Owner manually tests the latest preview, especially Chinese IME candidate confirmation, complete multi-character/multi-word answers, saved-answer editing, Quiz submitted-vs-expected review, keyboard navigation and assistive technology.
3. Owner verifies PostgREST exposed schemas in Supabase Dashboard and confirms private is excluded.
4. Malaysian counsel reviews Act 709 scope, processing bases, Regulation 3(3), DPO, controller registration, cross-border transfers and Terms enforceability.
5. Approve controller identity/contact route and externally test the mailbox; approve retention, complete/review the full DPIA and rehearse the incident playbook.
6. Separately approve, deploy and test production account deletion.
7. Finalise/publish bilingual Privacy Notice and Terms only after legal review; implement versioned acceptance and any age/consent flow after counsel approves the design.
8. Obtain explicit owner approval before merging PR #22. Production Supabase migration and publication remain separate, separately approved steps.

## 8. Recovery point

- Implementation branch: feature/update-3.1-phase-5-content.
- Latest implementation head: dbb7edb7b90215742d0d7848b1ff6a1779cf4f6f.
- PR #22: open, review-only and unmerged.
- Latest preview: https://06fa4180.swiftdictionary.pages.dev.
- Stable branch preview: https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev.
- Production remains unchanged.
