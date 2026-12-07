# ChMany 2.0 — UI/UX Foundation & Incremental Upgrade Plan

## Product direction
- Hybrid visual language: professional learning platform with motivating, lightweight gamification.
- Desktop-first, responsive on tablet and mobile.
- German and Chinese remain isolated learning ecosystems under one account.
- Preserve business logic, routes, APIs, Supabase schema, security controls, content provenance and published content. Upgrade incrementally; no rewrite.

## Repository baseline inspected
- Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Radix/shadcn primitives.
- Student routes include dashboard, onboarding, course catalog, lessons, learning-loop, vocabulary, grammar, listening, reading, writing, speaking, exams, analytics, progress, study plan, stories, shadowing, tools and gamezone.
- Existing learning-loop components include GuidedSessionHeader, FiveStepProgress, DailyLanguagePicker, SessionSummary and five step components.
- Existing SRS services include SM-2 and Smart Flashcard Engine.
- Supabase migrations currently extend through 031 at the inspected main revision.
- Existing tests are organized into unit, integration and Playwright journey scripts.

## UX findings
1. Student navigation exposes more than 20 top-level links. Group by learner tasks while keeping every current route reachable.
2. Student layout currently renders Sidebar plus MobileBottomNav and constrains content to max-w-6xl. Desktop shell should support 248px expanded / 76px collapsed sidebar and a wider content canvas.
3. Dashboard currently loads courses, vocabulary, SRS, learning summary, study plan, daily challenges, bookmarks and progress. Preserve all existing data sources; extract UI widgets and domain hooks incrementally.
4. /lessons/[lessonId] and /learning-loop serve different intents. Keep the course lesson as self-paced curriculum and Learning Loop as guided daily learning; connect entry points and progress semantics rather than merging business logic.
5. Extend existing siteConfig and Tailwind tokens. Do not replace the design palette wholesale.
6. Preserve server-authoritative exam scoring, webhook verification, RLS, AI provider abstraction, content publishing/versioning and all existing migrations.

## Target navigation
- HỌC TẬP: Dashboard, learning paths, my courses, learn today.
- LUYỆN TẬP: Vocabulary/SRS, practice center, listening/reading, writing/speaking, shadowing, stories, grammar, GameZone.
- ĐÁNH GIÁ: Exam Center, Exam History, Analytics, Achievements.
- TÀI KHOẢN: Profile and Settings.
- Secondary tools may be grouped in navigation, but existing URLs must remain valid.

## Design foundation
- Header: product identity, current page context, language selector, search affordance, notification and profile.
- Sidebar: 248px expanded, 76px collapsed, grouped navigation, route-aware active state.
- Main canvas: max width 1440px, 20–36px responsive padding.
- Lesson reading measure: 760–880px.
- Reuse existing color and type tokens; avoid global palette migration in first phase.

## Incremental delivery
### Phase 0 — Foundation
- Establish feature branch and baseline.
- Add shared student navigation/shell primitives.
- Add render tests for navigation and shell.
### Phase 1 — Student shell and dashboard
- Adopt shell in student route group.
- Refactor existing navigation without removing routes.
- Extract dashboard widgets while preserving existing queries and mutations.
- Verify desktop and responsive layout.
### Phase 2 — Course discovery and lesson player
- Improve course explorer/overview.
- Improve lesson player hierarchy and responsive tool panels.
- Preserve lesson blocks, progress APIs, audio and AI tutor behavior.
### Phase 3 — Practice and review
- Unify practice entry points.
- Reuse current exercise renderers and SRS services.
- Connect wrong-answer feedback to review only when supported by typed domain data.
### Phase 4 — Exams and analytics
- Improve exam UI without changing server scoring/security.
- Separate learning exposure, proficiency estimates and exam outcomes in analytics.
### Phase 5 — Admin and personalization
- Improve CMS editor and preview workflow.
- Expand AI personalization after readiness and data-quality checks.

## Acceptance criteria
- Current routes remain reachable and backward compatible.
- German and Chinese progress remain isolated.
- Navigation supports keyboard and displays current route.
- Continue Learning uses persisted progress, not hardcoded demo targets.
- Lesson and SRS changes persist through existing services.
- Exam answer keys remain hidden before review is allowed.
- Loading, empty, error, offline and persistence states are explicit.
- No nonfunctional controls introduced.
- Typecheck, lint, unit, integration and selected E2E tests pass before merge.

## Implemented on feature branch

Branch: `feat/chmany-2.0-uiux-foundation`

- Added `StudentSidebarNav`, grouped from the existing `siteConfig.nav.student` entries so every configured student route remains discoverable.
- Added `StudentAppShell` with a collapsible desktop sidebar, language switcher, profile entry, existing mobile bottom navigation, and a real link to the existing tools route.
- Added `SiteChrome` so student and admin application routes do not receive the public marketing Navbar/Footer above their own application shells.
- Replaced the student route-group layout to use the new shell while retaining `StudentAuthGate`.
- Added navigation route-coverage and nested-route active-state unit tests.
- No database migration, payment logic, exam scoring, SRS algorithm or learning-content schema was changed in this foundation step.

Validation note: the repository connector can inspect and write GitHub source, but cannot run the project's Node/pnpm test commands in this session. The branch must pass `pnpm typecheck`, `pnpm lint`, `pnpm test` and targeted Playwright journeys in CI/local before merge.
