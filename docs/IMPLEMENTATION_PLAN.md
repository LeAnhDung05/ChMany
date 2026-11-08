# Implementation Plan - LinguaLab

**Timeline:** Immediate autonomous execution  
**Current Phase:** Phase 0 -> Phase 1 -> Phase 2 ... -> Phase 8  

---

## Phase Breakdown

### Phase 0: Project Audit & Planning [COMPLETED]
- [x] Inspect existing workspace and tooling
- [x] Create persistent AGENTS.md rules
- [x] Generate comprehensive PRD, Architecture, and Database Schema
- [x] Document APIs, Testing Strategy, and Environment Variables

### Phase 1: Foundation [IN PROGRESS]
- [ ] Initialize Next.js 14 App Router project with TypeScript & Tailwind CSS
- [ ] Configure Design Tokens & Theme (Colors: `#3446C8`, `#5965E8`, `#16A37A`, `#E9A23B`, `#E15A5A`)
- [ ] Implement UI primitive components (Button, Card, Badge, Modal, Tabs, Input, Progress, Toast, Dropdown)
- [ ] Establish Supabase Database Client & local resilient database/seed repository
- [ ] Setup Auth context, session handling, RBAC (`student`, `teacher`, `admin`, `super_admin`)
- [ ] Implement public marketing pages (`/`, `/about`, `/features`, `/pricing`, `/contact`, `/terms`, `/privacy`)

### Phase 2: Learning Foundation
- [ ] Student Onboarding Wizard (Language selection: German / Chinese / Both, Goal, Framework)
- [ ] Dual Learning Hub (`/learn`, `/learn/german`, `/learn/chinese`) with level cards (A1-C2, HSK 1-9, TOCFL 1-6)
- [ ] Student Dashboard (`/dashboard`) with split language progress, daily streak, active course tracker
- [ ] Interactive Lesson Reader (`/lessons/[lessonId]`) supporting multi-type content blocks (Rich Text, Vocab, Dialogue, Tips, Exercises) and autosaving progress

### Phase 3: Educational Modules
- [ ] Vocabulary System (`/vocabulary`): SM-2 Spaced Repetition engine, Flashcard deck, Pronunciation & Character toggle (Simplified/Traditional, Pinyin, Umlauts)
- [ ] Grammar Repository (`/grammar`): Detailed topic guides with Vietnamese explanations, formula breakdowns, and interactive check questions
- [ ] 15 Question Type Exercise Engine: Single choice, Multiple choice, Fill-in-blank, Matching, Cloze, Sentence Ordering, etc.
- [ ] Listening comprehension module with multi-speed audio player (0.75x, 1x, 1.25x, 1.5x)
- [ ] Reading comprehension module with side-by-side passage and question drawers

### Phase 4: Mock Examination System
- [ ] Exam Catalog (`/exams`): Goethe, telc, ÖSD, TestDaF for German; HSK & TOCFL for Chinese
- [ ] Timed Exam Runner (`/exams/[examId]`): Server-authoritative timer, auto-save answers every 15s, flag questions, refresh recovery
- [ ] Deterministic Server-Side Scoring Engine: Section-by-section breakdown, passing score logic
- [ ] Detailed Result & History Portal (`/exam-attempts/[attemptId]`, `/exam-history`) with answer keys and review explanations

### Phase 5: Advanced Skills (Writing & Speaking)
- [ ] Writing Workshop (`/writing`): Word & character counters, prompt rubrics, draft autosave
- [ ] Speaking Practice (`/speaking`): In-browser audio recording (MediaRecorder API), playback, submission
- [ ] AI Evaluation Service layer (provider-agnostic: Gemini, OpenAI, or local deterministic evaluator fallback) with rubrics and Vietnamese feedback

### Phase 6: Administration & CMS
- [ ] Administrative Portal (`/admin`): Metrics dashboard, user growth, exam completion rates
- [ ] Curriculum CMS: Manage Courses, Units, Lessons, and Content Blocks
- [ ] Lexicon & Grammar CMS: Vocabulary CRUD, bulk CSV import/export, German gender/plural, Chinese Pinyin/Hanzi
- [ ] Question Bank & Exam Builder: Add/edit 15 question types, assemble timed multi-section exams
- [ ] User & Role Management: View enrolled learners, inspect attempts, assign roles

### Phase 7: Analytics & Gamification
- [ ] Gamification engine: XP transactions, daily streaks, milestone achievements
- [ ] Learning analytics dashboard: Skill radar charts (Listening, Reading, Writing, Speaking, Grammar, Vocabulary)
- [ ] Targeted weakness analysis and personalized practice recommendations

### Phase 8: Quality Assurance & Build Verification
- [ ] Vitest test suites (SM-2 SRS algorithm, Exam scoring engine, RBAC checks)
- [ ] Integration & End-to-End test suites
- [ ] Full production build check (`pnpm run build`)
- [ ] Final documentation & README.md

