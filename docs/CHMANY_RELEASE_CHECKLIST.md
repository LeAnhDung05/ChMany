# CHMANY PRODUCTION RELEASE CHECKLIST & VERIFICATION MATRIX
**Document ID:** `CHMANY-RELEASE-CHECKLIST-2026-11`  
**Date:** 08/11/2026  
**Author:** Release Engineering & QA Lead

---

## 1. Pre-Deployment Verification Matrix

| Category | Verification Item | Standard | Status | Verification Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **Code Quality** | TypeScript Strict Compilation | 0 type errors | **PASSED** | `tsc --noEmit` exits with 0 |
| **Linting** | Next.js ESLint Check | 0 breaking lint errors | **PASSED** | `next lint` passes |
| **Unit Tests** | Vitest Test Suite | 100% test pass rate | **PASSED** | 150/150 tests passing |
| **Integration** | Exam Lifecycle & Scoring | Deterministic grading | **PASSED** | `exam-lifecycle.test.ts` passing |
| **Security** | Solution Stripping | `sanitizeAnswers: true` | **PASSED** | Correct answers concealed prior to submission |
| **Security** | Admin Endpoint Protection | Bearer JWT / Internal Key | **PASSED** | `middleware.ts` rejects unauthenticated admin API calls |
| **Security** | File Upload Whitelist | Strict MIME & size limits | **PASSED** | Executable uploads rejected |
| **Security** | Anti-Cheat Gamification | XP capped at 300 / session | **PASSED** | Replay session claims rejected |
| **Security** | Payment HMAC Validation | SHA-256 webhook check | **PASSED** | Forged signature webhooks rejected |
| **Frontend** | 54 Routes Status | HTTP 200 OK | **PASSED** | Route crawling verified |
| **Frontend** | Desktop Language Switcher | Persistent in Navbar | **PASSED** | Toggles German / Chinese cleanly |
| **Frontend** | Vocabulary Zero Item Fix | Loads for guests/unauth | **PASSED** | Unauthenticated visitors see vocabulary |
| **Frontend** | Reading Passages | No mismatched fallbacks | **PASSED** | All reading questions have explicit texts |
| **Frontend** | Dynamic Dashboard | No hardcoded demo dates/XP| **PASSED** | Vietnamese date & real repository stats |
| **Content** | German A1/A2 Curriculum | Multi-lesson progression | **PASSED** | Comprehensive units and interactive blocks |
| **Content** | Chinese HSK 1/2, TOCFL A | Dual script & Pinyin/tones| **PASSED** | Simplified, Traditional, Bopomofo |
| **Legal** | Vietnamese Data Privacy | Decree 13/2023/NĐ-CP | **PASSED** | Export, deletion, retention policies |
| **Deployment** | Production Build | `next build` success | **PASSED** | All routes compiled and optimized |
| **Deployment** | Vercel Live Production | Edge CDN active | **PASSED** | `https://chmany.vercel.app` responding |

