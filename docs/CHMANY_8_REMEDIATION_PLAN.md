# ChMany 8.0 remediation plan

## Checkpoint and release boundary

- Pre-change checkpoint: `checkpoint/chmany-before-8.0-2026-11-09`, tag `chmany-checkpoint-2026-11-09`, commit `943f32d`.
- Work branch: `codex/chmany-8-quality-upgrade`; no Git remote configured.
- Production deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna` is Ready at the existing `chmany.vercel.app` alias; previous deployment remains Ready for rollback.
- Staging Supabase project exists; migrations 001–008 were applied in a prior audit and tables were empty then. Preview is Ready and detects Supabase configuration; SMTP and real account workflows are unverified. Production has no environment variables.

## Phases

| Phase | Status | Evidence |
|---|---|---|
| 0 Audit/checkpoint | **Passed** | Backup branch/tag, source and deployment inspection, staging schema review. See [audit](AUDIT_CURRENT_STATE.md). |
| 1 P0 language/loading/security | **Partially implemented and smoke-tested in production** | URL framework selection, query filters, route-language switching, terminal not-found state, pending-review scoring; post-deploy smoke passed for TOCFL, HSK 1 exam/course. |
| 2 Content | **Incomplete** | Structural checks and sample learning materials exist; priority levels remain LIMITED, no independent educator approval. |
| 3 Persistence/workflows | **Blocked** | Runtime learning repository remains memory-backed; no authenticated Preview/production workflow or write/read-after-refresh was completed. |
| 4 GameZone | **Blocked** | Game engine tests pass but session start/result persistence not available. |
| 5 AI personalization | **Not verified** | No provider-backed full student-data recommendations tested. |
| 6 UI/UX | **Partial** | Local pricing/Pro copy and fabricated analytics corrected; no full responsive/accessibility sweep. |
| 7 Commercial/legal | **Partial / not approved** | No payment test; legal pages require Vietnamese counsel review. |
| 8 Staging QA/release | **Partial; platform readiness blocked** | Preview and production code deployments are Ready; selected smoke checks passed. Full E2E/RLS, data persistence, payment sandbox, responsive matrix, and rollback rehearsal remain outstanding. |

Continue in order. Do not promote until all P0 workflows, storage isolation, content review, staging E2E, and rollback rehearsal pass.
