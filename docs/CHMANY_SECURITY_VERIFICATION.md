# ChMany security verification

## Verified

- Production auth status is unavailable; unauthenticated `/api/auth/me` returns no user. Registration/login are fail-closed.
- Migration 008 provisioning limits newly provisioned profiles to student role and the reviewed server auth path does not trust unsigned identity/role headers.
- Subjective exam items no longer get arbitrary automatic score from answer length or an audio blob; pending review state is surfaced.
- RLS policies were applied/checked in a prior staging audit; this turn did not repeat authenticated policy tests.

## Blocked / not tested

- Student A cannot read Student B progress, writing, exam, game, or recording data: **Not tested**; needs two staging accounts and DB assertions.
- Teacher assignment scope/content editor/admin boundaries: **Not tested**.
- Auth/email/recovery/logout/session fixation and rate limits: **Blocked** by Preview deployment and SMTP.
- Production DB/RLS contents: **Not accessible**; no claim of empty production tables.
- Upload/media policy, voice retention/deletion, payment webhook signatures, abuse/rate limits: **Not tested**.

No secret was copied into reports, no privileged key was committed, and no production write was made. Security P0 remains open; release is blocked.
