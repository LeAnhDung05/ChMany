# CHMANY CURRENT STATE & TECHNICAL AUDIT REPORT
**Document ID:** `CHMANY-AUDIT-2026-11`  
**Evaluation Date:** 08/11/2026  
**Auditor:** Chief Product Architect & Security Engineering Team  
**Scope:** Full-stack architecture, Frontend UI, Backend APIs, Database, Educational Content, AI Systems, Security & Production Readiness.

---

## 1. Executive Summary

ChMany ("*Learn Smarter. Speak Further.*") is an edtech platform specializing in German (CEFR A1–C2) and Chinese (HSK 1–9, TOCFL 1–6) education.

The codebase is currently built as a Next.js 14 App Router application with Tailwind CSS, Zustand, and TypeScript. In its current state:
- **Core Educational & Exam Infrastructure:** Exceptionally solid. Complete lesson progression, measurable Can-Do objectives, deterministic server-side exam engine with auto-save and solution concealment, and spaced repetition (SM-2) algorithms are implemented and verified.
- **AI Systems:** Three sophisticated AI modules are operational (AI Learning Research Orchestrator, AI Content Creator, AI Curriculum Intelligence with gap analysis) alongside a grounded RAG AI Personal Tutor.
- **Admin CMS:** Full CRUD capabilities for Courses, Vocabulary (with CSV import), Grammar, Exercises, Exams, and AI Governance exist and pass integration tests.
- **100% Test Passing Rate:** 15 test files with **118 unit and integration tests** pass with 0 failures (`vitest run`).
- **Build Status:** Next.js production build (`next build`) compiles cleanly without TypeScript or ESLint errors; all 54 frontend routes return HTTP 200 OK.
- **Production Blockers:** The application currently relies on an in-memory repository mock layer; real Supabase credentials, transactional emails, payment gateway (VNPay/MoMo/PayOS), Vietnamese legal compliance (Decree 13/2023/NĐ-CP), customer support ticketing, and the **GameZone ecosystem** are either unintegrated or not yet implemented.

---

## 2. Technical Stack & Environment

| Component | Technology | Version | Operational Status |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js App Router | 14.2.18 | Fully working |
| **Language** | TypeScript (Strict) | 5.6.2 | Fully working (0 type errors) |
| **UI & Styling** | Tailwind CSS + Radix UI | 3.4.14 | Fully working |
| **State Management** | Zustand | 4.5.5 | Fully working |
| **Database ORM/Client**| Supabase JS / SSR | 2.45.6 / 0.5.1 | Partially working (In-memory mock active) |
| **Test Runner** | Vitest | 2.1.3 | Fully working (118/118 passing) |
| **Browser E2E** | Playwright | 1.65.0 | Requires Node.js >= 20 (Environment runs v18.20.8) |
| **AI Evaluation** | Gemini 1.5 Flash / OpenAI / Mock | Configurable | Fully working |
| **Runtime Environment**| Node.js | 18.20.8 | Active daemon on port 3000 |

---

## 3. Module-by-Module Technical Audit (14 Areas)

### 3.1. Frontend Routes & UI
- **Status:** **Fully working**
- **Tested:** Tested via automated HTTP route crawling (54/54 routes return HTTP 200).
- **Details:**
  - Landing, Onboarding, Authentication, Dashboard, Courses, Lessons, Vocabulary, Grammar, Reading, Listening, Writing, Speaking, Shadowing, Speed Quiz, Exams, Exam Review, Analytics, Profile, Pricing, Legal, and 12 Admin CMS portals all render correctly.
  - Interactive widgets (audio player, flashcards, quizzes, markdown viewer, confetti) are functional.
  - Brand identity is centrally loaded from `src/config/site.ts`.

### 3.2. Backend Services & APIs
- **Status:** **Fully working**
- **Tested:** Tested via Vitest route tests & manual curl tests.
- **Details:**
  - 37 Route Handlers under `/api/*` handle SRS reviews, exam lifecycle (start, autosave, submit), AI tutor queries, AI speaking/writing evaluation, upload security, and curriculum analysis.
  - Zod schemas validate request payloads strictly across API boundaries.

### 3.3. Database Schema & Migrations
- **Status:** **Partially working / Requires configuration**
- **Tested:** Tested via `database-seed-audit.test.ts`.
- **Details:**
  - 4 comprehensive SQL migration files exist in `supabase/migrations/`:
    - `001_initial_schema.sql`: 26 core tables (profiles, enrollments, courses, units, lessons, vocabulary, grammar, exams, submissions, audit logs).
    - `002_security_rls_hardening.sql`: Row-Level Security policies for all tables.
    - `003_ai_learning_research_engine.sql`: 11 tables for AI research and content provenance.
    - `004_curriculum_intelligence_engine.sql`: 9 tables for matrix coverage and gap tracking.
    - `supabase/seed/seed.sql`: Relational seed data.
  - **Gap:** When running locally without active Supabase credentials, the app transparently falls back to `LinguaLabRepository` in `src/lib/db/repository.ts`. Migration deployment to a live Supabase PostgreSQL instance has not been executed.

