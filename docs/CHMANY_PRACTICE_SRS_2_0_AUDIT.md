# ChMany Practice Center & SRS 2.0 — Source Audit & Upgrade Plan

> Branch: `feat/chmany-2.0-uiux-foundation`
> Scope: `/practice` ([src/app/(student)/practice/page.tsx](../src/app/(student)/practice/page.tsx)) and `/vocabulary` ([src/app/(student)/vocabulary/page.tsx](../src/app/(student)/vocabulary/page.tsx))

---

## 1. Existing Architecture & Reusable Core

### Routes & Pages Audited
- `src/app/(student)/practice/page.tsx` (1,059 lines — single monolithic client component).
- `src/app/(student)/vocabulary/page.tsx` (1,848 lines — single monolithic client component).
- `src/app/(student)/vocabulary/layout.tsx` (SEO metadata — preserve unchanged).

### Reusable Services, APIs & Components (DO NOT rewrite or break)
| Layer | Module / Endpoint | Status | Notes |
|---|---|---|---|
| SM-2 Engine | `src/services/srs/sm2.ts` (`calculateSM2`) | Preserve intact | Pure deterministic SM-2 scheduler; reuse to render **real** next-interval previews on rating buttons |
| Smart Flashcards | `src/services/srs/smart-flashcard-engine.ts` | Preserve intact | 3-tier Vietnamese grading (`exact`/`partial`/`wrong`) and multi-session generator (`generateNextFlashcardSession`) |
| Practice Types | `src/lib/practice/practice-types.ts` | Preserve intact | 13 modes (`PRACTICE_MODES`), `evaluatePracticeAnswer`, German V2 validation |
| Vocab Helpers | `src/lib/vocabulary/vocabulary-ui-helpers.ts`, `src/lib/vocabulary-routing.ts`, `src/lib/vocabulary/vocab-quality-validator.ts` | Preserve intact | Natural Vietnamese hints, masking, pronunciation, route selection, inventory stats |
| Practice APIs | `GET/POST /api/practice/generate`, `GET/POST /api/practice/sessions` | Preserve intact | Server-side exercise generation & server-authoritative XP/history persistence |
| SRS & Catalog APIs | `GET /api/catalog/vocabulary`, `GET /api/srs/queue`, `POST /api/srs/review`, `GET/POST /api/srs/bookmarks`, `GET /api/srs/history` | Preserve intact | Full Supabase + RLS persistence via `browserCatalogClient` & `browserLearningClient` |
| Shared UI | `VocabularyDetailDialog`, `SentenceReorderWidget`, `AudioPronounceButton`, `PersistenceStatusBanner` | Reuse directly | Proven interactive widgets with audio prefetch & persistence error classification |

---

## 2. Data Inventory & States

| Data | Source / API | Loading / Empty / Error State | Persisted in Supabase |
|---|---|---|---|
| Practice topics | `GET /api/practice/generate?lang=&level=` | Needs skeleton chips + safe fallback | Generated from catalog |
| Practice session items | `POST /api/practice/generate` | Loading button state + inline error banner | Session generated server-side |
| Practice history & weak topics | `GET /api/practice/sessions?language=` | Needs skeleton rows + empty CTA + retry on error | Yes (`practice_sessions` / `xp_transactions`) |
| Practice result + XP | `POST /api/practice/sessions` | Saving indicator + authoritative XP banner | Yes |
| Vocabulary catalog | `GET /api/catalog/vocabulary` | Needs skeleton grid + retry button on error + honest empty state | Yes (`vocabulary_items`) |
| SRS review queue | `GET /api/srs/queue` (guest demo fallback for unauthenticated) | Needs skeleton flashcard + completed summary + retry on error | Yes (`vocabulary_reviews`) |
| SRS review rating | `POST /api/srs/review` | `PersistenceStatusBanner` (`saving`/`saved`/error) | Yes (`vocabulary_reviews` + `srs_review_history`) |
| Vocabulary bookmarks & mastered | `GET/POST /api/srs/bookmarks` | Optimistic UI with automatic rollback on failure | Yes (`user_vocabulary_bookmarks`) |

---

## 3. UX & Engineering Gaps Found

