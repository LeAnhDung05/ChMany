# ChMany Canonical Content Data Schema

**Document Version:** 1.0.0  
**Schema Implementation:** `src/types/content-canonical.ts` & Supabase Migrations (`001`–`011`)

---

## 1. Entity Relationship Overview

```mermaid
erDiagram
    STANDARD_VERSION ||--o{ COURSE : "defines framework requirements"
    COURSE ||--|{ MODULE : "contains"
    MODULE ||--|{ LESSON : "contains"
    LESSON ||--o{ LESSON_BLOCK : "renders sequentially"
    LESSON ||--o{ VOCABULARY_ITEM : "teaches (target lexicon)"
    LESSON ||--o{ GRAMMAR_TOPIC : "explains"
    LESSON ||--o{ QUESTION : "assesses mastery"
    VOCABULARY_ITEM ||--o{ VOCABULARY_EXAMPLE : "exemplifies"
    QUESTION ||--|{ QUESTION_OPTION : "provides alternatives"
    COURSE ||--o{ REVIEW_RECORD : "audited by"
    LESSON ||--o{ REVIEW_RECORD : "audited by"
    VOCABULARY_ITEM ||--o{ REVIEW_RECORD : "audited by"
```

---

## 2. Canonical Entity Specifications

### 2.1 Standard Version (`StandardVersion`)
Represents the official language education specification against which curriculum is mapped.

| Field | Type | Required | Constraints / Description |
|---|---|---|---|
| `id` | `string` | Yes | Stable code (e.g., `cefr_2020_companion`, `hsk_3_0_2025`, `tocfl_coct_naer`). |
| `program` | `LearningProgram` | Yes | Enum: `'cefr' \| 'hsk_3_0' \| 'hsk_legacy' \| 'tocfl'`. |
| `title` | `string` | Yes | Official standard title. |
| `authority` | `string` | Yes | Accrediting body (e.g., Council of Europe, CTI, SC-TOP). |
| `versionString` | `string` | Yes | Version and edition metadata. |
| `publicationDate`| `string (ISO 8601)` | Yes | Publication date. |
| `effectiveDate` | `string (ISO 8601)` | Yes | Date when standard officially became effective. |
| `syllabusUrl` | `string (URL)` | Yes | Canonical specification link. |
| `license` | `LicenseMetadata` | Yes | Licensing and allowed reference descriptors. |

---

### 2.2 Course (`CanonicalCourse`)
High-level learning curriculum for a specific framework level.

| Field | Type | Required | Constraints / Description |
|---|---|---|---|
| `id` | `UUID / string` | Yes | Stable primary identifier. |
| `languageCode` | `LanguageCode` | Yes | `'de'` (German) or `'zh'` (Chinese). |
| `program` | `LearningProgram` | Yes | Must match framework (`cefr` for `de`; `hsk_3_0` / `tocfl` for `zh`). |
| `levelCode` | `string` | Yes | Level notation (`A1`, `A2`, `1`, `2`, `Band A`). |
| `titleVi` | `string` | Yes | Vietnamese course display name. |
| `descriptionVi`| `string` | Yes | Pedagogical summary and scope. |
| `learningObjectivesVi` | `string[]` | Yes | Min 2 required learning objectives. |
| `sourceOrigin` | `ContentOrigin` | Yes | Origin classification. |
| `editorialStatus` | `ContentEditorialStatus`| Yes | `'draft' \| 'pending_review' \| 'approved' \| 'published' \| 'rejected' \| 'archived'`. |
| `isPublished` | `boolean` | Yes | Default: `false`. True only after explicit approval. |
| `totalLessons`| `number` | Yes | Calculated count of all child lessons. |
| `contentVersion` | `string` | Yes | Semantic release version (e.g., `wave1-pilot-2026-11-09`). |

---

### 2.3 Module / Unit (`CanonicalModule` / `CourseUnit`)
Thematic grouping within a course.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `UUID / string` | Yes | Unique unit identifier. |
| `courseId` | `string` | Yes | Foreign key referencing parent `CanonicalCourse.id`. |
| `titleVi` | `string` | Yes | Module title (e.g., "Làm quen và trao đổi thông tin cá nhân"). |
| `orderIndex` | `number` | Yes | Ordinal sequence within course (1-based). |
| `editorialStatus` | `ContentEditorialStatus` | Yes | Current editorial state. |

