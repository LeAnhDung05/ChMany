# CHMANY – AI CURRICULUM RESEARCH & DEVELOPMENT ARCHITECTURE (2026)

## 1. Executive Summary & Mission

The **ChMany AI Curriculum Research & Development System** is an autonomous, evidence-based educational intelligence engine integrated into the ChMany Admin CMS. Its mission is to continuously audit, research, benchmark, enrich, and expand the platform's German (CEFR A1–C2) and Chinese (HSK 1–9, TOCFL 1–6) curricula using authoritative institutional references, modern web search, and human-in-the-loop AI synthesis.

The system enforces three non-negotiable architectural mandates:
1. **Strict Language & Framework Separation**: German CEFR, Chinese HSK (Legacy & 3.0), and Taiwanese TOCFL educational data, question banks, vocabulary lists, and proficiency levels are kept strictly isolated.
2. **Dual-Mode Research Operation**: Distinguishes **Mode A (Standard & Source Update Monitoring)** from **Mode B (Curriculum Enrichment & Gap Filling)**.
3. **Zero Automated Publishing**: All AI-discovered or AI-generated materials require multi-stage automated linguistic validation and mandatory human-in-the-loop review through an interactive 3-column review studio before direct LMS publication.

---

## 2. System Architecture & Component Diagram

```
+----------------------------------------------------------------------------------------------------+
|                                    CHMANY ADMIN CMS PORTAL                                         |
|                                  /admin/curriculum-research                                        |
|  [Overview] [Sources] [Jobs] [Discoveries] [Coverage] [Gaps] [Drafts] [Review & Publish] [Settings]|
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                   RESEARCH API ORCHESTRATOR                                        |
|                 /api/admin/ai-research/*  &  /api/curriculum/*                                     |
|  - Role-Based Access Control (Admin / Content Editor / Super Admin)                                |
|  - Request Validation (Zod Schemas) & Rate Limiting                                                |
+----------------------------------------------------------------------------------------------------+
                                                  |
                    +-----------------------------+-----------------------------+
                    |                                                           |
                    v                                                           v
+---------------------------------------+                   +----------------------------------------+
|      EDUCATIONAL SEARCH SERVICE       |                   |       CURRICULUM INVENTORY ENGINE      |
|  - Provider Agnostic Interface        |                   |  - Live DB Schema Introspection        |
|  - Tavily / Brave Search Provider     |                   |  - Objectives & Coverage Matrix        |
|  - Institutional Domain Index         |                   |  - Granular Skill & Level Breakdown    |
|  - Real Manual URL Fetcher & Crawler  |                   |  - 3-Way Gap Detection Analyzer        |
+---------------------------------------+                   +----------------------------------------+
                    |                                                           |
                    +-----------------------------+-----------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
|                            ANALYSIS, GENERATION & VALIDATION PIPELINE                              |
|  1. Source Quality & Trust Tier Evaluator (TIER_A: Official authorities, TIER_B: Edu Portals...)   |
|  2. Copyright & License Manager (CC-BY, CC0, All Rights Reserved, Fair-Use Synthesis)             |
|  3. Framework Level Mapper (CEFR A1-C2, HSK 1-9, TOCFL Band A-C)                                   |
|  4. Original Vietnamese-Explained Content Studio (Vocab, Grammar, Listening, Reading, Tasks)      |
|  5. 6-Dimension Linguistic & Educational Validator (Blocks publication on critical errors)         |
|  6. Content Deduplication Engine (Levenshtein & Vector Cosine Similarity)                         |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                 HUMAN-IN-THE-LOOP REVIEW QUEUE                                     |
|   Left: Source Provenance & Evidence | Center: Interactive Material Preview | Right: Scores & Actions|
+----------------------------------------------------------------------------------------------------+
                                                  | (On Human Approval)
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                      LMS PUBLICATION BRIDGE                                        |
|  Direct Ingestion into Live Platform Tables:                                                       |
|  - Courses -> Units -> Lessons (Interactive Markdown, Dialogues, Exercise Blocks)                 |
|  - SRS Vocabulary Database (Spaced Repetition SM-2 Queue)                                         |
|  - Grammar Topic Catalog (Rules, Formulas, Common Errors)                                          |
|  - Examination Question Bank (Deterministic Grading & Solutions)                                   |
+----------------------------------------------------------------------------------------------------+
```

---

## 3. Core Subsystems