### 3.4. Authentication & Role-Based Access Control (RBAC)
- **Status:** **Partially working / Security risk identified**
- **Tested:** Tested via `security-audit.test.ts`.
- **Details:**
  - RBAC supports `student`, `teacher`, `admin`, `super_admin`.
  - Server-side helper `requireRole()` and `canAccessAttempt()` protect exam attempts and data ownership.
  - **Security Risk:** In `src/middleware.ts`, admin route protection checks headers `x-user-role` and cookies `auth-role` directly without cryptographic JWT verification. While convenient for demo role switching, in commercial production this allows header/cookie spoofing.

### 3.5. German Learning Content (CEFR A1–C2)
- **Status:** **Fully working / Requires content volume expansion**
- **Tested:** Tested via `educational-content-audit.test.ts`.
- **Details:**
  - Framework mapping: CEFR A1, A2, B1, B2, C1, C2.
  - Complete curriculum data for A1 and A2 with courses, units, lessons, Can-Do objectives, and interactive quizzes.
  - German vocabulary items have required `deArticle` (der/die/das), `dePlural`, IPA transcription, example sentences, and Vietnamese translations. Correct handling of umlauts (`ä, ö, ü, ß`).
  - Core grammar topics: Nominativ, Präsens, Akkusativ, Dativ, Wechselpräpositionen, Perfekt, Vorgangspassiv.
  - Real exam formats: Goethe-Zertifikat A1, telc Deutsch A2, Goethe-Zertifikat B1.

### 3.6. Chinese Learning Content (HSK 1–9 & TOCFL 1–6)
- **Status:** **Fully working / Requires content volume expansion**
- **Tested:** Tested via `educational-content-audit.test.ts`.
- **Details:**
  - Framework separation: Strict boundary between Mainland HSK (HSK 3.0) and Taiwanese TOCFL (Band A/B/C).
  - Vocabulary includes Simplified Chinese, Traditional Chinese, Pinyin with tone marks, Zhuyin (Bopomofo), part of speech, Vietnamese meaning, and authentic example sentences.
  - Core grammar: Câu chữ 是, Trợ từ 吗, Lượng từ 个/位/本/张, Câu so sánh chữ 比, Liên từ 因为...所以, Trợ từ 过, and Taiwanese structure 在...呢.
  - Real exam formats: HSK 1, HSK 2, TOCFL Band A.

### 3.7. Examination Engine
- **Status:** **Fully working**
- **Tested:** Tested via `exam-engine-audit.test.ts` and `exam-lifecycle.test.ts`.
- **Details:**
  - Server-authoritative deterministic scoring (`scoring-engine.ts`).
  - Answer keys and explanations are strictly stripped (`sanitizeAnswers: true`) when taking an exam; only revealed after final submission.
  - Server-enforced countdown timer with `expiresAt`.
  - Client auto-save every 15 seconds to `/api/exams/attempts/[attemptId]/autosave` with recovery on page reload.

### 3.8. AI Integrations
- **Status:** **Fully working**
- **Tested:** Tested via `ai-research-engine.test.ts`, `curriculum-intelligence.test.ts`, `ai-personal-tutor.test.ts`, and live endpoint curl.
- **Details:**
  - **AI Research Engine:** Institutional source evaluation (Goethe, DW, Chinesetest.cn, SC-TOP as Tier A), copyright check, level mapping, deduplication, and publication bridge.
  - **AI Content Creator:** Generates validated vocabulary and exercises adhering to CEFR/HSK guidelines.
  - **AI Curriculum Intelligence:** Computes syllabus coverage, identifies curriculum gaps, generates content remediation plans.
  - **AI Personal Tutor:** Grounded RAG drawer referencing ChMany curriculum with bilingual explanations (Vietnamese + German/Chinese) and sentence corrector.
  - **Multi-provider fallback:** Seamlessly falls back to deterministic local rubrics when `GEMINI_API_KEY` or `OPENAI_API_KEY` are not set.

### 3.9. Admin CMS
- **Status:** **Fully working**
- **Tested:** Tested via `admin-crud.test.ts`.
- **Details:**
  - Complete web-based management for Courses, Vocabulary, Grammar, Exercises, and Exams.
  - Real CSV file reader for bulk vocabulary import.
  - Edit and Delete modals with validation and state update.
  - Zero code modifications required for normal content management.

### 3.10. GameZone Readiness
- **Status:** **Not implemented**
- **Tested:** Tested via route probing (`/gamezone` returns 404).
- **Details:**
  - No Universal Game Engine services exist (`GameRegistry`, `GameSessionService`, `GameQuestionService`, `GameScoringService`, `GameProgressService`, etc.).
  - No GameZone database tables exist in migrations.
  - No game routes exist (`/gamezone/*`, `/admin/gamezone/*`).
  - First-wave games (Word Master, Sentence Builder, Listening Detective, Grammar Boss, Hanzi & Tone Master) are not built.

