# ChMany persistence report

## State

- Runtime repository uses `SEED_*` arrays and in-process `Map` records for many learner workflows. Supabase migrations/schema do not mean the runtime uses Supabase.
- Staging project `chmany-staging` exists and migrations 001–008 are applied. Prior audit found curriculum and student tables empty. Preview public env entries exist but app deployment could not be authenticated.
- Production auth readiness is false and production has no Supabase env variables.

## Workflow matrix

| Data | Create/read/refresh verified? | Status |
|---|---|---|
| Enrollments/lesson progress | No | Blocked |
| SRS review events/schedule | No | Blocked |
| Grammar/listening/reading answers | Local feedback only; no persisted record | Partial |
| Writing/speaking submissions | No | Blocked |
| Exam attempt/results | No; start unavailable | Blocked |
| Game result/XP/achievements | No; session unavailable | Blocked |
| Dashboard analytics | Fake skill scores removed; DB-backed metrics not available | Partial / Blocked |

**Release gate:** Implement server-authoritative durable repositories, then prove write/read-after-refresh/restart, user isolation, language separation, and RLS in staging. Do not claim student progress is saved until DB verification passes.
