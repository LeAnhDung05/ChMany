# Database change report

> **Historical snapshot notice (2026-11-09):** This report's 12-lesson seed counts describe the earlier preview. The latest local seed has 15 lessons; the Wave 1B report records exact counts and the current REST read failures. No Supabase write or migration is claimed.

**Latest status (2026-11-09):** An additive curriculum catalog migration and generated seed are in the working tree, but neither has been applied. The frontend currently reads the Wave 1 pilot from canonical JSON through the local in-memory repository. No new Supabase content rows or production changes were made.

**Date:** 2026-11-09

## Changes in this work

- Tightened the in-process LMS publication path so only approved, validated content with a reviewer can publish.
- Added exact framework/level/course matching before publication. If no matching level/course/unit exists, publication fails before vocabulary, grammar, question, or lesson records are changed.
- Restricted the current combined TOCFL Band A match to exact normalized aliases, rejected empty/malformed labels, and blocked duplicate publication and review-state changes after publication.
- Changed HSK 3.0 Level 1/2 requirements in the local curriculum matrix to separate entries and removed unsupported aggregate counts.
- Made numeric vocabulary/grammar/hour targets optional in the TypeScript requirement contract so unknown values are not encoded as authoritative zeroes.
- The six focused publication-safety tests pass; full project tests, typecheck, lint, and production build also pass. Lint/build report pre-existing repository warnings.
- No Supabase migration was applied and no database rows were written.

## Existing schema gap

The existing `vocabulary_items`, `grammar_topics`, and `question_bank` tables store `language_code` and `level_code`, but do not store the curriculum framework. The current `proficiency_levels` table has `framework_id`; that relation is not present on these content records. `supabase/migrations/010_wave1_curriculum_catalog.sql` now proposes framework fields, source/review metadata, content links, indexes, and RLS policies. It has not been applied or tested against a live project. Its conservative `CASE` mapping leaves ambiguous Chinese levels without a guessed framework; confirm every backfill against actual staging rows before applying.

The SQL schema for curriculum requirements currently uses `NOT NULL DEFAULT 0` for target counts. If those rows are persisted, a future migration should distinguish “unknown” (`NULL`) from an intentional zero and backfill verified targets only.

## Database status

The generated seed contains 6 courses, 12 units, 12 lessons, 61 vocabulary records, 12 grammar records, 42 questions, 126 lesson blocks, 115 association rows, and four new Chinese proficiency-level records. These are SQL source counts only. Supabase migration state, live row counts, read/write access, RLS behavior, and production data remain unverified; anonymous reads previously returned authorization errors, and no privileged migration credential was used. The frontend still has no Supabase curriculum read integration, so local route success does not demonstrate database-backed delivery.

All 271 new course/content records are explicitly inserted unpublished with `needs_human_review`. Existing database rows were not modified because the migration was not run. Database persistence for learner progress, SRS reviews, and GameZone results was not verified; those preview paths continue to use the existing local/in-memory repository behavior.

## Local source and learner integration

`content/wave-1/curriculum.json` is the single authored curriculum source. The Zod-validated TypeScript loader turns it into the repository objects used by course detail, lesson blocks, vocabulary, grammar, practice questions, and the GameZone question service. The seed generator derives SQL from that JSON, avoiding a second hand-edited course catalog. Course, module, lesson, vocabulary, and grammar data remain local until an approved staging import and database-backed read path are implemented.
