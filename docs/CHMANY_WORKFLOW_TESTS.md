# ChMany workflow verification

**Audit date:** 2026-11-09  
**Environment:** Local optimized Next.js build at `127.0.0.1:3000`; read-only public-site inspection. No production writes, account creation, microphone permission, or payment attempt.

## Student workflows

| Workflow | Result | Evidence / limit |
|---|---|---|
| Registration | **Blocked by readiness** | Local status endpoint reports Auth unavailable; valid endpoint requests return `503`. No account was created. |
| Email verification | **Unverified / blocked** | Requires configured Supabase Auth and email delivery. |
| Login | **Unverified / blocked** | No Auth project or real test account is configured. |
| Onboarding | **Unverified / blocked** | Requires an authenticated test account and persisted enrollment. |
| Language selection | **Pass locally** | Direct Chinese query routes rendered Chinese vocabulary, listening, reading, exam, dashboard, and lesson headings/content. |
| Course enrollment | **Blocked** | No connected persisted enrollment workflow was available for a real user. |
| Course detail / lesson opening | **Pass locally** | `/courses/course_zh_hsk1_basics` rendered its title and four lesson links; `/lessons/lesson_zh_pinyin` rendered objectives and practice instead of remaining in loading state. |
| Progress saving | **Blocked intentionally** | No durable learning repository is configured. Lesson completion is disabled; course progress is not reported as `0%`; SRS state is labeled non-durable. |
| Vocabulary review | **Partial** | Chinese vocabulary and SRS queue render locally (22 entries, 8 cards). Anonymous API access returns `401`; no authenticated review write or database save was possible. |
| Listening practice | **Pass locally, no persistence** | Chinese page rendered 3 activities. Submitted an answer and verified the keyed answer plus explanation. No durable progress was tested. |
| Reading practice | **Pass locally, no persistence** | Chinese page rendered 6 activities. Submitted an answer and verified the keyed answer plus explanation. Save/bookmark is disabled and explained. |
| Writing submission | **Blocked for evaluation** | Editor/prompt are present; evaluator status is unavailable, and no writing result was submitted or saved. |
| Speaking recording | **Not tested end to end** | Page describes local recording only. Microphone permission was not requested; upload, transcription, scoring, and storage are unavailable. |
| Examination | **Blocked intentionally** | Chinese HSK/TOCFL catalog renders, but start is disabled. Attempt-start endpoint returns `503` due to absent durable storage. |
| Results | **Blocked** | No exam attempts/results are durably stored. |
| Logout / session recovery | **Unverified / blocked** | Requires a real Auth session, which is unavailable in this environment. |

## GameZone

- The lobby lists Word Master, Sentence Builder, and Listening Detective.
- The Word Master configuration page displayed level/mode choices and the available-question count, then correctly disabled session start because durable storage is missing.
- The unit suite covers local game question/scoring engine behavior (`tests/unit/gamezone-engine.test.ts`), but no live game session, server answer-validation flow, XP award, result record, analytics, or RLS behavior was verified.
- Game history, achievements, leaderboard, and daily challenge data are not presented as real student accomplishments while persistence is unavailable.

## Automated checks

| Check | Result |
|---|---|
| TypeScript (`pnpm typecheck`) | Pass |
| Lint (`pnpm lint`, also run in build) | Exit 0; existing warnings remain across the repository. |
| Unit + integration suite (`pnpm test`) | 22 files, 163 tests passed. Route health tests use the local server; these are not real-account end-to-end tests. |
| Production build (`pnpm build`) | Pass; 102 static pages generated. Supabase client warns that Node.js 20 and earlier are deprecated. |
| Local readiness API probes | Expected `200 available:false`, `503`, `401`, `503`, `503` for Auth status, register, anonymous SRS, exam start, and resources respectively. |
| Real RLS tests | Not available; no Supabase project credentials or database test target. |
| Real registration/email/login/session E2E | Not available; no configured Auth provider or test account. |
| Responsive browser check | A 390px local spot check was made earlier in this sprint for Chinese vocabulary and exams; no horizontal overflow was observed. No full breakpoint/device matrix was run. |

## Production and staging boundary

Public production pages and APIs were inspected read-only. At inspection time the Chinese SRS queue returned 8 entries and the learning-resource API returned 2 results; their database origin and provenance could not be verified. No authenticated student workflow, staging target, or staging credentials were available. The production site was not changed or deployed. Results above must not be interpreted as production database or account verification.
