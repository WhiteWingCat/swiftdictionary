# U3.3 — EducationTile question-bank volume and originality decision

**Date:** 2026-12-01  
**Status:** Owner-approved content requirements; planning only.

## Owner decision

The owner wants EducationTile to feel like a distinct game and avoid players noticing the same questions being recycled across Lessons, Quiz and Games. The preferred mix is **80% newly created EducationTile questions and 20% reused questions** sourced from existing Lessons and Quiz content.

## Minimum question inventory

- Q (Multiple Choice), T (True/False), L (Missing Letter) and B (Sentence Blank) must each have at least **30 eligible questions for every existing course**.
- Apply the minimum independently per course, not as one pooled multilingual total. Current existing courses are English, Simplified Chinese and Malay.
- This means at least 120 Q/T/L/B questions per course and at least 360 across the three currently existing courses.
- R remains a random resolver into Q/T/L/B and does not require a separate fifth content bank.
- 30 is a minimum readiness threshold, not a desired maximum; larger pools are preferable.

## Original/reused mix

- Target 80% newly created specifically for EducationTile and 20% reused from Lessons/Quiz.
- Treat the ratio as an overall eligible/served inventory and representative selection target, not a rigid exact split inside every short game session.
- Newly created items must be genuinely original, not copied or lightly paraphrased from existing feature questions.
- Reused questions should be deliberately selected and tracked by stable source identity. Rotate exposure and prioritize unused/least-recently-served items to reduce repetition across features and sessions.
- Maintain no-repeat within a game across Q/T/L/B and R-resolved questions. A question is considered used as soon as presented, regardless of answer outcome.
- New questions should be produced through a controlled generation and review workflow and stored as versioned content. Do not generate unconstrained questions live when a tile is opened.
- Validate language quality, question clarity, difficulty, deterministic answer keys, acceptable answer variants, and distractor correctness before a question becomes playable.
- If pool depth is insufficient, do not fill it with duplicates, weak paraphrases or unreviewed content. Report the gap and defer readiness for the affected course/type/difficulty.

## Readiness and implementation implications

- A course is not ready until each Q/T/L/B type has at least 30 reviewed eligible questions.
- Track original/reused counts by course, type and difficulty; demonstrate the 80/20 target across the overall inventory/serving sample.
- Architecture work must design stable question IDs, provenance, per-session exclusion, cross-feature exposure/rotation policy, review tooling, content QA automation and storage strategy.
- This decision supplements the existing U3.3 plan and does not change game mechanics, shared allowance rules or the responsive layout.

## Documentation

The complete consolidated requirement is in `docs/UPDATE-3.3-EDUCATIONTILE-PLAN.md`, Section 14. No application code, database, production data, main branch or deployment was changed.
