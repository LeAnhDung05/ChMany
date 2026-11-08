# ChMany quality score

**Target:** 8.0/10. **Independent quality review:** not available; therefore no independently verified numeric score is issued. The gate is **not met**.

| Category | Weight | Evidence/status | Remaining defect |
|---|---:|---|---|
| Core functionality | 25% | Local routes and lesson rendering pass selected checks; auth/attempt/progress flows blocked | No usable account-backed end-to-end learning workflow |
| Educational content | 20% | Structural tests and selected feedback pass | LIMITED levels, no educator approval, no complete writing/speaking |
| UX/UI | 15% | Selected desktop browser states checked; pricing and analytics copy improved locally | Full responsive/accessibility matrix missing; production not deployed |
| Language consistency | 15% | Route and filter fixes pass local tests/browser | Production still old; database content isolation unverified |
| Persistence/reliability | 10% | Fail-closed notices are present | Repository still in memory; no write/read-after-refresh proof |
| GameZone | 5% | Game engine unit tests pass | No session/game result/XP persistence |
| Security/operations | 10% | Schema/RLS migration audit and auth fail-closed design | Real-user RLS/Auth/SMTP/Preview verification blocked |

This evidence is incompatible with an 8.0 release claim. Obtain an independent score only after the P0 blockers and end-to-end tests are complete.
