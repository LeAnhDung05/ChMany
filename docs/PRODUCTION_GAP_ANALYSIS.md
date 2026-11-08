# Production gap analysis

## Production and candidate are separate

Production is the Vercel deployment `dpl_JCVH5PLM1TfgHRKqbpLPCFxdxkqW`, created 2026-11-08 and marked READY. It has no production Supabase environment variables. Production browser/API findings in [LATEST_PRODUCTION_TEST.md](LATEST_PRODUCTION_TEST.md) remain current; local commits have not been deployed.

## Blocker map

| Gap | Production evidence | Candidate change | Staging evidence | Release state |
|---|---|---|---|---|
| Auth | readiness false; registration/login disabled | auth routes fail closed until provider configured | Supabase staging project exists; SMTP absent; no Preview deployment | Blocked |
| Database | no production connection | existing repository still memory-backed | schema/migrations applied; curriculum/student tables empty | Blocked |
| Language routing | TOCFL/query level issues in live browser | URL context, exact filters, language-specific learning routes | local browser passed deep links | Not deployed |
| Learning content | UI renders modest seed inventory | labels LIMITED; sample answer explanations/lesson structure | no content rows or editorial approval | Incomplete |
| Progress/exams | disabled or unavailable | subjective answers now pending review; persistence gates remain | no user result records | Blocked |
| GameZone | catalog exists; session APIs unavailable | tests cover engine only; session start remains unavailable | no game records | Blocked |
| Pricing | Pro/payment not sold, older copy overstates exams | local copy/upsell corrections | not deployed | Candidate-only |

## Staging deployment

Supabase project and encrypted Preview public-key environment entries exist. Vercel CLI deployment is blocked by invalid authentication; dashboard is at login. No code was promoted and production remains unchanged. To continue, re-authenticate Vercel through its supported login flow, deploy Preview, configure/test SMTP, seed only approved material, and rerun browser/API/DB tests there.
