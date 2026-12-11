# API Documentation - ChMany

All endpoints are built using Next.js 14 Route Handlers (`/api/*`) and secured with Supabase Auth session validation, role-based authorization (RBAC), Zod schema validation, distributed rate limiting (with fail-closed protection on sensitive auth/payment/privacy routes), and tiered daily AI quotas.

---

## 1. Authentication & User Management

### `POST /api/auth/register`
- **Description:** Registers a new learner profile.
- **Payload:** `{ "email": "user@example.com", "password": "...", "fullName": "Nguyễn Văn A" }`
- **Response:** `201 Created` with profile object.

### `GET /api/user/profile`
- **Description:** Fetches current user profile, roles, and language enrollments.
- **Response:** `200 OK` `{ "profile": {...}, "roles": ["student"], "enrollments": [...] }`

### `POST /api/user/enrollments`
- **Description:** Updates or enrolls in a language pathway.
- **Payload:** `{ "languageCode": "de", "targetFramework": "cefr", "targetLevel": "A1", "learningGoal": "study_abroad" }`

---

## 2. Examination Endpoints

### `POST /api/exams/[examId]/start`
- **Description:** Creates an active examination attempt, calculates server-authoritative `expires_at`, initializes answers.
- **Response:** `200 OK` `{ "attemptId": "...", "startedAt": "...", "expiresAt": "...", "sections": [...] }` (Note: `correct_answer` fields are completely omitted from response).

### `POST /api/exams/attempts/[attemptId]/autosave`
- **Description:** Periodically saves in-progress student answers.
- **Payload:** `{ "answers": [{ "questionId": "...", "studentAnswer": "...", "isFlagged": false }] }`
- **Response:** `200 OK` `{ "savedAt": "...", "timeRemainingSeconds": 1420 }`

### `POST /api/exams/attempts/[attemptId]/submit`
- **Description:** Finalizes the exam, locks against double submission, executes deterministic server-side grading, and saves score breakdown.
- **Payload:** `{ "answers": [...] }`
- **Response:** `200 OK` `{ "result": { "totalScore": 82.5, "maxScore": 100, "isPassed": true, "sectionScores": {...} } }`

---

## 3. Spaced Repetition (SRS) Endpoints

### `GET /api/srs/queue?language=de`
- **Description:** Fetches words currently due for review based on the SM-2 algorithm.
- **Response:** `200 OK` `{ "dueCount": 15, "items": [...] }`

### `POST /api/srs/review`
- **Description:** Records a review rating (`again`, `hard`, `good`, `easy`) and updates interval & ease factor.
- **Payload:** `{ "vocabularyId": "...", "rating": "good" }`
- **Response:** `200 OK` `{ "nextReviewAt": "2026-11-09T...", "intervalDays": 3, "easeFactor": 2.6 }`

---

## 4. AI Evaluation, Tutor & Quota Endpoints

### `GET /api/ai/quota`
- **Description:** Returns the authenticated learner's current daily AI quota usage and remaining allowance across `tutor`, `writing_eval`, `speaking_eval`, and `roleplay` (tier-aware: `free` vs `pro` vs `staff`).
- **Response:** `200 OK` `{ "success": true, "tier": "free", "usageDate": "YYYY-MM-DD", "resetAt": "...", "features": { ... } }`

### `POST /api/ai/tutor`
- **Description:** Grounded Vietnamese AI Tutor chat and sentence checker using live published Supabase catalog RAG (strictly isolated by `language`: `de` or `zh`). Enforces per-account daily quota (`X-AI-Quota-*` headers; HTTP `429 AI_DAILY_QUOTA_EXCEEDED` when exhausted).

### `POST /api/ai/evaluate-writing`
- **Description:** Submits student German/Chinese writing for rubric scoring and diagnostic feedback (learning estimate only, not an official Goethe/HSK/TOCFL certificate score). Enforces daily AI quota and logs usage/provider telemetry.
- **Payload:** `{ "prompt": "...", "content": "...", "language": "de", "targetLevel": "B1" }`
- **Response:** `200 OK` `{ "estimatedBand": "B1", "overallScore": 78, "taskAchievement": 8, "feedbackVi": "...", "corrections": [...] }`

### `POST /api/ai/evaluate-speaking`
- **Description:** Evaluates spoken transcript or audio payload via Gemini with Vietnamese diagnostic feedback and enforces daily AI quota.

### `POST /api/ai/roleplay`
- **Description:** Interactive scenario-based German/Chinese conversation practice with daily AI quota enforcement and latency telemetry.

