# ChMany 8.0 quality remediation

## Audit snapshot

- Checkpoint: `checkpoint/chmany-before-8.0-2026-11-09` and tag `chmany-checkpoint-2026-11-09`, both at `943f32d`.
- Work branch: `codex/chmany-8-quality-upgrade`.
- Production: Vercel deployment `dpl_JCVH5PLM1TfgHRKqbpLPCFxdxkqW`, READY, created 2026-11-08 UTC; Vercel reports no production environment variables and no Git source metadata.
- Production `/api/auth/status` reports `available: false`. `/api/gamezone/games` lists definitions, while achievements and daily challenges return 503. Student data readiness is explicitly false.
- Content and course records are currently loaded from in-memory `SEED_*` arrays in `src/lib/db/repository.ts`; student attempts, SRS reviews, progress, game sessions, XP, and results are in memory. Supabase staging has migrations/RLS but zero curriculum/student records. Preview has only the public URL/key environment entries. SMTP is not configured.
- Real browser: `/learn/chinese?track=tocfl` rendered HSK content because the page initialized its framework tab to HSK and ignored the URL. `/exams?lang=zh&level=HSK+1` displayed all Chinese exams despite a selected level. This branch now fixes URL-driven framework selection, framework/level filtering, and same-language query preservation; Preview verification is pending. The HSK1 course detail rendered four lessons; progress was unavailable. Chinese vocabulary and grammar rendered seeded content; listening/reading mixed HSK and TOCFL activities. Writing used an HSK3 task; speaking used an HSK2 task.
- Follow-up live check: production TOCFL route briefly rendered Band A then reverted to HSK 3.0 after hydration, confirming deployed code still has the URL/client-state bug. Local candidate selects TOCFL at first render. Production and local source also disagree on HSK framework labels.
- Local browser candidate verified German route switching, exact HSK1 exam filtering, correct HSK1 course ID, pricing status, and the no-data analytics state.
- No production mutations were performed.

## Architecture decisions

- Keep Next.js App Router, TypeScript, existing Supabase setup, and current UI.
- Treat route parameters as the source of selected language/framework/level. Invalid framework values must produce an explicit selection state, not silently show HSK.
- Keep course content explicitly labeled as local seed data until a production content store is verified. Do not describe memory-backed attempts or reviews as persistent.
- Use additive migrations and seed only reviewed curriculum records into staging. Never apply changes to production during this remediation.

## Ordered work

### Phase 0 — Audit and checkpoint

- [x] Create a local checkpoint branch and tag before edits.
- [x] Inspect repository, migrations, tests, and current Vercel production deployment.
- [x] Record initial production evidence and blockers in audit documentation.

### Phase 1 — P0 route/context and reliability fixes

- [x] Make the Chinese learning path derive HSK/TOCFL from `track`, preserve browser history, and reject invalid values visibly.
- [x] Filter exams by selected language, framework, and level; ensure switching language clears incompatible context parameters.
- [x] Add regression tests; full local suite, typecheck, lint, and build pass. Preview browser verification remains blocked.
- [x] Make language-specific learning routes authoritative and clear incompatible framework/level context when switching languages.
- [ ] Audit course detail loading/not-found/error states and content query paths in Preview.

### Phase 2 — Curriculum quality and availability

- [x] Audit A1/A2, HSK1/2, TOCFL Band A seed records against structural content gates.
- [x] Correct inaccurate framework labels and display LIMITED/COMING_SOON from actual published course/lesson counts; none are marked AVAILABLE without editorial review.
- [x] Remove inaccurate full-mock claims from German A1/A2 and HSK1/2 practice exams; hide mismatched HSK3/4 drafts from learners.
- [x] Remove hardcoded analytics scores and sample mistakes; aggregate only graded examination sections.
- [x] Align local pricing and upgrade surfaces with unavailable paid plans and mock-exam sessions.
- [ ] Complete pedagogical review and TOCFL Level 1-specific curriculum; staging DB has not been seeded.

### Phase 3 — Persistence and assessment

- [ ] Verify Supabase staging schema, RLS, and actual curriculum/user records (schema is migrated; content/student tables remain empty).
- [ ] Connect student progress, SRS, writing/speaking submissions, and exam attempts to server-authoritative persistence or keep those controls unavailable with honest UI until implemented.
- [ ] Test authenticated workflows and isolation with disposable staging accounts only after email delivery is configured.

### Phase 4 — GameZone

- [ ] Verify session lifecycle, validation, scoring, XP, and result persistence against the staged schema.
- [ ] Keep achievements and daily challenges hidden/unavailable until they have real definitions and persisted criteria.
- [ ] Complete and refresh a game session in staging; verify stored results.

### Phase 5 — Release QA

- [x] Run TypeScript, lint, unit/integration tests, and production build on the local candidate.
- [ ] Deploy a Vercel Preview/staging release and verify it in a real browser (blocked: invalid CLI token; Vercel dashboard requires login).
- [ ] Publish an evidence-based quality score and release blockers; production remains untouched until staging is accepted.

## Acceptance criteria

- Direct HSK and TOCFL routes show the matching framework in the URL, selected control, heading, course list, and exam links.
- German routes never return Chinese content and Chinese routes never return German content; exam queries also respect framework and level.
- No indefinite course loading state; loading, success, not-found, unpublished, and error states are distinct.
- Student results are only called saved when verified in Supabase after refresh and session recovery.
- Game results, scoring, XP, achievements, and challenges are not represented as functional without a real persisted workflow.
- Staging checks pass before any production update.

## Risks and known blockers

| Risk/blocker | Impact | Mitigation |
|---|---|---|
| Production has no Vercel environment variables | Auth and durable data are unavailable in current production | Keep production unchanged; verify Preview env and Supabase staging separately |
| Supabase staging content tables are empty | Real DB content queries cannot yet supply courses/material | Audit and import only reviewed curriculum data into staging |
| Vercel CLI token invalid and dashboard logged out | No Preview application deployment despite staging project and encrypted public env entries | Re-authenticate Vercel, deploy Preview only, then run staging browser/API/DB smoke tests |
| SMTP is not configured for public email delivery | Registration/email verification E2E is blocked | Require user-configured SMTP in Supabase dashboard before live email testing |
| No Vercel Git source metadata or local Git remote | Cannot compare production commit to a GitHub source ref | Record deployment ID/build time and compare browser/API behavior to local build |
| Learning/game data remains process memory | Refresh, instance changes, and logout lose records; production endpoints are disabled | Implement/test DB persistence in staging before exposing workflows |
