# ChMany Exam Center & Analytics 2.0 — Source Audit & Upgrade Plan

> Branch: `feat/chmany-2.0-uiux-foundation`
> Scope: `/exams` ([src/app/(student)/exams/page.tsx](../src/app/(student)/exams/page.tsx)) and `/analytics` ([src/app/(student)/analytics/page.tsx](../src/app/(student)/analytics/page.tsx))

---

## 1. Existing Architecture & Reusable Core

### Routes & Pages Audited
- `src/app/(student)/exams/page.tsx` (576 lines — monolithic exam catalog page).
- `src/app/(student)/exams/layout.tsx` (SEO metadata — preserve unchanged).
- `src/app/(student)/analytics/page.tsx` (234 lines — minimal exam-only analytics view that predates `LearnerAnalyticsPanel`).
- `src/app/(student)/exams/[examId]/page.tsx`, `/exam-attempts/[attemptId]`, `/exam-history` — preserve intact (already verified by P0 and Phase 3 E2E suites).

### Reusable Services, APIs & Components (DO NOT rewrite or break)
| Layer | Module / Endpoint | Status | Notes |
|---|---|---|---|
| Exam Blueprints | `src/lib/exams/exam-blueprints.ts` | Preserve intact | Official Goethe/telc/HSK 2.0/HSK 3.0/TOCFL specs + `AI_EVALUATION_DISCLAIMER_VI` |
| Analytics Engine | `src/lib/analytics/learner-analytics-engine.ts` (`buildLearnerAnalyticsReport`) | Preserve intact | Pure deterministic 4-skill readiness, exam trend & next-step recommendations |
| Exam Skill Summary | `src/lib/analytics-summary.ts` (`summarizeExamSkills`) | Preserve intact | Strictly excludes `pending_review` exam results from skill averages |
| Analytics Widget | `src/components/analytics/LearnerAnalyticsPanel.tsx` | Reuse directly | Supports `preloadedSkillLogs`, used on `/dashboard` & `/progress` |
| Exam APIs | `GET /api/catalog/exams`, `GET /api/exams/attempts` | Preserve intact | Single `/api/exams/attempts` endpoint already returns both `{ attempts, results }` |
| Progress APIs | `GET /api/progress/summary`, `GET /api/skills/practice-log`, `GET /api/srs/queue` | Preserve intact | Unified Supabase + RLS persistence via `browserLearningClient` |
| Subscription UI | `src/components/subscription/UpgradeModal.tsx` | Reuse directly | Handles Pro-locked exam prompts cleanly |

---

## 2. Data Inventory & States

| Data | Source / API | Loading / Empty / Error State | Persisted in Supabase |
|---|---|---|---|
| Published examinations | `GET /api/catalog/exams?lang=` | Needs skeleton cards + retry button on error + honest empty filter state | Yes (`examinations`) |
| User exam attempts & results | `GET /api/exams/attempts` | Optional enrichment when authenticated; drives in-progress Resume banner & per-exam personal best badge | Yes (`exam_attempts`, `exam_results`) |
| Full learning summary | `GET /api/progress/summary` | Skeleton + `PersistenceStatusBanner` with retry on `/analytics` | Yes |
| 4-skill practice logs | `GET /api/skills/practice-log?lang=` | Preloaded once and passed into `LearnerAnalyticsPanel` (no duplicate fetch) | Yes (`xp_transactions` / skill logs) |
| Due SRS count | `GET /api/srs/queue?language=` | Feeds real SRS action recommendations in `LearnerAnalyticsPanel` | Yes (`vocabulary_reviews`) |

---

## 3. UX & Engineering Gaps Found

### `/exams` (Exam Center)
1. **Missing loading & error states:** Displays empty-state message `"Không có đề thi phù hợp..."` during initial fetch and silently fails on network errors without Retry.
2. **Zero awareness of personal exam state:** Does not surface `in_progress` attempts for quick resume or show personal best score / passed status on exam cards despite `/api/exams/attempts` already returning this data.
3. **Badge clutter on exam cards:** Stacks up to 6 badges in the card header; consolidating metadata makes cards calmer and easier to compare.
4. **Accessibility & branding hygiene:** Duplicate `<h1>` under `StudentAppShell`, hardcoded `"ChMany"` in the guide accordion, nested `<Link><Button>` on 3 links, missing `type="button"` on mobile language toggle, missing `<Suspense>` boundary around `useSearchParams()`.

### `/analytics` (Learner Analytics Hub)
1. **Disconnected from existing 4-skill intelligence:** Only renders basic exam results and does not surface `LearnerAnalyticsPanel` (4-skill studio + exam synthesis + actionable recommendations) or real KPI context.
2. **Non-clickable exam trend rows:** Lists past exams without linking to `/exam-attempts/[attemptId]` for detailed review, and lacks visual score progression comparison against pass thresholds.
3. **Plain text loading & heading issues:** Duplicate `<h1>`, plain text loading notices, missing `type="button"` on language buttons.

---

## 4. Guardrails & Existing E2E Contracts Preserved

- **Strict Language & Framework Isolation:** German (`Goethe-Zertifikat A1–C2`, `telc`) and Chinese (`HSK 2.0`, `HSK 3.0`, `TOCFL`) remain strictly separated.
- **Exam Scoring Honesty:** `pending_review` exam results are NEVER counted as passed or included in graded skill averages.
- **Existing E2E Contracts (`phase3-exams-4skills-analytics.mjs`, `phase4-cms-and-full-acceptance.mjs`):**
  - Preserve `data-testid`: `exam-track-filter`, `exam-level-filter`, `exam-card-${exam.id}`, `learner-analytics-panel`.
  - Preserve visible titles and filter labels matching `/Goethe-Zertifikat C1/i`, `/Goethe-Zertifikat C2/i`, `/HSK 3\.0 Cấp 1/i`, `/HSK 3\.0 Cấp 7–9/i`.

---

## 5. Upgrade Plan (Immediate Implementation)

1. **Pure Selectors:**
   - `src/lib/exams/exam-center-selectors.ts` (track/level options, strict filtering, learner attempt/result status indexing).
   - `src/lib/analytics/analytics-view-selectors.ts` (graded exam overview KPIs, visual score timeline, weakest graded skill).
2. **Data Hooks:**
   - `src/hooks/use-exam-center.ts`
   - `src/hooks/use-analytics-hub.ts`
3. **Modular UI Components:**
   - `src/components/exams/`: `ExamCenterHeader`, `ExamResumeBanner`, `ExamGuideAccordion`, `ExamFilterBar`, `ExamCatalogCard`.
   - `src/components/analytics/`: `AnalyticsHeaderBanner`, `ExamScoreTrendCard`, `GradedExamSkillsCard` (plus existing `LearnerAnalyticsPanel`).
4. **Refactored Thin Pages:**
   - `src/app/(student)/exams/page.tsx`
   - `src/app/(student)/analytics/page.tsx`
5. **Tests & Visual QA:**
   - `tests/unit/exam-analytics-2-0.test.ts`
   - `tests/e2e/exam-analytics-2-0.mjs` + desktop & mobile screenshots.
