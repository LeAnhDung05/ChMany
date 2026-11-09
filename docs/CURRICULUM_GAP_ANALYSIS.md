# CHMANY – CURRICULUM GAP ANALYSIS & BENCHMARKING REPORT (2026)

## 1. Methodology & Baseline Benchmarks

The ChMany Curriculum Inventory Engine inspects the live database and benchmarks educational offerings against three authoritative international frameworks:
1. **German CEFR (Council of Europe / Goethe-Institut)**:
   - A1 Benchmark: ~500–600 active words, basic sentence structures (Verb Position II, W-Fragen, Ja/Nein-Fragen, Modalverben im Präsens, Akkusativ, basic Dativ).
   - A2 Benchmark: ~1,000–1,200 active words, Perfekt with haben/sein, Reflexive Verben, Wechselpräpositionen (Akk/Dat), Nebensätze mit weil/dass, Komparativ/Superlativ.
   - B1 Benchmark: ~2,000–2,400 active words, Passiv, Konjunktiv II, Relativsätze, Infinitiv mit zu, Genitiv.
2. **Chinese HSK 3.0 (CLEC / Ministry of Education China)**:
   - Level 1: 500 words, 48 grammar points, 300 characters (Hanzi), basic Pinyin and tone mastery.
   - Level 2: 772 words (1,272 cumulative), 82 grammar points, 600 characters, compound sentence structures.
3. **Chinese TOCFL (SC-TOP Taiwan)**:
   - Band A (Levels 1–2): 500–1,000 Traditional characters and words, daily living, school, market, polite Taiwanese phrasing, Zhuyin support.

---

## 2. Granular Gap Identification by Level & Framework

| Gap ID | Language | Framework & Level | Skill | Classification | Priority | Description & Evidence | Action / Recommendation |
|---|---|---|---|---|---|---|---|
| `GAP_DE_A1_01` | German | CEFR A1 | Listening & Speaking | `CURRICULUM_GAP` | **P0** | **Doctor's Appointment & Health Communication (Beim Arzt)**: Existing A1 covers greetings and shopping, but lacks situational medical dialogue (Termin beim Arzt vereinbaren, Beschwerden beschreiben: Kopfschmerzen, Fieber, Krankmeldung). | Synthesize authentic dialogue + 10 medical vocabulary items + 4 audio comprehension questions. |
| `GAP_DE_A1_02` | German | CEFR A1 | Grammar | `CURRICULUM_GAP` | **P1** | **Separable Verbs in Daily Routine (Trennbare Verben)**: Aufstehen, einkaufen, anfangen, anrufen are present in vocab, but no dedicated structural grammar unit explains verb prefix detachment in Präsens. | Create dedicated grammar breakdown on prefix separation rules, sentence bracket (Satzklammer), and 10 interactive fill-in-the-blank questions. |
| `GAP_DE_A2_01` | German | CEFR A2 | Grammar & Writing | `CURRICULUM_GAP` | **P0** | **Two-Way Prepositions (Wechselpräpositionen Akk vs Dat)**: An, auf, hinter, in, neben, über, unter, vor, zwischen require rigorous distinction between Wohin? (Akkusativ / motion) and Wo? (Dativ / static position). Current exercises only test static Dativ. | Ingest dual-case dynamic matrix, visual spatial examples, and 12 directional contrast exercises. |
| `GAP_DE_A2_02` | German | CEFR A2 | Reading | `CURRICULUM_GAP` | **P1** | **Apartment Rental & Housing Classifieds (Wohnungsanzeigen)**: Missing reading comprehension for German real estate abbreviations (2 ZKB, Warmmiete, Kaltmiete, Kaution) standard in Goethe A2 reading modules. | Synthesize authentic apartment advertisement reading text with vocabulary aid and 4 multiple-choice questions. |
| `GAP_DE_B1_01` | German | CEFR B1 | Curriculum Breadth | `CURRICULUM_GAP` | **P1** | **Subjunctive II for Polite Requests & Hypotheticals (Konjunktiv II)**: Höfliche Bitten with würde/hätte/wäre is required for workplace communication. Currently only Passive Voice is published. | Draft 2 new lesson units covering Konjunktiv II with everyday workplace scenarios. |
| `GAP_ZH_HSK1_01`| Chinese | HSK 3.0 L1 | Vocabulary & Speaking | `CURRICULUM_GAP` | **P0** | **Time & Calendar Expressions (时间与日期)**: Days of the week (星期几), months (月), dates (号/日), and o'clock (点/分) are underrepresented in introductory dialogue exercises. | Create dedicated time-telling lesson, clock reading dialogues, and 8 time-parsing audio questions. |
| `GAP_ZH_HSK1_02`| Chinese | HSK 3.0 L1 | Grammar | `CURRICULUM_GAP` | **P1** | **Nominal Measure Words (量词基础 - 个, 本, 张, 只)**: General measure word '个' is introduced, but specific noun pairing ('一本书', '两张桌子') lacks structured contrastive exercises. | Generate measure word categorization table, audio pronunciation examples, and 10 matching flashcards. |
| `GAP_ZH_HSK2_01`| Chinese | HSK 3.0 L2 | Grammar | `CURRICULUM_GAP` | **P0** | **Directional & Resultative Complements (结果补语 & 趋向补语)**: '看懂', '听完', '走进去', '买到' are essential for HSK 2 listening passages; current question bank only tests single verb predicates. | Formulate grammar topic on complement construction, word order rules with object, and 12 single-choice questions. |
| `GAP_ZH_TOCFL_01`| Chinese | TOCFL Band A | Script & Vocabulary | `CURRICULUM_GAP` | **P0** | **Traditional Taiwanese Market & Night Market Dialogues (夜市與點餐文化)**: TOCFL Level 1 explicitly emphasizes Taiwanese dining culture and traditional characters (雞排, 珍奶, 甜度冰塊, 外帶/內用). | Synthesize authentic Night Market ordering dialogue in Traditional Chinese with Zhuyin and 12 vocabulary terms. |
| `SRC_UPD_HSK3_01`| Chinese | HSK 3.0 Framework | Framework Standards | `SOURCE_UPDATE` | **P1** | **CLEC HSK 3.0 New Character Thresholds**: HSK 3.0 published expanded character lists distinguishing required handwriting characters from passive recognition characters. | Ingest updated syllabus metadata and link HSK 1–2 vocabulary items to the official 300/600 character list. |
| `CQI_DE_A1_01` | German | CEFR A1 | Content Quality | `CONTENT_QUALITY` | **P2** | **IPA Phonetic Transcription Completeness**: Several early vocabulary items lacked IPA transcriptions for Umlaut vowels. | Backfill verified IPA phonetics from Duden Online for all A1 nouns. |

