# Authentication Test

**Production target:** [https://chmany.vercel.app](https://chmany.vercel.app)  
**Run:** 2026-11-09. No credentials or test account were supplied; no registration or password form was submitted.

## Results

| Workflow/test | Result | Evidence |
|---|---|---|
| Registration page | **Failed** | `/register` renders, but copy says registration is paused until authentication is configured. Language controls, consent checkbox, reveal-password, and submit controls are disabled. |
| Login page | **Failed** | `/login` renders, but copy says login is paused until authentication is configured. The login button is disabled. |
| Auth readiness API | **Failed** | `GET /api/auth/status` returned 200 with `available:false` and a message that authentication is not configured. |
| Current session API | **Passed: anonymous result** | `GET /api/auth/me` returned `authenticated:false`, `user:null`, and `enrollments:[]`. |
| Email verification | **Blocked** | Registration cannot start, so no verification email or callback could be tested. |
| Login with a real account | **Blocked** | No enabled login control and no supplied test credentials. |
| Session persistence/recovery | **Blocked** | No session was created; reload and recovery after authentication could not be tested. |
| Logout | **Blocked** | No authenticated session existed to log out. |
| Protected route gate | **Failed** | Direct unauthenticated navigation to `/dashboard` rendered a generic learner dashboard instead of redirecting to login. It disclosed no personal progress and explicitly says metrics are unavailable. No account-specific data was present. |
| Actual Supabase users/RLS | **Blocked** | No Supabase connection, service access, or authenticated test account was available. The public readiness response does not expose database records or deployed RLS policy definitions. |

Registration form evidence: [production-registration-disabled.jpg](production-registration-disabled.jpg).

## Staging configuration status

- The user has created a separate Supabase project for ChMany. The staging project has migrations 001–008 applied, including auth/profile provisioning and RLS policies, as recorded by the prior staging audit. Curriculum and learner tables were empty at that time.
- Vercel Preview has encrypted public Supabase URL and anon-key environment entries. No secret values are included in this report.
- Supabase Auth email confirmation is enabled, but custom SMTP delivery is not configured. Real verification email delivery is therefore **Blocked**.
- Preview is now deployed and its readiness API returned `available:true`, which only confirms that environment values are detected. No registration or login flow was completed and SMTP delivery remains unverified. Production deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna` has no Production environment variables; its auth status returns `available:false`. No production auth settings or user records were changed.

The staging schema and public keys alone do not prove sign-up, email delivery, session persistence, or protected-route behavior. Those remain **Not tested / Blocked** until a Preview deployment and mail delivery are available.

## Registration and login reopening

The live site cannot safely be reopened by changing only the button state: its own readiness endpoint reports that the authentication provider is not configured. Enabling the form without a working provider would create a misleading and nonfunctional path. Configure a staging Supabase Auth project and its Vercel Preview environment (project URL, public anon key, email verification/callback URLs, and mail delivery) first, then verify registration, confirmation email, login, session recovery, logout, and RLS before promoting the configuration.

No production auth settings were changed in this audit.

