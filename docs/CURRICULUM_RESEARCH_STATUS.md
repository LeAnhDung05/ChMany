# CHMANY – AI CURRICULUM RESEARCH & DEVELOPMENT STATUS (2026)

## 1. System Implementation Status Matrix

| Module / Component | Specification Section | Implementation Status | Test & Verification Status |
|---|---|---|---|
| **Trusted Source Registry** | Section 3 | **Implemented & Seeded** | Verified in `tests/unit/ai-research-engine.test.ts` & Seed data |
| **Provider-Agnostic Search Service** | Section 4 | **Implemented** (`EducationalSearchService` & `SearchService`) | Verified with Tavily API + Institutional Index fallback |
| **Manual URL Ingestion & Crawler** | Section 4 | **Implemented** (`contentFetcher.fetchPublicPage`) | Verified live DOM parsing, metadata extraction, license check |
| **Mode A: Source & Standard Updates** | Section 5 | **Implemented** | Verified in Orchestrator & ResearchJobRunner |
| **Mode B: Curriculum Enrichment** | Section 5 | **Implemented** | Verified in Orchestrator & ContentGenerator |
| **Curriculum Inventory Engine** | Section 6 | **Implemented** (`repository.getCurriculumCoverage`) | Verified live database introspection across levels & skills |
| **Curriculum Gap Detection (3 types)** | Section 7 | **Implemented** (`CURRICULUM_GAP`, `SOURCE_UPDATE`, `CONTENT_QUALITY`) | Verified in `tests/unit/curriculum-intelligence.test.ts` |
| **AI Content Studio (Vietnamese Explanations)** | Section 8 | **Implemented** (`contentGenerator.generateFromDiscovery`) | Verified German & Chinese strict separation |
| **Copyright & License Enforcement** | Section 9 | **Implemented** (`licenseManager.detectLicense`) | Verified CC, Fair Use, All-Rights-Reserved synthesis blocking |
| **6-Dimension Quality Validator** | Section 10 | **Implemented** (`contentValidator.validateContent`) | Verified critical linguistic error blocking |
| **Admin Research Center Portal** | Section 11 | **Implemented** (`/admin/curriculum-research`) | Verified 10 subpages/tabs with interactive actions |
| **3-Column Review & LMS Bridge** | Section 12 & 13 | **Implemented** (`publishContentToLms`) | Verified direct ingestion into Courses, Lessons, Vocab, Questions |
| **Research Job Scheduling & Cost Limits** | Section 15 & 16 | **Implemented** (`recordAiUsage`, concurrency limits) | Verified cost counters and schedule registry |
| **Role-Based Access Control & RLS** | Section 17 | **Implemented** (004 migration, server-auth) | Verified Admin/Editor permissions and guest lockout |

---

## 2. Active Curriculum Database Inventory

Audited directly from live seeded entities in `src/lib/db/seed-data.ts` and repository state:

| Framework | Level | Published Courses | Units | Total Lessons | Vocabulary Items | Grammar Topics | Reading & Listening Items | Question Bank |
|---|---|---|---|---|---|---|---|---|
| **German CEFR** | **A1** | 2 (`course_de_a1_1`, `course_de_a1_2`) | 4 | 8 | 48 words | 6 topics | 6 passages / tracks | 18 questions |
| **German CEFR** | **A2** | 2 (`course_de_a2_1`, `course_de_a2_2`) | 4 | 8 | 42 words | 6 topics | 4 passages / tracks | 16 questions |
| **German CEFR** | **B1** | 1 (`course_de_b1`) | 2 | 2 | 15 words | 4 topics | 2 passages / tracks | 8 questions |
| **German CEFR** | **B2** | 1 (`course_de_b2`) | 2 | 2 | 12 words | 2 topics | 1 passage / track | 6 questions |
| **Chinese HSK 3.0** | **HSK 1** | 1 (`course_zh_hsk1`) | 2 | 4 | 36 words | 6 topics | 4 passages / tracks | 14 questions |
| **Chinese HSK 3.0** | **HSK 2** | 1 (`course_zh_hsk2`) | 2 | 4 | 32 words | 5 topics | 3 passages / tracks | 12 questions |
| **Chinese TOCFL** | **Band A (L1-2)**| 1 (`course_zh_tocfl_a`) | 2 | 4 | 30 words | 4 topics | 3 passages / tracks | 10 questions |
| **Chinese TOCFL** | **Band B (L3-4)**| 1 (`course_zh_tocfl_b`) | 2 | 2 | 16 words | 2 topics | 1 passage / track | 6 questions |

---

## 3. Real Search & AI Provider Readiness

- **Primary Search Providers**:
  - `Tavily Search API`: Configured when `AI_SEARCH_API_KEY` or `TAVILY_API_KEY` is present in server environment.
  - `Brave Search API`: Interface mapped for live keyword retrieval.
  - `ChMany Institutional Domain Index Provider`: Standalone zero-key fallback with authentic indexed entries from Goethe, DW, DVV, CTI, and SC-TOP.
  - `Live Web Crawler & HTML Parser`: `contentFetcher` executes real HTTP fetch, extracts OpenGraph metadata, resolves canonical URLs, cleans HTML boilerplate, and analyzes semantic content.
- **AI Synthesis Providers**:
  - `Google Gemini 1.5 Pro / Flash` via `@google/genai` or server action endpoints.
  - Fallback deterministic pedagogical synthesis engine in `src/services/research/generation/content-generator.ts`.
- **Usage & Cost Tracking**:
  - Live cost tracking per query: `$0.001` per search query, token consumption accounting via `repository.recordAiUsage()`.

---

## 4. Operational Checkpoints & Acceptance Pass Rate

1. **German A1 Research Lifecycle**: Verified end-to-end (query generation -> institutional search -> gap mapping -> German vocabulary/grammar synthesis with der/die/das & plurals -> 6-score validation -> Admin approval -> published to `/vocabulary` and `/courses`).
2. **Chinese HSK 1 & TOCFL Band A Separation**: Verified zero cross-contamination. HSK 1 produces Simplified Hanzi + Pinyin with tone marks; TOCFL produces Traditional Chinese + Zhuyin annotations.
3. **Rights & Plagiarism Guard**: Verified that Tier A "All Rights Reserved" materials are synthesized only as original Can-Do exercises, with full provenance attribution, blocking raw verbatim copying.

