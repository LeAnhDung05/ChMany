# Wave 1B content quality report

**Audit date:** 2026-11-09  
**Scope:** canonical Wave 1 JSON, generated seed, loader, lesson rendering, and automated structural checks.  
**Editorial status:** all content remains a draft. No language expert or native-speaker approval is claimed.

## Quality checks

| Check | Result | Evidence / limit |
|---|---|---|
| Six separate course/framework records | **Passed** | CEFR A1/A2, HSK 3.0 Level 1/2, and TOCFL Level 1/2 have distinct course IDs and framework IDs. |
| Required lesson structure parses | **Passed** | Zod catalog schema accepts 15 lessons with objectives, introduction, vocabulary, grammar, dialogue, reading, exercises, writing/speaking prompts, summary, and SRS review-word references. |
| Stable content IDs | **Passed** | 0 repeated IDs found among course, unit, lesson, vocabulary, grammar, and exercise records. |
| Lexical duplicates | **Passed** | 0 duplicate normalized headwords within the same framework and level in the current JSON. A word may be intentionally revisited in another lesson in future batches; it should reuse one dictionary record and a separate association. |
| Answer keys | **Passed structurally** | All 65 generated question-bank items have a selected answer present in options and an explanation. This does not validate pedagogical ambiguity or linguistic correctness. |
| Lesson-block keys/order | **Passed for A1 checked batch** | A1 batch test confirms each lesson's generated block IDs and order positions are unique. |
| A1 lesson completeness threshold | **Passed structurally for 5/5** | Each A1 lesson has 10 new vocabulary items, six keyed questions, reading translation/notes, dialogue transcript, `audio_pending`, writing/speaking criteria, and review links. Content still needs editorial review. |
| Six-question minimum across all lessons | **Failed / incomplete** | Only the five A1 lessons have at least six keyed questions. The other ten lessons have 3–4 questions each. |
| Reading translation and notes | **Incomplete** | Explicit Vietnamese reading translation and grammar notes exist in 5/15 lessons (all German A1); 10 older preview lessons need them. |
| Audio provenance/status | **Incomplete** | No original recording or licensed audio asset exists. Five A1 lessons have explicit transcripts and `audio_pending`; the other ten have dialogue lines that can serve as scripts but need explicit status/transcript metadata. The unofficial remote TTS proxy has been removed; remaining pronunciation controls use browser SpeechSynthesis, which is synthetic speech and not a recording. |
| Writing and speaking scoring support | **Incomplete** | Criteria exist for the five A1 lessons; five also have sample writing responses. The other ten have prompts but lack explicit scoring criteria. Speaking is not recorded or graded by a human. |
| Human language, pedagogy and accessibility review | **Not tested** | No named reviewer, sign-off, or linguistic QA record exists. |
| Rights clearance for Chinese vocabulary source mapping | **Blocked** | 41 Chinese vocabulary rows remain marked for rights review. TOCFL level mappings also require revalidation against current NAER/COCT references. |
| Content publication | **Not eligible** | All 386 authored content rows remain unpublished and `needs_human_review`; no content is approved for learner production. |

## Course-level quality snapshot

| Course | Lessons | New words | Grammar | Questions | Lessons with 6+ questions | Current gap |
|---|---:|---:|---:|---:|---:|---|
| German A1 | 5 | 50 | 5 | 30 | 5/5 | 19 lessons short of course target; still requires German editor review |
| German A2 | 2 | 10 | 2 | 7 | 0/2 | Two lessons short of quality threshold and 22 short of target |
| HSK 3.0 Level 1 | 2 | 11 | 2 | 7 | 0/2 | Question count, coverage, and rollout/version review outstanding |
| HSK 3.0 Level 2 | 2 | 10 | 2 | 7 | 0/2 | Question count, coverage, and rollout/version review outstanding |
| TOCFL Level 1 | 2 | 10 | 2 | 7 | 0/2 | Question count and official level-list mapping review outstanding |
| TOCFL Level 2 | 2 | 10 | 2 | 7 | 0/2 | Question count and official level-list mapping review outstanding |

## Data consistency and risk

- Canonical JSON and generated seed agree at 6 courses, 14 units, 15 lessons, 101 vocabulary items, 15 grammar topics, 65 keyed questions, and 170 generated blocks.
- The 181 lesson-to-content associations are counted separately from authored content rows. This prevents counting the same vocabulary, grammar, or question once as a record and a second time as a relationship.
- The seed is still only a proposed export. Supabase reads returned 401 for the primary content tables and 404 for association endpoints, so live row counts and RLS behavior remain unverified.
- The A1 additions are original ChMany drafts. Their inclusion in tests is a structural check, not a claim of expert approval.

## Automated verification

- Seed generation: **Passed**, 6 / 14 / 15 / 101 / 15 / 65 / 170 records across courses, units, lessons, vocabulary, grammar, questions, and lesson blocks.
- Unit and integration suite: **Passed**, 275 passed and 7 skipped across 35 test files.
- TypeScript: **Passed** (`npm run typecheck`).
- Lint: **Passed with warnings** (exit code 0; repository has existing unused-variable, image, and hook-dependency warnings).
- Production build: **Passed**; build logs include the repository lint warnings and a Node.js 18 warning from the installed Supabase SDK.
- Browser: **Passed for local rendering** of the German A1 room lesson, practice controls, pending-audio disclosure, opened Vietnamese translation, and the corrected synthetic-voice settings. No authenticated progress save or Supabase write was tested.

## Required next quality gate

Before a course is presented as a complete learner curriculum: reach its lesson target with varied objectives and contexts; provide at least six non-ambiguous keyed questions per lesson with explanations; complete Vietnamese translations and explicit audio provenance; add usable writing/speaking rubrics; review Chinese framework/version membership and rights; run language and pedagogy review; then test learner rendering and persistence in approved staging. Until those actions pass, keep the drafts unpublished.
