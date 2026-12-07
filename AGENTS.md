# AGENTS.md - LinguaLab Project Standards & Guidelines

This document establishes persistent development rules, architectural principles, coding conventions, and operational guidelines for engineers and autonomous AI agents working on **LinguaLab**.

---

## 1. Core Architecture Principles

1. **Modular Monolith**:
   - Built on **Next.js App Router (TypeScript)**, **Tailwind CSS**, and **Supabase (PostgreSQL, Auth, Storage, RLS)**.
   - Distinct, decoupled service layer (`src/services/`) for scoring, learning progression, spaced repetition, examination workflows, and AI evaluations.
   - Isolate AI services behind provider-agnostic interfaces so providers (Gemini, OpenAI, Anthropic) or local mock providers can be plugged in via configuration.

2. **One Platform, Two Distinct Learning Systems**:
   - German (CEFR A1–C2) and Chinese (HSK 1–9 and TOCFL 1–6 Band A/B/C).
   - Under no circumstances should German and Chinese educational content, question banks, progress records, or grading criteria be mixed or confounded.
   - User profile links to independent language enrollments and progress trackers.

3. **Server-Authoritative Business Logic & Security**:
   - Examination scoring is **deterministic and strictly executed on the server**.
   - Timing deadlines are calculated and enforced server-side.
   - Never trust client-provided scores, points, or status updates.
   - Never expose question solutions or correct answer IDs in API payloads before an attempt is submitted and eligible for review.
   - Enable and strictly enforce Supabase **Row Level Security (RLS)** on all tables containing sensitive user data.

4. **Zero Nonfunctional Placeholders**:
   - No mock buttons that click to nowhere without state or feedback.
   - No broken links.
   - When external services (like live AI or Cloud Storage) lack API keys, provide clean, documented local fallback providers and explicitly communicate system readiness.

---

## 2. Coding Standards & Conventions

1. **TypeScript Strictness**:
   - `strict: true` in `tsconfig.json`.
   - Explicit interfaces and type definitions in `src/types/`. Avoid `any` and unsafe type assertions.
   - Validate API inputs, form data, and external responses using **Zod** schemas.

2. **UI & Design System**:
   - Brand name and metadata must come from `src/config/site.ts`. Never hardcode `"LinguaLab"` or `"Hanbeego"` into components.
   - Primary language of the interface is **Vietnamese** (`vi-VN`), prepared for internationalization.
   - Consistent **Warm Minimalist Bento (Calm Paper & Deep Sage)** color tokens defined in `src/app/globals.css` and `tailwind.config.ts`:
     - Primary: `#2F665D` (Deep Sage / Pine Teal)
     - Secondary: `#6D5CAE` (Muted Editorial Lavender)
     - Background (Canvas): `#F4F1EA` (Warm Paper) / Night `#161412`
     - Surface (Card): `#FCFBF8` (Warm Ivory) / Night `#1F1C19`
     - Border: `#E6E0D6` (Warm Sand) / Night `#37332E`
     - Text: `#1F1D1A` (Warm Charcoal Ink) / Muted `#6F6A61`
     - Success: `#2F665D`, Warning/Terracotta: `#B85D38`, Danger: `#CC4B43`
   - German special characters (`ä, ö, ü, ß`) and Chinese script variants (Simplified, Traditional, Pinyin, Zhuyin, tone marks) must be supported across search, display, and input widgets.

3. **State Management**:
   - Server state: TanStack Query or Server Components with revalidation.
   - Client interaction state (e.g., active exam drawer, audio playback, flashcard session): **Zustand**.
   - Forms: **React Hook Form** + **Zod**.

4. **Error Handling & Resilience**:
   - Graceful empty states, loading skeletons, and informative error banners.
   - Exam taker must support auto-save to local storage/database every 10–30 seconds and automatic state recovery upon page reload or network fluctuation.

---

## 3. Role-Based Access Control (RBAC)

Supported Roles:
- `student`: Standard learner; can access enrolled content, take exams, review own attempts and progress.
- `teacher`: Can view assigned student progress, evaluate subjective writing/speaking submissions.
- `content_editor`: Can author, review, and edit courses, vocabulary, grammar, and question banks.
- `admin`: System-wide access to content, users, examinations, reports, and system configuration.
- `super_admin`: Full administrative control, system settings, and role delegation.

---

## 4. Testing Mandate

- **Unit Tests**: Spaced repetition SM-2 calculation, deterministic exam scoring, time calculators, validation schemas.
- **Integration Tests**: Auth flows, lesson progress recording, exam attempt lifecycle, admin CRUD endpoints.
- **End-to-End Tests**: Critical user journeys (onboarding -> lesson -> vocabulary review -> mock exam attempt -> result view).
- All checks (`tsc`, `lint`, `vitest run`) must pass prior to completing phases.

