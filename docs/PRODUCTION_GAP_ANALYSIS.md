# Production gap analysis

## Production and candidate are separate

Production alias `chmany.vercel.app` now maps to Ready deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna`; the previous deployment `dpl_JCVH5PLM1TfgHRKqbpLPCFxdxkqW` remains Ready for rollback. Production has no Supabase environment variables. Post-deploy smoke passed for selected route/pricing checks; authentication, durable data, and student workflows remain blocked. See [LATEST_PRODUCTION_TEST.md](LATEST_PRODUCTION_TEST.md).

## Blocker map

| Gap | Production evidence | Candidate change | Staging evidence | Release state |
|---|---|---|---|---|
| Auth | readiness false; registration/login disabled | auth routes fail closed until provider configured | Preview is Ready and detects config; SMTP and project identity unverified | Blocked |
| Database | no production connection | existing repository still memory-backed | schema/migrations applied; curriculum/student tables empty | Blocked |
| Language routing | TOCFL deep-link hydration mismatch before update | URL context, exact filters, language-specific learning routes | local browser and post-deploy TOCFL smoke passed | Selected fix deployed; broader routes not re-tested |
| Learning content | UI renders modest seed inventory | labels LIMITED; sample answer explanations/lesson structure | no content rows or editorial approval | Incomplete |
| Progress/exams | disabled or unavailable | subjective answers now pending review; persistence gates remain | no user result records | Blocked |
| GameZone | catalog exists; session APIs unavailable | tests cover engine only; session start remains unavailable | no game records | Blocked |
| Pricing | Older copy overstated exam/Pro availability | unavailable-state copy and disabled/removed upsells | production `/pricing` now separates availability; payments remain off | Correction deployed; complete CTA sweep unverified |

## Staging deployment

Preview deployment `dpl_2i9VGhredavNF42uvYcjUBCtjXs8` and production deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna` are Ready. Preview auth status detects configuration but does not prove the project target, migrations, SMTP, or successful writes. Production has no environment variables. Configure a dedicated production Supabase project separately, test SMTP and real student workflows in staging, then verify persistence/RLS and rerun browser/API/DB checks before enabling auth or payments.
