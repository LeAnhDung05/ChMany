# ChMany critical fixes

**Audit date:** 2026-11-09  
**Scope:** Repository, local production build, Preview smoke checks, and selected read-only production checks after deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna`. No production database, learner-account, or payment writes were performed.

## Root causes found

1. **Learning data is seeded in process memory.** `src/lib/db/repository.ts` supplies data from `src/lib/db/seed-data.ts`; the runtime repository does not use the Supabase content, progress, SRS, game, or exam tables. The presence of SQL schemas and seed scripts does not show that a live database is connected. Consequently, public counts can reflect bundled seed data and will not reliably reflect a database or survive process replacement.
2. **Language state could come from the wrong source on direct routes.** The active-language store could be applied before the URL query was read, and components could retain data loaded for the previous language. URL language now takes precedence on first render, language changes clear stale result state, and course lessons carry their language code into the lesson view.
3. **Course detail loading lacked a terminal error path.** A failed request could leave the detail screen in its loading state. Loading now settles in `finally`, and a retryable error state is rendered.
4. **Progress and commercial surfaces implied persistence or entitlements that were not connected.** Exam, game, SRS, account-data, and payment operations could otherwise report or imply success without durable storage or an active provider. Unsupported operations now fail closed; the dashboard, course detail, lesson completion, and practice controls state when progress is unavailable. Fabricated daily-goal and rank/XP output was removed.
5. **Unverified external resources were labeled with trust tiers.** The resource API now returns `503` while provenance, license, and content are unverified. The page explains the hold and no longer reports the service failure as a zero-resource result.
6. **Identity could be supplied through unverified request values.** Raw user IDs, unsigned identity cookies, and role headers are no longer authentication. Server identity comes from a verified Supabase cookie session; privileged roles come from the profile/role records. The new auth provisioning migration grants only the default student role and does not trust role metadata.
7. **Analytics showed fabricated skill scores and learning errors.** `/analytics` displayed fixed 85/90/78/80 percentages and sample mistakes regardless of learner results. It now aggregates graded exam section points and shows an explicit empty state; pending-review results are excluded.
8. **Paid-plan CTA copy contradicted the unavailable state.** Local navbar/course/exam/vocabulary/profile surfaces now label Pro as unavailable or disable the action; pricing separates short exercises from unavailable mock-exam sessions/results.

## Changes made

- Added URL-first language resolution and stale-data clearing for the German and Chinese learning pages.
- Added language metadata to lesson records and language-specific objectives to published lessons; course detail errors now leave loading state and offer retry.
- Added structural content checks for priority-level lesson objectives, interactive exercises, answer keys, and explanations. Added answer-keyed exercises to selected A1/HSK 1 lessons.
- Reworked auth routes around verified Supabase sessions, Zod validation, email callback, recovery/reset endpoints, and explicit unavailable status. Added `supabase/migrations/008_supabase_auth_provisioning.sql` for profile/student-role/enrollment provisioning.
- Removed demo credentials, guest/demo progress, unsigned identity shortcuts, and sample support records.
- Gated exam sessions, SRS review writes, GameZone sessions, unsupported account-data operations, and payments when persistence/providers are absent.
- Replaced fake progress, daily-goal, rank, XP, and lesson-completion displays with readiness messages. Reading bookmarks now state that saving is unavailable. Lesson notes clearly save to the current device only.
- Removed hardcoded skill percentages and example mistakes from analytics; added weighted-by-points section aggregation with tests.
- Disabled Pro upgrade CTAs and removed unsupported quota/price claims from the local candidate; clarified that mock-exam sessions and results are unavailable on pricing.
- Disabled unverified resource listings and removed unsupported pricing/payment promises. Legal pages are interim notices pending review, not approved legal terms.

## Local readiness probes

Run against the local production build on 2026-11-09:

| Request | Result | Meaning |
|---|---:|---|
| `GET /api/auth/status` | `200`, `available: false` | Supabase Auth is not configured in this workspace. |
| `POST /api/auth/register` | `503` | Registration is unavailable until Auth is configured. |
| `GET /api/srs/queue?language=zh` without a session | `401` | Anonymous review data is rejected. |
| `POST /api/exams/exam_hsk1_mock/start` | `503` | Attempt storage is not configured. |
| `GET /api/learning-resources?language=zh` | `503` | Resource provenance and licensing are not verified. |

During the read-only production inspection, `/api/srs/queue?language=zh` returned `200` with 8 entries and `/api/learning-resources?language=zh` returned `200` with 2 results. Those responses show the endpoints were returning data at that time; they do not establish that the rows came from a live Supabase database or had verified provenance. No production write was made.

## Important limitation

These fixes make the app more truthful and close unsafe or non-durable paths. They do **not** connect the learning repository to a live Supabase database, complete the requested curriculum, or make registration, exam, game, and persistence workflows production-ready. The Preview and production code deployments are Ready; Preview detects Supabase environment configuration, but the target project, SMTP, database writes, and RLS behavior were not verified. Production auth remains unavailable because it has no environment variables.
