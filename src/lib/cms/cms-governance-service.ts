import type {
  ContentEditorialStatus,
  Course,
  CourseUnit,
  Examination,
  GrammarTopic,
  LanguageCode,
  Lesson,
  QuestionBankItem,
  VocabularyItem,
} from "@/types";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { toCatalogUuid } from "@/lib/db/slug-uuid";

export type CmsEntityType =
  | "course"
  | "unit"
  | "lesson"
  | "vocabulary"
  | "grammar"
  | "question"
  | "exam";

export interface CmsValidationIssue {
  code: string;
  field: string;
  severity: "error" | "warning";
  messageVi: string;
}

export interface CmsDuplicateMatch {
  entityType: CmsEntityType;
  existingId: string;
  matchedField: string;
  matchedValue: string;
  languageCode: LanguageCode;
  messageVi: string;
}

export interface CmsValidationReport {
  entityType: CmsEntityType;
  isValid: boolean;
  canPublish: boolean;
  errors: CmsValidationIssue[];
  warnings: CmsValidationIssue[];
  duplicates: CmsDuplicateMatch[];
  checkedAt: string;
}

export interface CmsRevisionRecord {
  id: string;
  entityType: CmsEntityType;
  entityId: string;
  languageCode: LanguageCode;
  levelCode: string | null;
  versionNumber: number;
  versionLabel: string;
  editorialStatus: ContentEditorialStatus;
  changeSummaryVi: string;
  sourceOrigin: string;
  snapshot: Record<string, unknown>;
  validationReport: CmsValidationReport | Record<string, unknown>;
  actorId: string | null;
  actorEmail: string | null;
  createdAt: string;
  persistedToDb?: boolean;
}

export interface CmsCatalogSnapshot {
  courses: Course[];
  units: CourseUnit[];
  lessons: Lesson[];
  vocabulary: VocabularyItem[];
  grammar: GrammarTopic[];
  questions: QuestionBankItem[];
  exams: Examination[];
}

export interface CmsDomainInventoryItem {
  key: string;
  labelVi: string;
  total: number;
  deCount: number;
  zhCount: number;
  publishedCount: number;
  draftOrPendingCount: number;
}

export interface CmsGovernanceAuditSummary {
  generatedAt: string;
  inventory: CmsDomainInventoryItem[];
  duplicateSummary: {
    totalDuplicates: number;
    items: CmsDuplicateMatch[];
  };
  languageSeparationViolations: Array<{
    entityType: CmsEntityType;
    entityId: string;
    messageVi: string;
  }>;
  readinessScore: number;
}

const DE_FRAMEWORKS = new Set(["cefr", "goethe", "telc", "testdaf", "dsh"]);
const ZH_FRAMEWORKS = new Set(["hsk", "hsk_legacy", "hsk_3_0", "tocfl", "hskk"]);
const OBJECTIVE_QUESTION_TYPES = new Set([
  "single_choice",
  "multiple_choice",
  "true_false",
  "audio_choice",
  "reading_comprehension",
  "sentence_order",
  "fill_blank",
  "text_input",
  "matching",
]);
const HANZI_REGEX = /[\u4e00-\u9fff]/;