---

### 2.4 Lesson (`CanonicalLesson`)
Interactive instructional unit consisting of multi-block pedagogical components.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `UUID / string` | Yes | Unique lesson identifier. |
| `moduleId` | `string` | Yes | Foreign key to `CourseUnit.id`. |
| `titleVi` | `string` | Yes | Lesson title in Vietnamese. |
| `estimatedMinutes` | `number` | Yes | Positive integer (e.g., 20–45 min). |
| `objectives` | `string[]` | Yes | Explicit learning outcomes. |
| `blocks` | `LessonBlock[]` | Yes | Array of ordered content blocks (`rich_text`, `vocabulary_spotlight`, `grammar_breakdown`, `dialogue`, `exercise_embed`, `tip`). |
| `editorialStatus` | `ContentEditorialStatus` | Yes | Governs visibility in student catalog. |
| `isPublished` | `boolean` | Yes | Must be `false` unless explicitly approved. |

---

### 2.5 Vocabulary (`CanonicalVocabulary` / `VocabularyItem`)
Shared lexicographical record utilized by Courses, Flashcards, SRS, and GameZone.

| Field | Type | Required | Constraints / Specifics |
|---|---|---|---|
| `id` | `string` | Yes | Unique lexicon key. |
| `languageCode` | `LanguageCode` | Yes | `'de'` or `'zh'`. |
| `program` | `LearningProgram` | Yes | Target program framework. |
| `levelCode` | `string` | Yes | Level code. |
| `word` | `string` | Yes | Headword or Hanzi characters. |
| `translationVi`| `string` | Yes | Primary Vietnamese translation. |
| `partOfSpeech` | `string` | No | Grammatical role (`noun`, `verb`, `adj`, etc.). |
| `deArticle` | `'der' \| 'die' \| 'das'` | Conditional | **Mandatory** for German nouns. |
| `dePlural` | `string` | Conditional | German plural form or `'-'`. |
| `zhPinyin` | `string` | Conditional | **Mandatory** for Chinese, must include tone diacritics. |
| `zhSimplified` | `string` | Conditional | Required for HSK courses. |
| `zhTraditional` | `string` | Conditional | Required for TOCFL courses. |
| `exampleSentence` | `string` | Optional | Contextual sample sentence. |
| `exampleTranslationVi` | `string` | Conditional | **Mandatory** if `exampleSentence` is provided. |
| `editorialStatus` | `ContentEditorialStatus` | Yes | Editorial lifecycle status. |

---

### 2.6 Question Bank (`CanonicalQuestion` / `QuestionBankItem`)
Deterministic, answer-keyed assessment item.

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Question unique key. |
| `skill` | `QuestionSkill` | Yes | `listening`, `reading`, `writing`, `speaking`, `grammar`, `vocabulary`. |
| `questionType` | `QuestionType` | Yes | `single_choice`, `multiple_choice`, `sentence_order`, `fill_in_blank`. |
| `promptVi` | `string` | Yes | Question prompt or task instruction. |
| `options` | `string[]` | Conditional | Choices for single/multiple choice questions (min 2). |
| `correctAnswer` | `string \| string[]` | Yes | **Must belong to `options`** for multiple choice. |
| `explanationVi` | `string` | Yes | Pedagogical explanation of why the answer is correct. |
| `defaultPoints` | `number` | Yes | Points awarded on correct evaluation. |

---

### 2.7 Content Review Ledger (`ContentReviewRecord`)
Permanent audit trail tracking every editorial status transition.

| Field | Type | Constraints / Description |
|---|---|---|
| `id` | `UUID` | Auto-generated UUID. |
| `entityType` | `string` | `'course' \| 'module' \| 'lesson' \| 'vocabulary' \| 'grammar' \| 'question'`. |
| `entityId` | `string` | Foreign ID of the entity under review. |
| `reviewerId` | `UUID` | Auth user ID of the reviewing editor. |
| `reviewerRole` | `UserRole` | Must be `content_editor`, `admin`, or `super_admin`. |
| `previousStatus` | `ContentEditorialStatus` | State before transition. |
| `newStatus` | `ContentEditorialStatus` | State after transition (`approved`, `published`, `rejected`). |
| `reviewNotes` | `string` | Required explanation or audit feedback. |
| `reviewedAt` | `TIMESTAMPTZ` | Timestamp of the review decision. |

