# ChMany curriculum expansion — three-wave master plan

> **Snapshot notice (2026-11-09):** The “current work” figures below describe the earlier 12-lesson preview. The Wave 1B German A1 batch now brings the local catalog to 15 lessons. Wave 1 remains incomplete; use [WAVE_1B_CONTENT_EXPANSION_REPORT.md](WAVE_1B_CONTENT_EXPANSION_REPORT.md) and [WAVE_1B_CURRICULUM_COVERAGE.md](WAVE_1B_CURRICULUM_COVERAGE.md) for current coverage and gaps.

**Plan date:** 2026-11-09  
**Status:** Wave 1 remains active and incomplete. A six-course local pilot is connected to learner preview routes, but all new records remain unpublished and require review. Supabase import, editorial approval, and the 24–30 lesson German A1/A2 targets are outstanding.

## Operating rules

- Keep CEFR German, HSK Legacy, HSK 3.0, and TOCFL as independent frameworks. Store the framework on each vocabulary item, grammar topic, question, lesson, and course; a language code or level label alone is insufficient.
- Write original ChMany teaching explanations, dialogue, reading, prompts, answer keys, and translations. Standards and copyrighted curricula are used to map objectives, not copied into the product.
- Use stable IDs, content version, language, framework, level, topic, source/rights metadata, review status, and publication status.
- AI-generated or unverified content remains a draft. A content editor reviews language, level, cultural usage, answers, rights, and accessibility before approval. Only approved content can reach the learner LMS.
- Do not invent target counts. For CEFR, use level descriptors and task complexity; do not present word-count targets as official CEFR requirements. Use a count only when the relevant source and version support it.
- Each level has its own exam blueprint. Goethe-Zertifikat, telc, ÖSD, and TestDaF are distinct products and are not interchangeable.

## Wave 1 — foundation content

**Scope:** German A1–A2; HSK 3.0 Levels 1–2; TOCFL Levels 1–2 as separate Band A courses.

### German A1–A2

- Audit and repair the current A1/A2 seed sequence before adding lessons.
- Complete a balanced sequence of everyday tasks: introductions, family, time, appointments, shopping, food, travel, housing, health, work, past events, and simple reasons/preferences.
- Teach vocabulary in context (German gender/plural for nouns, verb forms and separable prefixes where needed), explicit grammar, original listening scripts, short original readings, guided writing, and speaking tasks.
- Map objectives to paraphrased CEFR Can-Do descriptors; maintain separately labeled exam preparation for Goethe, telc, and ÖSD.

### HSK 3.0 Levels 1–2

- Create new `hsk_3_0` levels/courses; keep the existing HSK 1–6 seed courses explicitly `hsk_legacy`.
- Map every claimed word, character, grammar point, and task to the current official HSK 3.0 syllabus version. Do not infer a 3.0 level from Legacy HSK membership.
- Include simplified Chinese and tone-mark Pinyin; Traditional characters and Zhuyin are optional cross-script learning aids only when reviewed, not evidence of TOCFL alignment.
- As of this plan date, the syllabus is listed by CTI and its notice schedules the first worldwide official test for 2026-12-13. Treat test rollout status as time-sensitive.

### TOCFL Levels 1 and 2

- Keep Level 1 and Level 2 as distinct courses and vocabulary mappings; do not reuse the old combined Band A seed as if it were a single level.
- Use Traditional Chinese and Taiwan usage as the default, with Zhuyin and Pinyin support. Original scenarios should reflect beginner communication tasks without copying TOCFL texts or paid teaching material.
- Wave 1 includes both entry levels but does not complete Band A; Levels 3–4 remain for Wave 2.

## Wave 2 — library expansion

**Scope:** German B1–B2; HSK 3.0 Levels 3–4; TOCFL Levels 3–4, plus any unfinished Level 2 coverage.

- Build sustained listening and reading sequences, interviews, service encounters, travel, study/work, social topics, and opinion exchange.
- Add structured writing (email, report, short argument) with level-specific rubrics and sample responses; add speaking tasks with preparation and assessment criteria.
- Keep HSK 3.0 task and vocabulary mapping separate from Legacy. Complete TOCFL Level 2 if it is not fully reviewed and published in Wave 1, then add Levels 3 and 4 while preserving Taiwan language use.
- Add exam preparation only against the named examination's official structure and published examples, with original practice items.

