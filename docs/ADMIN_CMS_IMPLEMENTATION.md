# ChMany Admin Content CMS Implementation Report

**Document Version:** 1.0.0  
**Implementation Files:**  
- Dashboard: `src/app/admin/dashboard/page.tsx`
- Course & Curriculum Management: `src/app/admin/courses/page.tsx`
- Vocabulary Management: `src/app/admin/vocabulary/page.tsx`
- Lesson Editor: `src/app/admin/lessons/[lessonId]/page.tsx`
- Repository Core: `src/lib/db/repository.ts`

---

## 1. Upgrade Overview

The existing Admin CMS was upgraded into an integrated editorial suite for curriculum management, vocabulary calibration, and quality governance. Rather than creating a disconnected "CMS 2.0", the native administration pages were extended and connected directly to the canonical repository.

```mermaid
flowchart TD
    AdminNav["Admin CMS Layout (/admin)"]
    AdminNav --> Dashboard["Dashboard (/admin/dashboard)\n• Real-time Asset Inventory\n• Review & License Counters"]
    AdminNav --> Courses["Course & Curriculum CMS (/admin/courses)\n• Tree View (Course -> Module -> Lesson)\n• Reordering & Publishing Workflow"]
    AdminNav --> Vocab["Vocabulary CMS (/admin/vocabulary)\n• Multi-Filter Search\n• Import Engine with Preview & Report\n• Duplicate Detection & Clean-up"]
    AdminNav --> LessonEditor["Lesson Editor (/admin/lessons/[lessonId])\n• Sections (Meta, Dialogue, Reading, Grammar, Blocks)\n• Live Student Preview"]
```

---

## 2. Admin Dashboard & Content Inventory

The Admin Dashboard now pulls real-time inventory statistics via `repository.getContentInventoryStats()`:

### Governance Status Counters:
- **Pending Review**: Total content rows across courses, lessons, vocabulary, grammar, and questions awaiting SME review.
- **Published Content**: Total content currently live and visible to enrolled students.
- **License Review Required**: Syllabus-mapped vocabulary or external materials pending legal/rights verification.

### Core Curriculum Inventory Metrics:
- **Total Courses**: Active preview courses across German (A1, A2) and Chinese (HSK 3.0 L1/L2, TOCFL L1/L2).
- **Total Modules (Units)**: Thematic instructional modules.
- **Total Lessons**: Multi-block interactive lessons.
- **Total Vocabulary**: Standardized headwords in shared SRS dictionary.
- **Total Grammar Topics**: Grammar structures with formulas and common errors.
- **Total Readings**: Original reading passages with vocabulary highlights.
- **Total Listening Materials**: Original dialogue scripts with speaker turns.
- **Total Exercises**: Formative and summative practice questions with full answer keys.

---

## 3. Course Management & Curriculum Tree

Implemented in `src/app/admin/courses/page.tsx`:
- **Language & Framework Filters**: Instant filtering between All, German (CEFR), and Chinese (HSK / TOCFL).
- **Curriculum Tree Inspector**: Clicking any course expands its constituent Modules (Units) and Lessons in sequence.
- **Module Operations**:
  * Add new Module with Vietnamese title.
  * Reorder Modules up and down with instant orderIndex updates.
- **Lesson Operations**:
  * Add new Lesson into any Module with estimated duration and objectives.
  * Reorder Lessons within a Module up and down.
  * Direct deep links to:
    - **"Sửa bài"**: Opens the full Lesson Editor (`/admin/lessons/[lessonId]`).
    - **"Xem học viên"**: Opens the live student player (`/lessons/[lessonId]`).
- **Publication Workflow**:
  * Toggle "Phê duyệt & Xuất bản" / "Hạ xuất bản".
  * Enforces state machine rules: unapproved drafts cannot be published without editor/admin role verification.

---

## 4. Vocabulary Management & Import Engine

Implemented in `src/app/admin/vocabulary/page.tsx`:
- **Granular Filter Toolbar**: Filter simultaneously by Language, Framework, Level, and Topic.
- **Duplicate Detection**: One-click scanner that groups records having identical `${languageCode}_${levelCode}_${word}` and provides immediate deletion of redundant duplicates.
- **Interactive Import Engine Modal**:
  * Supports CSV and JSON uploads or copy-pasting.
  * Two-step workflow: **Preview & Validation** first (`dryRun: true`), followed by **Confirm Ingestion**.
  * Displays itemized report of New, Updated, Unchanged, Duplicate, and Rejected records.
  * Explicit checkbox required to enable overwriting existing entries (`allowOverwrite`).
- **Export Functions**: One-click download of the complete dictionary to formatted CSV or JSON.
- **Lexicon Editor**: Edit word, Vietnamese translation, gender article, plural form, Pinyin, Traditional Hanzi, example sentence, example translation, source origin, and editorial status.

---

## 5. Lesson Editor

Implemented in `src/app/admin/lessons/[lessonId]/page.tsx`:
- Tabbed interface separating pedagogical sections:
  1. **Thông tin chung (Meta)**: Title, estimated minutes, learning objectives list, intro text.
  2. **Hội thoại (Dialogue)**: Title, speakers, conversational turns with Vietnamese translations, audio status.
  3. **Bài đọc (Reading)**: Passage title, Vietnamese body text, and reading comprehension context.
  4. **Ngữ pháp (Grammar)**: Topic title, structural formulas, rule explanation, and common learner errors.
  5. **Các khối (Blocks)**: Interactive block structure inspection.
- **Editorial Action Bar**: Quick transition between `draft`, `pending_review`, `approved`, and `published`.
- **Live Student Preview**: Button opening student lesson player in a new tab.

---

## 6. Role-Based Access Control (RBAC) Enforcement

1. **Permitted Roles**: Only `content_editor`, `admin`, or `super_admin` can transition content to `approved` or `published`.
2. **Student & Teacher Restrictions**: Standard learners and teachers can consume published content and review assignments, but attempts to invoke publishing mutations throw an explicit authorization error.
3. **No AI Self-Elevation**: AI services operate behind service wrappers and are restricted to generating draft content (`generationStatus = 'draft'`). AI cannot approve its own creations.