### `/practice` (Practice Center)
1. **Heading hierarchy & branding:** Uses `<h1>` inside `StudentAppShell` (duplicate `<h1>` with top bar) and hardcodes `"ChMany"` instead of `siteConfig.name`.
2. **Invalid interactive nesting:** Summary footer nests `<Button>` inside `<Link>`.
3. **No weak-topic fast path:** Weak topics are computed from history (`weakTopicsFromHistory`), yet there is no clear recommended CTA to drill weak topics or immediately re-practice missed questions at the end of a session.
4. **Raw English skill labels:** Per-skill progress card displays `vocabulary`, `grammar`, `mixed` instead of natural Vietnamese labels.
5. **No keyboard ergonomics or script hygiene:** Running session lacks `1–4` choice shortcuts, `Enter` to advance after feedback, and `lang="de"|"zh"` / `font-chinese` typography cues.
6. **Monolith maintenance risk:** All setup, runner, and summary UI sit in a 1,059-line file.

### `/vocabulary` (Vocabulary & SRS Review Center)
1. **Hardcoded SM-2 interval labels (Honesty Bug):** Rating buttons display static `"< 1 ngày"`, `"1-2 ngày"`, `"3-5 ngày"`, `"7+ ngày"` regardless of the card's actual SM-2 state instead of calling `calculateSM2()` for accurate interval previews.
2. **Monolithic 1,848-line page:** Hard to test, evolve, or optimize.
3. **Heading hierarchy & nested interactive controls:** Uses duplicate `<h1>`, nests `<Link><Button>` for Speed Quiz, and omits `type="button"` on several buttons.
4. **No SRS overview bar or keyboard shortcuts:** Learners cannot see due cards / bookmarked / mastered counts at a glance, nor use `Space` to flip and `1–4` to rate cards.
5. **Unthrottled search & missing bookmark/mastered filter:** Dictionary search fires a network call on every keystroke; `bookmarkedIds` and `masteredIds` are fetched from Supabase but cannot be filtered in the Dictionary view.
6. **Basic text-only loading/error states:** Plain `"Đang tải..."` text and unrecoverable error strings without a Retry button.

---

## 4. Guardrails & Test Contracts Preserved

- **Security Guard (`tests/unit/p0-phase1-security-hardening.test.ts`):** `src/app/(student)/practice/page.tsx` and client modules MUST NEVER import server repository, seed data, or `@/services/practice/practice-generator`.
- **Existing E2E Contracts (`phase1-smart-vocab.mjs`, `phase2-curriculum-practice-tools.mjs`):**
  - Preserve `data-testid`: `practice-topic-chips`, `practice-level-select`, `practice-topic-select`, `practice-skill-select`, `practice-difficulty-select`, `practice-start-btn`, `smart-flashcard-meaning-input`, `smart-flashcard-check-btn`, `smart-flashcard-feedback`, `smart-flashcard-session-summary`, `start-next-smart-session-btn`.
  - Preserve visible Vietnamese text patterns: `11. Đúng / Sai`, `12. Ghép từ với nghĩa chuẩn`, `Chưa xong`, `Câu 1 /`, `Cần ôn lại: N`, tab `Kho từ vựng`, and `Thống kê bộ lọc (X/Y từ):`.
- **Strict Language Isolation:** German (`de`, Amber accent, CEFR A1–B2, `der/die/das`, umlaut keypad) and Chinese (`zh`, Red accent, HSK 3.0 / HSK Legacy / TOCFL, Simplified/Traditional toggle, `font-chinese`) remain strictly isolated.

---

## 5. Upgrade Plan (Immediate Implementation)

1. **Pure Selectors:**
   - `src/lib/practice/practice-selectors.ts` (analytics, weak-topic recommendation, Vietnamese skill labels, mode filter, summary stats).
   - `src/lib/vocabulary/srs-selectors.ts` (exact `calculateSM2` interval previews, collection filtering, display word/script helper, real overview metrics).
2. **State & Data Hooks:**
   - `src/hooks/use-practice-center.ts`
   - `src/hooks/use-vocabulary-srs.ts` (with 250ms search debounce & retry).
3. **Modular UI Components:**
   - `src/components/practice/`: `PracticeHeaderBanner`, `PracticeSetupWorkspace`, `PracticeSessionRunner`, `PracticeSessionSummary`.
   - `src/components/vocabulary/`: `VocabularyHeaderBar`, `SrsFlashcardSession`, `SrsSessionSummary`, `VocabularyDictionaryPanel` (reusing `VocabularyDetailDialog`).
4. **Refactored Thin Pages:**
   - `src/app/(student)/practice/page.tsx`
   - `src/app/(student)/vocabulary/page.tsx`
5. **Tests & Visual QA:**
   - `tests/unit/practice-srs-2-0.test.ts`
   - `tests/e2e/practice-srs-2-0.mjs` + desktop & mobile screenshots.
