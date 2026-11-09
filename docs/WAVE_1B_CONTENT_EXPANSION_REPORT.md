# Wave 1B content expansion report

**Snapshot:** 2026-11-09  
**Status:** In progress. One quality-checked German A1 content batch was added; Wave 1B is not complete.  
**Environment:** local workspace and generated SQL only. No database writes, migrations, deployment, authentication, or payment changes were made.

## What changed

- Preserved `content/wave-1/curriculum.json` as the sole authored source. The Zod loader and deterministic seed generator remain projections of that source.
- Added three original German A1 lessons: scheduling and time, family, and rooms in a home. The German A1 course now has five lessons instead of two. Each A1 lesson has 10 vocabulary items and six answer-keyed questions (one grammar item plus five practice questions), objectives, grammar teaching, dialogue, reading translation, writing/speaking criteria, and review vocabulary.
- Improved the lesson renderer to show reading translations and writing/speaking criteria, label missing recordings as `audio_pending`, and generate unique ordered lesson blocks. Removed the unofficial remote TTS proxy and misleading “native studio voice” UI; pronunciation controls now use browser speech synthesis and are labeled as synthetic. Added structural tests for the completed A1 batch.
- Corrected source provenance: the HSK syllabus record now describes the announced rollout status as of the audit date; TOCFL now points to current NAER COCT references and flags prior mappings for revalidation.
- All content remains `needs_human_review` and unpublished. Human language/editorial review and Chinese vocabulary rights review remain release gates.

## Current source and seed counts

| Record type | Canonical JSON | Generated seed | Duplicate check | Pending review | Eligible to publish | Live database |
|---|---:|---:|---:|---:|---:|---|
| Courses | 6 | 6 | 0 | 6 | 0 | Unverified |
| Course units | 14 | 14 | 0 | 14 | 0 | Unverified |
| Lessons | 15 | 15 | 0 | 15 | 0 | Unverified |
| Vocabulary items | 101 | 101 | 0 lexical duplicates within framework/level | 101 | 0 | Unverified |
| Grammar topics | 15 | 15 | 0 IDs | 15 | 0 | Unverified |
| Keyed question-bank items, including grammar | 65 | 65 | 0 IDs; 0 invalid answer keys | 65 | 0 | Unverified |
| Generated lesson blocks | 170 | 170 | 0 duplicate block IDs/order positions across all 15 lessons | 170 | 0 | Unverified |
| **Authored content rows** | **386** | **386** | **0 detected ID duplicates** | **386** | **0** | **Unverified** |
| Lesson-vocabulary relations | 101 | 101 | — | Not editorial content | — | Unverified |
| Lesson-grammar relations | 15 | 15 | — | Not editorial content | — | Unverified |
| Lesson-question relations | 65 | 65 | — | Not editorial content | — | Unverified |
| **Relation rows (separate from content total)** | **181** | **181** | — | — | — | **Unverified** |
| Chinese proficiency-level registry rows | 4 | 4 | — | Reference metadata | — | Unverified |

Seed generation reports `courses=6 units=14 lessons=15 vocabulary=101 grammar=15 questions=65 blocks=170`. Relation rows are links and are excluded from the 386 authored-content total. The four proficiency-level rows are reference metadata, also excluded from that total. The figures match the generated SQL; they do not establish database persistence.

### Explanation of the earlier 271 / 163 / 108 discrepancy

The initial preview's 271 authored content rows reconcile to `6 courses + 12 units + 12 lessons + 61 vocabulary + 12 grammar + 42 questions + 126 generated lesson blocks = 271`. The six non-block categories sum to **145**, not 163. The previously cited `163` subtotal cannot be reproduced from the canonical source or the seed schema. Subtracting it from 271 yields 108 arithmetically, but **108 is not a record type or a set of missing rows**. In the actual source, there were 126 lesson-block records; the mismatch comes from the unreproducible 163 subtotal (18 above the 145 entities it purports to summarize). Nested dialogue and reading fields are lesson content, not separate database records. Current counts use the same entity boundaries and do not count relations twice.

## Per-course coverage

| Course | Current lessons / target | Current vocabulary | Grammar topics | Keyed questions | Generated blocks | Status |
|---|---:|---:|---:|---:|---:|---|
| German CEFR A1 | 5 / 24 | 50 | 5 | 30 | 65 | First checked batch; 19 lessons remain |
| German CEFR A2 | 2 / 24 | 10 | 2 | 7 | 21 | Preview only; 22 lessons remain |
| HSK 3.0 Level 1 | 2 / 24 | 11 | 2 | 7 | 21 | Preview only; 22 lessons remain |
| HSK 3.0 Level 2 | 2 / 20 | 10 | 2 | 7 | 21 | Preview only; 18 lessons remain |
| TOCFL Level 1, Band A | 2 / 20 | 10 | 2 | 7 | 21 | Preview only; 18 lessons remain; level mapping requires revalidation |
| TOCFL Level 2, Band A | 2 / 20 | 10 | 2 | 7 | 21 | Separate preview; 18 lessons remain; level mapping requires revalidation |
| **Total** | **15 / 132 (11.4%)** | **101** | **15** | **65** | **170** | **117 lessons remain** |

Course counts are independent. HSK 3.0 Level 1/2 and TOCFL Level 1/2 remain separate framework/course records; they are not merged.

## Database and release status

- Local REST read-only verification attempted with the configured public Supabase URL and anon key on 2026-11-09. `courses`, `course_units`, `lessons`, `lesson_blocks`, `vocabulary_items`, `grammar_topics`, `question_bank`, and `proficiency_levels` returned HTTP 401; the three association endpoints returned HTTP 404. Exact live counts are **unverified**. These responses do not prove that the database is empty; the credential/project/schema cause is unresolved.
- Rows written during this Wave 1B work: **0**. Migration applied: **no**. Production deployment: **no**.
- Published content: **0**. Human-approved content: **0**.

## Verification snapshot

- `npm run content:seed:wave1`: **passed** after provenance correction; exact generated counts are recorded above.
- `npm test`: **passed** — 35 test files, 275 passed, 7 skipped (282 total).
- `npm run typecheck`: **passed**.
- `npm run lint`: **passed with existing warnings**; exit code 0.
- `npm run build`: **passed**; Next.js production build completed with existing lint warnings and a Node.js 18/Supabase SDK support warning. The unlicensed `/api/audio/tts` proxy is absent from the generated route list.
- Local browser recheck: **passed for rendering only**. Lesson “Các phòng trong nhà” opened with 10 vocabulary items, grammar, answer-keyed practice, audio-pending note, writing/speaking criteria, and expandable Vietnamese reading translation. Pronunciation button/help text and voice settings identify browser-generated speech and do not claim a studio/native recording. The lesson remains a draft and this was not a database persistence test.
- Live Supabase records, RLS and staging remain **unverified**; no content writes or deployment occurred.

See [WAVE_1B_CONTENT_QUALITY_REPORT.md](WAVE_1B_CONTENT_QUALITY_REPORT.md), [WAVE_1B_CURRICULUM_COVERAGE.md](WAVE_1B_CURRICULUM_COVERAGE.md), and [WAVE_1B_SOURCE_LICENSE_REPORT.md](WAVE_1B_SOURCE_LICENSE_REPORT.md) for the quality, sequence, and rights audit.
