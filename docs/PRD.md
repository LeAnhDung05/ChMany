# Product Requirements Document (PRD) - ChMany

**Version:** 2.0.0  
**Status:** Active Production Platform (Continuous Hardening)  
**Product Owner:** ChMany EdTech & Engineering Team  

---

## 1. Executive Summary & Vision

**ChMany** is a unified multilingual education and examination platform specifically engineered for Vietnamese learners mastering **German** (published catalog: CEFR A1–B2; C1–C2 roadmap) and **Mandarin Chinese** (published catalog: HSK 1–4 and TOCFL Band A–B; higher HSK 3.0 / TOCFL Band C tracks expanding via verified staging). 

The platform delivers a cohesive single-account experience hosting two completely isolated, authoritative language ecosystems. Learners engage through structured learning paths, spaced-repetition vocabulary drills, interactive grammar modules, comprehensive four-skill exercises (Listening, Reading, Writing, Speaking), and authentic mock examinations mirroring Goethe-Zertifikat, telc, ÖSD, TestDaF, HSK, and TOCFL standards.

---

## 2. Target Audience & Key Personas

1. **Minh (22, University Graduate)**: Preparing for German B1 (Goethe/telc) to pursue vocational training (Ausbildung) in Germany. Needs rigid exam timing, listening practice with real native cadences, and German noun gender & case exercises.
2. **Lan (26, Office Professional)**: Studying Mandarin for cross-border trade with Taiwanese and Chinese partners. Needs HSK 3/4 and TOCFL Band B preparation with both Simplified and Traditional character toggling, Pinyin, and Bopomofo/Zhuyin support.
3. **Admin / Academic Director**: Needs robust CMS to create courses, upload audio, craft complex multi-part examinations, audit student progress, and grade free-form writing and speaking exercises.

---

## 3. Product Features & Functional Requirements

### 3.1 Multilingual Dual Learning Pathways

| Dimension | German Pathway | Chinese Pathway |
| :--- | :--- | :--- |
| **Frameworks** | CEFR (A1, A2, B1, B2, C1, C2) | HSK (1–9 3.0 Standard) & TOCFL (1–6 / Bands A, B, C) |
| **Exam Tracks** | Goethe-Zertifikat, telc Deutsch, ÖSD, TestDaF | HSK 1–6 (New HSK 7–9 ready), TOCFL Reading & Listening |
| **Script / Phonetics** | Latin with umlauts (`ä, ö, ü, ß`), IPA, audio | Simplified, Traditional, Pinyin with tone marks, optional Zhuyin |
| **Grammar Focus** | Articles (`der/die/das`), Cases (`Nom/Akk/Dat/Gen`), Verb positions (`V2/Nebensatz`), Adjective endings | Measure words (`量词`), Aspect particles (`了/着/过`), Complements, Word order (`SVO`), Sentence patterns |

### 3.2 Core Educational Modules

1. **Curriculum & Lesson Engine**:
   - Hierarchical structure: Language -> Framework -> Level -> Course -> Unit -> Lesson -> Content Blocks.
   - 12+ Content Block types: Rich Text, Media (Audio/Video/Image), Vocabulary spotlight, Grammar breakdown, Interactive Exercise, Flashcard, Downloadable PDF/Resource.
   - Resumable lesson progress tracking with completion validation.

2. **Vocabulary & Spaced Repetition (SRS)**:
   - SM-2 based algorithm tracking Interval, Repetition Count, and Ease Factor.
   - 9 learning modes: Flashcard, Multiple-choice, Type-in translation, Audio match, Dictation, Word matching, Fill-in-blank, Sentence unscramble, and Daily SRS Queue.
   - Detailed lexical metadata: German articles, plural forms, examples; Chinese Simplified/Traditional variants, Pinyin with tones, audio.

3. **Four-Skill Interactive Exercise Engine**:
   - 15 question types: Single-choice, Multiple-choice, True/False/Not-Given, Text Fill-in, Cloze test, Matching pairs, Sentence/Word reordering, Image-based, Audio-prompted, Reading comprehension, Short response, Essay, and Audio recording response.
   - Immediate feedback with detailed explanations in Vietnamese.

4. **Realistic Mock Examination Engine**:
   - Fully timed sections with server-authoritative countdowns.
   - Distraction-free exam mode with section navigation, question palette, flag-for-review, and instant answer autosave.
   - Refresh and network drop recovery without data loss.
   - Deterministic server-side grading for objective questions; rubric/AI scoring for subjective questions.
   - In-depth score reports with section breakdowns, passing threshold comparisons, and weakness analytics.

5. **Speaking & Writing Submissions**:
   - In-browser microphone recording via Web Audio / MediaRecorder API.
   - Rich essay editor with character/word counters and autosave drafts.
   - AI-assisted evaluation provider layer delivering rubric feedback, grammatical error highlighting, and estimated scores in Vietnamese.

6. **Administration & CMS**:
   - Full CRUD over Languages, Levels, Courses, Lessons, Vocabulary banks, Grammar items, Question banks, and Exams.
   - CSV/JSON bulk import and export with schema validation.
   - User role management, activity audits, and platform metrics.

---

## 4. Non-Functional Requirements

- **Security**: Supabase RLS on all relational tables, server-authoritative grading, zero exposure of unreleased answer keys, sanitized rich text.
- **Performance**: Sub-1.5s initial page load, sub-200ms API interactions, Core Web Vitals optimization.
- **Accessibility**: WCAG 2.2 AA compliant contrast, keyboard navigation, clear focus states, screen-reader friendly form controls.
- **Internationalization**: Default Vietnamese interface (`vi-VN`) with centralized configuration and strings ready for English/German/Chinese expansion.

