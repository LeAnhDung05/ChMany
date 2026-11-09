# ChMany — curriculum gap analysis

**Wave 1B update (2026-11-09):** The latest local source/seed contains six separate unpublished previews, 14 units, 15 lessons, 101 vocabulary items, 15 grammar topics, 65 keyed questions, and 170 generated lesson blocks. German A1 has five lessons; each other course has two. The historical baseline and tables below refer to earlier source snapshots. Current counts, quality gaps, source-license findings, and verification are in [WAVE_1B_CONTENT_EXPANSION_REPORT.md](WAVE_1B_CONTENT_EXPANSION_REPORT.md). Nothing was imported into Supabase or production.

**Audit date:** 2026-11-09
**Scope:** repository seed data and curriculum publication code. This is not a live Supabase inventory or production-browser verification.

## Audited baseline

The current learner curriculum is built from local arrays in `src/lib/db/seed-data.ts`. The repository's learner read methods use those arrays. I found no curriculum read path that loads courses, lessons, vocabulary, grammar, or questions from Supabase. Progress and exam methods have separate Supabase sync calls; they do not establish that curriculum content is persisted there.

The local seed arrays contain 12 courses, 34 published lessons, 42 vocabulary items, 21 grammar topics, and 32 question-bank items. These are repository counts, not production database counts. Counts by priority level:

| Track | Courses | Units | Published lessons | Vocabulary | Grammar |
|---|---:|---:|---:|---:|---:|
| German CEFR A1 | 2 | 4 | 8 | 10 | 3 |
| German CEFR A2 | 2 | 4 | 8 | 6 | 4 |
| HSK Legacy 1 | 1 | 2 | 4 | 8 | 3 |
| HSK Legacy 2 | 1 | 2 | 4 | 5 | 3 |
| TOCFL Band A (Levels 1–2 combined in current seed) | 1 | 2 | 4 | 5 | 2 |
| HSK 3.0 Levels 1–2 | 0 | 0 | 0 | 0 | 0 |

German A1/A2 and the existing Chinese seed levels are materially underfilled for a complete curriculum. Several course cards advertise four lessons, while those lessons remain short seed units and do not constitute full level coverage. The local seed has no standalone HSK 3.0 learner levels or courses. Its HSK 3.0 material exists only in research seed records.

## Confirmed issues

1. **HSK 3.0 learner content was missing at baseline.** The Wave 1 pilot now adds separate Level 1 and Level 2 preview courses in the learner route while keeping current HSK 1–6 seed courses in `hsk_legacy`. The new previews still come from local JSON and are unpublished; no Supabase learner read path has been verified.
2. **Legacy research content overstated its evidence.** `disc_zh_001` used a fabricated deep-link, asserted a level mapping and reuse permission, and the linked draft claimed unsupported quality scores. The record is now flagged and the draft rejected with zeroed, explicitly unverified scores.
3. **Publication could cross framework boundaries.** The prior LMS publisher fell back to the first course for a language when no level matched. An HSK 3.0 draft could therefore be sent to a legacy HSK course. Publication now requires an approved, passing human-reviewed item and an exact language/framework/level course match.
4. **Core content records have no explicit framework field.** Vocabulary, grammar, and question types distinguish language and level text only. That is insufficient to distinguish two Chinese frameworks that may share level labels. The migration/data model work is a release blocker before HSK 3.0 learner content is imported.
5. **Several published-looking metrics are not authoritative.** CEFR does not prescribe universal word counts. Current target counts are being treated as internal planning estimates unless a source explicitly supports them; HSK 3.0 Level 1 and Level 2 no longer inherit the aggregate “Band 1 / 2245 words / 210 grammar points” entry.
6. **TOCFL Band A was collapsed in the pre-existing seed.** The new Wave 1 catalog now has distinct Level 1 and Level 2 preview courses, IDs, vocabulary, and lessons. The legacy combined seed remains and must not be mistaken for the new separated catalog or a completed Band A curriculum.

## Priority order

1. Add framework identifiers to vocabulary, grammar, question, lesson, and course import records; backfill only records whose framework can be established without guessing.
2. Build HSK 3.0 Level 1 and Level 2 as separate student levels and courses. Keep all current HSK 1–6 seed data explicitly Legacy.
3. Expand German A1–A2 and TOCFL Level 1 with reviewed, complete instructional units and practical assessments.
4. Add durable content reads/writes and confirm RLS against the selected Supabase project before reporting database availability.
5. Expand B1–B2 / HSK 3.0 Levels 3–4 / TOCFL Levels 2–4, then advanced levels in Wave 3.

## Standard mapping cautions

- CEFR is a Can-Do framework, not a fixed German vocabulary-count table. Use paraphrased descriptors and separate Goethe, telc, ÖSD, and TestDaF exam blueprints.
- The official HSK 3.0 syllabus is separate from GF0025-2021. CTI lists the new syllabus and Levels 1–9; its official notice currently sets the first worldwide official HSK 3.0 test for 2026-12-13. Do not label that initial official test launch as already completed on this audit date.
- TOCFL Band A contains Levels 1–2. The official TOCFL site labels its vocabulary list and teaching resources; do not reproduce its all-rights-reserved lists or paid book.

## Evidence and sources

- [Official HSK syllabus portal](https://www.chinesetest.cn/syllabus)
- [CTI notice for the first worldwide HSK 3.0 official test](https://old.chinesetest.cn/gonewcontent.do?flag=kdnew&id=51336883)
- [Council of Europe CEFR descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors)
- [TOCFL reference vocabulary](https://tocfl.edu.tw/tocfl/index.php/teach/download)
- [TOCFL teaching resources](https://tocfl.edu.tw/tocfl/index.php/teach/materials/page/1/1)

See [CURRICULUM_MASTER_PLAN.md](CURRICULUM_MASTER_PLAN.md) for the three-wave execution plan and acceptance gates.

## Wave 1B pilot gaps still open

- German A1 has five lessons; German A2, HSK 3.0 Level 1/2, and TOCFL Level 1/2 each have two. Total coverage is 15 of 132 target lessons. This remains a partial pilot, not a complete level sequence.
- The canonical source/seed has 6 courses, 14 units, 15 lessons, 101 vocabulary rows, 15 grammar topics, 65 keyed questions, and 170 lesson blocks. No course-level assessment is authored or published.
- All 386 authored catalog/content rows remain unpublished and `needs_human_review`. The 181 association rows are counted separately and do not carry editorial states.
- The 41 Chinese vocabulary rows include 21 HSK list mappings (`rights_review_required_official_syllabus_mapping`) and 20 TOCFL entries whose current-standard level mapping and rights status both need review (`rights_review_required_current_standard_mapping`). A1 drafts have not received native-speaker/SME review.
- Supabase migration and seed files exist but have not been applied. Database counts, RLS behavior, admin editing, and persisted learner progress remain unverified.

## Remaining priorities after the pilot

1. Review migration `010` against the chosen staging schema; verify framework columns, backfills, grants, and RLS before applying it.
2. Continue German A1 from five lessons and A2 from two toward their 24-lesson targets; then expand HSK 3.0 Level 1 and TOCFL Level 1 before proceeding to Level 2 and remaining targets.
3. Complete editorial and rights review; resolve reuse status for 41 syllabus-mapped Chinese vocabulary rows.
4. Implement database-backed content reads and verify RLS, progress persistence, SRS persistence, and game result storage in staging.
5. Continue with B1–B2, HSK 3.0 Levels 3–4, and TOCFL Levels 2–4 only after the Wave 1 release gates pass.
