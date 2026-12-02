/**
 * CONTENT IMPORT ENGINE - LINGUALAB / CHMANY
 * 
 * Provides idempotent, validated, transaction-safe import of curriculum content
 * (JSON and CSV) with preview, duplicate detection, broken relation checks,
 * license verification, and granular reporting.
 */

import { LanguageCode } from "@/types";
import {
  CanonicalCourse,
  CanonicalLesson,
  CanonicalVocabulary,
  CanonicalGrammarTopic,
  CanonicalQuestion,
  ContentEditorialStatus,
  ContentOrigin,
} from "@/types/content-canonical";
import { ContentQualityValidator, QualityIssue } from "./content-quality-validator";

export type ImportFormat = "json" | "csv";

export interface ImportOptions {
  dryRun?: boolean;
  allowOverwrite?: boolean;
  targetCourseId?: string;
  targetModuleId?: string;
  defaultStatus?: ContentEditorialStatus;
  importedBy?: string;
}

export type RecordAction = "new" | "updated" | "unchanged" | "rejected" | "duplicate";

export interface RecordPreview<T = unknown> {
  action: RecordAction;
  identifier: string;
  item: T;
  issues: QualityIssue[];
  warnings: string[];
  rejectionReason?: string;
}

export interface ContentBundlePayload {
  bundleId?: string;
  bundleVersion?: string;
  createdAt?: string;
  author?: string;
  targetLanguage?: string;
  notes?: string;
  sources?: any[];
  courses?: any[];
  modules?: any[];
  lessons?: any[];
  vocabulary?: any[];
  grammar?: any[];
  readings?: any[];
  dialogues?: any[];
  exercises?: any[];
}

export interface ExistingContentStore {
  courses?: CanonicalCourse[];
  modules?: any[];
  lessons?: CanonicalLesson[];
  vocabulary?: CanonicalVocabulary[];
  grammar?: CanonicalGrammarTopic[];
  questions?: CanonicalQuestion[];
}

export interface ImportReport {
  timestamp: string;
  format: ImportFormat;
  isDryRun: boolean;
  totalProcessed: number;
  newCount: number;
  updatedCount: number;
  unchangedCount: number;
  rejectedCount: number;
  duplicateCount: number;
  warningsCount: number;
  records: RecordPreview[];
  summaryMessageVi: string;
  canSafelyApply: boolean;
}

export class ContentImportEngine {
  /**
   * Parse CSV string into vocabulary rows.
   */
  public static parseVocabularyCsv(csvText: string): Partial<CanonicalVocabulary>[] {
    const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length <= 1) return [];