---

## 3. Prioritized Roadmap for Gap Remediation

```mermaid
flowchart TD
    G1["GAP_DE_A1_01 (Health & Doctor)"] --> |AI Research Job| D1["Discover Goethe / DW Health Units"]
    G2["GAP_DE_A2_01 (Wechselpräpositionen)"] --> |AI Research Job| D2["Discover Mein-Deutschbuch Cases"]
    G3["GAP_ZH_HSK1_01 (Time & Calendar)"] --> |AI Research Job| D3["Discover CTI HSK 1 Time Syllabi"]
    G4["GAP_ZH_TOCFL_01 (Night Market)"] --> |AI Research Job| D4["Discover SC-TOP Teaching Materials"]

    D1 & D2 & D3 & D4 --> GEN["AI Content Generation Studio (Vietnamese Explanations)"]
    GEN --> VAL["6-Dimension Automated Validation (Linguistic, Level, License)"]
    VAL --> REV["Admin CMS 3-Column Review Queue"]
    REV --> |Human Approval| LMS["Direct LMS Publication (Courses, Vocab, Questions)"]
```

### 3.1 Immediate Execution Tasks (Phase 1 Priority)
1. **German A1 Doctor & Daily Health**: Launch Research Job `job_de_a1_gesundheit` to enrich `unit_de_2` with 1 full lesson unit, 12 vocabulary items, and 6 practice questions.
2. **Chinese HSK 1 Time & Calendar**: Launch Research Job `job_zh_hsk1_time` to expand HSK 1 course with clock-telling dialogues, Pinyin tone drills, and 6 exercises.
3. **Taiwanese TOCFL Band A Market Culture**: Launch Research Job `job_zh_tocfl_market` to populate Traditional Chinese vocabulary and dialogues into `course_zh_tocfl_a`.

