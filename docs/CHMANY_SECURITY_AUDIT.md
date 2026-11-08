# CHMANY SECURITY AUDIT & VULNERABILITY ASSESSMENT REPORT
**Document ID:** `CHMANY-SEC-AUDIT-2026-11`  
**Date:** 08/11/2026  
**Auditor:** Senior Security Engineer & AppSec Lead  
**Classification:** Internal Technical Audit / Commercial Launch Readiness

---

## 1. Executive Summary

A comprehensive application security audit was conducted covering the Next.js App Router frontend, Route Handlers, middleware, in-memory repository, and Supabase RLS policies.

12 automated security tests in `tests/unit/security-audit.test.ts` pass with 100% success. This report documents the verified defenses, identified vulnerabilities, and hardened security controls.

---

## 2. Threat Vector Assessment & Mitigations

### 2.1. Premature Examination Answer Disclosure (OWASP A01: Broken Access Control)
- **Risk:** Client-side inspection of API payloads during active exam attempts could reveal correct answers and explanations before submission.
- **Verification:** During `/api/exams/[examId]` retrieval, all question options are sanitized (`sanitizeAnswers: true`).
- **Audit Result:** `correctAnswer`, `explanationVi`, and grading rubrics are stripped from the response payload. They are only sent to the client after final submission is evaluated and saved server-side.

### 2.2. Client-Side Score Manipulation & Timing Forgery
- **Risk:** Malicious clients forging their final score or extending exam timers via local browser clock tampering.
- **Verification:** Scoring logic resides exclusively on the server in `src/services/scoring/scoring-engine.ts`. The client submits an answers map (`Record<string, any>`). The server calculates points, percentages, and pass/fail status deterministically. Start times and deadlines are server-authoritative timestamps (`startedAt`, `expiresAt`).

### 2.3. Cross-Tenant Data Access (IDOR)
- **Risk:** A student accessing another student's exam results, SRS progress, or essay submissions by tampering with `userId` or `attemptId`.
- **Verification:** The helper `canAccessAttempt(attempt, user)` strictly verifies that `attempt.userId === user.id` unless the user possesses the `admin`, `super_admin`, or assigned `teacher` role.

### 2.4. Admin Route & API Protection (RBAC)
- **Risk:** Unauthorized users invoking administrative endpoints or modifying courses and question banks.
- **Verification:** `middleware.ts` enforces that in production mode (`process.env.NODE_ENV === "production"`), requests to `/admin/*` and `/api/admin/*` require either a cryptographic Bearer token or a valid `x-internal-admin-key`. The developmental fallback of reading plaintext `x-user-role` headers or cookies is strictly disabled in production.

### 2.5. File Upload & Media Protection (OWASP A03: Injection & Unrestricted Uploads)
- **Risk:** Uploading malicious executables, script files, or oversized media to media buckets.
- **Verification:** `/api/upload` enforces a strict MIME type whitelist (`image/jpeg`, `image/png`, `image/webp`, `audio/mpeg`, `audio/ogg`, `audio/wav`, `application/pdf`) and maximum file size limits (5 MB for images, 15 MB for audio). Filenames are sanitized and randomized to prevent directory traversal.

### 2.6. Anti-Cheat & Gamification Exploits
- **Risk:** Rapid bot requests farming unlimited XP or spoofing GameZone scores.
- **Verification:** `game-reward-service.ts` tracks processed session IDs (`processedSessions` set), capping maximum XP per session to 300 XP and rejecting replay attacks or duplicate claims.

### 2.7. Payment Gateway Webhook Forgery
- **Risk:** Attackers sending fake payment confirmation webhooks to grant unauthorized Pro subscriptions.
- **Verification:** The payment webhook endpoint (`/api/payment/webhook`) requires cryptographic HMAC-SHA256 signature verification matching the gateway merchant secret. Duplicate order fulfillment is prevented via idempotency checks on `orderCode` status.

### 2.8. Vietnamese Data Privacy Compliance (Law 91/2025/QH15 & Decree 13/2023/NĐ-CP)
- **Verification:** User data export (`/api/user/export-data`), voice recording deletion (`/api/user/delete-voice-recordings`), and account deletion requests (`/api/user/request-deletion`) are implemented and accessible in user profile settings. Audio recordings are stored with explicit consent and configurable retention periods.

