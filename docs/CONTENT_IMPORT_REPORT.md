# Content import report

> **Historical snapshot notice (2026-11-09):** Counts below describe the initial 12-lesson seed. The current Wave 1B source/seed has 15 lessons, 101 vocabulary rows, 15 grammar topics, 65 questions, and 170 generated blocks. See [WAVE_1B_CONTENT_EXPANSION_REPORT.md](WAVE_1B_CONTENT_EXPANSION_REPORT.md); no live database write is claimed.

**Latest status (2026-11-09):** A local Wave 1 pilot catalog and deterministic unpublished Supabase seed were added. They have **not** been imported into any Supabase project. The import state below remains zero; local source/build counts are reported separately.

**Run date:** 2026-11-09  
**Scope:** local source audit and code changes in this workspace.

| Item | Result |
|---|---|
| External datasets fetched for ChMany import | 0 |
| New vocabulary rows imported into Supabase | 0 |
| New courses/lessons imported into Supabase | 0 |
| New grammar/questions imported into Supabase | 0 |
| Production database rows verified | 0 |
| Legacy HSK 3.0 discovery records flagged | 1 |
| Legacy generated HSK 3.0 draft rejected | 1 |

The pre-existing curriculum still uses local TypeScript seed arrays; the six-course Wave 1 pilot is authored in canonical JSON, validated into the local repository, and exported to SQL. The repository's `syncToSupabase` calls cover selected learner progress and examination workflows, but curriculum reads remain local. This report does not claim database import or production availability.

## Local Wave 1 pilot source and generated seed

The single authored source is `content/wave-1/curriculum.json` (`wave1-pilot-2026-11-09`). `src/lib/curriculum/wave1-curriculum.ts` validates and transforms it for the existing learner repository; `scripts/build-wave1-seed.mjs` deterministically generates `supabase/seed/wave1_seed.sql`. The TypeScript catalog is a projection of the JSON, not a second authored content source.

| Local/generated content | Count |
|---|---:|
| Independent courses | 6 |
| Course units/modules | 12 |
| Lessons | 12 |
| Vocabulary records | 61 (20 German, 41 Chinese) |
| Grammar topics | 12 |
| Keyed questions | 42 (12 grammar, 12 reading, 18 listening) |
| Original readings / dialogues | 12 / 12 |
| Generated lesson blocks | 126 |
| Lesson-content association rows | 115 |
| New content rows marked `needs_human_review` and unpublished | 271 |
| Content rows imported into Supabase | 0 |

The 271 review-state rows comprise 6 courses, 12 units, 12 lessons, 61 vocabulary items, 12 grammar topics, 42 questions, and 126 lesson blocks. The 115 relation rows link lesson vocabulary, grammar, and questions and are not editorial content records. The generated catalog also inserts four Chinese proficiency-level records; the migration defines the two German CEFR levels. These counts describe local JSON/generated SQL only, not a live database. The seed generator completed successfully with `courses=6 units=12 lessons=12 vocabulary=61 grammar=12 questions=42 blocks=126`.

The 41 Chinese vocabulary rows are mapped to official HSK 3.0 or TOCFL lists. Source membership was checked against cited syllabus resources; seed metadata now marks these rows `rights_review_required_official_syllabus_mapping`. Rights/licensing for redistribution has not been independently cleared. Narratives, examples, explanations, and exercises are original ChMany content and remain unpublished pending human review.

## Import prerequisites

1. Review and apply migration `010` only in a non-production project after checking the target schema and conservative backfill against real rows.
2. Review every content item; approve German originals and decide rights treatment for the 41 HSK/TOCFL syllabus-mapped vocabulary rows.
3. Build a staging database-backed learner read path and reconcile seed counts against staging rows.
4. Verify RLS and student/admin workflows, then check progress persistence before considering publication.

See [DATABASE_CHANGE_REPORT.md](DATABASE_CHANGE_REPORT.md) for the schema boundary and [CURRICULUM_MASTER_PLAN.md](CURRICULUM_MASTER_PLAN.md) for wave gates.
