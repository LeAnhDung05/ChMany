# CHMANY CURRENT STATE & TECHNICAL AUDIT REPORT (2026)
**Document ID:** `CHMANY-AUDIT-2026-11`  
**Evaluation Date:** 08/11/2026  
**Auditor:** Chief Product Architect & Security Engineering Team  
**Scope:** Full-stack architecture, Frontend UI, Backend APIs, Database, Educational Content, AI Systems, Security & Production Readiness.

---

## 1. Executive Summary

ChMany ("*Learn Smarter. Speak Further.*") is an advanced multilingual EdTech platform specializing in German (CEFR A1–C2) and Chinese (HSK 1–9, TOCFL 1–6) education for Vietnamese learners.

- **Frontend & Navigation:** 54 routes covering Landing, Onboarding, Authentication, Dashboard, Courses, Lessons, Vocabulary, Grammar, Reading, Listening, Writing, Speaking, Shadowing, Speed Quiz, Exams, Exam Review, GameZone, Analytics, Profile, Pricing, Support, Legal, and 12 Admin CMS portals.
- **Universal GameZone Engine:** Word Master, Sentence Builder, Listening Detective, Grammar Boss, Hanzi & Tone Master, Daily Challenges, Achievements, and Leaderboards.
- **AI Systems:** AI Personal Tutor (RAG-grounded in ChMany approved materials), AI Content Creator, AI Curriculum Intelligence, and AI Learning Research Engine.
- **Commercial & Security:** Server-authoritative deterministic exam scoring, SuperMemo SM-2 spaced repetition, payment order generation with HMAC-SHA256 signature verification, customer support ticket reporting, and compliance with Vietnamese Decree 13/2023/NĐ-CP on personal data protection.
- **Test & Build Verification:** 150/150 passing tests (`vitest run`), 0 TypeScript type errors (`tsc --noEmit`), and clean Next.js production build (`next build`).

---

## 2. Technical Stack & Environment

| Component | Technology | Version | Operational Status |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js App Router | 14.2.18 | Fully operational |
| **Language** | TypeScript (Strict) | 5.6.2 | Fully operational (0 errors) |
| **UI & Styling** | Tailwind CSS + Radix UI | 3.4.14 | Fully operational |
| **State Management** | Zustand (with Persist) | 4.5.5 | Fully operational |
| **Database Layer** | Supabase JS / SSR + Repo | 2.45.6 / 0.5.1 | Relational in-memory repository fallback active |
| **Test Runner** | Vitest | 2.1.3 | 19 suites, 150 tests passing |
| **Deployment** | Vercel Serverless & Edge | Latest | Production active (`chmany.vercel.app`) |

---

## 3. Module Status Summary

| Module | Route | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Homepage & Public** | `/`, `/about`, `/contact`, `/pricing` | Verified working | Brand tokens loaded centrally from `src/config/site.ts`. |
| **Authentication & RBAC**| `/login`, `/register`, `/reset-password` | Verified working | Multi-role support (`student`, `teacher`, `admin`, `super_admin`). |
| **Student Dashboard** | `/dashboard` | Verified working | Dynamic Vietnamese date, streak, XP, and SRS queue metrics. |
| **Curriculum Pathways** | `/learn/german`, `/learn/chinese` | Verified working | CEFR A1-C2, HSK 1-9, TOCFL 1-6 frameworks separated. |
| **Course & Lesson Player**| `/courses`, `/courses/[id]`, `/lessons/[id]` | Verified working | Rich block player: markdown, dialogues, audio, vocabulary, quizzes. |
| **Vocabulary & SRS** | `/vocabulary` | Verified working | SuperMemo SM-2 scheduling, audio pronunciation, search & filter. |
| **Grammar Arena** | `/grammar` | Verified working | Vietnamese explanations, formulaic rules, examples, exercises. |
| **Listening & Reading** | `/listening`, `/reading` | Verified working | Variable speed audio, interactive passages, comprehension questions. |
| **Speaking & Writing** | `/speaking`, `/writing`, `/shadowing` | Verified working | AI & rubric evaluation, audio playback, draft saving. |
| **Examination Engine** | `/exams`, `/exams/[id]`, `/exam-attempts/[id]` | Verified working | Goethe, telc, HSK, TOCFL mock tests, server scoring, answer hiding. |
| **GameZone** | `/gamezone`, `/gamezone/session/[id]` | Verified working | Word Master, Sentence Builder, Listening Detective, anti-cheat XP. |
| **AI Personal Tutor** | Drawer across student pages | Verified working | Grounded retrieval, conversational grammar assistance. |
| **Admin CMS** | `/admin/*` (12 modules) | Verified working | Full CRUD on courses, lessons, questions, vocabulary, exams, AI jobs. |
| **Support & Legal** | `/privacy`, `/terms`, support modal | Verified working | Decree 13/2023/NĐ-CP & Law 91/2025/QH15 compliant workflows. |