## Wave 3 — advanced content

**Scope:** German C1–C2; HSK 3.0 Levels 5–9; TOCFL Levels 5–6.

- Build academic and professional reading/listening, lectures, argumentation, research synthesis, mediation, register, and nuanced writing/speaking tasks.
- Split HSK Levels 7–9 as required by the official structure; do not collapse advanced levels into a single bucket.
- Add exam preparation and specialist domains only after the relevant blueprint, assessment criteria, and source rights are documented.

## Complete-unit contract

Every active unit must include:

1. Specific learner-facing objectives and prerequisites.
2. A teachable explanation or model, not only a vocabulary list.
3. Vocabulary with translation, usage example, and language-specific metadata.
4. Grammar explanation, examples, common learner errors, and practice when relevant.
5. At least one authentic-to-the-task practice activity. Listening uses a rights-cleared audio file or a clearly labeled script-only activity; reading uses original text; writing has a rubric/sample; speaking has a prompt and success criteria.
6. Questions with keyed answers and concise explanations; subjective work has a rubric.
7. Stable IDs, framework/level mapping, rights/provenance, content version, reviewer, and release state.

A long-term planning estimate of 30–40 lessons per level may be used for capacity planning only; it is not a publication quota. Every lesson must pass the complete-unit contract.

## Release gates per wave

- **Data:** all target records have a framework and level; duplicates and cross-track joins are checked; import result and rollback are recorded.
- **Quality:** linguistic and pedagogical reviewer signs off; answer keys are checked; all original or licensed assets have complete rights metadata.
- **Workflow:** learner can open, practice, receive feedback, save progress, and return to the same item after reload.
- **Operations:** staging import and RLS tests pass; learner pages show accurate course/lesson availability; production release is separately approved.

## Current work in this repository

Completed before the pilot: audited local seed counts; corrected an invalid HSK 3.0 research record; added human-review and role gates around AI-content approval/publication; prevented a missing framework/level from silently falling back to another course; made TOCFL routing accept only explicit Band A aliases; blocked invalid repeat review/publication transitions; and separated HSK 3.0 Level 1/2 planning rows.

Wave 1 pilot now in the working tree: one canonical `content/wave-1/curriculum.json` defines six independent course previews, 12 units, 12 lessons, 61 vocabulary items, 12 grammar topics, 42 questions, 12 original readings, and 12 dialogues. TypeScript validates and loads that catalog into the existing learner repository; a generator derives a Supabase seed from the same canonical JSON. Vocabulary, grammar, SRS queues, grammar practice, course detail, lesson blocks, and GameZone question selection consume the local repository. Browser checks confirmed German A1/A2, HSK 3.0 Level 1/2, TOCFL Level 1/2 routing, TOCFL Level 1 Traditional vocabulary, course/lesson rendering, and a TOCFL Level 1 listening-game setup on localhost.

The pilot does not complete Wave 1. German A1 and A2 have only two lessons each versus the initial 24–30 lesson target. Each Chinese level has two lessons. Writing/speaking prompts do not yet have review rubrics or sample responses. All new course/content rows are unpublished pending editorial review; 41 Chinese word-to-syllabus mappings still need independent rights review. The migration and generated seed have not been applied. Supabase persistence/RLS, SRS persistence, authenticated game sessions, formal exams, native-speaker review, staging, and production remain unverified or incomplete. `npm test` passed (237 passed, 7 skipped), `npm run typecheck` passed, `npm run lint` exited 0 with existing warnings, and `npm run build` passed after the rights-metadata adjustment. The built local GameZone configuration disables play when durable persistence is unavailable. No production deployment was made.

## Standards references

- [Council of Europe CEFR descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors)
- [CTI HSK 3.0 syllabus portal](https://www.chinesetest.cn/syllabus)
- [CTI HSK 3.0 official-test notice](https://old.chinesetest.cn/gonewcontent.do?flag=kdnew&id=51336883)
- [Chinese Ministry of Education GF0025-2021 publication](https://hudong.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202103/t20210329_523304.html)
- [TOCFL reference vocabulary and teaching resources](https://tocfl.edu.tw/tocfl/index.php/teach/download)
