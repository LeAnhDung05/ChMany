# ChMany Learner Experience Quality Assurance & Audit Report

**Report Date:** 2026-11-09  
**Target Application:** https://chmany.vercel.app / Local Port `3000`–`3002`  
**Test Scope:** Student Learning Journey, Vocabulary SRS, Flashcards, GameZone, and Navigation  

---

## 1. Journey Walkthrough & Feature Verification Status

| Learner Route / Feature | Verified Workflow & Evidence | Technical Data Source | QA Status |
|---|---|---|:---:|
| **Course Catalog (`/courses`)** | Renders 6 distinct preview courses (German A1, German A2, HSK 3.0 L1, HSK 3.0 L2, TOCFL L1, TOCFL L2). Displays level, duration, lesson count, language badges, and preview warnings. Search bar filters by keyword. | `repository.getCourses()` (backed by `curriculum.json` & SEED) | **VERIFIED** |
| **Course Detail (`/courses/[courseId]`)** | Shows learning objectives, total modules, lesson count, syllabus breakdown, and progress bar. Clicking lessons opens the player. | `repository.getCourseById(courseId)` | **VERIFIED** |
| **Lesson Player (`/lessons/[lessonId]`)** | Renders intro text, vocabulary spotlight with audio pronunciation, grammar breakdown, dialogue lines, reading passage, interactive single-choice quiz with immediate feedback, and tip block. | `repository.getLessonById(lessonId)` | **VERIFIED** |
| **Lesson Navigation (Prev / Next)** | "Bài trước" button links to predecessor; "Bài kế tiếp" links to successor in the same module/course. Last lesson button navigates back to course syllabus. | Linked list calculation via `parentUnit` & `courseDetails` | **VERIFIED** |
| **Vocabulary Dictionary (`/vocabulary`)** | Search by headword, Pinyin, or Vietnamese definition. Filter by Language, Framework (CEFR, HSK 3.0, HSK Legacy, TOCFL), Level, and Script (Simplified vs Traditional). | `repository.getVocabulary()` | **VERIFIED** |
| **Flashcards - 4 Study Modes** | 3D Flip Card supports: <br>1. *Từ vựng → Nghĩa* (Word to meaning)<br>2. *Nghĩa → Từ vựng* (Meaning to word)<br>3. *Điền vào chỗ trống* (Masked sentence fill-in-blank)<br>4. *Nghe âm → Từ* (Audio to word prompt) | In-memory vocabulary queue with Web Speech API audio | **VERIFIED** |
| **SRS Review Queue & SM-2 Rating** | 4-button rating bar (*Quên, Khó, Tốt, Dễ*). Computes new interval, repetition count, and ease factor via SuperMemo SM-2. | SM-2 Algorithm; local storage / in-memory review map | **VERIFIED (LOCAL)** |
| **Grammar Reference (`/grammar`)** | Displays grammatical formulas, rule explanations, contextual examples, and common learner pitfalls. | `repository.getGrammarTopics()` | **VERIFIED** |
| **GameZone: Word Master** | Generates level-appropriate multiple choice questions from shared vocabulary store. | `GameQuestionService.generateQuestionsForGame` | **VERIFIED** |
| **GameZone: Sentence Builder** | Scrambles dialogue sentences from authentic course units; evaluates student word reordering. | Dialogue extraction in `GameQuestionService` | **VERIFIED** |
| **GameZone: Listening Detective** | Presents listening comprehension questions linked to lesson dialogues with audio narration. | Questions joined to Lesson dialogue transcripts | **VERIFIED** |

---

## 2. Data Persistence Transparency Matrix

To maintain strict truthfulness regarding data persistence across environments:

| Content Subsystem | Local Preview / Development | Staging / Production |
|---|---|---|
| **Curriculum Catalog** (Courses, Units, Lessons) | In-memory loaded from `content/wave-1/curriculum.json` and seed files. Changes in Admin CMS persist during active server process. | Prepared for Supabase via migrations `010` & `011` and `wave1_seed.sql`. (Database persistence verified only when applied to remote project). |
| **Vocabulary & Master Lexicon** | Loaded from `content/wave-1/curriculum.json` + `seed-data.ts`. Edits and imports update repository memory state. | Synchronized to `public.vocabulary_items` when configured. |
| **Flashcard & SRS State** | Logged-in learner reviews update in-memory SM-2 map; guest session generates instant 8-card preview. | Synchronizes to `public.vocabulary_reviews` via background `syncToSupabase`. |
| **Student Lesson Notes** | Persisted safely in browser `localStorage (`lesson_notes_${lessonId}`)`. Survives page reload. | LocalStorage client cache. |
| **Exam Attempts & Submissions** | Local repository in-memory state; auto-saves answers and scores deterministically. | Writes to `public.exam_attempts` and `public.exam_results`. |

---

## 3. Explicit Statement of Remaining Release Verification Gates

The technical integration platform is fully constructed, tested, and operational. Before declaring content ready for final production publication:
1. **Human SME Review**: Native German and Chinese educators must review and approve the draft preview rows via `/admin/courses` and `/admin/vocabulary`.
2. **Rights Verification**: The 41 syllabus-mapped Chinese words must complete copyright review regarding external list redistribution.
3. **Staging Migration Application**: Apply migration `011_canonical_content_management.sql` to the staging Supabase project and verify RLS authorization responses.

