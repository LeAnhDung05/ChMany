# Content quality report

> **Historical snapshot notice (2026-11-09):** The 12-lesson figures below predate the Wave 1B German A1 batch and source-rights correction. Current counts and newly identified quality gaps are in [WAVE_1B_CONTENT_QUALITY_REPORT.md](WAVE_1B_CONTENT_QUALITY_REPORT.md).

**Latest status (2026-11-09):** The repository now includes a six-course original-content pilot. It is available only as an unpublished local preview and has not passed human editorial or native-speaker review.

**Audit date:** 2026-11-09  
**Review type:** repository/code and seed-data audit; no native-speaker or subject-matter expert review is represented here.

## Findings

- The local seeds contain short instructional lessons, but the current counts do not establish complete level coverage.
- A small Wave 1 content pilot has been authored in the repository; no part of it has been published to learners or Supabase.
- `gen_zh_001` previously claimed high quality and exact HSK 3.0 Level 1 mapping while citing an unverifiable deep-link. Those unsupported scores and assertions have been removed; the record is rejected and flagged.
- Source registry entries marked active or “verified” in older documentation were not all rechecked at asset/license level. Treat that status as historical seed metadata, not a current clearance.
- Answer keys in local lesson blocks exist, but this audit did not independently verify all linguistic judgments or run native-speaker review.

## Release checklist for each authored item

- Correct language, framework, level, script, pronunciation, and register.
- Original examples and audio, or an item-specific license and attribution.
- Objectives, prerequisites, explanation, usable practice, keyed answers, and explanations.
- Writing/speaking rubric and sample response where relevant.
- German noun gender/plural and verb forms; Chinese simplified/traditional correspondence, tone-mark Pinyin, and Zhuyin where appropriate.
- Duplicate, answer ambiguity, translation, accessibility, and learner-level review.
- Named human reviewer and review notes before approval.

**Release status:** content expansion remains in draft/planning. See the three-wave gates in [CURRICULUM_MASTER_PLAN.md](CURRICULUM_MASTER_PLAN.md).

## Pilot coverage and checks

- Six separate framework/level previews: German CEFR A1 and A2, HSK 3.0 Levels 1 and 2, and TOCFL Levels 1 and 2.
- Each course currently has two lessons. Lessons include learner objectives, Vietnamese introductions, vocabulary with examples, a grammar explanation and examples, common errors, a keyed grammar exercise, an original dialogue and reading, two additional keyed exercises, guided writing/speaking prompts, and a recap/review list.
- The pilot totals 61 vocabulary items (20 German and 41 Chinese), 12 grammar topics, 12 original readings, 12 original dialogues, and 42 questions with answer keys/explanations. Across the question bank there are 18 listening, 12 reading, and 12 grammar questions. There is no published course-level assessment or mock exam.
- Automated structural checks validate stable unique IDs, framework/level separation, required content fields, vocabulary uniqueness by framework/level, supported answers, review-vocabulary links, at least three listening questions per level, and a corrected Traditional Chinese TOCFL Level 2 reading answer.
- Local browser review confirmed course and lesson rendering and correct HSK/TOCFL separation. The TOCFL Level 1 vocabulary route displayed 10 items in Traditional script; its lesson rendered answer feedback. This does not constitute native-speaker or pedagogy review.

## Outstanding quality work

German A1/A2 have two lessons each, far short of the initial 24–30 lesson target. The four Chinese levels also have two lessons each; the pilot is not full HSK/TOCFL coverage. Writing and speaking prompts do not yet have scoring rubrics or sample responses, and there is no course-level assessment. No subject-matter reviewer signed off on language accuracy, pedagogy, pronunciation, cultural usage, or answer keys. The 41 Chinese syllabus-mapped vocabulary rows are now explicitly marked `rights_review_required_official_syllabus_mapping`; they still require a rights/reuse decision. All 271 authored catalog/content rows remain `needs_human_review` and unpublished. These gaps block a claim of Wave 1 completion.
