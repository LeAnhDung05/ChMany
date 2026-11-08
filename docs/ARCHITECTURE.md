# Technical Architecture Specification - LinguaLab

## 1. System Overview & Technology Stack

LinguaLab is engineered as a clean, modular monolithic web application utilizing Next.js (App Router) on the frontend/BFF and Supabase (PostgreSQL 15+, Auth, Storage, Row Level Security) as the backend database and identity provider.

```
+---------------------------------------------------------------------------------+
|                                CLIENT BROWSER                                   |
|  - Next.js 14 App Router UI (React 18, TypeScript, Tailwind CSS, shadcn/ui)     |
|  - Zustand (Client State: Audio Player, Exam Drawer, Flashcard Deck)            |
|  - React Hook Form + Zod (Form Validation)                                      |
+---------------------------------------------------------------------------------+
                                       |
                                HTTP / HTTPS / WSS
                                       |
+---------------------------------------------------------------------------------+
|                        NEXT.JS SERVER / BFF (Node.js)                           |
|  +---------------------------------------------------------------------------+  |
|  | Route Handlers & Server Actions                                          |  |
|  | - Auth session validation & Role Authorization (RBAC)                     |  |
|  | - Server-authoritative Exam Engine & Deterministic Scoring Service        |  |
|  | - Spaced Repetition (SM-2) Scheduling Engine                              |  |
|  | - AI Evaluation Layer (Provider-agnostic interface with Mock/Gemini/OpenAI)| |
|  +---------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------+
                                       |
                        PostgreSQL Connection Pooler / REST
                                       |
+---------------------------------------------------------------------------------+
|                             SUPABASE BACKEND                                    |
|  - PostgreSQL 15 Database (Normalized Schema, Triggers, Views, Functions)       |
|  - Supabase Auth (JWT, OAuth, Email/Password, RBAC metadata)                    |
|  - Supabase Storage (Audio files, Images, PDFs, User speaking uploads)          |
|  - Row Level Security (RLS) Policies on every table                             |
+---------------------------------------------------------------------------------+
```

---

## 2. Directory Layout & Module Boundaries

```
src/
├── app/                          # Next.js App Router root
│   ├── (marketing)/              # Public landing, about, pricing, features, terms
│   ├── (auth)/                   # login, register, forgot-password, reset-password
│   ├── (student)/                # Authenticated student portal
│   │   ├── dashboard/            # Student central hub & statistics
│   │   ├── onboarding/           # Initial language & goal selection wizard
│   │   ├── learn/                # Course paths (/german, /chinese, /levels)
│   │   ├── courses/              # Course and unit navigation
│   │   ├── lessons/              # Interactive lesson reader & content blocks
│   │   ├── vocabulary/           # Flashcards, SRS review queue, word list
│   │   ├── grammar/              # Grammar repository & exercises
│   │   ├── listening/            # Audio-driven comprehension modules
│   │   ├── reading/              # Passages with interactive question drawer
│   │   ├── writing/              # Writing workshop & AI rubric evaluation
│   │   ├── speaking/             # Microphone recorder & speaking drills
│   │   ├── exams/                # Mock exam catalog & taking environment
│   │   ├── exam-attempts/        # Timed exam runner & review screen
│   │   ├── exam-history/         # Past attempts & passing score analytics
│   │   ├── progress/             # XP, streak tracker, milestones, certificates
│   │   └── profile/              # User account settings & language preferences
│   ├── admin/                    # Administrative CMS (RBAC protected)
│   │   ├── dashboard/            # Admin metrics & user activity charts
│   │   ├── languages/            # Language & level configuration
│   │   ├── courses/              # Course & lesson curriculum builder
│   │   ├── vocabulary/           # Lexicon manager & CSV/XLSX bulk import
│   │   ├── grammar/              # Grammar topic editor
│   │   ├── exercises/            # Question bank & preview
│   │   ├── exams/                # Exam creator, section organizer, scoring config
│   │   ├── users/                # User directory, role delegation, progress view
│   │   ├── media/                # Storage media assets explorer
│   │   └── audit-logs/           # Privileged action audit log
│   └── api/                      # Protected Route Handlers
│       ├── auth/                 # Auth hooks & session verification
│       ├── exams/                # Exam session management, autosave, submission
│       ├── scoring/              # Server-side answer validation & grading
│       ├── ai/                   # AI evaluation endpoints (writing & speaking)
│       └── srs/                  # Spaced repetition scheduling
├── components/                   # Reusable UI & domain components
│   ├── ui/                       # shadcn/ui primitives (Button, Card, Dialog, etc.)
│   ├── layout/                   # Navbar, Sidebar, Footers, LanguageSwitcher
│   ├── dashboard/                # Progress charts, streak badges, continue learning
│   ├── learning/                 # Lesson content blocks, progress tracker
│   ├── vocabulary/               # SRS Flashcard, Dictation, Matching, Quiz widgets
│   ├── examination/              # ExamTimer, QuestionPalette, AudioPlayer, AnswerSheet
│   └── admin/                    # Data tables, CSV uploaders, question builders
├── services/                     # Pure, testable business logic
│   ├── scoring/                  # Deterministic grading algorithms
│   ├── srs/                      # SM-2 algorithm implementation
│   ├── examination/              # Exam lifecycle, autosave parser, attempt recovery
│   ├── ai/                       # AI provider interface (Mock/Gemini/OpenAI)
│   └── analytics/                # Skill radar calculations, weakness diagnostics
├── lib/                          # Utilities & external client wrappers
│   ├── supabase/                 # Supabase client (browser, server, middleware)
│   ├── db/                       # Database repository & mock storage fallback
│   ├── utils.ts                  # Common formatting, cn helper, text normalizers
│   └── validation/               # Zod schemas for forms and API payloads
├── stores/                       # Zustand client state stores (exam, audio, srs)
├── types/                        # TypeScript type definitions & database types
└── config/                       # Central site config, branding, navigation definitions
```

---

## 3. Server-Authoritative Exam Lifecycle & Recovery

1. **Attempt Creation**:
   - `POST /api/exams/[examId]/start`: Server creates an `examination_attempts` record with `started_at = NOW()`, calculates strict `expires_at = NOW() + duration_minutes`, initializes blank answers in PostgreSQL, and returns the attempt payload **without** correct answers.
2. **Periodic Autosave**:
   - Every 15 seconds or on question change, client sends delta answers to `/api/exams/[examId]/autosave`.
   - Answers are saved in PostgreSQL `examination_answers` with updated timestamps.
3. **Recovery Mechanism**:
   - On page refresh or network reconnect, client queries `/api/exams/attempts/[attemptId]`.
   - The server verifies `expires_at > NOW()`. If valid, it hydrates the active questions with the last saved choices. If expired, it triggers immediate auto-grading and transitions state to `completed`.
4. **Deterministic Server Grading**:
   - `POST /api/exams/attempts/[attemptId]/submit`: Server locks the attempt against duplicate submission (idempotency key), loads true answer keys from the secure database, grades each question according to configured rules (exact, case-insensitive, partial credit), calculates section & total scores, and persists an immutable `examination_results` record.