function normalizeKey(value: unknown): string {
  return String(value ?? "")
    .trim()
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function checkFrameworkLanguageMatch(
  languageCode: LanguageCode,
  framework: string
): CmsValidationIssue | null {
  const fw = normalizeKey(framework);
  if (!fw) return null;
  if (languageCode === "de" && ZH_FRAMEWORKS.has(fw)) {
    return {
      code: "CROSS_LANGUAGE_FRAMEWORK",
      field: "framework",
      severity: "error",
      messageVi: `Không được gán khung tiếng Trung ('${framework}') cho nội dung tiếng Đức ('de').`,
    };
  }
  if (languageCode === "zh" && DE_FRAMEWORKS.has(fw)) {
    return {
      code: "CROSS_LANGUAGE_FRAMEWORK",
      field: "framework",
      severity: "error",
      messageVi: `Không được gán khung tiếng Đức ('${framework}') cho nội dung tiếng Trung ('zh').`,
    };
  }
  return null;
}

/**
 * Validates any CMS entity prior to saving or publishing, enforcing strict
 * German/Chinese separation, mandatory schema fields, pedagogical hints,
 * and anti-duplication checks against existing catalog items.
 */
export function validateCmsEntity(
  entityType: CmsEntityType,
  payload: Record<string, unknown>,
  catalog: CmsCatalogSnapshot,
  excludeId?: string
): CmsValidationReport {
  const errors: CmsValidationIssue[] = [];
  const warnings: CmsValidationIssue[] = [];
  const duplicates: CmsDuplicateMatch[] = [];
  const currentId = asString(excludeId ?? payload.id);

  const rawLang = asString(payload.languageCode);
  const languageCode: LanguageCode | null =
    rawLang === "de" || rawLang === "zh" ? rawLang : null;

  if (!languageCode && entityType !== "unit") {
    errors.push({
      code: "INVALID_LANGUAGE_CODE",
      field: "languageCode",
      severity: "error",
      messageVi: "Phải chọn rõ ngôn ngữ học liệu là 'de' (Tiếng Đức) hoặc 'zh' (Tiếng Trung).",
    });
  }

  if (entityType === "course") {
    const titleVi = asString(payload.titleVi);
    const levelId = asString(payload.levelId || payload.levelCode);
    const frameworkId = asString(payload.frameworkId);
    if (titleVi.length < 4) {
      errors.push({
        code: "MISSING_COURSE_TITLE",
        field: "titleVi",
        severity: "error",
        messageVi: "Tên khóa học phải có tối thiểu 4 ký tự.",
      });
    }
    if (!levelId) {
      errors.push({
        code: "MISSING_LEVEL",
        field: "levelId",
        severity: "error",
        messageVi: "Khóa học bắt buộc phải có cấp độ (CEFR / HSK / TOCFL).",
      });
    }
    if (languageCode) {
      const fwErr = checkFrameworkLanguageMatch(languageCode, frameworkId);
      if (fwErr) errors.push(fwErr);
      const normTitle = normalizeKey(titleVi);
      const dup = catalog.courses.find(
        (c) =>
          c.id !== currentId &&
          c.languageCode === languageCode &&
          normalizeKey(c.titleVi) === normTitle
      );
      if (dup) {
        duplicates.push({
          entityType: "course",
          existingId: dup.id,
          matchedField: "titleVi",
          matchedValue: dup.titleVi,
          languageCode,
          messageVi: `Trùng tên khóa học với '${dup.id}' (${dup.titleVi}).`,
        });
      }
    }
  }

  if (entityType === "lesson") {
    const titleVi = asString(payload.titleVi);
    const unitId = asString(payload.unitId);
    const frameworkId = asString(payload.frameworkId);
    if (titleVi.length < 4) {
      errors.push({
        code: "MISSING_LESSON_TITLE",
        field: "titleVi",
        severity: "error",
        messageVi: "Tiêu đề bài học phải có tối thiểu 4 ký tự.",
      });
    }
    if (!unitId) {
      errors.push({
        code: "MISSING_UNIT_ID",
        field: "unitId",
        severity: "error",
        messageVi: "Bài học phải gắn với một chương/chủ đề (unitId) cụ thể.",
      });
    }
    if (languageCode) {
      const fwErr = checkFrameworkLanguageMatch(languageCode, frameworkId);
      if (fwErr) errors.push(fwErr);
      const normTitle = normalizeKey(titleVi);
      const dup = catalog.lessons.find(
        (l) =>
          l.id !== currentId &&
          l.unitId === unitId &&
          normalizeKey(l.titleVi) === normTitle
      );
      if (dup) {
        duplicates.push({
          entityType: "lesson",
          existingId: dup.id,
          matchedField: "titleVi",
          matchedValue: dup.titleVi,
          languageCode,
          messageVi: `Trùng tiêu đề bài học trong cùng chủ đề với '${dup.id}'.`,
        });
      }
    }
  }

  if (entityType === "vocabulary") {
    const word = asString(payload.word);
    const translationVi = asString(payload.translationVi);
    const levelCode = asString(payload.levelCode);
    const frameworkId = asString(payload.frameworkId);
    if (!word) {
      errors.push({
        code: "MISSING_WORD",
        field: "word",
        severity: "error",
        messageVi: "Từ vựng không được để trống.",
      });
    }
    if (!translationVi) {
      errors.push({
        code: "MISSING_TRANSLATION_VI",
        field: "translationVi",
        severity: "error",
        messageVi: "Nghĩa tiếng Việt là bắt buộc cho mọi mục từ vựng.",
      });
    }
    if (!levelCode) {
      errors.push({
        code: "MISSING_LEVEL_CODE",
        field: "levelCode",
        severity: "error",
        messageVi: "Phải gắn cấp độ chuẩn (A1–C2 hoặc HSK/TOCFL) cho từ vựng.",
      });
    }
    if (languageCode) {
      const fwErr = checkFrameworkLanguageMatch(languageCode, frameworkId);
      if (fwErr) errors.push(fwErr);

      if (languageCode === "zh") {
        const pinyin = asString(payload.zhPinyin || payload.pronunciation);
        if (word && !HANZI_REGEX.test(word)) {
          warnings.push({
            code: "ZH_NO_HANZI",
            field: "word",
            severity: "warning",
            messageVi: "Từ vựng tiếng Trung nên chứa chữ Hán chuẩn (Giản thể/Phồn thể).",
          });
        }
        if (!pinyin) {
          errors.push({
            code: "MISSING_ZH_PINYIN",
            field: "zhPinyin",
            severity: "error",
            messageVi: "Từ vựng tiếng Trung bắt buộc phải có phiên âm Pinyin có thanh điệu.",
          });
        }
      }
      if (languageCode === "de") {
        const pos = normalizeKey(payload.partOfSpeech);
        const article = normalizeKey(payload.deArticle);
        if (
          (pos === "noun" || pos === "danh từ") &&
          !["der", "die", "das"].includes(article)
        ) {
          warnings.push({
            code: "MISSING_DE_ARTICLE",
            field: "deArticle",
            severity: "warning",
            messageVi: "Danh từ tiếng Đức nên có quán từ chuẩn der / die / das.",
          });
        }
      }

      const normWord = normalizeKey(word);
      const dup = catalog.vocabulary.find(
        (v) =>
          v.id !== currentId &&
          v.languageCode === languageCode &&
          normalizeKey(v.word) === normWord
      );
      if (dup) {
        duplicates.push({
          entityType: "vocabulary",
          existingId: dup.id,
          matchedField: "word",
          matchedValue: dup.word,
          languageCode,
          messageVi: `Từ vựng '${dup.word}' đã tồn tại trong kho ${languageCode.toUpperCase()} (ID: ${dup.id}, cấp ${dup.levelCode}).`,
        });
      }
    }
  }

  if (entityType === "grammar") {
    const titleVi = asString(payload.titleVi);
    const levelCode = asString(payload.levelCode);
    const ruleExplanationVi = asString(payload.ruleExplanationVi || payload.summaryVi);
    const frameworkId = asString(payload.frameworkId);
    if (titleVi.length < 4) {
      errors.push({
        code: "MISSING_GRAMMAR_TITLE",
        field: "titleVi",
        severity: "error",
        messageVi: "Chuyên đề ngữ pháp cần tiêu đề tối thiểu 4 ký tự.",
      });
    }
    if (!levelCode) {
      errors.push({
        code: "MISSING_LEVEL_CODE",
        field: "levelCode",
        severity: "error",
        messageVi: "Chuyên đề ngữ pháp phải có cấp độ.",
      });
    }
    if (ruleExplanationVi.length < 10) {
      warnings.push({
        code: "SHORT_GRAMMAR_EXPLANATION",
        field: "ruleExplanationVi",
        severity: "warning",
        messageVi: "Giải thích quy tắc ngữ pháp còn ngắn; nên bổ sung công thức và ví dụ minh họa.",
      });
    }
    if (languageCode) {
      const fwErr = checkFrameworkLanguageMatch(languageCode, frameworkId);
      if (fwErr) errors.push(fwErr);
      const normTitle = normalizeKey(titleVi);
      const dup = catalog.grammar.find(
        (g) =>
          g.id !== currentId &&
          g.languageCode === languageCode &&
          normalizeKey(g.titleVi) === normTitle
      );
      if (dup) {
        duplicates.push({
          entityType: "grammar",
          existingId: dup.id,
          matchedField: "titleVi",
          matchedValue: dup.titleVi,
          languageCode,
          messageVi: `Trùng chuyên đề ngữ pháp với '${dup.id}'.`,
        });
      }
    }
  }

  if (entityType === "question") {
    const promptVi = asString(payload.promptVi);
    const skill = asString(payload.skill);
    const questionType = asString(payload.questionType);
    const levelCode = asString(payload.levelCode);
    const frameworkId = asString(payload.frameworkId);

    if (promptVi.length < 6) {
      errors.push({
        code: "MISSING_PROMPT",
        field: "promptVi",
        severity: "error",
        messageVi: "Đề bài câu hỏi phải có tối thiểu 6 ký tự.",
      });
    }
    if (!skill) {
      errors.push({
        code: "MISSING_SKILL",
        field: "skill",
        severity: "error",
        messageVi: "Câu hỏi phải xác định rõ kỹ năng (listening/reading/writing/speaking/grammar/vocabulary).",
      });
    }
    if (!levelCode) {
      errors.push({
        code: "MISSING_LEVEL_CODE",
        field: "levelCode",
        severity: "error",
        messageVi: "Câu hỏi phải gắn cấp độ rõ ràng.",
      });
    }
    if (OBJECTIVE_QUESTION_TYPES.has(questionType)) {
      const ans = payload.correctAnswer;
      const hasAnswer =
        (typeof ans === "string" && ans.trim().length > 0) ||
        (Array.isArray(ans) && ans.length > 0);
      if (!hasAnswer) {
        errors.push({
          code: "MISSING_CORRECT_ANSWER",
          field: "correctAnswer",
          severity: "error",
          messageVi: `Câu hỏi trắc nghiệm/chấm tự động ('${questionType}') bắt buộc phải có đáp án chuẩn (correctAnswer).`,
        });
      }
    }
    if (!asString(payload.explanationVi)) {
      warnings.push({
        code: "MISSING_EXPLANATION",
        field: "explanationVi",
        severity: "warning",
        messageVi: "Nên bổ sung lời giải thích (explanationVi) để học viên xem lại sau khi nộp bài.",
      });
    }
    if (languageCode) {
      const fwErr = checkFrameworkLanguageMatch(languageCode, frameworkId);
      if (fwErr) errors.push(fwErr);
      const normPrompt = normalizeKey(promptVi);
      const dup = catalog.questions.find(
        (q) =>
          q.id !== currentId &&
          q.languageCode === languageCode &&
          q.skill === skill &&
          normalizeKey(q.promptVi) === normPrompt
      );
      if (dup) {
        duplicates.push({
          entityType: "question",
          existingId: dup.id,
          matchedField: "promptVi",
          matchedValue: dup.promptVi.slice(0, 80),
          languageCode,
          messageVi: `Câu hỏi trùng nội dung với '${dup.id}' trong cùng ngôn ngữ & kỹ năng.`,
        });
      }
    }
  }

  if (entityType === "exam") {
    const title = asString(payload.title);
    const examFramework = asString(payload.examFramework);
    const levelCode = asString(payload.levelCode);
    const examCode = asString(payload.examCode);
    const durationMinutes = asNumber(payload.durationMinutes);
    const passingScore = asNumber(payload.passingScore);
    const totalScore = asNumber(payload.totalScore);

    if (title.length < 5) {
      errors.push({
        code: "MISSING_EXAM_TITLE",
        field: "title",
        severity: "error",
        messageVi: "Tên đề thi phải có tối thiểu 5 ký tự.",
      });
    }
    if (!examFramework || !levelCode) {
      errors.push({
        code: "MISSING_EXAM_SPEC",
        field: "examFramework",
        severity: "error",
        messageVi: "Đề thi bắt buộc phải chọn khung kỳ thi (Goethe/HSK 2.0/HSK 3.0/TOCFL) và cấp độ.",
      });
    }
    if (!durationMinutes || durationMinutes <= 0) {
      errors.push({
        code: "INVALID_DURATION",
        field: "durationMinutes",
        severity: "error",
        messageVi: "Thời lượng làm bài phải lớn hơn 0 phút.",
      });
    }
    if (!totalScore || totalScore <= 0 || !passingScore || passingScore <= 0 || passingScore > totalScore) {
      errors.push({
        code: "INVALID_SCORE_THRESHOLD",
        field: "passingScore",
        severity: "error",
        messageVi: "Ngưỡng đạt (passingScore) phải lớn hơn 0 và không vượt quá tổng điểm (totalScore).",
      });
    }
    if (!examCode) {
      warnings.push({
        code: "MISSING_EXAM_CODE",
        field: "examCode",
        severity: "warning",
        messageVi: "Nên đặt mã đề chuẩn (ví dụ DE-GB1-2026-03 hoặc ZH-HSK30-L2-V1) để quản lý phiên bản.",
      });
    }
    if (languageCode) {
      const fwErr = checkFrameworkLanguageMatch(languageCode, examFramework);
      if (fwErr) errors.push(fwErr);
      if (examCode) {
        const dupCode = catalog.exams.find(
          (e) => e.id !== currentId && normalizeKey(e.examCode) === normalizeKey(examCode)
        );
        if (dupCode) {
          duplicates.push({
            entityType: "exam",
            existingId: dupCode.id,
            matchedField: "examCode",
            matchedValue: examCode,
            languageCode,
            messageVi: `Mã đề '${examCode}' đã được sử dụng cho đề '${dupCode.title}'.`,
          });
        }
      }
      const dupTitle = catalog.exams.find(
        (e) =>
          e.id !== currentId &&
          e.languageCode === languageCode &&
          normalizeKey(e.examFramework) === normalizeKey(examFramework) &&
          normalizeKey(e.levelCode) === normalizeKey(levelCode) &&
          normalizeKey(e.title) === normalizeKey(title)
      );
      if (dupTitle) {
        duplicates.push({
          entityType: "exam",
          existingId: dupTitle.id,
          matchedField: "title",
          matchedValue: dupTitle.title,
          languageCode,
          messageVi: `Trùng tên đề thi '${dupTitle.title}' ở cùng khung và cấp độ.`,
        });
      }
    }
  }

  const isValid = errors.length === 0;
  const canPublish = errors.length === 0 && duplicates.length === 0;

  return {
    entityType,
    isValid,
    canPublish,
    errors,
    warnings,
    duplicates,
    checkedAt: new Date().toISOString(),
  };
}

/**
 * Full catalog inventory, deduplication scan & DE/ZH language separation audit.
 */
export function scanCatalogGovernance(catalog: CmsCatalogSnapshot): CmsGovernanceAuditSummary {
  const deReading = catalog.questions.filter((q) => q.languageCode === "de" && q.skill === "reading").length;
  const zhReading = catalog.questions.filter((q) => q.languageCode === "zh" && q.skill === "reading").length;
  const deListening = catalog.questions.filter((q) => q.languageCode === "de" && q.skill === "listening").length;
  const zhListening = catalog.questions.filter((q) => q.languageCode === "zh" && q.skill === "listening").length;
  const deWriting = catalog.questions.filter((q) => q.languageCode === "de" && q.skill === "writing").length;
  const zhWriting = catalog.questions.filter((q) => q.languageCode === "zh" && q.skill === "writing").length;
  const deSpeaking = catalog.questions.filter((q) => q.languageCode === "de" && q.skill === "speaking").length;
  const zhSpeaking = catalog.questions.filter((q) => q.languageCode === "zh" && q.skill === "speaking").length;

  const inventory: CmsDomainInventoryItem[] = [
    {
      key: "courses",
      labelVi: "Khóa học (Courses)",
      total: catalog.courses.length,
      deCount: catalog.courses.filter((c) => c.languageCode === "de").length,
      zhCount: catalog.courses.filter((c) => c.languageCode === "zh").length,
      publishedCount: catalog.courses.filter((c) => c.isPublished).length,
      draftOrPendingCount: catalog.courses.filter((c) => !c.isPublished).length,
    },
    {
      key: "units",
      labelVi: "Chương & Chủ đề (Topics / Units)",
      total: catalog.units.length,
      deCount: catalog.units.filter((u) => {
        const course = catalog.courses.find((c) => c.id === u.courseId);
        return course?.languageCode === "de";
      }).length,
      zhCount: catalog.units.filter((u) => {
        const course = catalog.courses.find((c) => c.id === u.courseId);
        return course?.languageCode === "zh";
      }).length,
      publishedCount: catalog.units.length,
      draftOrPendingCount: 0,
    },
    {
      key: "lessons",
      labelVi: "Bài học (Lessons)",
      total: catalog.lessons.length,
      deCount: catalog.lessons.filter((l) => l.languageCode === "de").length,
      zhCount: catalog.lessons.filter((l) => l.languageCode === "zh").length,
      publishedCount: catalog.lessons.filter((l) => l.isPublished).length,
      draftOrPendingCount: catalog.lessons.filter((l) => !l.isPublished).length,
    },
    {
      key: "vocabulary",
      labelVi: "Từ vựng chuẩn hóa (Vocabulary)",
      total: catalog.vocabulary.length,
      deCount: catalog.vocabulary.filter((v) => v.languageCode === "de").length,
      zhCount: catalog.vocabulary.filter((v) => v.languageCode === "zh").length,
      publishedCount: catalog.vocabulary.filter((v) => v.editorialStatus !== "draft").length,
      draftOrPendingCount: catalog.vocabulary.filter((v) => v.editorialStatus === "draft").length,
    },
    {
      key: "grammar",
      labelVi: "Chuyên đề ngữ pháp (Grammar)",
      total: catalog.grammar.length,
      deCount: catalog.grammar.filter((g) => g.languageCode === "de").length,
      zhCount: catalog.grammar.filter((g) => g.languageCode === "zh").length,
      publishedCount: catalog.grammar.filter((g) => g.editorialStatus !== "draft").length,
      draftOrPendingCount: catalog.grammar.filter((g) => g.editorialStatus === "draft").length,
    },
    {
      key: "questions",
      labelVi: "Ngân hàng câu hỏi & Bài tập (Questions)",
      total: catalog.questions.length,
      deCount: catalog.questions.filter((q) => q.languageCode === "de").length,
      zhCount: catalog.questions.filter((q) => q.languageCode === "zh").length,
      publishedCount: catalog.questions.filter((q) => q.isPublished).length,
      draftOrPendingCount: catalog.questions.filter((q) => !q.isPublished).length,
    },
    {
      key: "four_skills_tasks",
      labelVi: "Học liệu 4 kỹ năng (Đọc / Nghe / Viết / Nói)",
      total: deReading + zhReading + deListening + zhListening + deWriting + zhWriting + deSpeaking + zhSpeaking,
      deCount: deReading + deListening + deWriting + deSpeaking,
      zhCount: zhReading + zhListening + zhWriting + zhSpeaking,
      publishedCount: catalog.questions.filter(
        (q) => q.isPublished && ["reading", "listening", "writing", "speaking"].includes(q.skill)
      ).length,
      draftOrPendingCount: catalog.questions.filter(
        (q) => !q.isPublished && ["reading", "listening", "writing", "speaking"].includes(q.skill)
      ).length,
    },
    {
      key: "exams",
      labelVi: "Đề thi chuẩn quốc tế (Goethe / HSK 2.0 & 3.0 / TOCFL)",
      total: catalog.exams.length,
      deCount: catalog.exams.filter((e) => e.languageCode === "de").length,
      zhCount: catalog.exams.filter((e) => e.languageCode === "zh").length,
      publishedCount: catalog.exams.filter((e) => e.isPublished).length,
      draftOrPendingCount: catalog.exams.filter((e) => !e.isPublished).length,
    },
  ];

  // Duplicate detection scan across courses, vocab (same lang+level+word), exams (examCode)
  const duplicateItems: CmsDuplicateMatch[] = [];
  const seenVocab = new Map<string, VocabularyItem>();
  for (const v of catalog.vocabulary) {
    const key = `${v.languageCode}::${normalizeKey(v.levelCode)}::${normalizeKey(v.word)}`;
    const prev = seenVocab.get(key);
    if (prev) {
      duplicateItems.push({
        entityType: "vocabulary",
        existingId: prev.id,
        matchedField: "word+level",
        matchedValue: `${v.word} (${v.levelCode})`,
        languageCode: v.languageCode,
        messageVi: `Từ '${v.word}' (${v.levelCode}) lặp giữa '${prev.id}' và '${v.id}'.`,
      });
    } else {
      seenVocab.set(key, v);
    }
  }

  const seenExamCodes = new Map<string, Examination>();
  for (const e of catalog.exams) {
    if (!e.examCode) continue;
    const key = normalizeKey(e.examCode);
    const prev = seenExamCodes.get(key);
    if (prev) {
      duplicateItems.push({
        entityType: "exam",
        existingId: prev.id,
        matchedField: "examCode",
        matchedValue: e.examCode,
        languageCode: e.languageCode,
        messageVi: `Mã đề '${e.examCode}' bị trùng giữa '${prev.id}' và '${e.id}'.`,
      });
    } else {
      seenExamCodes.set(key, e);
    }
  }

  const languageSeparationViolations: Array<{
    entityType: CmsEntityType;
    entityId: string;
    messageVi: string;
  }> = [];

  for (const e of catalog.exams) {
    const fwErr = checkFrameworkLanguageMatch(e.languageCode, e.examFramework);
    if (fwErr) {
      languageSeparationViolations.push({
        entityType: "exam",
        entityId: e.id,
        messageVi: fwErr.messageVi,
      });
    }
  }

  for (const c of catalog.courses) {
    if (c.frameworkId) {
      const fwErr = checkFrameworkLanguageMatch(c.languageCode, c.frameworkId);
      if (fwErr) {
        languageSeparationViolations.push({
          entityType: "course",
          entityId: c.id,
          messageVi: fwErr.messageVi,
        });
      }
    }
  }

  const penalty =
    Math.min(30, duplicateItems.length * 2) +
    Math.min(40, languageSeparationViolations.length * 20);
  const readinessScore = Math.max(0, 100 - penalty);

  return {
    generatedAt: new Date().toISOString(),
    inventory,
    duplicateSummary: {
      totalDuplicates: duplicateItems.length,
      items: duplicateItems.slice(0, 50),
    },
    languageSeparationViolations,
    readinessScore,
  };
}

// ============================================================================
// Persistent Revision Store (Supabase cms_content_revisions + Memory Fallback)
// ============================================================================

const inMemoryRevisions: CmsRevisionRecord[] = [];

function formatNextVersionLabel(versionNumber: number, isPublish: boolean): string {
  if (isPublish) {
    return `${versionNumber}.0.0`;
  }
  return `1.${Math.max(0, versionNumber - 1)}.0`;
}

export async function recordCmsRevision(input: {
  entityType: CmsEntityType;
  entityId: string;
  languageCode: LanguageCode;
  levelCode?: string | null;
  editorialStatus: ContentEditorialStatus;
  changeSummaryVi: string;
  sourceOrigin?: string;
  snapshot: Record<string, unknown>;
  validationReport?: CmsValidationReport | Record<string, unknown>;
  actorId?: string | null;
  actorEmail?: string | null;
}): Promise<CmsRevisionRecord> {
  const existingMem = inMemoryRevisions.filter(
    (r) => r.entityType === input.entityType && r.entityId === input.entityId
  );
  let nextVersion =
    existingMem.reduce((max, r) => Math.max(max, r.versionNumber), 0) + 1;

  let persistedToDb = false;
  let dbRecordId: string | null = null;
  let dbCreatedAt: string | null = null;

  if (hasAdminSecretConfigured()) {
    try {
      const admin = createAdminClient();
      const { data: latestRow } = await admin
        .from("cms_content_revisions")
        .select("version_number")
        .eq("entity_type", input.entityType)
        .eq("entity_id", input.entityId)
        .order("version_number", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestRow && typeof latestRow.version_number === "number") {
        nextVersion = Math.max(nextVersion, latestRow.version_number + 1);
      }

      const versionLabel = formatNextVersionLabel(
        nextVersion,
        input.editorialStatus === "published"
      );

      const { data: inserted, error } = await admin
        .from("cms_content_revisions")
        .insert({
          entity_type: input.entityType,
          entity_id: input.entityId,
          language_code: input.languageCode,
          level_code: input.levelCode ?? null,
          version_number: nextVersion,
          version_label: versionLabel,
          editorial_status: input.editorialStatus,
          change_summary_vi: input.changeSummaryVi,
          source_origin: input.sourceOrigin ?? "chmany_cms",
          snapshot: input.snapshot,
          validation_report: input.validationReport ?? {},
          actor_id: input.actorId ?? null,
          actor_email: input.actorEmail ?? null,
        })
        .select("id, created_at")
        .single();

      if (!error && inserted) {
        persistedToDb = true;
        dbRecordId = String(inserted.id);
        dbCreatedAt = String(inserted.created_at);
      }
    } catch {
      // Fallback cleanly to memory ledger if Migration 027 is not yet applied
    }
  }

  const versionLabel = formatNextVersionLabel(
    nextVersion,
    input.editorialStatus === "published"
  );

  const record: CmsRevisionRecord = {
    id: dbRecordId ?? `rev_${input.entityType}_${input.entityId}_v${nextVersion}_${Date.now()}`,
    entityType: input.entityType,
    entityId: input.entityId,
    languageCode: input.languageCode,
    levelCode: input.levelCode ?? null,
    versionNumber: nextVersion,
    versionLabel,
    editorialStatus: input.editorialStatus,
    changeSummaryVi: input.changeSummaryVi,
    sourceOrigin: input.sourceOrigin ?? "chmany_cms",
    snapshot: input.snapshot,
    validationReport: input.validationReport ?? {},
    actorId: input.actorId ?? null,
    actorEmail: input.actorEmail ?? null,
    createdAt: dbCreatedAt ?? new Date().toISOString(),
    persistedToDb,
  };

  inMemoryRevisions.unshift(record);
  if (inMemoryRevisions.length > 200) {
    inMemoryRevisions.length = 200;
  }

  return record;
}

export async function listCmsRevisions(filters?: {
  entityType?: CmsEntityType;
  entityId?: string;
  languageCode?: LanguageCode;
  limit?: number;
}): Promise<{ revisions: CmsRevisionRecord[]; persistedToDb: boolean }> {
  const limit = Math.min(100, Math.max(1, filters?.limit ?? 30));

  if (hasAdminSecretConfigured()) {
    try {
      const admin = createAdminClient();
      let query = admin
        .from("cms_content_revisions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (filters?.entityType) query = query.eq("entity_type", filters.entityType);
      if (filters?.entityId) query = query.eq("entity_id", filters.entityId);
      if (filters?.languageCode) query = query.eq("language_code", filters.languageCode);

      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        const revisions: CmsRevisionRecord[] = data.map((row) => ({
          id: String(row.id),
          entityType: row.entity_type as CmsEntityType,
          entityId: String(row.entity_id),
          languageCode: row.language_code as LanguageCode,
          levelCode: row.level_code ? String(row.level_code) : null,
          versionNumber: Number(row.version_number ?? 1),
          versionLabel: String(row.version_label ?? "1.0.0"),
          editorialStatus: row.editorial_status as ContentEditorialStatus,
          changeSummaryVi: String(row.change_summary_vi ?? ""),
          sourceOrigin: String(row.source_origin ?? "chmany_cms"),
          snapshot: (row.snapshot ?? {}) as Record<string, unknown>,
          validationReport: (row.validation_report ?? {}) as Record<string, unknown>,
          actorId: row.actor_id ? String(row.actor_id) : null,
          actorEmail: row.actor_email ? String(row.actor_email) : null,
          createdAt: String(row.created_at),
          persistedToDb: true,
        }));
        return { revisions, persistedToDb: true };
      }
    } catch {
      // Fall back to in-memory revisions
    }
  }

  const filtered = inMemoryRevisions
    .filter((r) => {
      if (filters?.entityType && r.entityType !== filters.entityType) return false;
      if (filters?.entityId && r.entityId !== filters.entityId) return false;
      if (filters?.languageCode && r.languageCode !== filters.languageCode) return false;
      return true;
    })
    .slice(0, limit);

  return { revisions: filtered, persistedToDb: false };
}

export async function getCmsRevisionById(revisionId: string): Promise<CmsRevisionRecord | null> {
  if (hasAdminSecretConfigured()) {
    try {
      const admin = createAdminClient();
      const { data, error } = await admin
        .from("cms_content_revisions")
        .select("*")
        .eq("id", revisionId)
        .maybeSingle();

      if (!error && data) {
        return {
          id: String(data.id),
          entityType: data.entity_type as CmsEntityType,
          entityId: String(data.entity_id),
          languageCode: data.language_code as LanguageCode,
          levelCode: data.level_code ? String(data.level_code) : null,
          versionNumber: Number(data.version_number ?? 1),
          versionLabel: String(data.version_label ?? "1.0.0"),
          editorialStatus: data.editorial_status as ContentEditorialStatus,
          changeSummaryVi: String(data.change_summary_vi ?? ""),
          sourceOrigin: String(data.source_origin ?? "chmany_cms"),
          snapshot: (data.snapshot ?? {}) as Record<string, unknown>,
          validationReport: (data.validation_report ?? {}) as Record<string, unknown>,
          actorId: data.actor_id ? String(data.actor_id) : null,
          actorEmail: data.actor_email ? String(data.actor_email) : null,
          createdAt: String(data.created_at),
          persistedToDb: true,
        };
      }
    } catch {
      // Fall back to memory lookup
    }
  }

  return inMemoryRevisions.find((r) => r.id === revisionId) ?? null;
}

/**
 * Persists CMS catalog mutations to Supabase PostgreSQL when admin credentials
 * are configured so content created/updated in /admin survives cold starts.
 */
export async function persistCmsEntityToSupabase(
  entityType: CmsEntityType,
  entity: Record<string, unknown>
): Promise<{ persistedToDb: boolean; errorMessage?: string }> {
  if (!hasAdminSecretConfigured()) {
    return { persistedToDb: false };
  }

  try {
    const admin = createAdminClient();
    const rawId = asString(entity.id);
    if (!rawId) return { persistedToDb: false };
    const nowIso = new Date().toISOString();

    if (entityType === "course") {
      const dbId = toCatalogUuid("course", rawId);
      const { error } = await admin.from("courses").upsert(
        {
          id: dbId,
          slug: rawId,
          level_id: asString(entity.levelId || `${entity.languageCode}_${entity.levelCode || "a1"}`),
          language_code: asString(entity.languageCode || "de"),
          framework_id: asString(entity.frameworkId) || null,
          level_code: asString(entity.levelCode) || null,
          title_vi: asString(entity.titleVi),
          description_vi: asString(entity.descriptionVi),
          order_index: asNumber(entity.orderIndex) ?? 1,
          is_published: Boolean(entity.isPublished),
          editorial_status: asString(entity.editorialStatus || (entity.isPublished ? "published" : "draft")),
          content_version: asString(entity.contentVersion || "1.0.0"),
          source_origin: asString(entity.sourceOrigin || "chmany_cms"),
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );
      return error ? { persistedToDb: false, errorMessage: error.message } : { persistedToDb: true };
    }

    if (entityType === "unit") {
      const dbId = toCatalogUuid("unit", rawId);
      const courseId = asString(entity.courseId);
      const { error } = await admin.from("course_units").upsert(
        {
          id: dbId,
          slug: rawId,
          course_id: toCatalogUuid("course", courseId),
          title_vi: asString(entity.titleVi),
          order_index: asNumber(entity.orderIndex) ?? 1,
          editorial_status: asString(entity.editorialStatus || "published"),
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );
      return error ? { persistedToDb: false, errorMessage: error.message } : { persistedToDb: true };
    }

    if (entityType === "lesson") {
      const dbId = toCatalogUuid("lesson", rawId);
      const unitId = asString(entity.unitId);
      const { error } = await admin.from("lessons").upsert(
        {
          id: dbId,
          slug: rawId,
          unit_id: toCatalogUuid("unit", unitId),
          language_code: asString(entity.languageCode || "de"),
          framework_id: asString(entity.frameworkId) || null,
          level_code: asString(entity.levelCode) || null,
          title_vi: asString(entity.titleVi),
          estimated_minutes: asNumber(entity.estimatedMinutes) ?? 15,
          order_index: asNumber(entity.orderIndex) ?? 1,
          is_published: Boolean(entity.isPublished),
          editorial_status: asString(entity.editorialStatus || (entity.isPublished ? "published" : "draft")),
          content_version: asString(entity.contentVersion || "1.0.0"),
          source_origin: asString(entity.sourceOrigin || "chmany_cms"),
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );
      return error ? { persistedToDb: false, errorMessage: error.message } : { persistedToDb: true };
    }

    if (entityType === "vocabulary") {
      const dbId = toCatalogUuid("vocab", rawId);
      const { error } = await admin.from("vocabulary_items").upsert(
        {
          id: dbId,
          slug: rawId,
          language_code: asString(entity.languageCode || "de"),
          level_code: asString(entity.levelCode || "A1"),
          framework_id: asString(entity.frameworkId) || null,
          word: asString(entity.word),
          translation_vi: asString(entity.translationVi),
          translation_en: asString(entity.translationEn) || null,
          pronunciation: asString(entity.pronunciation) || null,
          audio_url: asString(entity.audioUrl) || null,
          part_of_speech: asString(entity.partOfSpeech) || null,
          topic: asString(entity.topic) || null,
          de_article: asString(entity.deArticle) || null,
          de_plural: asString(entity.dePlural) || null,
          zh_simplified: asString(entity.zhSimplified) || null,
          zh_traditional: asString(entity.zhTraditional) || null,
          zh_pinyin: asString(entity.zhPinyin) || null,
          example_sentence: asString(entity.exampleSentence) || null,
          example_translation_vi: asString(entity.exampleTranslationVi) || null,
          editorial_status: asString(entity.editorialStatus || "published"),
          content_version: asString(entity.contentVersion || "1.0.0"),
          is_published: entity.editorialStatus !== "draft",
          source_origin: asString(entity.sourceOrigin || "chmany_cms"),
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );
      return error ? { persistedToDb: false, errorMessage: error.message } : { persistedToDb: true };
    }

    if (entityType === "grammar") {
      const dbId = toCatalogUuid("question", `grammar_${rawId}`);
      const { error } = await admin.from("grammar_topics").upsert(
        {
          id: dbId,
          slug: rawId,
          language_code: asString(entity.languageCode || "de"),
          level_code: asString(entity.levelCode || "A1"),
          framework_id: asString(entity.frameworkId) || null,
          title_vi: asString(entity.titleVi),
          summary_vi: asString(entity.summaryVi),
          rule_explanation_vi: asString(entity.ruleExplanationVi),
          formula: asString(entity.formula) || null,
          examples: Array.isArray(entity.examples) ? entity.examples : [],
          order_index: asNumber(entity.orderIndex) ?? 1,
          editorial_status: asString(entity.editorialStatus || "published"),
          content_version: asString(entity.contentVersion || "1.0.0"),
          is_published: entity.editorialStatus !== "draft",
          source_origin: asString(entity.sourceOrigin || "chmany_cms"),
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );
      return error ? { persistedToDb: false, errorMessage: error.message } : { persistedToDb: true };
    }

    if (entityType === "question") {
      const dbId = toCatalogUuid("question", rawId);
      const { error } = await admin.from("question_bank").upsert(
        {
          id: dbId,
          slug: rawId,
          language_code: asString(entity.languageCode || "de"),
          level_code: asString(entity.levelCode || "A1"),
          framework_id: asString(entity.frameworkId) || null,
          skill: asString(entity.skill || "reading"),
          question_type: asString(entity.questionType || "single_choice"),
          difficulty: asString(entity.difficulty || "medium"),
          prompt_vi: asString(entity.promptVi),
          passage_text: asString(entity.passageText) || null,
          media_url: asString(entity.mediaUrl) || null,
          options: entity.options ?? null,
          correct_answer: entity.correctAnswer ?? null,
          explanation_vi: asString(entity.explanationVi) || null,
          default_points: asNumber(entity.defaultPoints) ?? 10,
          tags: Array.isArray(entity.tags) ? entity.tags : [],
          is_published: Boolean(entity.isPublished),
          editorial_status: asString(entity.editorialStatus || (entity.isPublished ? "published" : "draft")),
          content_version: asString(entity.contentVersion || "1.0.0"),
          source_origin: asString(entity.sourceOrigin || "chmany_cms"),
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );
      return error ? { persistedToDb: false, errorMessage: error.message } : { persistedToDb: true };
    }

    if (entityType === "exam") {
      const dbId = toCatalogUuid("exam", rawId);
      const { error } = await admin.from("examinations").upsert(
        {
          id: dbId,
          slug: rawId,
          language_code: asString(entity.languageCode || "de"),
          exam_framework: asString(entity.examFramework || "goethe"),
          level_code: asString(entity.levelCode || "A1"),
          exam_code: asString(entity.examCode) || null,
          blueprint_version: asString(entity.blueprintVersion) || null,
          is_modular: Boolean(entity.isModular),
          passing_rules: asString(entity.passingRulesVi || entity.passingRules) || null,
          rubric_config: entity.rubricConfig ?? null,
          title: asString(entity.title),
          description_vi: asString(entity.descriptionVi),
          duration_minutes: asNumber(entity.durationMinutes) ?? 60,
          passing_score: asNumber(entity.passingScore) ?? 60,
          total_score: asNumber(entity.totalScore) ?? 100,
          is_published: Boolean(entity.isPublished),
          editorial_status: asString(entity.editorialStatus || (entity.isPublished ? "published" : "draft")),
          content_version: asString(entity.contentVersion || "1.0.0"),
          source_origin: asString(entity.sourceOrigin || "chmany_cms"),
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );
      return error ? { persistedToDb: false, errorMessage: error.message } : { persistedToDb: true };
    }

    return { persistedToDb: false };
  } catch (err: unknown) {
    return {
      persistedToDb: false,
      errorMessage: err instanceof Error ? err.message : "DB persistence failed",
    };
  }
}

export function resetInMemoryCmsRevisionsForTest() {
  inMemoryRevisions.length = 0;
}
