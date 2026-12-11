# ChMany Content Management & Learning Integration Architecture

**Document Version:** 2.0.0  
**Effective Date:** 2026-12-11  
**System:** ChMany Multi-Language Learning Platform  
**Target Environments:** Local Preview, Development, Staging, Production  

---

## 1. Executive Architecture Summary

ChMany is engineered as a high-integrity, server-authoritative **modular monolith** on Next.js 14 App Router (TypeScript), Tailwind CSS, Zustand, Zod, and Supabase (PostgreSQL 17 with Row Level Security). 

The platform supports **two completely decoupled language learning systems**:
1. **German Framework**: Governed strictly by the Common European Framework of Reference for Languages (**CEFR**; published catalog A1–B2, C1–C2 roadmap).
2. **Chinese Framework**: Governed strictly by **HSK 2.0 / HSK 3.0** (published catalog HSK 1–4; HSK 3.0 levels 3–9 expanding via verified staging) and Taiwan’s Test of Chinese as a Foreign Language (**TOCFL Band A–B** published; Band C roadmap).

Under no circumstances are German and Chinese question banks, vocabulary stores, grammar topics, or evaluation rubrics confounded or intermixed.

---

## 2. Core Architectural Pillars

```mermaid
flowchart TD
    subgraph Content Sources & Ingestion
        JSON["Canonical JSON (content/wave-1/)"] --> ImportEngine["Content Import Engine"]
        CSV["Standardized CSV Files"] --> ImportEngine
        Standards["Canonical Standards Metadata"] --> Validator["Content Quality Validator"]
        ImportEngine --> Validator
    end

    subgraph Governance & Review Layer
        Validator --> EditorialLedger["Editorial Review Ledger (draft / pending / approved)"]
        EditorialLedger --> RoleGate["RBAC Gate (content_editor, admin)"]
        RoleGate --> ServerPublisher["Server-Authoritative Publisher"]
    end

    subgraph Repository Layer
        ServerPublisher --> Repo["Canonical Content Repository (src/lib/db/repository.ts)"]
        Repo -.-> SupabaseSync["Supabase DB Client (Safe Sync & RLS)"]
    end

    subgraph Consumer Applications
        Repo --> CoursesView["Course Catalog & Detail (/courses)"]
        Repo --> LessonPlayer["Lesson Player (/lessons/[id])"]
        Repo --> VocabSRS["Vocabulary & Flashcards (/vocabulary)"]
        Repo --> GameZone["GameZone Engine (Word Master, Sentence Builder)"]
        Repo --> AdminCMS["Admin CMS Suite (/admin)"]
    end
```

### 2.1 Server-Authoritative Logic & Security
- **No Client Privilege Escalation**: Publication status (`isPublished: boolean`), editorial state transitions (`editorialStatus`), exam scores, and XP awards are strictly guarded server-side.
- **Zero Placeholder Links**: All courses, lessons, and modules have functional routes, loading states, and recovery fallbacks.
- **Fail-Closed Permissions**: Only authenticated users with explicit roles (`content_editor`, `admin`, `super_admin`) can approve and publish content. AI agents and client callers cannot grant themselves roles or publish unreviewed drafts.

### 2.2 Data Source Priority & Environment Isolation
To prevent divergent reads where one component reads static TypeScript arrays, another reads loose JSON, and another queries Supabase without precedence, ChMany implements a single unified data access pattern:
1. **Repository Mediation**: All frontend routes and services interact solely through `repository` (`src/lib/db/repository.ts`).
2. **Environment Priority**:
   - **Local Preview / Offline**: In-memory repository loaded from validated canonical files (`content/wave-1/curriculum.json` and seed sets).
   - **Staging / Production**: When `NEXT_PUBLIC_SUPABASE_URL` and keys are provided, PostgreSQL on Supabase (migrations `001` through `034`) is the authoritative Single Source of Truth for learner progress, commercial records, AI quotas, and published catalog content. Static seed files serve only for offline preview/test initialization and fallback.
   - **No Secret Key in Frontend**: Secret service keys are restricted exclusively to server-side Node runtime contexts.

---

## 3. Strict Separation of Content Provenance & Rights

Content within ChMany is classified into five distinct origins (`ContentOrigin`):

| Content Origin | Description | Rights & Usage Policy |
|---|---|---|
| `official_standard_metadata` | Standard level codes, CEFR descriptors, HSK/TOCFL syllabus reference metadata. | Reference and mapping calibration only. Never treated as blanket permission to redistribute third-party books. |
| `original_chmany` | Original dialogues, explanations, Vietnamese translations, and practice items authored by ChMany. | Full proprietary copyright owned by ChMany. Free to publish upon editorial review. |
| `open_licensed_external` | Creative Commons (CC0, CC-BY, CC-BY-SA) or Public Domain material. | Requires explicit attribution text and license verification before publication. |
| `permission_required` | Commercial materials requiring contractual licensing. | Strictly blocked from publication until license agreement is verified and recorded. |
| `reference_only` | Citations, dictionary headwords, and educational web links. | Rendered as link-out or headword only without hosting full-text third-party copy. |

---

## 4. Unified Educational Assets Shared Across Systems

Unlike legacy platforms where games, flashcards, and courses maintained disconnected vocabulary sheets:
- **Single Vocabulary Master**: All vocabulary items loaded from courses (`CanonicalVocabulary`) are indexed into the master repository.
- **Shared SRS (Spaced Repetition)**: The SuperMemo SM-2 algorithm manages memory retention intervals, due dates, ease factors, and repetitions directly on canonical vocabulary IDs.
- **GameZone Alignment**: `Word Master`, `Sentence Builder`, and `Listening Detective` query the canonical repository directly with strict language, framework, level, and difficulty filtering.
- **Quality Quarantine**: Content marked `draft` or `pending_review` is quarantined and excluded from official student quiz scoring.

