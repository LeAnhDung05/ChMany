# ChMany 8.0 remediation checklist

## Phase 0: Audit
- [x] Checkpoint repository with branch and tag.
- [x] Inspect actual production deployment and live UI/API behavior.
- [x] Inspect Supabase migrations, readiness guards, in-memory repository, and test commands.
- [x] Complete auditable findings report with evidence and resolution status.

## Phase 1: Language and route correctness
- [x] Add and pass route parser tests for HSK/TOCFL selection.
- [x] Make direct `/learn/chinese?track=tocfl` display TOCFL in local candidate.
- [x] Filter `/exams` by `lang`, `track`, and `level` in local candidate.
- [x] Prevent stale `track`/`level` when switching languages.
- [ ] Recheck German, Chinese, course, vocabulary, grammar, listening, reading, writing, speaking, and exam routes in Preview.

## Phase 2: Educational content
- [x] Audit current seeded lesson/vocabulary/grammar/listening/reading/writing/speaking/exam records for German A1-A2, HSK1-HSK2, and TOCFL Band A.
- [x] Mark priority curricula LIMITED/COMING_SOON according to actual content and review status; priority levels remain LIMITED.
- [ ] Add only reviewable material with objectives, explanations, genuine practice, answer keys, and feedback.

## Phase 3: Persistence and workflow
- [ ] Confirm staging database content and RLS state.
- [ ] Persist course progress, SRS reviews, and examination attempts/results in Supabase.
- [ ] Test login/email verification, enrollment, lesson progress, SRS, exams, and recovery using staging accounts.
- [ ] Keep sign-up verification blocked until SMTP is configured.

## Phase 4: GameZone
- [ ] Verify all three games have real question queues and server-authoritative scoring.
- [ ] Persist result/XP and verify after refresh/logout-login.
- [ ] Leave achievements/daily challenges unavailable until backed by real records.

## Phase 5: Staging QA and release
- [x] Run TypeScript, lint, unit/integration tests, and production build on local candidate.
- [ ] Deploy and verify Preview (blocked by invalid Vercel token/dashboard login; Supabase staging project exists).
- [ ] Update release blockers and evidence-based quality score.
- [ ] Production deployment remains pending a passing staging review.
