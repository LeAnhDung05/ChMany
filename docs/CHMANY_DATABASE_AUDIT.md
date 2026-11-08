# CHMANY DATABASE AUDIT & SCHEMA INTEGRITY REPORT
**Document ID:** `CHMANY-DB-AUDIT-2026-11`  
**Date:** 08/11/2026  
**Auditor:** Principal Database Architect & Security Engineering Team

---

## 1. Executive Summary

The ChMany database architecture is designed for a multi-tenant, dual-language educational ecosystem supporting German (CEFR A1–C2) and Chinese (HSK 1–9, TOCFL 1–6).

The schema comprises:
1. **Core LMS & Users** (`001_initial_schema.sql`): 26 tables covering profiles, enrollments, proficiency levels, courses, units, lessons, vocabulary, grammar topics, questions, examinations, exam sections, attempts, and audit logs.
2. **Security & RLS Hardening** (`002_security_rls_hardening.sql`): Complete Row-Level Security policies ensuring strict tenant isolation and preventing students from accessing other students' records or unauthorized administrative tables.
3. **AI Research & Content Provenance** (`003_ai_learning_research_engine.sql`): 11 tables managing external educational sources, research jobs, discovered resources, generated content, provenance, copyright licenses, and moderation reviews.
4. **Curriculum Intelligence Engine** (`004_curriculum_intelligence_engine.sql`): 9 tables analyzing curriculum matrix coverage, skill gaps, learning objectives, and content generation plans.
5. **Universal GameZone Engine** (in-memory & relational definitions): Tables for game registry, sessions, answers, scoring, and achievements.

---

## 2. Table Inventory & Domain Organization

### 2.1. Identity & Access Management
- `profiles`: User accounts, display names, avatars, subscription tier (`free`, `pro`, `enterprise`), billing cycle, roles array (`student`, `teacher`, `admin`, `super_admin`).
- `user_roles`: Normalized role assignments for RBAC.
- `user_enrollments`: Language enrollment per user (`de`, `zh`), current target level, active framework (`cefr`, `hsk`, `tocfl`), daily study goals.
- `user_streaks`: Daily learning streaks, freeze days, last active date.
- `xp_transactions`: Audit log of XP awards with reason and anti-cheat caps.

### 2.2. Curriculum & Learning Content
- `languages`: Supported learning languages (`de`, `zh`) and display metadata.
- `frameworks`: Standards specifications (`cefr`, `hsk_legacy`, `hsk_3`, `tocfl`).
- `proficiency_levels`: Normalized level codes (`de_a1` to `de_c2`, `zh_hsk1` to `zh_hsk9`, `zh_tocfl1` to `zh_tocfl6`).
- `courses`: Educational courses per level, language code, order index, total hours.
- `course_units`: Modular chapters within a course.
- `lessons`: Granular learning units with JSONB block structure for texts, dialogues, audio, vocabulary, grammar rules, exercises, and Can-Do objectives.
- `vocabulary`: Lemmatized vocabulary items with language code, level, part of speech, IPA pronunciation, example sentences, and Vietnamese translations.
  - German-specific: `de_article` (`der`, `die`, `das`), `de_plural`.
  - Chinese-specific: `zh_simplified`, `zh_traditional`, `zh_pinyin`, `zh_zhuyin`.
- `grammar_topics`: Structured grammar explanations in Vietnamese with rules, exceptions, formulaic patterns, and examples.

### 2.3. Question Bank & Examinations
- `question_bank`: Master item bank supporting `single_choice`, `multiple_choice`, `true_false`, `fill_in_the_blank`, `matching`, `sentence_order`, `short_response`, `essay`, `speech_repetition`. Includes `language_code`, `skill` (`grammar`, `vocabulary`, `reading`, `listening`, `writing`, `speaking`), `passage_text`, `media_url`, `options`, `correct_answer`, `explanation_vi`, `default_points`.
- `examinations`: Formal mock exams (Goethe A1/B1/B2, telc A2/B2, HSK 1–4, TOCFL Band A/B) with duration, passing score, total score, disclaimers.
- `exam_sections`: Time-budgeted sections (Hören, Lesen, Schreiben, Sprechen).
- `exam_attempts`: Immutable audit of student exam attempts with server-calculated start time, deadline, submission status, autosaved answers.
- `exam_results`: Deterministic score records with partial credit, section breakdown, passing status, and sanitized review permissions.

### 2.4. Spaced Repetition (SRS)
- `srs_reviews`: SuperMemo SM-2 tracking per user and vocabulary item (`interval_days`, `repetition_count`, `ease_factor`, `next_review_date`, `last_reviewed_at`, `consecutive_correct`).

### 2.5. Universal GameZone Engine
- `game_definitions`: Registered game engines (`word_master`, `sentence_builder`, `listening_detective`, `grammar_boss`, `hanzi_tone_master`).
- `game_sessions`: Ephemeral gameplay instances with user ID, language code, difficulty, lives, timer, score, streak.
- `game_answers`: Question-by-question answer submissions with time elapsed, hint usage, accuracy.
- `game_achievements`: Milestone criteria, badges, and XP bonuses.

---

## 3. Row-Level Security (RLS) & Access Policies

All tables in `supabase/migrations/002_security_rls_hardening.sql` enforce RLS:
- **Public Educational Material:** `courses`, `units`, `lessons`, `vocabulary`, `grammar_topics`, `examinations` (metadata only) have `SELECT` policies for all authenticated users and public visitors.
- **Sensitive Examination Data:** `correct_answer` and `explanation_vi` are restricted from direct student queries prior to attempt submission.
- **Student Privacy:** `exam_attempts`, `exam_results`, `srs_reviews`, `writing_submissions`, and `speaking_submissions` are restricted via `auth.uid() = user_id`.
- **Administrative Privileges:** `INSERT`, `UPDATE`, `DELETE` operations on content tables require `has_role('admin')` or `has_role('super_admin')`.

---

## 4. In-Memory Fallback vs PostgreSQL Migration

When running in local development or beta preview without live Supabase database credentials, the application uses `LinguaLabRepository` (`src/lib/db/repository.ts`) as a fully compliant, relational-equivalent repository. All queries, transactions, SM-2 computations, and deterministic exam scoring behave identically to the SQL implementation.

