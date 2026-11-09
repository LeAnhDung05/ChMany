# ChMany Content Quality & Validation Rules Specification

**Document Version:** 1.0.0  
**Implementation:** `src/services/content/content-quality-validator.ts`  
**Scope:** Automated Technical Quality Assurance & SME Pedagogical Guidelines  

---

## 1. Technical Validation vs. Linguistic Review Boundary

> [!IMPORTANT]
> The automated Content Quality Validator is a structural, grammatical, and relational integrity engine. It does **not** assert semantic perfection or pedagogical suitability by schema checking alone.
> 
> A piece of content that passes automated validation is certified as **technically well-formed** (`canImport: true`). It still requires authorized human educator review (SME) before being approved and published.

```mermaid
flowchart LR
    Raw[Raw Content Payload] --> TechVal[Automated Technical Validator]
    TechVal -->|Errors Detected| Reject[Blocked / Rejected]
    TechVal -->|Zero Errors| Pending[pending_review State]
    Pending --> SME[Human SME / Native Speaker Review]
    SME -->|Pedagogy Approved| Approved[approved State]
    Approved --> PublishGate[Server Publishing Gate]
    PublishGate --> Published[published State]
```

---

## 2. German Language Validation Rules (`languageCode: "de"`)

| Rule Code | Target Entity | Severity | Validation Logic & Requirement |
|---|---|---|---|
| `GERMAN_NOUN_MISSING_ARTICLE` | Vocabulary | **Error** | If `partOfSpeech === 'noun'` or capitalized noun: must include valid `deArticle` (`der`, `die`, `das`). |
| `GERMAN_NOUN_MISSING_PLURAL` | Vocabulary | **Warning** | German nouns must specify plural form `dePlural` (e.g. `"die Bücher"`) or `"-"` if mass/uncountable noun. |
| `GERMAN_VERB_CONJUGATION_NOTE` | Vocabulary / Grammar | **Info** | Irregular or separable verbs should document prefix or past forms in grammar breakdown. |
| `MISSING_VI_TRANSLATION` | Vocabulary | **Error** | `translationVi` must be non-empty and stripped of placeholder text. |
| `MISSING_EXAMPLE_TRANSLATION` | Vocabulary / Grammar | **Error** | If `exampleSentence` is present, `exampleTranslationVi` is mandatory. |
| `PROGRAM_LANGUAGE_MISMATCH` | Course / Unit | **Error** | German content must map strictly to `program: 'cefr'`. Any mapping to HSK or TOCFL is rejected. |

---

## 3. Chinese Language Validation Rules (`languageCode: "zh"`)

| Rule Code | Target Entity | Severity | Validation Logic & Requirement |
|---|---|---|---|
| `CHINESE_MISSING_PINYIN` | Vocabulary | **Error** | Chinese words must have non-empty `pinyin` field. |
| `CHINESE_PINYIN_NO_TONE` | Vocabulary | **Error** | Pinyin must contain tone diacritics (`ā, á, ǎ, à, ē, é, ě, è, ī, í, ǐ, ì, ō, ó, ǒ, ò, ū, ú, ǔ, ù, ǖ, ǘ, ǚ, ǜ`) or tone numbers `1–5`. |
| `CHINESE_PINYIN_CHAR_MISMATCH` | Vocabulary | **Warning** | Number of whitespace-separated Pinyin syllables should match the count of Hanzi characters in headword. |
| `HSK_MISSING_SIMPLIFIED` | Vocabulary / Course | **Error** | HSK 3.0 / HSK Legacy content must provide Simplified Chinese (`zhSimplified`). |
| `TOCFL_MISSING_TRADITIONAL` | Vocabulary / Course | **Error** | TOCFL content must provide Traditional Chinese (`zhTraditional`). |
| `PROGRAM_LANGUAGE_MISMATCH` | Course / Unit | **Error** | Chinese courses must belong to `hsk_3_0`, `hsk_legacy`, or `tocfl`. Mapping to CEFR is rejected. |
| `MISSING_VI_TRANSLATION` | Vocabulary | **Error** | Vietnamese definition must be non-empty. |

---

## 4. General Relational & Assessment Integrity Rules

| Rule Code | Target Entity | Severity | Validation Logic & Requirement |
|---|---|---|---|
| `MISSING_QUESTION_PROMPT` | Question | **Error** | `promptVi` cannot be empty. |
| `MISSING_CORRECT_ANSWER` | Question | **Error** | Every assessment item must have a deterministic `correctAnswer`. |
| `INSUFFICIENT_OPTIONS` | Question | **Error** | Single/multiple choice questions must have at least 2 distinct options. |
| `ANSWER_NOT_IN_OPTIONS` | Question | **Error** | For single choice questions, `correctAnswer` must be an exact match with one of the `options` elements. |
| `EMPTY_LESSON` | Lesson | **Error** | Lesson must have at least one pedagogical block (`blocks.length > 0`). |
| `EMPTY_OBJECTIVES` | Lesson | **Error** | Lesson must have at least one explicit learning outcome in `objectives`. |
| `READING_WITHOUT_QUESTIONS` | Lesson | **Warning** | If a reading passage is included, the lesson must embed at least one comprehension question. |
| `INSUFFICIENT_DIALOGUE_LINES` | Lesson | **Warning** | Dialogue blocks should contain at least 2 conversational turns (`lines.length >= 2`). |
| `MISSING_SOURCE_ORIGIN` | All Entities | **Warning** | Content must specify `sourceOrigin` (`original_chmany`, `official_standard_metadata`, etc.). |
| `UNVERIFIED_RIGHTS` | All Entities | **Warning** | Content mapped to external lists with unverified licenses requires rights review. |