### 3.11. Mobile Responsiveness
- **Status:** **Partially working**
- **Tested:** Manual responsive design inspection.
- **Details:**
  - Navbar has a responsive mobile drawer menu with language switcher and demo role selector.
  - Lesson viewer, dashboard, and vocabulary flashcards use responsive grid classes (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`).
  - Exam drawer has a toggleable question palette.
  - **Limitation:** Standalone Playwright browser automation is blocked because the local environment runs Node.js 18.20.8 (Playwright 1.65 requires Node.js >= 20).

### 3.12. Deployment Configuration
- **Status:** **Not implemented / Requires configuration**
- **Tested:** Verified filesystem.
- **Details:**
  - No `Dockerfile` or `docker-compose.yml`.
  - No GitHub Actions CI/CD workflows (`.github/workflows/`).
  - No production domain / SSL / reverse proxy configurations.

### 3.13. Security and Privacy
- **Status:** **Partially working / Requires legal compliance update**
- **Tested:** Tested via `security-audit.test.ts`.
- **Details:**
  - Middleware injects essential security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
  - File upload validation enforces MIME type checking, size limits (15MB audio, 5MB image), and path traversal sanitization.
  - **Gaps:** Privacy policy and Terms are brief placeholders; they lack Vietnamese Decree 13/2023/NĐ-CP Personal Data Processing Notice, explicit user consent timestamps, account/data deletion request workflows, and refund policies.

### 3.14. Production Readiness
- **Status:** **Requires configuration / Requires external integrations**
- **Tested:** Full codebase audit.
- **Details:**
  - **Payment:** No integration with Vietnamese payment gateways (PayOS, VNPay, MoMo). Pro upgrade is currently simulated.
  - **Email:** Transactional emails (welcome, password reset, exam results) are simulated in console.
  - **Monitoring:** No APM or error monitoring (e.g., Sentry) configured.
  - **Support:** No customer support ticketing system or feedback reporting module.

---

## 4. Code Consistency & Duplication Analysis

1. **Brand Naming Inconsistencies:**
   - Several files still reference the legacy project name (`LinguaLab` / `lingualab.edu.vn`):
     - `src/app/contact/page.tsx`: `support@lingualab.edu.vn`
     - `src/app/admin/audit-logs/page.tsx`: sample user emails
     - `src/app/(auth)/forgot-password/page.tsx`: placeholder email
     - `src/lib/curriculum/matrix-data.ts`: curriculum URL
     - `src/lib/auth/server-auth.ts`: fallback email domain
     - `src/lib/db/repository.ts`: `class LinguaLabRepository`
     - `src/lib/db/seed-data.ts`: exam disclaimer text
     - `package.json`: `"name": "lingualab"`
     - `.env.example`: `NEXT_PUBLIC_STORAGE_BUCKET="lingualab-assets"`
2. **Empty Directories:**
   - `src/features/`: Empty directory.
   - `src/hooks/`: Empty directory.
3. **Simulated Upload in Media Admin:**
   - `src/app/admin/media/page.tsx` uses `handleSimulateUpload` instead of submitting real files to the secured `/api/upload` endpoint.

---

## 5. Summary Table: Current System Status

| Module | Status | Tested? | Blocker Severity |
| :--- | :--- | :--- | :--- |
| **Frontend UI (54 Routes)** | Fully working | Tested (HTTP 200) | Low |
| **Backend APIs (37 Endpoints)** | Fully working | Tested | Low |
| **Database Schema (4 Migrations)** | Partially working | Tested | Medium (Needs Supabase sync) |
| **Authentication & RBAC** | Partially working | Tested | High (Role spoofing in middleware) |
| **German Learning (A1-C2)** | Fully working | Tested | Low (Needs more content) |
| **Chinese Learning (HSK/TOCFL)** | Fully working | Tested | Low (Needs more content) |
| **Exam Scoring Engine** | Fully working | Tested | Low |
| **AI Systems & Tutor** | Fully working | Tested | Low |
| **Admin CMS (Full CRUD)** | Fully working | Tested | Low |
| **GameZone Ecosystem** | **Not implemented**| Tested (404) | **Critical (Core Prompt Mandate)** |
| **Mobile Responsiveness** | Partially working | Manually tested | Medium (Node 18 Playwright block) |
| **Deployment / CI/CD** | Not implemented | Verified | Medium |
| **Privacy & Decree 13/2023** | Partially working | Verified | High (Legal compliance) |
| **Payment Gateway (PayOS/VNPay)** | **Not implemented**| Verified | **Critical (Commercial release)** |
| **Customer Support Portal** | Not implemented | Verified | Medium |

