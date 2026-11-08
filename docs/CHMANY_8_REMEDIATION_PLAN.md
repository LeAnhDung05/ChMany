# ChMany 8.0 remediation plan

## Checkpoint and release boundary

- Pre-change checkpoint: `checkpoint/chmany-before-8.0-2026-11-09`, tag `chmany-checkpoint-2026-11-09`, commit `943f32d`.
- Work branch: `codex/chmany-8-quality-upgrade`; no Git remote configured.
- Production deployment `dpl_JCVH5PLM1TfgHRKqbpLPCFxdxkqW` was not modified.
- Staging Supabase project exists; migrations 001–008 are applied. Data tables were empty in prior audit. Vercel Preview deploy is blocked by invalid CLI authentication; SMTP is unconfigured.

## Phases

| Phase | Status | Evidence |
|---|---|---|
| 0 Audit/checkpoint | **Passed** | Backup branch/tag, source and deployment inspection, staging schema review. See [audit](AUDIT_CURRENT_STATE.md). |
| 1 P0 language/loading/security | **Partially implemented and locally tested** | URL framework selection, query filters, route-language switching, terminal not-found state, pending-review scoring; production not redeployed. |
| 2 Content | **Incomplete** | Structural checks and sample learning materials exist; priority levels remain LIMITED, no independent educator approval. |
| 3 Persistence/workflows | **Blocked** | Runtime learning repository remains memory-backed; no Preview app or test account. |
| 4 GameZone | **Blocked** | Game engine tests pass but session start/result persistence not available. |
| 5 AI personalization | **Not verified** | No provider-backed full student-data recommendations tested. |
| 6 UI/UX | **Partial** | Local pricing/Pro copy and fabricated analytics corrected; no full responsive/accessibility sweep. |
| 7 Commercial/legal | **Partial / not approved** | No payment test; legal pages require Vietnamese counsel review. |
| 8 Staging QA/release | **Blocked** | No Preview deployment; no production release. |

Continue in order. Do not promote until all P0 workflows, storage isolation, content review, staging E2E, and rollback rehearsal pass.
