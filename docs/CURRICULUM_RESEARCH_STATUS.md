# ChMany curriculum research status

> **Snapshot notice (2026-11-09):** The baseline statements below predate Wave 1B. The repository now has separate HSK 3.0 Level 1/2 preview courses and separate TOCFL Level 1/2 courses, but only 15 lessons across the six-course catalog. All remain unpublished; see the [Wave 1B source and license report](WAVE_1B_SOURCE_LICENSE_REPORT.md) for corrected TOCFL/NAER provenance and current rollout status.

**As of:** 2026-11-09
**Scope note:** this file records code and local seed state only. It does not claim a live production or Supabase audit.

## Current state

- The app has a local seed curriculum, not a verified production content inventory. The repository initializes courses, units, lessons, vocabulary, grammar, questions, source records, and generated drafts from TypeScript arrays.
- The older TypeScript seed inventory contains 12 courses, 34 lessons, 42 vocabulary items, 21 grammar topics, and 32 questions. Separately, canonical Wave 1 JSON now includes six unpublished previews (CEFR A1/A2, HSK 3.0 Levels 1/2, and TOCFL Levels 1/2), with 15 lessons total. These JSON-backed previews are local/in-memory and are not verified database content.
- One HSK 3.0 draft had a non-verifiable deep-link and self-reported quality scores. It is now rejected; the discovery is flagged, reuse is disabled, and scores are reset to unverified.
- LMS publication now checks that content passed validation, has an authorized human approval, and maps to an exact existing framework/level/course. Admin review and publication endpoints require a content editor or administrator role.
- The existing publication path accepts only explicit aliases for the legacy combined TOCFL Band A seed; empty or partial labels cannot match. The Wave 1 JSON keeps TOCFL Levels 1 and 2 as separate previews. Review actions require `awaiting_approval`, and already-published content cannot be published again.
- Existing local curriculum content is not synchronized to Supabase by the inspected course/vocabulary/grammar/question read paths. Progress and exam persistence are separate. No database content import was performed in this change.

## Not verified

- Live Supabase contents, migration application state, and RLS behavior.
- Full rendering and interaction coverage across all 15 new lessons; a local browser check confirmed the A1 room lesson. No new learner content has been published.
- Human linguistic review, legal review, or native-speaker audio licensing.
- Browser workflows for every course and skill.
- Full Wave 1 content completion: all six previews remain far below their lesson targets, even though HSK 3.0 Level 1/2 previews now exist.

## Three-wave scope

1. **Foundation:** German A1–A2, HSK 3.0 Levels 1–2, TOCFL Level 1.
2. **Library expansion:** German B1–B2, HSK 3.0 Levels 3–4, TOCFL Levels 2–4.
3. **Advanced:** German C1–C2, HSK 3.0 Levels 5–9, TOCFL Levels 5–6.

Each wave remains in editorial review until content has verified framework mapping, rights status, complete learning objectives, usable practice with answer explanations, and a real learner workflow. Details are in [CURRICULUM_MASTER_PLAN.md](CURRICULUM_MASTER_PLAN.md).
