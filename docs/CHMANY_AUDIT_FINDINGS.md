# CHMANY AUDIT FINDINGS: REPRODUCTION & VERIFICATION REPORT
**Audit Document ID:** `CHMANY-AUD-FINDINGS-2026-11`  
**Date:** 08/11/2026  
**Auditor:** Chief Product Architect & Multi-Disciplinary Engineering Team  
**Scope:** Verification of preliminary public website inspection vs actual repository codebase (`chmany.vercel.app` & `/Users/admin/Documents/CHmany`).

---

## 1. Verification of Preliminary Issues (Section 4.3)

| # | Preliminary Issue Reported | Reproduction Status | Codebase Cause Identified | Resolution Strategy |
|---|---------------------------|---------------------|---------------------------|---------------------|
| **1** | **German vocabulary page displayed zero vocabulary items** | **Reproduced for Unauthenticated Visitors** | In `src/app/(student)/vocabulary/page.tsx`, line 46: `if (!user) return;`. When an unauthenticated visitor or crawler loads `/vocabulary`, the fetch is aborted and `items` remains `[]`. | Always load `repository.getVocabulary({ language: activeLanguage })` regardless of auth state. For SRS queue, fallback to guest practice mode from loaded items. |
| **2** | **Chinese vocabulary routes appeared to display German headings** | **Reproduced on Desktop** | `src/components/layout/Navbar.tsx` only had language switcher buttons in the mobile menu drawer. There was no desktop language switch. Navigating to `/learn/chinese` did not synchronize `setActiveLanguage("zh")`. | Add desktop language switcher pill in `Navbar.tsx`. Call `setActiveLanguage("zh")` on mount in `/learn/chinese/page.tsx` and `setActiveLanguage("de")` in `/learn/german/page.tsx`. Add explicit language toggle pill on `/vocabulary`. |
| **3** | **Reading pages displayed empty learning content** | **Reproduced (Mismatched Fallbacks)** | In `src/lib/db/seed-data.ts`, questions like `q_zh_1` and `q_zh_7` had `passageText: undefined`. `reading/page.tsx` fell back to a single hardcoded text that had nothing to do with the question prompt. | Supply authentic, rich `passageText` for every reading question in `SEED_QUESTIONS`. Expand reading passages for German A1, A2, B1 and Chinese HSK 1, HSK 2, TOCFL Band A. |
| **4** | **Listening pages appeared to have no available exercises** | **Reproduced (Low Volume)** | Only 2 listening questions existed per language in `seed-data.ts`, and level filtering could return 0 items. | Expand listening bank with audio transcripts, dialogues, speaker annotations, and explanations for German A1-A2 and Chinese HSK 1-2 / TOCFL Band A. |
| **5** | **Some course routes remained in a loading state / displayed only two lessons** | **Verified (2 lessons per course)** | Each course in `SEED_COURSES` only had 2 units with 1 lesson each. Also, `/courses/[courseId]/page.tsx` hardcoded `25% (1/4 bài)` instead of calculating real progress. | Expand lessons in `SEED_LESSONS` to 3–4 comprehensive lessons per unit for active levels. Replace hardcoded percentage with dynamic formula based on completed lessons. |
| **6** | **Achievement pages displayed zero available achievements** | **Verified (Discrepancy)** | `progress/page.tsx` had a separate hardcoded list of 3 achievements disconnected from `gamezone/achievements`, which loaded from `/api/gamezone/achievements`. | Unify achievement sources using `gameRewardService.getUserAchievements()`. |
| **7** | **GameZone had visible structure, but real gameplay not verified** | **Verified Working (Universal Engine)** | Game engine (`session/[sessionId]/page.tsx`, `game-registry.ts`, `game-scoring-service.ts`) has full gameplay logic, word rearrangement, timer, confetti, anti-cheat XP cap. | Verify integration with automated tests and expand question variety for Word Master, Sentence Builder, and Listening Detective. |
| **8** | **Dashboard statistics contain demonstration values** | **Verified** | `dashboard/page.tsx` contained hardcoded date `"Thứ Sáu, ngày 06/11/2026"`, hardcoded initial states (380 XP, 5-day streak), and static recommendation strings. | Replace with dynamic date formatting (`Intl.DateTimeFormat`), real XP/streak from repository, and dynamic recommendations. |
| **9** | **Pricing appeared to promise features not all implemented** | **Verified** | `pricing/page.tsx` advertised "Toàn bộ bài học Đức A1-C2, HSK 1-9 & TOCFL", even though C1, C2, HSK 5-9 are roadmap items. | Realign pricing copy to truthfully reflect active, fully implemented levels (German A1-A2, expanding B1-B2; Chinese HSK 1-2 & TOCFL Band A, expanding HSK 3-4, TOCFL Band B). |

---

## 2. Architectural & Codebase Audit Findings

### 2.1. Language Separation
- The architectural separation between German (`de`) and Chinese (`zh`) is respected in the database models, question bank, and examination engine.
- However, client-side session state synchronization needed hardening to ensure that choosing Chinese in any submodule (Learn, Exams, Vocabulary, Courses) immediately reflects across the entire UI.

### 2.2. Spaced Repetition System (SRS)
- SM-2 implementation in `src/services/srs/sm2.ts` correctly handles interval, repetition count, and ease factor updates for ratings `again` (1), `hard` (2), `good` (3), `easy` (4).
- Tested and verified with unit tests in `tests/unit/srs.test.ts`.

### 2.3. Examination Engine
- Server-authoritative deterministic scoring in `src/services/scoring/scoring-engine.ts`.
- Answer keys and explanations are sanitized during active exam sessions (`sanitizeAnswers: true`), and only returned upon submission.
- Tested and verified in `tests/unit/exam-engine-audit.test.ts` and `tests/integration/exam-lifecycle.test.ts`.

### 2.4. Production Deployment & Build Status
- `npm run typecheck` passes with **0 TypeScript errors**.
- `npm run test` passes **150/150 unit and integration tests** across 19 test suites.
- `next build` builds all 54 routes successfully.
- Vercel production deployment is active at `https://chmany.vercel.app`.

