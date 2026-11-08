# Critical Bugs and Release Blockers

**Audit date:** 2026-11-09  
**Environment:** Live production, read-only except transient answer selections in browser memory. No production code/data changes were made.

| ID | Severity | Finding | Evidence | Status / action |
|---|---|---|---|---|
| CB-01 | P1 | Registration and login are disabled in production. | `/api/auth/status` returns `available:false`; both pages say auth is not configured and disable submit controls. | **Confirmed.** Reopen only after staging Auth/email configuration and end-to-end verification. User specifically asked to reopen; the provider is currently the blocker. |
| CB-02 | P1 | Durable learning progress and learner-owned records are unavailable. | Course/lesson pages disable progress actions; exam sessions and results are disabled; SRS queue API returns 401 without a session; dashboard says metrics are unavailable. | **Confirmed as product limitation.** No staging database or Supabase credentials were available, so no persistence/RLS fix could be staged. |
| CB-03 | P1 | Game sessions cannot start or be saved. | All three game setup pages disable “Phiên chơi chưa khả dụng”; daily challenges, achievements, and leaderboard APIs return 503. | **Confirmed.** No session was created or finished. Staging persistence is required before testing session, score, XP, and analytics. |
| CB-04 | P2 | TOCFL deep link does not select TOCFL on first render. | `/learn/chinese?track=tocfl` initially showed the HSK track; clicking “Khung TOCFL” switched to the expected Band A–C content. | **Confirmed.** Needs a staged route-state fix and browser recheck. |
| CB-05 | P2 | Pricing and Pro upsells overstate available functionality. | Pricing lists practice exams as available, but every visible exam start control is disabled; vocabulary and higher exam cards also show Pro unlock controls while the pricing page says Pro/payment is unavailable. | **Confirmed.** Correct the “available” claim and label or remove Pro actions until entitlement and payment flows pass. No payment control was clicked. |
| CB-06 | P2 | Course availability labels overstate delivered depth. | German path marks upper levels available despite no C1/C2 course; Chinese path marks HSK 5/6/TOCFL C available while stating courses are being updated. B1/B2 and HSK3/4/TOCFL B have only 2 lessons each. | **Confirmed.** Clarify availability per level/course; do not count a pathway label as complete learning content. |
| CB-07 | P2 | Student dashboard renders without authentication. | Direct unauthenticated `/dashboard` request rendered a generic dashboard. It contained no personal metrics and disclosed no account data. | **Confirmed route-gating gap.** Verify intended guest behavior and gate student-specific surfaces in staging. No personal data leak was observed. |
| CB-08 | P2 | Speaking recording did not start in the tested browser. | Clicking “Bắt đầu ghi âm” left the UI at 00:00 with no recording indicator or permission prompt. The page says scoring/saving are unavailable. | **Confirmed interaction failure in this environment.** Microphone capture, permission, replay, and device compatibility need a staged browser test. |
| CB-09 | P2 | Writing tasks cannot be submitted for evaluation. | Both writing routes say responses will not be sent or mock-graded; rubric button is disabled. Chinese prompt is HSK 3 despite the stated HSK 1–2 priority. | **Confirmed limitation.** Do not advertise evaluated writing until provider, privacy consent, and persistence pass. |
| CB-10 | P2 | Live Supabase records and RLS remain unverifiable. | No database connector/access was available. Public APIs report auth/persistence unavailable, but do not expose table contents or deployed policy definitions. | **Blocked.** Requires staging project access and a test account to verify real records, language isolation, and RLS as both anonymous and authenticated users. |
| CB-11 | P2 | Exam history's empty state can be mistaken for a verified empty database. | `/exam-history` says there are no results while no learner is authenticated, exam starts are disabled, and no database query was available. | **Confirmed UI ambiguity.** Show storage/auth unavailable instead of asserting that no results exist until the account's records have been queried. |

## Staging and production safety

No staging URL or staging Supabase project was available; this workspace also has no configured Git remote or Vercel CLI. Confirmed issues were documented but not changed in the local application. No production deployment, destructive operation, payment, account creation, or database write was performed. These findings are not a staging fix verification.

## Minimum gates before a release

1. Configure a staging Supabase Auth project and email verification callbacks; verify registration through logout/session recovery.
2. Connect durable progress, SRS, exam, GameZone session/result, XP, and analytics storage; verify RLS with real test accounts and language-separated records.
3. Fix TOCFL deep-link selection and correct per-level availability labels.
4. Disable or clearly label Pro actions until subscription entitlements and payment workflow are tested end to end.
5. Re-test speaking recording and writing evaluation in a real browser with configured providers and explicit user consent.

