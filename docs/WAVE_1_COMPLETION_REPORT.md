# ChMany Wave 1 completion report

> **Historical snapshot notice (2026-11-09):** This report records the initial 12-lesson pilot. The later Wave 1B batch brings the local source/seed to 15 lessons; see [WAVE_1B_CONTENT_EXPANSION_REPORT.md](WAVE_1B_CONTENT_EXPANSION_REPORT.md) for current counts and unresolved source, review, and database status.

**Report date:** 2026-11-09
**Result:** **Wave 1 is not complete.** A real local learner-content pilot is implemented and rendered, but course coverage, editorial review, Supabase import, durable persistence, and staging verification remain open.
**Environment tested:** local development at `http://localhost:3002`; no production write or deployment.

## Delivered locally

| Content | Count / status |
|---|---:|
| Independent preview courses | 6: CEFR A1, CEFR A2, HSK 3.0 Level 1, HSK 3.0 Level 2, TOCFL Level 1, TOCFL Level 2 |
| Course units/modules | 12 |
| Lessons | 12; two per course |
| Vocabulary items | 61: 20 German, 41 Chinese |
| Grammar topics | 12 |
| Original reading passages | 12 |
| Original dialogues | 12 |
| Answer-keyed questions | 42: 12 grammar, 12 reading, 18 listening |
| Generated lesson blocks | 126 |
| Lesson-vocabulary / lesson-grammar / lesson-question links | 61 / 12 / 42 (115 total) |
| Authored catalog/content rows needing human review | 271 |
| New authored rows published | 0 |
| Rows written to Supabase | 0 |
| Rows with unresolved rights review | 41 Chinese syllabus-mapped vocabulary records |

The 271 review-state records are 6 courses, 12 units, 12 lessons, 61 vocabulary items, 12 grammar topics, 42 questions, and 126 lesson blocks. Relation rows do not carry editorial states. German A1/A2 are far below the requested 24–30 lessons per level. Chinese course previews also have only two lessons each, so none of the six courses is a complete level curriculum.

## Data and learner integration

- Canonical authored data: `content/wave-1/curriculum.json` (`wave1-pilot-2026-11-09`). It carries framework/level IDs and source references. ChMany explanations, examples, dialogue, readings, and exercises are original draft content.
- Frontend loader: `src/lib/curriculum/wave1-curriculum.ts` validates the JSON with Zod and projects records into the existing `ChManyRepository`. The source is used by course detail, lesson blocks, vocabulary search/flashcards, grammar filtering, SRS queue selection, and framework-filtered practice/GameZone question selection.
- Database export: `scripts/build-wave1-seed.mjs` generates `supabase/seed/wave1_seed.sql` from the same JSON. The generated seed has 6 courses, 12 units, 12 lessons, 61 vocabulary rows, 12 grammar rows, 42 questions, 126 blocks, 115 associations, and four Chinese level rows. New course/content rows are inserted with `is_published = false` and `editorial_status = 'needs_human_review'`.
- Proposed schema: `supabase/migrations/010_wave1_curriculum_catalog.sql` adds framework, provenance/review fields and content relations with RLS. It has not been applied. The live curriculum read path remains local/in-memory; seed generation is not database persistence.
- Rights: 41 Chinese words are mapped to the cited official HSK 3.0 and TOCFL syllabus lists. Their records now use `rights_review_required_official_syllabus_mapping`. Source membership was checked, but rights to redistribute list-derived vocabulary have not been independently verified. No audio recordings were imported; Listening Detective uses Web Speech API narration in the local UI.

## Verification results

| Test / workflow | Result | Evidence / limit |
|---|---|---|
| Catalog structure and framework separation | **Passed** | Unit tests confirm six unique framework/level courses, stable IDs, 12 units, answer-option matches, and separate HSK/TOCFL queries. |
| Course/detail/lesson repository queries | **Passed** | Unit tests load course units, lesson blocks, exercise questions, vocabulary, and grammar from the JSON-backed local repository. |
| Updated content-rights metadata | **Passed** | Unit tests confirm all 41 syllabus-mapped Chinese vocabulary rows require rights review while German original rows retain original-work status. |
| German A1/A2 route | **Passed locally** | Browser rendered the two German preview courses. Only two lessons per level are present. |
| HSK 3.0 route | **Passed locally** | Browser rendered distinct Level 1 and Level 2 preview courses; Legacy HSK remains separate. Two lessons per level. |
| TOCFL route | **Passed locally** | Browser rendered separate Level 1 and Level 2 preview courses with Traditional Chinese focus. |
| TOCFL Level 1 vocabulary filtering | **Passed locally** | Direct `?lang=zh&track=tocfl&level=1` route selected TOCFL Level 1, showed 10 dictionary items, and displayed `爺爺` in Traditional script. |
| Grammar and lesson practice feedback | **Passed locally** | TOCFL Level 1 course and lesson opened; selecting the correct grammar option displayed correct-answer feedback. |
| Listening Detective setup | **Blocked in built configuration** | Dev mode showed three authored TOCFL Level 1 questions. The locally served production build disables play because durable persistence is not configured. No authenticated game session was completed in browser. |
| SRS persistence | **Blocked / not verified** | The vocabulary page labels the session state as not saved persistently. Queue routing is covered by unit tests only. |
| Authenticated GameZone score/result persistence | **Blocked / not verified** | Browser was unauthenticated; game service currently records local/in-memory state. No Supabase session/result write was tested. |
| Admin CMS edits/review/publish | **Not tested** | The Wave 1 JSON and generated seed are not an admin CMS workflow. |
| Supabase migration, seed, RLS, live counts | **Blocked** | Migration/seed were not applied. Prior anonymous API reads returned `401` / `42501` authorization errors; no privileged migration operation was performed. |
| Native-speaker/pedagogical/rights review | **Not tested** | No named SME/editor approved any of the 271 draft rows; 41 Chinese list-mapped vocabulary rows still need rights review. |
| Production routes/deployment | **Not tested** | Browser checks used localhost only. No production deployment or destructive production action occurred. |

### Automated checks

- `npm run content:seed:wave1` — **Passed**; generated the reported counts and left content unpublished.
- `npm test` — **Passed**; 32 test files, 237 passed, 7 skipped (244 total).
- `npm run typecheck` — **Passed**.
- `npm run lint` — **Passed with warnings**; exit code 0, with existing repository lint warnings.
- `npm run build` — **Passed**; Next.js production build completed. The locally served build rendered the HSK route and TOCFL vocabulary; GameZone play was correctly gated because durable persistence is not configured.

## Remaining release blockers

1. Complete and review the German A1/A2 lesson sequences (24–30 lessons per level) and substantially expand each Chinese level; add practical assessments and writing/speaking rubrics.
2. Complete linguistic, pedagogy, answer-key, accessibility, source, and legal/rights review; publish none of the 271 rows until approval is recorded.
3. Review migration `010` against the selected Supabase project's actual schema, apply only to staging, load the generated seed, check RLS, and reconcile database row counts.
4. Connect learner course/vocabulary/grammar reads and content administration to Supabase rather than the local repository.
5. Verify authenticated enrollment, lesson progress, SRS persistence, GameZone session scoring/history, and results against real staging records.

Wave 1 must remain marked **in progress** until those gates pass. No commit or deployment was made as part of this work.
