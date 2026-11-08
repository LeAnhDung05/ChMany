# API Documentation - LinguaLab

All endpoints are built using Next.js Route Handlers (`/api/*`) and secured with JWT session authentication and role-based authorization.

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

## 4. AI Evaluation Endpoints

### `POST /api/ai/evaluate-writing`
- **Description:** Submits student German/Chinese writing for rubric scoring and diagnostic feedback.
- **Payload:** `{ "prompt": "...", "content": "...", "language": "de", "targetLevel": "B1" }`
- **Response:** `200 OK` `{ "estimatedBand": "B1", "taskAchievementScore": 8, "grammarNotes": [...], "suggestionsVi": "..." }`

