/**
 * CONTENT QUALITY VALIDATOR - LINGUALAB / CHMANY
 * 
 * Automates structural and pedagogical quality verification for German and Chinese
 * curriculum content before import, review, and publication.
 * 
 * Strict boundary: Technical validation vs. Linguistic/Pedagogical SME review.
 */

import { LanguageCode } from "@/types";
import {
  CanonicalCourse,
  CanonicalModule,
  CanonicalLesson,
  CanonicalVocabulary,
  CanonicalGrammarTopic,
  CanonicalQuestion,
  CanonicalReadingPassage,
  CanonicalDialogue,
} from "@/types/content-canonical";

export type ValidationSeverity = "error" | "warning" | "info";

export interface QualityIssue {
  code: string;
  field: string;
  messageVi: string;
  severity: ValidationSeverity;
  category:
    | "schema"
    | "german_morphology"
    | "chinese_phonology"
    | "translation"
    | "pedagogy"
    | "rights_governance"
    | "relational_integrity";
}

export interface ValidationResult {
  isValid: boolean;
  canImport: boolean;
  errorsCount: number;
  warningsCount: number;
  issues: QualityIssue[];
  linguisticReviewRequired: boolean;
  linguisticReviewNotes: string[];
}

export class ContentQualityValidator {
  /**
   * Pinyin tone detector: checks for unicode tone diacritics (ā, á, ǎ, à, etc.)
   * or tone numbers (1-5).
   */
  private static readonly PINYIN_TONE_REGEX = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü1-5]/i;

  /**
   * Valid German articles.
   */
  private static readonly GERMAN_ARTICLES = new Set(["der", "die", "das"]);

  /**
   * Valid CEFR levels.
   */
  private static readonly CEFR_LEVELS = new Set(["A1", "A2", "B1", "B2", "C1", "C2"]);

  /**
   * Valid HSK 3.0 levels.
   */
  private static readonly HSK_3_0_LEVELS = new Set(["1", "2", "3", "4", "5", "6", "7-9", "Level 1", "Level 2"]);

  /**
   * Valid TOCFL levels.
   */
  private static readonly TOCFL_LEVELS = new Set([
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "Band A",
    "Band B",
    "Band C",
    "Level 1",
    "Level 2",
    "Band A (Level 1-2)",
  ]);

  /**
   * Validate a single Vocabulary item.
   */
  public static validateVocabulary(
    item: Partial<CanonicalVocabulary> & { word?: string; languageCode?: LanguageCode }
  ): ValidationResult {
    const issues: QualityIssue[] = [];
    const linguisticNotes: string[] = [];

    // 1. Basic schema checks
    if (!item.word || !item.word.trim()) {
      issues.push({
        code: "MISSING_WORD",
        field: "word",
        messageVi: "Từ vựng không được để trống.",
        severity: "error",
        category: "schema",
      });
    }

    if (!item.languageCode || !["de", "zh"].includes(item.languageCode)) {
      issues.push({
        code: "INVALID_LANGUAGE",
        field: "languageCode",
        messageVi: "Ngôn ngữ phải là 'de' (Tiếng Đức) hoặc 'zh' (Tiếng Trung).",
        severity: "error",
        category: "schema",
      });
    }

    if (!item.translationVi || !item.translationVi.trim()) {
      issues.push({
        code: "MISSING_VI_TRANSLATION",
        field: "translationVi",
        messageVi: "Từ vựng thiếu nghĩa tiếng Việt chuẩn.",
        severity: "error",
        category: "translation",
      });
    }

    // 2. German-specific checks
    if (item.languageCode === "de") {
      const isNoun =
        item.partOfSpeech === "noun" ||
        (!item.partOfSpeech && item.word && /^[A-ZÄÖÜ]/.test(item.word.trim()));

      if (isNoun) {
        if (!item.deArticle || !this.GERMAN_ARTICLES.has(item.deArticle.toLowerCase())) {
          issues.push({
            code: "GERMAN_NOUN_MISSING_ARTICLE",
            field: "deArticle",
            messageVi: `Danh từ tiếng Đức '${item.word}' thiếu mạo từ xác định (der, die, das).`,
            severity: "error",
            category: "german_morphology",
          });
        }

        if (!item.dePlural || !item.dePlural.trim()) {
          issues.push({
            code: "GERMAN_NOUN_MISSING_PLURAL",
            field: "dePlural",
            messageVi: `Danh từ '${item.word}' nên có thông tin dạng số nhiều (hoặc ghi rõ '-' nếu không có).`,
            severity: "warning",
            category: "german_morphology",
          });
        }
      }

      if (item.partOfSpeech === "verb") {
        if (!item.exampleSentence && !item.deCollocation) {
          linguisticNotes.push(
            `Động từ '${item.word}' cần kiểm tra giới từ đi kèm (Präpositionalergänzung) hoặc trợ động từ haben/sein.`
          );
        }
      }
    }

    // 3. Chinese-specific checks
    if (item.languageCode === "zh") {
      if (!item.pinyin || !item.pinyin.trim()) {
        issues.push({
          code: "CHINESE_MISSING_PINYIN",
          field: "pinyin",
          messageVi: `Từ tiếng Trung '${item.word}' thiếu Pinyin.`,
          severity: "error",
          category: "chinese_phonology",
        });
      } else {
        // Check for tone marks
        if (!this.PINYIN_TONE_REGEX.test(item.pinyin)) {
          issues.push({
            code: "CHINESE_PINYIN_NO_TONE",
            field: "pinyin",
            messageVi: `Pinyin '${item.pinyin}' thiếu dấu thanh (ă/á/ǎ/à hoặc số 1-5).`,
            severity: "error",
            category: "chinese_phonology",
          });
        }

        // Syllable count vs character count check
        const cleanHanzi = (item.word || "").replace(/[^\p{Script=Han}]/gu, "");
        if (cleanHanzi.length > 0) {
          const pinyinSyllables = item.pinyin.trim().split(/\s+/).filter(Boolean);
          if (pinyinSyllables.length !== cleanHanzi.length) {
            issues.push({
              code: "CHINESE_PINYIN_CHAR_MISMATCH",
              field: "pinyin",
              messageVi: `Số âm tiết Pinyin (${pinyinSyllables.length}) không khớp số chữ Hán (${cleanHanzi.length}) trong '${item.word}'.`,
              severity: "warning",
              category: "chinese_phonology",
            });
          }
        }
      }

      // Check script variants based on program
      if (item.program === "tocfl") {
        if (!item.traditional && !item.word) {
          issues.push({
            code: "TOCFL_MISSING_TRADITIONAL",
            field: "traditional",
            messageVi: "Giáo trình TOCFL yêu cầu chữ Hán Phồn thể (Traditional Chinese).",
            severity: "error",
            category: "schema",
          });
        }
      }

      if (item.program === "hsk_3_0" || item.program === "hsk_legacy") {
        if (!item.simplified && !item.word) {
          issues.push({
            code: "HSK_MISSING_SIMPLIFIED",
            field: "simplified",
            messageVi: "Giáo trình HSK yêu cầu chữ Hán Giản thể (Simplified Chinese).",
            severity: "error",
            category: "schema",
          });
        }
      }
    }

    // 4. Example and translation checks
    if (item.exampleSentence && item.exampleSentence.trim()) {
      if (!item.exampleTranslationVi || !item.exampleTranslationVi.trim()) {
        issues.push({
          code: "MISSING_EXAMPLE_TRANSLATION",
          field: "exampleTranslationVi",
          messageVi: `Câu ví dụ '${item.exampleSentence}' thiếu bản dịch tiếng Việt.`,
          severity: "error",
          category: "translation",
        });
      }
    }

    // 5. Rights & Governance checks
    if (!item.sourceOrigin) {
      issues.push({
        code: "MISSING_SOURCE_ORIGIN",
        field: "sourceOrigin",
        messageVi: "Thiếu phân loại nguồn gốc nội dung (sourceOrigin).",
        severity: "warning",
        category: "rights_governance",
      });
    }

    if (item.license && !item.license.rightsVerified && item.sourceOrigin !== "original_chmany") {
      issues.push({
        code: "UNVERIFIED_RIGHTS",
        field: "license.rightsVerified",
        messageVi: "Nội dung từ nguồn ngoài chưa hoàn tất xác minh quyền sử dụng.",
        severity: "warning",
        category: "rights_governance",
      });
    }

    // Distinguish technical vs linguistic review
    linguisticNotes.push(
      "Kiểm tra kỹ thuật hoàn thành. Cần biên tập viên ngôn ngữ (SME) xác nhận tính tự nhiên ngữ nghĩa và ngữ cảnh sử dụng."
    );

    const errorsCount = issues.filter((i) => i.severity === "error").length;
    const warningsCount = issues.filter((i) => i.severity === "warning").length;

    return {
      isValid: errorsCount === 0,
      canImport: errorsCount === 0,
      errorsCount,
      warningsCount,
      issues,
      linguisticReviewRequired: true,
      linguisticReviewNotes: linguisticNotes,
    };
  }

  /**
   * Validate a Lesson including blocks, exercises, and relationship integrity.
   */
  public static validateLesson(
    lesson: Partial<CanonicalLesson> & { id?: string; titleVi?: string; blocks?: unknown[] }
  ): ValidationResult {
    const issues: QualityIssue[] = [];
    const linguisticNotes: string[] = [];

    if (!lesson.titleVi || !lesson.titleVi.trim()) {
      issues.push({
        code: "MISSING_LESSON_TITLE",
        field: "titleVi",
        messageVi: "Tên bài học không được để trống.",
        severity: "error",
        category: "schema",
      });
    }

    if (!lesson.estimatedMinutes || lesson.estimatedMinutes <= 0) {
      issues.push({
        code: "INVALID_ESTIMATED_TIME",
        field: "estimatedMinutes",
        messageVi: "Thời lượng ước tính phải là số phút dương.",
        severity: "warning",
        category: "pedagogy",
      });
    }

    if (!lesson.objectives || lesson.objectives.length === 0) {
      issues.push({
        code: "EMPTY_OBJECTIVES",
        field: "objectives",
        messageVi: "Bài học cần có ít nhất một mục tiêu học tập (objectives).",
        severity: "error",
        category: "pedagogy",
      });
    }

    // Check reading passage questions
    if (lesson.reading && lesson.reading.passageText) {
      // Reading without exercises check
      const hasReadingExercise = (lesson.blocks || []).some((b: any) =>
        b.blockType === "exercise_embed" && (b.content?.skill === "reading" || b.content?.passageText)
      );
      if (!hasReadingExercise) {
        issues.push({
          code: "READING_WITHOUT_QUESTIONS",
          field: "reading",
          messageVi: `Bài đọc '${lesson.reading.titleVi || "Bài đọc"}' chưa có bài tập đọc hiểu tương ứng.`,
          severity: "warning",
          category: "pedagogy",
        });
      }
    }

    // Check dialogue lines
    if (lesson.dialogue) {
      if (!lesson.dialogue.lines || lesson.dialogue.lines.length < 2) {
        issues.push({
          code: "INSUFFICIENT_DIALOGUE_LINES",
          field: "dialogue.lines",
          messageVi: "Hội thoại cần có ít nhất hai lượt thoại.",
          severity: "warning",
          category: "pedagogy",
        });
      }
    }

    // Check if lesson is completely empty
    if (!lesson.blocks || lesson.blocks.length === 0) {
      issues.push({
        code: "EMPTY_LESSON",
        field: "blocks",
        messageVi: "Bài học trống, chưa có khối nội dung (blocks).",
        severity: "error",
        category: "schema",
      });
    }

    const errorsCount = issues.filter((i) => i.severity === "error").length;
    const warningsCount = issues.filter((i) => i.severity === "warning").length;

    return {
      isValid: errorsCount === 0,
      canImport: errorsCount === 0,
      errorsCount,
      warningsCount,
      issues,
      linguisticReviewRequired: true,
      linguisticReviewNotes: linguisticNotes,
    };
  }

  /**
   * Validate a Question item.
   */
  public static validateQuestion(
    question: Partial<CanonicalQuestion> & { promptVi?: string; options?: string[]; correctAnswer?: unknown }
  ): ValidationResult {
    const issues: QualityIssue[] = [];

    if (!question.promptVi || !question.promptVi.trim()) {
      issues.push({
        code: "MISSING_QUESTION_PROMPT",
        field: "promptVi",
        messageVi: "Đề bài câu hỏi không được để trống.",
        severity: "error",
        category: "schema",
      });
    }

    if (!question.correctAnswer) {
      issues.push({
        code: "MISSING_CORRECT_ANSWER",
        field: "correctAnswer",
        messageVi: "Câu hỏi thiếu đáp án đúng.",
        severity: "error",
        category: "schema",
      });
    }

    // Options check for choice-based questions
    if (["single_choice", "multiple_choice"].includes(question.questionType || "single_choice")) {
      if (!Array.isArray(question.options) || question.options.length < 2) {
        issues.push({
          code: "INSUFFICIENT_OPTIONS",
          field: "options",
          messageVi: "Câu hỏi trắc nghiệm cần có ít nhất 2 lựa chọn.",
          severity: "error",
          category: "schema",
        });
      } else if (typeof question.correctAnswer === "string") {
        const optionExists = question.options.some(
          (opt) => opt.trim().toLowerCase() === question.correctAnswer?.toString().trim().toLowerCase()
        );
        if (!optionExists) {
          issues.push({
            code: "ANSWER_NOT_IN_OPTIONS",
            field: "correctAnswer",
            messageVi: `Đáp án đúng '${question.correctAnswer}' không thuộc danh sách lựa chọn [${question.options.join(", ")}].`,
            severity: "error",
            category: "relational_integrity",
          });
        }
      }
    }

    if (!question.explanationVi || !question.explanationVi.trim()) {
      issues.push({
        code: "MISSING_EXPLANATION",
        field: "explanationVi",
        messageVi: "Câu hỏi thiếu lời giải thích đáp án chi tiết.",
        severity: "warning",
        category: "pedagogy",
      });
    }

    const errorsCount = issues.filter((i) => i.severity === "error").length;
    const warningsCount = issues.filter((i) => i.severity === "warning").length;

    return {
      isValid: errorsCount === 0,
      canImport: errorsCount === 0,
      errorsCount,
      warningsCount,
      issues,
      linguisticReviewRequired: true,
      linguisticReviewNotes: ["Xác minh đáp án câu hỏi với giáo viên bản ngữ chuyên môn."],
    };
  }

  /**
   * Validate a Course and its Level/Framework alignment.
   */
  public static validateCourse(course: Partial<CanonicalCourse>): ValidationResult {
    const issues: QualityIssue[] = [];

    if (!course.titleVi || !course.titleVi.trim()) {
      issues.push({
        code: "MISSING_COURSE_TITLE",
        field: "titleVi",
        messageVi: "Tên khóa học không được để trống.",
        severity: "error",
        category: "schema",
      });
    }

    if (!course.languageCode || !["de", "zh"].includes(course.languageCode)) {
      issues.push({
        code: "INVALID_COURSE_LANGUAGE",
        field: "languageCode",
        messageVi: "Ngôn ngữ khóa học không hợp lệ.",
        severity: "error",
        category: "schema",
      });
    }

    if (course.languageCode === "de" && course.program !== "cefr") {
      issues.push({
        code: "PROGRAM_LANGUAGE_MISMATCH",
        field: "program",
        messageVi: `Tiếng Đức phải gán theo khung CEFR, không được dùng '${course.program}'.`,
        severity: "error",
        category: "pedagogy",
      });
    }

    if (course.languageCode === "zh" && !["hsk_3_0", "hsk_legacy", "tocfl"].includes(course.program || "")) {
      issues.push({
        code: "PROGRAM_LANGUAGE_MISMATCH",
        field: "program",
        messageVi: `Tiếng Trung phải thuộc HSK 3.0, HSK Legacy hoặc TOCFL, không được dùng '${course.program}'.`,
        severity: "error",
        category: "pedagogy",
      });
    }

    const errorsCount = issues.filter((i) => i.severity === "error").length;
    const warningsCount = issues.filter((i) => i.severity === "warning").length;

    return {
      isValid: errorsCount === 0,
      canImport: errorsCount === 0,
      errorsCount,
      warningsCount,
      issues,
      linguisticReviewRequired: false,
      linguisticReviewNotes: [],
    };
  }

  /**
   * Validate a Module item.
   */
  public static validateModule(module: Partial<CanonicalModule>): ValidationResult {
    const issues: QualityIssue[] = [];

    if (!module.titleVi || !module.titleVi.trim()) {
      issues.push({
        code: "MISSING_MODULE_TITLE",
        field: "titleVi",
        messageVi: "Tên chương / module không được để trống.",
        severity: "error",
        category: "schema",
      });
    }

    if (!module.courseId) {
      issues.push({
        code: "MISSING_COURSE_ID",
        field: "courseId",
        messageVi: "Module phải thuộc về một khóa học (courseId).",
        severity: "error",
        category: "relational_integrity",
      });
    }

    const errorsCount = issues.filter((i) => i.severity === "error").length;
    const warningsCount = issues.filter((i) => i.severity === "warning").length;

    return {
      isValid: errorsCount === 0,
      canImport: errorsCount === 0,
      errorsCount,
      warningsCount,
      issues,
      linguisticReviewRequired: false,
      linguisticReviewNotes: [],
    };
  }

  /**
   * Validate a Grammar Topic.
   */
  public static validateGrammarTopic(topic: Partial<CanonicalGrammarTopic>): ValidationResult {
    const issues: QualityIssue[] = [];

    if (!topic.titleVi || !topic.titleVi.trim()) {
      issues.push({
        code: "MISSING_GRAMMAR_TITLE",
        field: "titleVi",
        messageVi: "Tiêu đề chủ điểm ngữ pháp không được để trống.",
        severity: "error",
        category: "schema",
      });
    }

    if (!topic.ruleExplanationVi || topic.ruleExplanationVi.trim().length < 10) {
      issues.push({
        code: "INSUFFICIENT_RULE_EXPLANATION",
        field: "ruleExplanationVi",
        messageVi: "Giải thích quy tắc ngữ pháp phải chi tiết (tối thiểu 10 ký tự).",
        severity: "error",
        category: "pedagogy",
      });
    }

    if (!Array.isArray(topic.examples) || topic.examples.length === 0) {
      issues.push({
        code: "MISSING_GRAMMAR_EXAMPLES",
        field: "examples",
        messageVi: "Chủ điểm ngữ pháp cần có ít nhất một câu ví dụ minh họa.",
        severity: "error",
        category: "pedagogy",
      });
    } else {
      topic.examples.forEach((ex, idx) => {
        if (!ex.source || !ex.source.trim()) {
          issues.push({
            code: "EMPTY_EXAMPLE_SOURCE",
            field: `examples[${idx}].source`,
            messageVi: `Ví dụ thứ ${idx + 1} thiếu câu tiếng nước ngoài.`,
            severity: "error",
            category: "schema",
          });
        }
        if (!ex.translationVi || !ex.translationVi.trim()) {
          issues.push({
            code: "EMPTY_EXAMPLE_TRANSLATION",
            field: `examples[${idx}].translationVi`,
            messageVi: `Ví dụ thứ ${idx + 1} thiếu bản dịch tiếng Việt.`,
            severity: "error",
            category: "translation",
          });
        }
      });
    }

    const errorsCount = issues.filter((i) => i.severity === "error").length;
    const warningsCount = issues.filter((i) => i.severity === "warning").length;

    return {
      isValid: errorsCount === 0,
      canImport: errorsCount === 0,
      errorsCount,
      warningsCount,
      issues,
      linguisticReviewRequired: true,
      linguisticReviewNotes: ["Biên tập viên cần kiểm tra độ chính xác của cấu trúc ngữ pháp."],
    };
  }

  /**
   * Validate a Reading Passage.
   */
  public static validateReadingPassage(passage: Partial<CanonicalReadingPassage>): ValidationResult {
    const issues: QualityIssue[] = [];

    if (!passage.titleVi || !passage.titleVi.trim()) {
      issues.push({
        code: "MISSING_READING_TITLE",
        field: "titleVi",
        messageVi: "Tiêu đề bài đọc không được để trống.",
        severity: "error",
        category: "schema",
      });
    }

    if (!passage.passageText || passage.passageText.trim().length < 15) {
      issues.push({
        code: "PASSAGE_TEXT_TOO_SHORT",
        field: "passageText",
        messageVi: "Nội dung bài đọc quá ngắn (tối thiểu 15 ký tự).",
        severity: "error",
        category: "pedagogy",
      });
    }

    const errorsCount = issues.filter((i) => i.severity === "error").length;
    const warningsCount = issues.filter((i) => i.severity === "warning").length;

    return {
      isValid: errorsCount === 0,
      canImport: errorsCount === 0,
      errorsCount,
      warningsCount,
      issues,
      linguisticReviewRequired: true,
      linguisticReviewNotes: ["Kiểm tra độ tự nhiên của văn bản đọc hiểu."],
    };
  }

  /**
   * Validate a Dialogue.
   */
  public static validateDialogue(dialogue: Partial<CanonicalDialogue>): ValidationResult {
    const issues: QualityIssue[] = [];

    if (!dialogue.titleVi || !dialogue.titleVi.trim()) {
      issues.push({
        code: "MISSING_DIALOGUE_TITLE",
        field: "titleVi",
        messageVi: "Tiêu đề hội thoại không được để trống.",
        severity: "error",
        category: "schema",
      });
    }

    if (!Array.isArray(dialogue.lines) || dialogue.lines.length < 2) {
      issues.push({
        code: "INSUFFICIENT_DIALOGUE_LINES",
        field: "lines",
        messageVi: "Hội thoại cần có ít nhất 2 lượt thoại.",
        severity: "error",
        category: "pedagogy",
      });
    } else {
      dialogue.lines.forEach((line, idx) => {
        if (!line.speaker) {
          issues.push({
            code: "MISSING_SPEAKER",
            field: `lines[${idx}].speaker`,
            messageVi: `Lượt thoại ${idx + 1} thiếu tên người nói.`,
            severity: "error",
            category: "schema",
          });
        }
        if (!line.text || !line.text.trim()) {
          issues.push({
            code: "MISSING_DIALOGUE_TEXT",
            field: `lines[${idx}].text`,
            messageVi: `Lượt thoại ${idx + 1} thiếu lời thoại.`,
            severity: "error",
            category: "schema",
          });
        }
        if (!line.translationVi || !line.translationVi.trim()) {
          issues.push({
            code: "MISSING_DIALOGUE_TRANSLATION",
            field: `lines[${idx}].translationVi`,
            messageVi: `Lượt thoại ${idx + 1} thiếu dịch tiếng Việt.`,
            severity: "error",
            category: "translation",
          });
        }
      });
    }

    const errorsCount = issues.filter((i) => i.severity === "error").length;
    const warningsCount = issues.filter((i) => i.severity === "warning").length;

    return {
      isValid: errorsCount === 0,
      canImport: errorsCount === 0,
      errorsCount,
      warningsCount,
      issues,
      linguisticReviewRequired: true,
      linguisticReviewNotes: ["Xác minh độ tự nhiên của hội thoại trong giao tiếp thực tế."],
    };
  }
}