    const parseCsvLine = (line: string): string[] => {
      const values: string[] = [];
      let current = "";
      let inQuotes = false;
      for (let c = 0; c < line.length; c++) {
        const char = line[c];
        if (char === '"') {
          if (inQuotes && line[c + 1] === '"') {
            // RFC-4180 escaped double quote inside a quoted field
            current += '"';
            c++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (char === "," && !inQuotes) {
          values.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      return values;
    };

    const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const rows: Partial<CanonicalVocabulary>[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCsvLine(lines[i]);

      const rowMap: Record<string, string> = {};
      header.forEach((key, idx) => {
        rowMap[key] = values[idx] || "";
      });

      const lang = (rowMap["language"] || rowMap["lang"] || "de").toLowerCase() as LanguageCode;
      const word = rowMap["word"] || "";
      const translationVi = rowMap["translationvi"] || rowMap["translation"] || rowMap["nghia"] || "";

      rows.push({
        id: rowMap["id"] || `voc_import_${Date.now()}_${i}`,
        languageCode: lang,
        levelCode: rowMap["level"] || rowMap["levelcode"] || (lang === "de" ? "A1" : "1"),
        program: lang === "de" ? "cefr" : (rowMap["program"] as any) || "hsk_3_0",
        word,
        translationVi,
        translationEn: rowMap["translationen"],
        pronunciation: rowMap["pronunciation"] || rowMap["pinyin"],
        pinyin: rowMap["pinyin"],
        pinyinNumber: rowMap["pinyinnumber"],
        partOfSpeech: rowMap["partofspeech"] || "noun",
        topic: rowMap["topic"] || "Chung",
        deArticle: (rowMap["article"] || rowMap["dearticle"]) as any,
        dePlural: rowMap["plural"] || rowMap["deplural"],
        simplified: rowMap["simplified"] || (lang === "zh" ? word : undefined),
        traditional: rowMap["traditional"] || (lang === "zh" ? word : undefined),
        exampleSentence: rowMap["example"] || rowMap["examplesentence"],
        exampleTranslationVi: rowMap["examplevi"] || rowMap["exampletranslationvi"],
        sourceOrigin: (rowMap["sourceorigin"] as ContentOrigin) || "original_chmany",
        editorialStatus: "pending_review",
        isPublished: false,
        contentVersion: rowMap["contentversion"] || "import-v1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    return rows;
  }

  /**
   * Preview Vocabulary Import with duplicate detection & validation.
   */
  public static previewVocabularyImport(
    incomingItems: Partial<CanonicalVocabulary>[],
    existingItems: CanonicalVocabulary[],
    options: ImportOptions = {}
  ): ImportReport {
    const records: RecordPreview<Partial<CanonicalVocabulary>>[] = [];
    const seenIncomingKeys = new Set<string>();

    let newCount = 0;
    let updatedCount = 0;
    let unchangedCount = 0;
    let rejectedCount = 0;
    let duplicateCount = 0;
    let warningsCount = 0;

    for (const item of incomingItems) {
      // Create duplicate detection key: language + level + word
      const dedupKey = `${item.languageCode || ""}_${item.levelCode || ""}_${(item.word || "").trim().toLowerCase()}`;

      // Check within incoming payload
      if (seenIncomingKeys.has(dedupKey)) {
        duplicateCount++;
        records.push({
          action: "duplicate",
          identifier: dedupKey,
          item,
          issues: [],
          warnings: ["Mục từ lặp lại ngay trong tệp tải lên."],
          rejectionReason: "Trùng lặp trong cùng tệp tải lên",
        });
        continue;
      }
      seenIncomingKeys.add(dedupKey);

      // Validate item
      const validation = ContentQualityValidator.validateVocabulary(item);
      warningsCount += validation.warningsCount;

      if (!validation.canImport) {
        rejectedCount++;
        records.push({
          action: "rejected",
          identifier: dedupKey,
          item,
          issues: validation.issues,
          warnings: validation.issues.filter((i) => i.severity === "warning").map((i) => i.messageVi),
          rejectionReason: validation.issues.filter((i) => i.severity === "error").map((i) => i.messageVi).join("; "),
        });
        continue;
      }

      // Check against existing database items
      const existingMatch = existingItems.find(
        (e) =>
          e.languageCode === item.languageCode &&
          e.levelCode === item.levelCode &&
          e.word.trim().toLowerCase() === (item.word || "").trim().toLowerCase()
      );

      if (existingMatch) {
        // Content already exists
        const isIdentical =
          existingMatch.translationVi === item.translationVi &&
          existingMatch.deArticle === item.deArticle &&
          existingMatch.dePlural === item.dePlural &&
          existingMatch.pinyin === item.pinyin &&
          existingMatch.traditional === item.traditional;

        if (isIdentical) {
          unchangedCount++;
          records.push({
            action: "unchanged",
            identifier: dedupKey,
            item: { ...existingMatch, ...item },
            issues: validation.issues,
            warnings: ["Mục từ đã tồn tại y hệt trong hệ thống, giữ nguyên."],
          });
        } else if (options.allowOverwrite) {
          updatedCount++;
          records.push({
            action: "updated",
            identifier: dedupKey,
            item: { ...existingMatch, ...item, id: existingMatch.id },
            issues: validation.issues,
            warnings: ["Sẽ cập nhật nội dung mới lên bản ghi hiện có."],
          });
        } else {
          // Overwrite not allowed
          rejectedCount++;
          records.push({
            action: "rejected",
            identifier: dedupKey,
            item,
            issues: validation.issues,
            warnings: ["Nội dung đã tồn tại nhưng không cho phép ghi đè (allowOverwrite: false)."],
            rejectionReason: "Từ đã tồn tại; cần xác nhận ghi đè trước khi cập nhật",
          });
        }
      } else {
        // Brand new item
        newCount++;
        records.push({
          action: "new",
          identifier: dedupKey,
          item: {
            ...item,
            editorialStatus: options.defaultStatus || "pending_review",
            isPublished: false, // Never auto-publish
          },
          issues: validation.issues,
          warnings: validation.issues.filter((i) => i.severity === "warning").map((i) => i.messageVi),
        });
      }
    }

    const totalProcessed = incomingItems.length;
    const canSafelyApply = rejectedCount === 0;

    return {
      timestamp: new Date().toISOString(),
      format: "json",
      isDryRun: Boolean(options.dryRun),
      totalProcessed,
      newCount,
      updatedCount,
      unchangedCount,
      rejectedCount,
      duplicateCount,
      warningsCount,
      records,
      summaryMessageVi: `Đã kiểm tra ${totalProcessed} bản ghi: ${newCount} mới, ${updatedCount} cập nhật, ${unchangedCount} không đổi, ${duplicateCount} trùng lặp, ${rejectedCount} bị từ chối.`,
      canSafelyApply,
    };
  }

  /**
   * Preview Course / Curriculum JSON import.
   */
  public static previewCurriculumJsonImport(
    curriculumData: any,
    existingCourses: CanonicalCourse[],
    options: ImportOptions = {}
  ): ImportReport {
    const records: RecordPreview[] = [];
    let newCount = 0;
    let updatedCount = 0;
    let unchangedCount = 0;
    let rejectedCount = 0;
    const duplicateCount = 0;
    let warningsCount = 0;

    const courses = curriculumData.courses || [];
    for (const rawCourse of courses) {
      const dedupKey = `${rawCourse.languageCode}_${rawCourse.frameworkId || rawCourse.program}_${rawCourse.levelCode}`;

      const courseValidation = ContentQualityValidator.validateCourse({
        ...rawCourse,
        program: rawCourse.frameworkId || rawCourse.program,
      });
      warningsCount += courseValidation.warningsCount;

      if (!courseValidation.canImport) {
        rejectedCount++;
        records.push({
          action: "rejected",
          identifier: dedupKey,
          item: rawCourse,
          issues: courseValidation.issues,
          warnings: [],
          rejectionReason: courseValidation.issues.map((i) => i.messageVi).join("; "),
        });
        continue;
      }

      const existingCourse = existingCourses.find((c) => c.id === rawCourse.id || (
        c.languageCode === rawCourse.languageCode &&
        c.levelCode === rawCourse.levelCode &&
        c.program === (rawCourse.frameworkId || rawCourse.program)
      ));

      if (existingCourse) {
        if (options.allowOverwrite) {
          updatedCount++;
          records.push({
            action: "updated",
            identifier: dedupKey,
            item: rawCourse,
            issues: courseValidation.issues,
            warnings: ["Khóa học đã tồn tại; sẽ ghi đè có kiểm soát."],
          });
        } else {
          unchangedCount++;
          records.push({
            action: "unchanged",
            identifier: dedupKey,
            item: rawCourse,
            issues: courseValidation.issues,
            warnings: ["Khóa học đã có trong hệ thống, giữ nguyên."],
          });
        }
      } else {
        newCount++;
        records.push({
          action: "new",
          identifier: dedupKey,
          item: {
            ...rawCourse,
            editorialStatus: "pending_review",
            isPublished: false,
          },
          issues: courseValidation.issues,
          warnings: [],
        });
      }
    }

    return {
      timestamp: new Date().toISOString(),
      format: "json",
      isDryRun: Boolean(options.dryRun),
      totalProcessed: courses.length,
      newCount,
      updatedCount,
      unchangedCount,
      rejectedCount,
      duplicateCount,
      warningsCount,
      records,
      summaryMessageVi: `Đã kiểm tra ${courses.length} khóa học: ${newCount} mới, ${updatedCount} cập nhật, ${unchangedCount} không đổi, ${rejectedCount} lỗi.`,
      canSafelyApply: rejectedCount === 0,
    };
  }

  /**
   * Preview Grammar Topics Import.
   */
  public static previewGrammarImport(
    incomingItems: Partial<CanonicalGrammarTopic>[],
    existingItems: CanonicalGrammarTopic[] = [],
    options: ImportOptions = {}
  ): ImportReport {
    const records: RecordPreview[] = [];
    let newCount = 0;
    let updatedCount = 0;
    let unchangedCount = 0;
    let rejectedCount = 0;
    let duplicateCount = 0;
    let warningsCount = 0;

    const seenKeys = new Set<string>();

    for (const item of incomingItems) {
      const dedupKey = `grm_${item.languageCode || ""}_${item.levelCode || ""}_${(item.id || item.titleVi || "").trim()}`;

      if (seenKeys.has(dedupKey)) {
        duplicateCount++;
        records.push({
          action: "duplicate",
          identifier: dedupKey,
          item,
          issues: [],
          warnings: ["Chủ điểm ngữ pháp lặp lại trong tệp."],
          rejectionReason: "Trùng lặp trong cùng tệp tải lên",
        });
        continue;
      }
      seenKeys.add(dedupKey);

      const validation = ContentQualityValidator.validateGrammarTopic(item);
      warningsCount += validation.warningsCount;

      if (!validation.canImport) {
        rejectedCount++;
        records.push({
          action: "rejected",
          identifier: dedupKey,
          item,
          issues: validation.issues,
          warnings: validation.issues.filter((i) => i.severity === "warning").map((i) => i.messageVi),
          rejectionReason: validation.issues.filter((i) => i.severity === "error").map((i) => i.messageVi).join("; "),
        });
        continue;
      }

      const existing = existingItems.find((e) => e.id === item.id || (
        e.languageCode === item.languageCode &&
        e.levelCode === item.levelCode &&
        e.titleVi.trim().toLowerCase() === (item.titleVi || "").trim().toLowerCase()
      ));

      if (existing) {
        if (options.allowOverwrite) {
          updatedCount++;
          records.push({
            action: "updated",
            identifier: dedupKey,
            item: { ...existing, ...item, id: existing.id },
            issues: validation.issues,
            warnings: ["Cập nhật chủ điểm ngữ pháp hiện có."],
          });
        } else {
          unchangedCount++;
          records.push({
            action: "unchanged",
            identifier: dedupKey,
            item: existing,
            issues: validation.issues,
            warnings: ["Ngữ pháp đã tồn tại, giữ nguyên."],
          });
        }
      } else {
        newCount++;
        records.push({
          action: "new",
          identifier: dedupKey,
          item: {
            ...item,
            editorialStatus: options.defaultStatus || "pending_review",
            isPublished: false,
          },
          issues: validation.issues,
          warnings: [],
        });
      }
    }

    return {
      timestamp: new Date().toISOString(),
      format: "json",
      isDryRun: Boolean(options.dryRun),
      totalProcessed: incomingItems.length,
      newCount,
      updatedCount,
      unchangedCount,
      rejectedCount,
      duplicateCount,
      warningsCount,
      records,
      summaryMessageVi: `Kiểm tra ${incomingItems.length} ngữ pháp: ${newCount} mới, ${updatedCount} cập nhật, ${unchangedCount} không đổi, ${rejectedCount} lỗi.`,
      canSafelyApply: rejectedCount === 0,
    };
  }

  /**
   * Preview Question & Exercises Import.
   */
  public static previewQuestionImport(
    incomingItems: Partial<CanonicalQuestion>[],
    existingItems: CanonicalQuestion[] = [],
    options: ImportOptions = {}
  ): ImportReport {
    const records: RecordPreview[] = [];
    let newCount = 0;
    let updatedCount = 0;
    let unchangedCount = 0;
    let rejectedCount = 0;
    let duplicateCount = 0;
    let warningsCount = 0;

    const seenKeys = new Set<string>();

    for (const item of incomingItems) {
      const dedupKey = `que_${item.languageCode || ""}_${item.levelCode || ""}_${(item.id || item.promptVi || "").trim()}`;

      if (seenKeys.has(dedupKey)) {
        duplicateCount++;
        records.push({
          action: "duplicate",
          identifier: dedupKey,
          item,
          issues: [],
          warnings: ["Câu hỏi lặp lại trong tệp."],
          rejectionReason: "Trùng lặp trong cùng tệp tải lên",
        });
        continue;
      }
      seenKeys.add(dedupKey);

      const validation = ContentQualityValidator.validateQuestion(item);
      warningsCount += validation.warningsCount;

      if (!validation.canImport) {
        rejectedCount++;
        records.push({
          action: "rejected",
          identifier: dedupKey,
          item,
          issues: validation.issues,
          warnings: validation.issues.filter((i) => i.severity === "warning").map((i) => i.messageVi),
          rejectionReason: validation.issues.filter((i) => i.severity === "error").map((i) => i.messageVi).join("; "),
        });
        continue;
      }

      const existing = existingItems.find((e) => e.id === item.id || (
        e.promptVi.trim().toLowerCase() === (item.promptVi || "").trim().toLowerCase()
      ));

      if (existing) {
        if (options.allowOverwrite) {
          updatedCount++;
          records.push({
            action: "updated",
            identifier: dedupKey,
            item: { ...existing, ...item, id: existing.id },
            issues: validation.issues,
            warnings: ["Cập nhật câu hỏi hiện có."],
          });
        } else {
          unchangedCount++;
          records.push({
            action: "unchanged",
            identifier: dedupKey,
            item: existing,
            issues: validation.issues,
            warnings: ["Câu hỏi đã tồn tại, giữ nguyên."],
          });
        }
      } else {
        newCount++;
        records.push({
          action: "new",
          identifier: dedupKey,
          item: {
            ...item,
            editorialStatus: options.defaultStatus || "pending_review",
            isPublished: false,
          },
          issues: validation.issues,
          warnings: [],
        });
      }
    }

    return {
      timestamp: new Date().toISOString(),
      format: "json",
      isDryRun: Boolean(options.dryRun),
      totalProcessed: incomingItems.length,
      newCount,
      updatedCount,
      unchangedCount,
      rejectedCount,
      duplicateCount,
      warningsCount,
      records,
      summaryMessageVi: `Kiểm tra ${incomingItems.length} câu hỏi: ${newCount} mới, ${updatedCount} cập nhật, ${unchangedCount} không đổi, ${rejectedCount} lỗi.`,
      canSafelyApply: rejectedCount === 0,
    };
  }

  /**
   * Preview Full Content Bundle Import (Courses, Modules, Lessons, Vocab, Grammar, Reading, Dialogue, Exercises).
   */
  public static previewContentBundleImport(
    bundle: ContentBundlePayload,
    existing: ExistingContentStore = {},
    options: ImportOptions = {}
  ): ImportReport {
    const allRecords: RecordPreview[] = [];
    let newCount = 0;
    let updatedCount = 0;
    let unchangedCount = 0;
    let rejectedCount = 0;
    let duplicateCount = 0;
    let warningsCount = 0;

    const knownCourseIds = new Set([
      ...(existing.courses || []).map((c) => c.id),
      ...(bundle.courses || []).map((c) => c.id),
    ]);
    const knownModuleIds = new Set([
      ...(existing.modules || []).map((m) => m.id),
      ...(bundle.modules || []).map((m) => m.id),
    ]);
    const knownLessonIds = new Set([
      ...(existing.lessons || []).map((l) => l.id),
      ...(bundle.lessons || []).map((l) => l.id),
    ]);

    // 1. Courses
    if (bundle.courses && bundle.courses.length > 0) {
      const courseReport = this.previewCurriculumJsonImport(
        { courses: bundle.courses },
        existing.courses || [],
        options
      );
      allRecords.push(...courseReport.records);
      newCount += courseReport.newCount;
      updatedCount += courseReport.updatedCount;
      unchangedCount += courseReport.unchangedCount;
      rejectedCount += courseReport.rejectedCount;
      duplicateCount += courseReport.duplicateCount;
      warningsCount += courseReport.warningsCount;
    }

    // 2. Modules (with broken relation checking)
    if (bundle.modules && bundle.modules.length > 0) {
      for (const mod of bundle.modules) {
        const dedupKey = `mod_${mod.id || mod.titleVi}`;
        const validation = ContentQualityValidator.validateModule(mod);
        warningsCount += validation.warningsCount;

        // Relation check: course exists?
        if (mod.courseId && !knownCourseIds.has(mod.courseId)) {
          validation.issues.push({
            code: "BROKEN_COURSE_RELATION",
            field: "courseId",
            messageVi: `Module '${mod.titleVi}' tham chiếu đến khóa học '${mod.courseId}' không tồn tại.`,
            severity: "error",
            category: "relational_integrity",
          });
          validation.canImport = false;
        }

        if (!validation.canImport) {
          rejectedCount++;
          allRecords.push({
            action: "rejected",
            identifier: dedupKey,
            item: mod,
            issues: validation.issues,
            warnings: [],
            rejectionReason: validation.issues.filter((i) => i.severity === "error").map((i) => i.messageVi).join("; "),
          });
        } else {
          newCount++;
          allRecords.push({
            action: "new",
            identifier: dedupKey,
            item: { ...mod, editorialStatus: options.defaultStatus || "pending_review", isPublished: false },
            issues: validation.issues,
            warnings: [],
          });
        }
      }
    }

    // 3. Lessons (with broken relation checking)
    if (bundle.lessons && bundle.lessons.length > 0) {
      for (const les of bundle.lessons) {
        const dedupKey = `les_${les.id || les.titleVi}`;
        const validation = ContentQualityValidator.validateLesson({
          ...les,
          blocks: les.blocks || [{ blockType: "summary", content: { text: les.summaryVi || "" } }],
        });
        warningsCount += validation.warningsCount;

        // Relation check: module exists?
        const parentModId = les.moduleId || les.unitId;
        if (parentModId && !knownModuleIds.has(parentModId)) {
          validation.issues.push({
            code: "BROKEN_MODULE_RELATION",
            field: "moduleId",
            messageVi: `Bài học '${les.titleVi}' tham chiếu module '${parentModId}' không tồn tại.`,
            severity: "error",
            category: "relational_integrity",
          });
          validation.canImport = false;
        }

        if (!validation.canImport) {
          rejectedCount++;
          allRecords.push({
            action: "rejected",
            identifier: dedupKey,
            item: les,
            issues: validation.issues,
            warnings: [],
            rejectionReason: validation.issues.filter((i) => i.severity === "error").map((i) => i.messageVi).join("; "),
          });
        } else {
          newCount++;
          allRecords.push({
            action: "new",
            identifier: dedupKey,
            item: { ...les, editorialStatus: options.defaultStatus || "pending_review", isPublished: false },
            issues: validation.issues,
            warnings: [],
          });
        }
      }
    }

    // 4. Vocabulary
    if (bundle.vocabulary && bundle.vocabulary.length > 0) {
      const vocabReport = this.previewVocabularyImport(
        bundle.vocabulary,
        existing.vocabulary || [],
        options
      );
      allRecords.push(...vocabReport.records);
      newCount += vocabReport.newCount;
      updatedCount += vocabReport.updatedCount;
      unchangedCount += vocabReport.unchangedCount;
      rejectedCount += vocabReport.rejectedCount;
      duplicateCount += vocabReport.duplicateCount;
      warningsCount += vocabReport.warningsCount;
    }

    // 5. Grammar
    if (bundle.grammar && bundle.grammar.length > 0) {
      const grammarReport = this.previewGrammarImport(
        bundle.grammar,
        existing.grammar || [],
        options
      );
      allRecords.push(...grammarReport.records);
      newCount += grammarReport.newCount;
      updatedCount += grammarReport.updatedCount;
      unchangedCount += grammarReport.unchangedCount;
      rejectedCount += grammarReport.rejectedCount;
      duplicateCount += grammarReport.duplicateCount;
      warningsCount += grammarReport.warningsCount;
    }

    // 6. Exercises / Questions (with broken relation checking)
    if (bundle.exercises && bundle.exercises.length > 0) {
      const qReport = this.previewQuestionImport(
        bundle.exercises,
        existing.questions || [],
        options
      );
      // Verify foreign relations to lessons
      for (const rec of qReport.records) {
        const item = rec.item as Partial<CanonicalQuestion>;
        if (item.lessonId && !knownLessonIds.has(item.lessonId)) {
          rec.issues.push({
            code: "BROKEN_LESSON_RELATION",
            field: "lessonId",
            messageVi: `Câu hỏi '${item.promptVi}' tham chiếu đến bài học '${item.lessonId}' không tồn tại.`,
            severity: "error",
            category: "relational_integrity",
          });
          if (rec.action !== "rejected") {
            rec.action = "rejected";
            rec.rejectionReason = "Tham chiếu đến bài học không tồn tại";
            qReport.newCount--;
            qReport.rejectedCount++;
          }
        }
      }
      allRecords.push(...qReport.records);
      newCount += qReport.newCount;
      updatedCount += qReport.updatedCount;
      unchangedCount += qReport.unchangedCount;
      rejectedCount += qReport.rejectedCount;
      duplicateCount += qReport.duplicateCount;
      warningsCount += qReport.warningsCount;
    }

    const totalProcessed = allRecords.length;
    const canSafelyApply = rejectedCount === 0;

    return {
      timestamp: new Date().toISOString(),
      format: "json",
      isDryRun: Boolean(options.dryRun),
      totalProcessed,
      newCount,
      updatedCount,
      unchangedCount,
      rejectedCount,
      duplicateCount,
      warningsCount,
      records: allRecords,
      summaryMessageVi: `Gói Bundle: tổng cộng ${totalProcessed} bản ghi (${newCount} mới, ${updatedCount} cập nhật, ${unchangedCount} giữ nguyên, ${duplicateCount} trùng, ${rejectedCount} lỗi).`,
      canSafelyApply,
    };
  }
}

