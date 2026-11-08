# Security audit

## Verified evidence

- Production `/api/auth/status` returned `available:false`; anonymous `/api/auth/me` returned no user. Registration/login controls were disabled in production.
- Local code was reviewed for verified Supabase session use and role provisioning. Migration 008 provisions default student profile/role; client-supplied role headers or unsigned identity cookies are not accepted as identity.
- Exam score handling was changed: short-response, essay, and audio responses are pending review with zero automatic score; result pass state is nullable and UI reports pending review. Unit tests cover this behavior.
- Exam routes restrict unpublished definitions and filter learner exams by language/framework/level. Correct answers are only returned in eligible post-submit result paths per the current engine review.
- Staging migration/RLS checks were performed in a prior audit, but no authenticated account or cross-user read/write test ran in this turn.

## Not verified / blocked

| Control | Status | Evidence needed |
|---|---|---|
| Real registration, verification, password recovery, sessions, logout | Blocked | Preview deploy + configured SMTP + disposable user |
| Student-to-student isolation for progress/exam/game/submissions | Not tested | Two authenticated staging identities and DB assertions |
| Teacher assignment scope and content-editor/admin boundaries | Not tested | Role fixtures and negative authorization tests |
| Rate limiting, abuse controls, audit logs | Not fully tested | API/security review and load tests |
| Protected media, uploads, speaking retention | Not tested | Configured storage with MIME/size policy and deletion test |
| Production RLS/policies and records | Blocked | Production access is unavailable; do not infer empty tables |

No secrets are reproduced here. No production mutation, payment, account creation, or destructive migration was performed. The overall release remains blocked by missing live persistence/auth verification.