### 3.1 Educational Search Service (`EducationalSearchService`)
- **Configurable Provider Interface**: Supports real search providers (Tavily, Brave Search) controlled via `AI_SEARCH_PROVIDER` and `AI_SEARCH_API_KEY`, backed by an authenticated Institutional Index Provider and live HTML crawler (`contentFetcher`).
- **Specialized Discovery Methods**:
  - `searchWeb(options)`: General targeted web search.
  - `searchOfficialSources(options)`: Queries restricted to Tier A domains (`goethe.de`, `coe.int`, `dw.com`, `vhs-lernportal.de`, `chinesetest.cn`, `tocfl.edu.tw`).
  - `searchCurriculumUpdates(options)`: Mode A monitoring for syllabus revisions and exam specifications.
  - `searchVocabularyResources(options)`: Lexical discovery with frequency and part-of-speech metadata.
  - `searchGrammarResources(options)`: Structural rules, declension/conjugation tables, and example corpora.
  - `searchListeningResources(options)`: Dialogue transcripts, situational conversations, and audio references.
  - `searchReadingResources(options)`: Authentic reading passages, graded readers, and comprehension texts.
- **Manual URL Ingestion**: Real-time HTTP fetching, readability parsing, metadata extraction, license detection, and quality scoring without requiring external search API credits.

### 3.2 Curriculum Inventory & Gap Detection Engine
- Audits the real database in real-time across languages, frameworks, levels, and skills:
  - **German CEFR**: A1, A2, B1, B2, C1, C2.
  - **Chinese HSK**: Legacy HSK 1–6, HSK 3.0 Levels 1–9.
  - **Chinese TOCFL**: Band A (Levels 1–2), Band B (Levels 3–4), Band C (Levels 5–6).
- **Three Distinct Issue Types**:
  1. `CURRICULUM_GAP`: An educational objective is insufficiently covered by published lesson units, exercises, or vocabulary items in ChMany.
  2. `SOURCE_UPDATE`: An authoritative external institutional standard (e.g. HSK 3.0 or CEFR Companion Volume) has published new descriptors or modified vocabulary counts.
  3. `CONTENT_QUALITY_ISSUE`: Existing published content has typographical, linguistic, or cultural inaccuracies requiring revision.

### 3.3 Original Content Generation Studio
- AI service generating pedagogically structured learning materials in **Vietnamese explanations**:
  - **German**: Word gender articles (`der, die, das`), plural forms (`-e, -er, -en, -s, Umlaut`), conjugations, case declensions (`Nominativ, Akkusativ, Dativ, Genitiv`), authentic cultural dialogues.
  - **Chinese**: Simplified Hanzi, Traditional Hanzi (for TOCFL), Pinyin with tone marks, Zhuyin (Bopomofo), measure words, grammar particles (`le, zhe, guo, de/de/de`), contextual dialogues.
- **Strict Prohibition**: Never fabricates or invents IPA, Pinyin, tone marks, or official curriculum counts.

### 3.4 Multi-Stage Quality Validation Engine
Before any generated content reaches the review queue, it must pass 6 automated quality gates:
1. **Linguistic Accuracy** (≥ 85%): Verifies grammatical morphology, tone marks, spelling, and natural syntax.
2. **Educational Quality** (≥ 85%): Verifies pedagogical progression, clear Vietnamese explanations, and example utility.
3. **Level Appropriateness** (≥ 90%): Ensures vocabulary and sentence structures adhere strictly to target CEFR or HSK/TOCFL thresholds.
4. **Source Confidence** (≥ 80%): Verifies citations and provenance authenticity.
5. **Originality** (≥ 80%): Verifies that content is newly synthesized and does not infringe on copyrighted textbooks.
6. **Citation Completeness** (≥ 90%): Ensures all external claims reference valid source URLs.
> **Critical Rule**: Any linguistic or licensing critical error immediately sets `passedChecks: false` and halts publication. Critical issues cannot be masked by a high overall score.

### 3.5 Human-in-the-Loop 3-Column Review & LMS Bridge
The review studio (`/admin/curriculum-research` -> Tab "Review & Publish") provides:
- **Column 1 (Left)**: Source provenance, publisher institution, trust tier, license badge, original URL, evidence excerpt.
- **Column 2 (Center)**: Full interactive preview of generated lesson, vocabulary spotlights, grammar tables, dialogue scripts, and practice exercises with answer keys.
- **Column 3 (Right)**: Automated validation breakdown, level mapping confirmation, deduplication alerts, reviewer notes input, and one-click **Approve & Publish to LMS** or **Reject** action.
- **Direct LMS Ingestion**: Updates `courses`, `units`, `lessons`, `vocabulary`, `grammar`, and `question_bank` with consistent IDs and provenance tracking.

---

## 4. Security & Compliance
- **RBAC**: Protected by Next.js Server Auth and Supabase RLS. Only `admin`, `super_admin`, and `content_editor` roles can view research jobs, logs, drafts, or publish.
- **Student Privacy & Leak Prevention**: Unpublished drafts, research logs, and raw discovery caches are strictly blocked from learner API queries and client responses.
- **Prompt Injection Defense**: All fetched external HTML, metadata, and user notes are sanitized and wrapped in strict markdown delimiters before LLM evaluation. External websites cannot override system instructions.
- **Cost Controls**: Enforces daily search request limits, monthly AI token budgets, job concurrency limits (max 3 concurrent jobs), and deduplication caching.

