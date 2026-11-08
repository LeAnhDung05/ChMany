# ChMany content completion status

**Audit date:** 2026-11-09  
**Priority scope:** German A1–A2; Chinese HSK 1–2 and TOCFL Level 1 / Band A.

## Current state

Content is present in the local seed repository and several public practice surfaces render it. The curriculum is **partial**, not complete. Structural checks do not replace language-teacher, native-speaker, exam-specification, or copyright review. Counts below describe bundled seed data, not verified production database records.

| Content area | Bundled seed coverage | Status and limit |
|---|---|---|
| Vocabulary | 42 items: 20 German and 22 Chinese | Renders in the local UI. The tests check German articles/plurals, Chinese script/Pinyin/Zhuyin, translations, and examples. Coverage is too small for a complete A1–A2 / HSK 1–2 / TOCFL 1 program. |
| Grammar | Priority topics exist for both languages, including German cases/word order/Perfekt and Chinese 是/吗/measure words/比/TOCFL structures | Automated checks require rule explanations and examples. Full level-by-level sequencing and expert review remain open. |
| Listening | German 3 activities; Chinese 3 activities | Local Chinese activity list and answer feedback were checked in browser. Audio/transcript accuracy and complete level coverage have not had expert review. |
| Reading | German 4 activities; Chinese 6 activities | Local Chinese activity list and answer explanation were checked in browser. This is a small practice sample, not full reading coverage. |
| Writing | Writing prompts and an editor exist in the UI | No writing items are present in the direct question bank. The local evaluator is unavailable without a configured AI provider; prompt level alignment, rubric, model answers, and teacher review are incomplete. |
| Speaking | A local-device recording prompt exists | No speaking items are present in the direct question bank. Recordings are not uploaded or saved; speech recognition and evaluation are unavailable. |
| Interactive lesson practice | More than 20 priority lessons are audited; each needs at least two objectives and at least one embedded exercise with an answer key and Vietnamese explanation | This is an automated structure check only. It does not establish pedagogical accuracy or complete curriculum coverage. |
| Courses | The HSK 1 detail page renders 4 lessons locally | Lesson counts remain limited. Full priority-level progression and complete units are not delivered. |

## Work completed

- Added specific learning objectives to published lessons and made the lesson page display them instead of generic claims.
- Added answer-keyed practice and explanations to selected German A1 and Chinese HSK 1 lessons.
- Added automated checks in `tests/unit/educational-content-audit.test.ts` for objectives, interactive practice, answers, and explanations across priority seed lessons.
- Confirmed the local Chinese vocabulary page displays 22 dictionary entries and an 8-card SRS queue. This queue is bundled/local data; review progress is not saved durably.
- Confirmed local Chinese listening and reading pages render their seed activities and show answer explanations after answer submission.

## Remaining content work

1. Expand each priority course into a measured sequence with objectives, examples, practice, answer keys, explanations, and review checkpoints.
2. Add level-appropriate writing tasks with clear rubrics, model answers, and teacher review; do not present unavailable AI grading as active.
3. Add speaking tasks with prompts, evaluation criteria, consent and retention behavior, and a real storage/evaluation path before claiming recorded work is saved.
4. Have German and Chinese educators review language accuracy, tone marks, script variants, Taiwanese vocabulary, CEFR/HSK/TOCFL alignment, distractors, translations, and explanations.
5. Verify ownership/license and source provenance for every external resource. The resource library remains paused until then.
6. Connect production content to the real database and rerun language/level coverage audits against the database, not only bundled seeds.

## Quality gate

`tests/unit/educational-content-audit.test.ts` checks structural completeness and selected vocabulary/grammar properties. It is not a complete linguistic or pedagogical quality certification. No external expert review was performed in this sprint, and no live database content was inspected.
