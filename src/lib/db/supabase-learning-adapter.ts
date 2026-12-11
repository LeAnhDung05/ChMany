import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { isUuid, toCatalogUuid } from "@/lib/db/slug-uuid";
import { calculateSM2 } from "@/services/srs/sm2";
import { gradeExaminationAttempt } from "@/services/scoring/scoring-engine";
import type {
  ExamAttempt,
  ExamResult,
  Examination,
  LanguageCode,
  QuestionBankItem,
  QuestionSkill,
  ReviewRating,
  UserStreak,
  VocabularyItem,
  VocabularyReview,
  XpTransaction,
} from "@/types";

import {
  ConflictError,
  EntityNotFoundError,
  ForbiddenError,
  PersistenceError,
  PersistenceUnavailableError,
  SessionExpiredError,
  type ExamAnswerRecord,
  type LessonProgressDetail,
  type SrsHistoryEntry,
  type VocabularyBookmarkRecord,
  type XpAwardSummary,
} from "@/lib/db/persistence-errors";

export {
  ConflictError,
  EntityNotFoundError,
  ForbiddenError,
  PersistenceError,
  PersistenceUnavailableError,
  SessionExpiredError,
  type ExamAnswerRecord,
  type LessonProgressDetail,
  type SrsHistoryEntry,
  type VocabularyBookmarkRecord,
  type XpAwardSummary,
};

const SAFE_SLUG_PATTERN = /^[a-zA-Z0-9._:-]+$/;

function ratingToScore(rating: ReviewRating): number {
  switch (rating) {
    case "again":
      return 1;
    case "hard":
      return 2;
    case "good":
      return 4;
    case "easy":
      return 5;
  }
}

function getLocalIsoDateForTimezone(date: Date, timeZone: string): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function getPreviousIsoDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  utc.setUTCDate(utc.getUTCDate() - 1);
  return utc.toISOString().slice(0, 10);
}

interface SupabaseErrorLike {
  code?: string;
  message?: string;
  details?: string;
  hint?: string;
  status?: number;
}

export function mapSupabaseError(err: unknown, fallbackMessage?: string): PersistenceError {
  if (err instanceof PersistenceError) return err;

  const pgErr = (err ?? {}) as SupabaseErrorLike;
  const code = String(pgErr.code ?? "");
  const message = String(pgErr.message ?? "");

  if (
    message.includes("UNAUTHORIZED") ||
    code === "PGRST301" ||
    pgErr.status === 401 ||
    /jwt/i.test(message)
  ) {
    return new SessionExpiredError();
  }
  if (code === "42501") {
    return new ForbiddenError("RLS từ chối quyền thao tác dữ liệu của tài khoản hiện tại.");
  }
  if (message.includes("LESSON_NOT_FOUND") || code === "PGRST116") {
    return new EntityNotFoundError("Không tìm thấy bài học hoặc bản ghi tương ứng.");
  }
  if (code === "23505") {
    return new ConflictError("Bản ghi đã tồn tại hoặc xung đột cập nhật đồng thời.");
  }
  if (code === "23503") {
    return new EntityNotFoundError("Khóa tham chiếu danh mục học tập chưa tồn tại trong cơ sở dữ liệu.");
  }

  return new PersistenceUnavailableError(
    fallbackMessage ||
      (message
        ? `Lỗi cơ sở dữ liệu: ${message}`
        : "Không thể kết nối cơ sở dữ liệu Supabase.")
  );
}

async function assertAuthenticatedSession(
  client: SupabaseClient,
  expectedUserId: string
): Promise<string> {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) {
    throw new SessionExpiredError();
  }
  if (expectedUserId && data.user.id !== expectedUserId) {
    throw new ForbiddenError("Danh tính phiên không khớp với người dùng được yêu cầu.");
  }
  return data.user.id;
}

export interface CatalogProvider {
  vocabulary: VocabularyItem[];
  examinations: Examination[];
}

export class SupabaseLearningAdapter {
  constructor(
    private readonly client: SupabaseClient,
    private readonly catalog: CatalogProvider
  ) {}

  /**
   * Returns a service-role writer for strictly server-authoritative mutations
   * (grading results, XP ledger) AFTER verifying the caller's JWT session via assertAuthenticatedSession.
   * Falls back to the session-scoped client in tests or pre-secret environments.
   */
  private getPrivilegedWriter(): { client: SupabaseClient; isElevated: boolean } {
    if (process.env.NODE_ENV !== "test" && hasAdminSecretConfigured()) {
      return { client: createAdminClient(), isElevated: true };
    }
    return { client: this.client, isElevated: false };
  }

  private findCatalogVocab(idOrSlug: string, uuid?: string): VocabularyItem | undefined {
    return this.catalog.vocabulary.find(
      (v) => v.id === idOrSlug || (uuid ? toCatalogUuid("vocab", v.id) === uuid : false)
    );
  }

  private findCatalogExam(idOrSlug: string, uuid?: string): Examination | undefined {
    return this.catalog.examinations.find(
      (e) => e.id === idOrSlug || (uuid ? toCatalogUuid("exam", e.id) === uuid : false)
    );
  }

  async resolveLesson(idOrSlug: string): Promise<{ id: string; slug: string | null; courseId: string | null; titleVi: string }> {
    const clean = idOrSlug.trim();
    if (!clean || !SAFE_SLUG_PATTERN.test(clean)) {
      throw new EntityNotFoundError(`Mã bài học không hợp lệ: ${idOrSlug}`);
    }

    if (isUuid(clean)) {
      const { data, error } = await this.client
        .from("lessons")
        .select("id, slug, course_id, title_vi")
        .eq("id", clean.toLowerCase())
        .maybeSingle();
      if (error) throw mapSupabaseError(error);
      if (!data) throw new EntityNotFoundError(`Không tìm thấy bài học ${idOrSlug}.`);
      return {
        id: String(data.id),
        slug: (data.slug as string | null) ?? null,
        courseId: (data.course_id as string | null) ?? null,
        titleVi: String(data.title_vi ?? ""),
      };
    }

    const bySlug = await this.client
      .from("lessons")
      .select("id, slug, course_id, title_vi")
      .eq("slug", clean)
      .maybeSingle();
    if (bySlug.error) throw mapSupabaseError(bySlug.error);
    if (bySlug.data) {
      return {
        id: String(bySlug.data.id),
        slug: (bySlug.data.slug as string | null) ?? clean,
        courseId: (bySlug.data.course_id as string | null) ?? null,
        titleVi: String(bySlug.data.title_vi ?? ""),
      };
    }

    const expectedUuid = toCatalogUuid("lesson", clean);
    const byDeterministic = await this.client
      .from("lessons")
      .select("id, slug, course_id, title_vi")
      .eq("id", expectedUuid)
      .maybeSingle();
    if (byDeterministic.error) throw mapSupabaseError(byDeterministic.error);
    if (!byDeterministic.data) {
      throw new EntityNotFoundError(`Không tìm thấy bài học ${idOrSlug} trong cơ sở dữ liệu.`);
    }
    return {
      id: String(byDeterministic.data.id),
      slug: (byDeterministic.data.slug as string | null) ?? clean,
      courseId: (byDeterministic.data.course_id as string | null) ?? null,
      titleVi: String(byDeterministic.data.title_vi ?? ""),
    };
  }

  async resolveVocabulary(idOrSlug: string): Promise<{
    id: string;
    slug: string | null;
    languageCode: LanguageCode;
    frameworkId: string | null;
    levelCode: string;
    word: string;
  }> {
    const clean = idOrSlug.trim();
    if (!clean || !SAFE_SLUG_PATTERN.test(clean)) {
      throw new EntityNotFoundError(`Mã từ vựng không hợp lệ: ${idOrSlug}`);
    }

    const selectCols = "id, slug, language_code, framework_id, level_code, word";
    if (isUuid(clean)) {
      const { data, error } = await this.client
        .from("vocabulary_items")
        .select(selectCols)
        .eq("id", clean.toLowerCase())
        .maybeSingle();
      if (error) throw mapSupabaseError(error);
      if (!data) throw new EntityNotFoundError(`Không tìm thấy từ vựng ${idOrSlug}.`);
      return {
        id: String(data.id),
        slug: (data.slug as string | null) ?? null,
        languageCode: data.language_code as LanguageCode,
        frameworkId: (data.framework_id as string | null) ?? null,
        levelCode: String(data.level_code),
        word: String(data.word),
      };
    }

    const bySlug = await this.client
      .from("vocabulary_items")
      .select(selectCols)
      .eq("slug", clean)
      .maybeSingle();
    if (bySlug.error) throw mapSupabaseError(bySlug.error);
    if (bySlug.data) {
      return {
        id: String(bySlug.data.id),
        slug: (bySlug.data.slug as string | null) ?? clean,
        languageCode: bySlug.data.language_code as LanguageCode,
        frameworkId: (bySlug.data.framework_id as string | null) ?? null,
        levelCode: String(bySlug.data.level_code),
        word: String(bySlug.data.word),
      };
    }

    const expectedUuid = toCatalogUuid("vocab", clean);
    const byUuid = await this.client
      .from("vocabulary_items")
      .select(selectCols)
      .eq("id", expectedUuid)
      .maybeSingle();
    if (byUuid.error) throw mapSupabaseError(byUuid.error);
    if (!byUuid.data) {
      throw new EntityNotFoundError(`Không tìm thấy từ vựng ${idOrSlug} trong cơ sở dữ liệu.`);
    }
    return {
      id: String(byUuid.data.id),
      slug: (byUuid.data.slug as string | null) ?? clean,
      languageCode: byUuid.data.language_code as LanguageCode,
      frameworkId: (byUuid.data.framework_id as string | null) ?? null,
      levelCode: String(byUuid.data.level_code),
      word: String(byUuid.data.word),
    };
  }

  async resolveExamination(idOrSlug: string): Promise<{
    id: string;
    slug: string | null;
    languageCode: LanguageCode;
    examFramework: string;
    levelCode: string;
    title: string;
    durationMinutes: number;
    passingScore: number;
    totalScore: number;
  }> {
    const clean = idOrSlug.trim();
    if (!clean || !SAFE_SLUG_PATTERN.test(clean)) {
      throw new EntityNotFoundError(`Mã bài thi không hợp lệ: ${idOrSlug}`);
    }

    const selectCols =
      "id, slug, language_code, exam_framework, level_code, title, duration_minutes, passing_score, total_score";

    const tryQuery = async (col: "id" | "slug", val: string) => {
      const res = await this.client.from("examinations").select(selectCols).eq(col, val).maybeSingle();
      if (res.error) throw mapSupabaseError(res.error);
      return res.data;
    };

    const row = isUuid(clean)
      ? await tryQuery("id", clean.toLowerCase())
      : (await tryQuery("slug", clean)) ?? (await tryQuery("id", toCatalogUuid("exam", clean)));

    if (!row) {
      throw new EntityNotFoundError(`Không tìm thấy đề thi ${idOrSlug} trong cơ sở dữ liệu.`);
    }

    return {
      id: String(row.id),
      slug: (row.slug as string | null) ?? (!isUuid(clean) ? clean : null),
      languageCode: row.language_code as LanguageCode,
      examFramework: String(row.exam_framework),
      levelCode: String(row.level_code),
      title: String(row.title),
      durationMinutes: Number(row.duration_minutes),
      passingScore: Number(row.passing_score),
      totalScore: Number(row.total_score),
    };
  }

  private async loadExaminationForGrading(dbExam: {
    id: string;
    slug: string | null;
    languageCode: LanguageCode;
    examFramework: string;
    levelCode: string;
    title: string;
    durationMinutes: number;
    passingScore: number;
    totalScore: number;
  }): Promise<Examination> {
    const seeded = this.findCatalogExam(dbExam.slug ?? dbExam.id, dbExam.id);
    if (seeded) {
      return seeded;
    }

    const { data: sectionRows, error: secErr } = await this.client
      .from("examination_sections")
      .select("id, examination_id, title_vi, skill, duration_minutes, section_order, weight_percentage")
      .eq("examination_id", dbExam.id)
      .order("section_order", { ascending: true });

    if (secErr) throw mapSupabaseError(secErr);

    const { client: examReader } = this.getPrivilegedWriter();
    const sections = [];
    for (const sec of sectionRows ?? []) {
      const { data: eqRows, error: eqErr } = await examReader
        .from("examination_questions")
        .select(
          "order_index, points, question:question_bank(id, slug, language_code, level_code, skill, question_type, difficulty, prompt_vi, passage_text, media_url, options, correct_answer, explanation_vi, default_points, tags, is_published)"
        )
        .eq("section_id", sec.id)
        .order("order_index", { ascending: true });
      if (eqErr) throw mapSupabaseError(eqErr);

      const questions: (QuestionBankItem & { points: number; orderIndex: number })[] = [];
      for (const eq of eqRows ?? []) {
        const qRaw = Array.isArray(eq.question) ? eq.question[0] : eq.question;
        if (!qRaw) continue;
        const qRecord = qRaw as Record<string, unknown>;
        questions.push({
          id: String((qRecord.slug as string | null) ?? qRecord.id),
          languageCode: qRecord.language_code as LanguageCode,
          levelCode: String(qRecord.level_code),
          skill: qRecord.skill as QuestionSkill,
          questionType: qRecord.question_type as QuestionBankItem["questionType"],
          difficulty: (qRecord.difficulty as "easy" | "medium" | "hard") ?? "medium",
          promptVi: String(qRecord.prompt_vi),
          passageText: (qRecord.passage_text as string | undefined) ?? undefined,
          mediaUrl: (qRecord.media_url as string | undefined) ?? undefined,
          options: qRecord.options,
          correctAnswer: qRecord.correct_answer,
          explanationVi: (qRecord.explanation_vi as string | undefined) ?? undefined,
          defaultPoints: Number(qRecord.default_points ?? 1),
          tags: Array.isArray(qRecord.tags) ? (qRecord.tags as string[]) : undefined,
          isPublished: Boolean(qRecord.is_published ?? true),
          points: Number(eq.points ?? 1),
          orderIndex: Number(eq.order_index ?? 1),
        });
      }

      sections.push({
        id: String(sec.id),
        examinationId: dbExam.id,
        titleVi: String(sec.title_vi),
        skill: sec.skill as QuestionSkill,
        durationMinutes: Number(sec.duration_minutes),
        sectionOrder: Number(sec.section_order),
        weightPercentage: Number(sec.weight_percentage ?? 25),
        questions,
      });
    }

    return {
      id: dbExam.slug ?? dbExam.id,
      languageCode: dbExam.languageCode,
      examFramework: dbExam.examFramework,
      levelCode: dbExam.levelCode,
      title: dbExam.title,
      descriptionVi: "",
      durationMinutes: dbExam.durationMinutes,
      passingScore: dbExam.passingScore,
      totalScore: dbExam.totalScore,
      isPublished: true,
      sections,
    };
  }

  // =========================================================================
  // GROUP A: LESSON PROGRESS
  // =========================================================================

  async updateLessonProgress(
    userId: string,
    lessonId: string,
    options: {
      isCompleted: boolean;
      lastBlockIndex?: number;
      completionPercent?: number;
      notesText?: string;
    }
  ): Promise<{
    lessonId: string;
    lessonSlug: string | null;
    isCompleted: boolean;
    status: "not_started" | "in_progress" | "completed";
    completionPercent: number;
    xpResult: XpAwardSummary | null;
  }> {
    await assertAuthenticatedSession(this.client, userId);
    const clean = lessonId.trim();
    if (!clean || !SAFE_SLUG_PATTERN.test(clean)) {
      throw new EntityNotFoundError(`Mã bài học không hợp lệ: ${lessonId}`);
    }

    const { data, error } = await this.client.rpc("complete_lesson_progress", {
      p_lesson_slug_or_id: clean,
      p_is_completed: options.isCompleted,
      p_last_block_index: options.lastBlockIndex ?? 0,
      p_completion_percent: options.completionPercent ?? null,
      p_notes_text: options.notesText ?? null,
    });

    if (error) {
      throw mapSupabaseError(error);
    }

    const res = (data ?? {}) as Record<string, unknown>;
    const xpRaw = res.xp_result as Record<string, unknown> | null | undefined;
    return {
      lessonId: String(res.lesson_id ?? clean),
      lessonSlug: (res.lesson_slug as string | null) ?? null,
      isCompleted: Boolean(res.is_completed),
      status: (res.status as "not_started" | "in_progress" | "completed") ?? "in_progress",
      completionPercent: Number(res.completion_percent ?? 0),
      xpResult: xpRaw
        ? {
            awarded: Boolean(xpRaw.awarded),
            totalXp: Number(xpRaw.total_xp ?? 0),
            currentStreak: Number(xpRaw.current_streak ?? 0),
            longestStreak: Number(xpRaw.longest_streak ?? 0),
            lastActiveDate: (xpRaw.last_active_date as string | null) ?? null,
            idempotencyKey: (xpRaw.idempotency_key as string | null) ?? null,
          }
        : null,
    };
  }

  async saveLessonProgress(userId: string, lessonId: string, isCompleted: boolean): Promise<void> {
    await this.updateLessonProgress(userId, lessonId, {
      isCompleted,
      completionPercent: isCompleted ? 100 : undefined,
    });
  }

  async getLessonProgress(userId: string, lessonId: string): Promise<boolean> {
    const detail = await this.getLessonProgressDetail(userId, lessonId);
    return detail?.isCompleted ?? false;
  }

  async getLessonProgressDetail(userId: string, lessonId: string): Promise<LessonProgressDetail | null> {
    await assertAuthenticatedSession(this.client, userId);
    const resolved = await this.resolveLesson(lessonId);

    const { data, error } = await this.client
      .from("lesson_progress")
      .select(
        "lesson_id, lesson_slug, course_id, is_completed, status, completion_percent, last_block_index, notes_text, completed_at, last_accessed_at, updated_at"
      )
      .eq("user_id", userId)
      .eq("lesson_id", resolved.id)
      .maybeSingle();

    if (error) throw mapSupabaseError(error);
    if (!data) return null;

    return {
      lessonId: String(data.lesson_id),
      lessonSlug: (data.lesson_slug as string | null) ?? resolved.slug,
      courseId: (data.course_id as string | null) ?? resolved.courseId,
      isCompleted: Boolean(data.is_completed),
      status: (data.status as LessonProgressDetail["status"]) ?? (data.is_completed ? "completed" : "in_progress"),
      completionPercent: Number(data.completion_percent ?? (data.is_completed ? 100 : 0)),
      lastBlockIndex: Number(data.last_block_index ?? 0),
      notesText: (data.notes_text as string | null) ?? null,
      completedAt: (data.completed_at as string | null) ?? null,
      lastAccessedAt: (data.last_accessed_at as string | null) ?? null,
      updatedAt: (data.updated_at as string | null) ?? null,
    };
  }

  async getUserLessonProgress(userId: string): Promise<Record<string, boolean>> {
    const details = await this.getUserLessonProgressDetails(userId);
    const map: Record<string, boolean> = {};
    for (const item of details) {
      map[item.lessonId] = item.isCompleted;
      if (item.lessonSlug) {
        map[item.lessonSlug] = item.isCompleted;
      }
    }
    return map;
  }

  async getUserLessonProgressDetails(userId: string): Promise<LessonProgressDetail[]> {
    await assertAuthenticatedSession(this.client, userId);

    const { data, error } = await this.client
      .from("lesson_progress")
      .select(
        "lesson_id, lesson_slug, course_id, is_completed, status, completion_percent, last_block_index, notes_text, completed_at, last_accessed_at, updated_at"
      )
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) throw mapSupabaseError(error);

    return (data ?? []).map((row) => ({
      lessonId: String(row.lesson_id),
      lessonSlug: (row.lesson_slug as string | null) ?? null,
      courseId: (row.course_id as string | null) ?? null,
      isCompleted: Boolean(row.is_completed),
      status: (row.status as LessonProgressDetail["status"]) ?? (row.is_completed ? "completed" : "in_progress"),
      completionPercent: Number(row.completion_percent ?? (row.is_completed ? 100 : 0)),
      lastBlockIndex: Number(row.last_block_index ?? 0),
      notesText: (row.notes_text as string | null) ?? null,
      completedAt: (row.completed_at as string | null) ?? null,
      lastAccessedAt: (row.last_accessed_at as string | null) ?? null,
      updatedAt: (row.updated_at as string | null) ?? null,
    }));
  }

  // =========================================================================
  // GROUPS B & C: SRS QUEUE, REVIEW HISTORY & VOCABULARY BOOKMARKS
  // =========================================================================

  async getSrsQueue(
    userId: string,
    language: LanguageCode,
    frameworkId?: string,
    levelCode?: string
  ): Promise<VocabularyReview[]> {
    await assertAuthenticatedSession(this.client, userId);
    const now = new Date();

    const reviewedUuids = new Set<string>();
    const dueReviews: VocabularyReview[] = [];
    const PAGE_SIZE = 1000;
    const allRows: Record<string, unknown>[] = [];

    // Paginate beyond PostgREST's 1,000-row cap so mastered words never reappear as "new"
    let offset = 0;
    while (true) {
      let query = this.client
        .from("vocabulary_reviews")
        .select(
          "id, user_id, vocabulary_id, vocabulary_slug, repetition_count, interval_days, ease_factor, next_review_at, last_reviewed_at, status, language_code, framework_id, level_code"
        )
        .eq("user_id", userId)
        .order("next_review_at", { ascending: true });

      if (typeof query.range === "function") {
        query = query.range(offset, offset + PAGE_SIZE - 1);
      }
      const { data, error } = await query;
      if (error) throw mapSupabaseError(error);
      const batch = (data ?? []) as Record<string, unknown>[];
      allRows.push(...batch);
      if (batch.length < PAGE_SIZE || typeof query.range !== "function") break;
      offset += PAGE_SIZE;
    }

    for (const row of allRows) {
      const vocabUuid = String(row.vocabulary_id);
      reviewedUuids.add(vocabUuid);
      const vocabSlug = (row.vocabulary_slug as string | null) ?? null;
      const catalogItem = this.findCatalogVocab(vocabSlug ?? vocabUuid, vocabUuid);

      const itemLang = (row.language_code as LanguageCode | null) ?? catalogItem?.languageCode;
      const itemFramework = (row.framework_id as string | null) ?? catalogItem?.frameworkId;
      const itemLevel = (row.level_code as string | null) ?? catalogItem?.levelCode;

      if (itemLang !== language) continue;
      if (frameworkId && itemFramework !== frameworkId) continue;
      if (levelCode && itemLevel !== levelCode) continue;

      if (new Date(String(row.next_review_at)) <= now) {
        dueReviews.push({
          id: String(row.id),
          userId: String(row.user_id),
          vocabularyId: vocabSlug ?? vocabUuid,
          repetitionCount: Number(row.repetition_count ?? 0),
          intervalDays: Number(row.interval_days ?? 0),
          easeFactor: Number(row.ease_factor ?? 2.5),
          nextReviewAt: String(row.next_review_at),
          lastReviewedAt: (row.last_reviewed_at as string | undefined) ?? undefined,
          status: (row.status as VocabularyReview["status"]) ?? "new",
          vocabulary: catalogItem,
        });
      }
    }

    if (dueReviews.length < 5) {
      const langVocab = this.catalog.vocabulary.filter(
        (v) =>
          v.languageCode === language &&
          v.isPublished !== false &&
          v.editorialStatus !== "needs_human_review" &&
          (!frameworkId || v.frameworkId === frameworkId) &&
          (!levelCode || v.levelCode === levelCode)
      );

      for (const v of langVocab) {
        const vUuid = toCatalogUuid("vocab", v.id);
        if (!reviewedUuids.has(vUuid)) {
          dueReviews.push({
            id: `rev_new_${v.id}`,
            userId,
            vocabularyId: v.id,
            repetitionCount: 0,
            intervalDays: 0,
            easeFactor: 2.5,
            nextReviewAt: now.toISOString(),
            status: "new",
            vocabulary: v,
          });
          if (dueReviews.length >= 8) break;
        }
      }
    }

    return dueReviews;
  }

  async recordSrsReview(
    userId: string,
    vocabularyId: string,
    rating: ReviewRating,
    options?: { idempotencyKey?: string }
  ): Promise<VocabularyReview> {
    await assertAuthenticatedSession(this.client, userId);
    const vocabRow = await this.resolveVocabulary(vocabularyId);
    const catalogItem = this.findCatalogVocab(vocabRow.slug ?? vocabularyId, vocabRow.id);

    // Check idempotent retry on history first
    if (options?.idempotencyKey) {
      const existingHistory = await this.client
        .from("vocabulary_review_history")
        .select("id")
        .eq("user_id", userId)
        .eq("idempotency_key", options.idempotencyKey)
        .maybeSingle();
      if (existingHistory.error) throw mapSupabaseError(existingHistory.error);
      if (existingHistory.data) {
        const { data: curReview, error: curErr } = await this.client
          .from("vocabulary_reviews")
          .select("*")
          .eq("user_id", userId)
          .eq("vocabulary_id", vocabRow.id)
          .maybeSingle();
        if (curErr) throw mapSupabaseError(curErr);
        if (curReview) {
          return {
            id: String(curReview.id),
            userId,
            vocabularyId: vocabRow.slug ?? vocabRow.id,
            repetitionCount: Number(curReview.repetition_count ?? 0),
            intervalDays: Number(curReview.interval_days ?? 0),
            easeFactor: Number(curReview.ease_factor ?? 2.5),
            nextReviewAt: String(curReview.next_review_at),
            lastReviewedAt: (curReview.last_reviewed_at as string | undefined) ?? undefined,
            status: (curReview.status as VocabularyReview["status"]) ?? "learning",
            vocabulary: catalogItem,
          };
        }
      }
    }

    const { data: existing, error: fetchErr } = await this.client
      .from("vocabulary_reviews")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_id", vocabRow.id)
      .maybeSingle();
    if (fetchErr) throw mapSupabaseError(fetchErr);

    const prevRepetition = Number(existing?.repetition_count ?? 0);
    const prevInterval = Number(existing?.interval_days ?? 0);
    const prevEase = Number(existing?.ease_factor ?? 2.5);
    const prevStatus = (existing?.status as string | null) ?? "new";

    const sm2Result = calculateSM2(
      {
        repetitionCount: prevRepetition,
        intervalDays: prevInterval,
        easeFactor: prevEase,
      },
      rating
    );

    const nowIso = new Date().toISOString();
    const { data: savedReview, error: upsertErr } = await this.client
      .from("vocabulary_reviews")
      .upsert(
        {
          user_id: userId,
          vocabulary_id: vocabRow.id,
          vocabulary_slug: vocabRow.slug ?? (isUuid(vocabularyId) ? null : vocabularyId),
          language_code: vocabRow.languageCode,
          framework_id: vocabRow.frameworkId ?? catalogItem?.frameworkId ?? null,
          level_code: vocabRow.levelCode,
          repetition_count: sm2Result.repetitionCount,
          interval_days: sm2Result.intervalDays,
          ease_factor: sm2Result.easeFactor,
          next_review_at: sm2Result.nextReviewAt.toISOString(),
          last_reviewed_at: nowIso,
          last_rating: ratingToScore(rating),
          status: sm2Result.status,
          updated_at: nowIso,
        },
        { onConflict: "user_id,vocabulary_id" }
      )
      .select("*")
      .single();

    if (upsertErr) throw mapSupabaseError(upsertErr);

    const idempotencyKey =
      options?.idempotencyKey ?? `srs:${userId}:${vocabRow.id}:${nowIso}:${Math.random().toString(36).slice(2, 8)}`;

    const { error: histErr } = await this.client.from("vocabulary_review_history").insert({
      user_id: userId,
      vocabulary_id: vocabRow.id,
      vocabulary_slug: vocabRow.slug,
      language_code: vocabRow.languageCode,
      rating: ratingToScore(rating),
      previous_status: prevStatus,
      new_status: sm2Result.status,
      previous_interval_days: prevInterval,
      new_interval_days: sm2Result.intervalDays,
      previous_ease_factor: prevEase,
      new_ease_factor: sm2Result.easeFactor,
      idempotency_key: idempotencyKey,
      reviewed_at: nowIso,
    });
    if (histErr && histErr.code !== "23505") {
      throw mapSupabaseError(histErr);
    }

    await this.awardXp(userId, 5, `Ôn tập từ vựng SRS: ${vocabRow.word}`, {
      source: "srs_review",
      idempotencyKey: `srs_xp:${idempotencyKey}`,
      metadata: { vocabulary_id: vocabRow.id, rating },
    });

    return {
      id: String(savedReview.id),
      userId,
      vocabularyId: vocabRow.slug ?? vocabRow.id,
      repetitionCount: Number(savedReview.repetition_count),
      intervalDays: Number(savedReview.interval_days),
      easeFactor: Number(savedReview.ease_factor),
      nextReviewAt: String(savedReview.next_review_at),
      lastReviewedAt: String(savedReview.last_reviewed_at),
      status: savedReview.status as VocabularyReview["status"],
      vocabulary: catalogItem,
    };
  }

  async getSrsReviewHistory(userId: string, limit = 50): Promise<SrsHistoryEntry[]> {
    await assertAuthenticatedSession(this.client, userId);

    const { data, error } = await this.client
      .from("vocabulary_review_history")
      .select("*")
      .eq("user_id", userId)
      .order("reviewed_at", { ascending: false })
      .limit(Math.min(Math.max(limit, 1), 200));

    if (error) throw mapSupabaseError(error);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      vocabularyId: String(row.vocabulary_id),
      vocabularySlug: (row.vocabulary_slug as string | null) ?? null,
      languageCode: (row.language_code as string | null) ?? null,
      rating: Number(row.rating),
      previousStatus: (row.previous_status as string | null) ?? null,
      newStatus: String(row.new_status),
      previousIntervalDays: Number(row.previous_interval_days ?? 0),
      newIntervalDays: Number(row.new_interval_days),
      previousEaseFactor: row.previous_ease_factor !== null ? Number(row.previous_ease_factor) : null,
      newEaseFactor: Number(row.new_ease_factor),
      idempotencyKey: (row.idempotency_key as string | null) ?? null,
      reviewedAt: String(row.reviewed_at),
    }));
  }

  /**
   * Paginated full history export for CR-04 data portability (never truncates at 200 rows).
   */
  async getAllSrsReviewHistory(userId: string): Promise<SrsHistoryEntry[]> {
    await assertAuthenticatedSession(this.client, userId);

    const PAGE_SIZE = 1000;
    const all: SrsHistoryEntry[] = [];
    let offset = 0;

    while (true) {
      const { data, error } = await this.client
        .from("vocabulary_review_history")
        .select("*")
        .eq("user_id", userId)
        .order("reviewed_at", { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1);

      if (error) throw mapSupabaseError(error);
      const batch = data ?? [];
      for (const row of batch) {
        all.push({
          id: String(row.id),
          vocabularyId: String(row.vocabulary_id),
          vocabularySlug: (row.vocabulary_slug as string | null) ?? null,
          languageCode: (row.language_code as string | null) ?? null,
          rating: Number(row.rating),
          previousStatus: (row.previous_status as string | null) ?? null,
          newStatus: String(row.new_status),
          previousIntervalDays: Number(row.previous_interval_days ?? 0),
          newIntervalDays: Number(row.new_interval_days),
          previousEaseFactor:
            row.previous_ease_factor !== null ? Number(row.previous_ease_factor) : null,
          newEaseFactor: Number(row.new_ease_factor),
          idempotencyKey: (row.idempotency_key as string | null) ?? null,
          reviewedAt: String(row.reviewed_at),
        });
      }
      if (batch.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    return all;
  }

  async getAllSrsReviews(userId: string, language?: LanguageCode): Promise<VocabularyReview[]> {
    await assertAuthenticatedSession(this.client, userId);

    const PAGE_SIZE = 1000;
    const all: VocabularyReview[] = [];
    let offset = 0;

    while (true) {
      let query = this.client
        .from("vocabulary_reviews")
        .select("*")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1);

      if (language) {
        query = query.eq("language_code", language);
      }

      const { data, error } = await query;
      if (error) throw mapSupabaseError(error);
      const batch = data ?? [];
      for (const row of batch) {
        const vUuid = String(row.vocabulary_id);
        const vSlug = (row.vocabulary_slug as string | null) ?? null;
        all.push({
          id: String(row.id),
          userId: String(row.user_id),
          vocabularyId: vSlug ?? vUuid,
          repetitionCount: Number(row.repetition_count ?? 0),
          intervalDays: Number(row.interval_days ?? 0),
          easeFactor: Number(row.ease_factor ?? 2.5),
          nextReviewAt: String(row.next_review_at),
          lastReviewedAt: (row.last_reviewed_at as string | undefined) ?? undefined,
          status: (row.status as VocabularyReview["status"]) ?? "new",
          vocabulary: this.findCatalogVocab(vSlug ?? vUuid, vUuid),
        });
      }
      if (batch.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    return all;
  }

  async getVocabularyBookmarks(userId: string, language?: LanguageCode): Promise<VocabularyBookmarkRecord[]> {
    await assertAuthenticatedSession(this.client, userId);

    let query = this.client
      .from("user_vocabulary_bookmarks")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (language) {
      query = query.eq("language_code", language);
    }

    const { data, error } = await query;
    if (error) throw mapSupabaseError(error);

    return (data ?? []).map((row) => ({
      vocabularyId: (row.vocabulary_slug as string | null) ?? String(row.vocabulary_id),
      vocabularySlug: (row.vocabulary_slug as string | null) ?? null,
      languageCode: (row.language_code as string | null) ?? null,
      isBookmarked: Boolean(row.is_bookmarked),
      isMastered: Boolean(row.is_mastered),
      updatedAt: String(row.updated_at),
    }));
  }

  async toggleVocabularyBookmark(
    userId: string,
    vocabularyId: string,
    patch: { isBookmarked?: boolean; isMastered?: boolean }
  ): Promise<VocabularyBookmarkRecord> {
    await assertAuthenticatedSession(this.client, userId);
    const vocabRow = await this.resolveVocabulary(vocabularyId);

    const { data: existing, error: fetchErr } = await this.client
      .from("user_vocabulary_bookmarks")
      .select("is_bookmarked, is_mastered")
      .eq("user_id", userId)
      .eq("vocabulary_id", vocabRow.id)
      .maybeSingle();
    if (fetchErr) throw mapSupabaseError(fetchErr);

    const nextBookmarked =
      patch.isBookmarked !== undefined ? patch.isBookmarked : Boolean(existing?.is_bookmarked ?? false);
    const nextMastered =
      patch.isMastered !== undefined ? patch.isMastered : Boolean(existing?.is_mastered ?? false);
    const nowIso = new Date().toISOString();

    const { data, error } = await this.client
      .from("user_vocabulary_bookmarks")
      .upsert(
        {
          user_id: userId,
          vocabulary_id: vocabRow.id,
          vocabulary_slug: vocabRow.slug ?? (isUuid(vocabularyId) ? null : vocabularyId),
          language_code: vocabRow.languageCode,
          is_bookmarked: nextBookmarked,
          is_mastered: nextMastered,
          updated_at: nowIso,
        },
        { onConflict: "user_id,vocabulary_id" }
      )
      .select("*")
      .single();

    if (error) throw mapSupabaseError(error);

    return {
      vocabularyId: (data.vocabulary_slug as string | null) ?? String(data.vocabulary_id),
      vocabularySlug: (data.vocabulary_slug as string | null) ?? null,
      languageCode: (data.language_code as string | null) ?? null,
      isBookmarked: Boolean(data.is_bookmarked),
      isMastered: Boolean(data.is_mastered),
      updatedAt: String(data.updated_at),
    };
  }

  // =========================================================================
  // GROUPS D & E: EXAM ATTEMPTS, AUTOSAVE, RECOVERY, RESULTS
  // =========================================================================

  private async hydrateAttemptAnswers(
    attemptRow: Record<string, unknown>
  ): Promise<Record<string, ExamAnswerRecord>> {
    const merged: Record<string, ExamAnswerRecord> = {};

    const snapshot = attemptRow.answers_json;
    if (snapshot && typeof snapshot === "object" && !Array.isArray(snapshot)) {
      for (const [qKey, val] of Object.entries(snapshot as Record<string, unknown>)) {
        if (val && typeof val === "object") {
          const obj = val as Record<string, unknown>;
          merged[qKey] = {
            studentAnswer: obj.studentAnswer,
            isFlagged: Boolean(obj.isFlagged),
          };
        }
      }
    }

    const { data: normRows, error } = await this.client
      .from("examination_answers")
      .select("question_id, student_answer, is_flagged, question:question_bank(slug)")
      .eq("attempt_id", String(attemptRow.id));

    if (error) throw mapSupabaseError(error);

    for (const r of normRows ?? []) {
      const qJoin = Array.isArray(r.question) ? r.question[0] : r.question;
      const qSlug = qJoin && typeof qJoin === "object" ? ((qJoin as Record<string, unknown>).slug as string | null) : null;
      const qKey = qSlug ?? String(r.question_id);
      if (!merged[qKey]) {
        merged[qKey] = {
          studentAnswer: r.student_answer,
          isFlagged: Boolean(r.is_flagged),
        };
      }
    }

    return merged;
  }

  private mapAttemptRow(
    row: Record<string, unknown>,
    answers: Record<string, ExamAnswerRecord>
  ): ExamAttempt {
    return {
      id: String(row.id),
      userId: String(row.user_id),
      examinationId: (row.exam_slug as string | null) ?? String(row.examination_id),
      status: row.status as ExamAttempt["status"],
      startedAt: String(row.started_at),
      expiresAt: String(row.expires_at),
      submittedAt: (row.submitted_at as string | undefined) ?? undefined,
      answers,
    };
  }

  async createExamAttempt(userId: string, examId: string): Promise<ExamAttempt> {
    await assertAuthenticatedSession(this.client, userId);
    const dbExam = await this.resolveExamination(examId);

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + dbExam.durationMinutes * 60_000);

    const { data, error } = await this.client
      .from("examination_attempts")
      .insert({
        user_id: userId,
        examination_id: dbExam.id,
        exam_slug: dbExam.slug ?? (isUuid(examId) ? null : examId),
        status: "in_progress",
        started_at: startedAt.toISOString(),
        expires_at: expiresAt.toISOString(),
        answers_json: {},
        updated_at: startedAt.toISOString(),
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        // Concurrent create raced; return active attempt
        const { data: active, error: fetchErr } = await this.client
          .from("examination_attempts")
          .select("*")
          .eq("user_id", userId)
          .eq("examination_id", dbExam.id)
          .eq("status", "in_progress")
          .maybeSingle();
        if (fetchErr) throw mapSupabaseError(fetchErr);
        if (active) {
          const answers = await this.hydrateAttemptAnswers(active as Record<string, unknown>);
          return this.mapAttemptRow(active as Record<string, unknown>, answers);
        }
      }
      throw mapSupabaseError(error);
    }

    return this.mapAttemptRow(data as Record<string, unknown>, {});
  }

  async getOrResumeExamAttempt(
    userId: string,
    examId: string
  ): Promise<{ attempt: ExamAttempt; isResumed: boolean; remainingSeconds: number }> {
    await assertAuthenticatedSession(this.client, userId);
    const dbExam = await this.resolveExamination(examId);

    const { data: existingRows, error } = await this.client
      .from("examination_attempts")
      .select("*")
      .eq("user_id", userId)
      .eq("examination_id", dbExam.id)
      .eq("status", "in_progress")
      .order("started_at", { ascending: false })
      .limit(5);

    if (error) throw mapSupabaseError(error);

    const nowMs = Date.now();
    for (const row of existingRows ?? []) {
      const expiresMs = new Date(String(row.expires_at)).getTime();
      if (nowMs < expiresMs) {
        const answers = await this.hydrateAttemptAnswers(row as Record<string, unknown>);
        const remainingSeconds = Math.max(0, Math.floor((expiresMs - nowMs) / 1000));
        return {
          attempt: this.mapAttemptRow(row as Record<string, unknown>, answers),
          isResumed: true,
          remainingSeconds,
        };
      }

      // Expired while idle: close out cleanly in PostgreSQL
      const { error: expireErr } = await this.client
        .from("examination_attempts")
        .update({ status: "expired", updated_at: new Date().toISOString() })
        .eq("id", String(row.id))
        .eq("user_id", userId);
      if (expireErr) throw mapSupabaseError(expireErr);
    }

    const newAttempt = await this.createExamAttempt(userId, examId);
    return {
      attempt: newAttempt,
      isResumed: false,
      remainingSeconds: dbExam.durationMinutes * 60,
    };
  }

  async getExamAttemptById(userId: string | null, attemptId: string): Promise<ExamAttempt | null> {
    await assertAuthenticatedSession(this.client, userId ?? "");
    if (!isUuid(attemptId)) return null;

    const { data, error } = await this.client
      .from("examination_attempts")
      .select("*")
      .eq("id", attemptId)
      .maybeSingle();

    if (error) throw mapSupabaseError(error);
    if (!data) return null;

    const answers = await this.hydrateAttemptAnswers(data as Record<string, unknown>);
    return this.mapAttemptRow(data as Record<string, unknown>, answers);
  }

  async getExamAttemptsByUserId(userId: string): Promise<ExamAttempt[]> {
    await assertAuthenticatedSession(this.client, userId);

    const { data, error } = await this.client
      .from("examination_attempts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw mapSupabaseError(error);

    const attempts: ExamAttempt[] = [];
    for (const row of data ?? []) {
      const answers =
        row.answers_json && typeof row.answers_json === "object"
          ? (row.answers_json as Record<string, ExamAnswerRecord>)
          : {};
      attempts.push(this.mapAttemptRow(row as Record<string, unknown>, answers));
    }
    return attempts;
  }

  private async upsertNormalizedExamAnswers(
    attemptId: string,
    answers: Record<string, ExamAnswerRecord>
  ): Promise<void> {
    const entries = Object.entries(answers);
    if (entries.length === 0) return;

    const nowIso = new Date().toISOString();
    const upsertRows: {
      attempt_id: string;
      question_id: string;
      student_answer: unknown;
      is_flagged: boolean;
      updated_at: string;
    }[] = [];

    for (const [qId, val] of entries) {
      if (!SAFE_SLUG_PATTERN.test(qId)) continue;
      const qUuid = toCatalogUuid("question", qId);
      upsertRows.push({
        attempt_id: attemptId,
        question_id: qUuid,
        student_answer: val.studentAnswer ?? null,
        is_flagged: Boolean(val.isFlagged),
        updated_at: nowIso,
      });
    }

    if (upsertRows.length === 0) return;

    const { error } = await this.client
      .from("examination_answers")
      .upsert(upsertRows, { onConflict: "attempt_id,question_id" });

    // If a single custom question_id triggers FK error 23503, retry row-by-row so valid answers are never dropped
    if (error) {
      if (error.code === "23503" && upsertRows.length > 1) {
        for (const row of upsertRows) {
          const { error: singleErr } = await this.client
            .from("examination_answers")
            .upsert(row, { onConflict: "attempt_id,question_id" });
          if (singleErr && singleErr.code !== "23503") {
            throw mapSupabaseError(singleErr);
          }
        }
        return;
      }
      if (error.code !== "23503") {
        throw mapSupabaseError(error);
      }
    }
  }

  async saveExamAnswers(
    userId: string | null,
    attemptId: string,
    answers: Record<string, ExamAnswerRecord>
  ): Promise<ExamAttempt> {
    const verifiedUserId = await assertAuthenticatedSession(this.client, userId ?? "");
    if (!isUuid(attemptId)) {
      throw new EntityNotFoundError("Mã phiên làm bài không hợp lệ.");
    }

    const { data: attemptRow, error: fetchErr } = await this.client
      .from("examination_attempts")
      .select("*")
      .eq("id", attemptId)
      .eq("user_id", verifiedUserId)
      .maybeSingle();

    if (fetchErr) throw mapSupabaseError(fetchErr);
    if (!attemptRow) {
      throw new EntityNotFoundError("Không tìm thấy phiên làm bài hoặc bạn không có quyền truy cập.");
    }

    if (attemptRow.status !== "in_progress") {
      throw new ConflictError(
        `Không thể lưu câu trả lời. Phiên làm bài đang ở trạng thái ${String(attemptRow.status)}.`
      );
    }

    const nowMs = Date.now();
    const expiresMs = new Date(String(attemptRow.expires_at)).getTime();

    // Enforce strict server deadline on autosave (no 60s extension for ongoing edits)
    if (nowMs > expiresMs) {
      await this.client
        .from("examination_attempts")
        .update({ status: "expired", updated_at: new Date().toISOString() })
        .eq("id", attemptId)
        .eq("user_id", verifiedUserId);
      throw new ConflictError("Thời gian làm bài đã hết. Không thể lưu thêm câu trả lời.");
    }

    // Prefer atomic DB JSONB merge RPC (migration 015) when available to avoid concurrent autosave clobbering
    if (typeof this.client.rpc === "function") {
      const { data: mergedRow, error: rpcErr } = await this.client.rpc(
        "merge_exam_attempt_answers",
        {
          p_attempt_id: attemptId,
          p_answers_patch: answers,
        }
      );
      if (!rpcErr && mergedRow) {
        await this.upsertNormalizedExamAnswers(attemptId, answers);
        const rec = mergedRow as Record<string, unknown>;
        const snap = (rec.answers_json as Record<string, ExamAnswerRecord>) ?? answers;
        return this.mapAttemptRow(rec, snap);
      }
    }

    const existingAnswers = await this.hydrateAttemptAnswers(attemptRow as Record<string, unknown>);
    const mergedAnswers: Record<string, ExamAnswerRecord> = {
      ...existingAnswers,
      ...answers,
    };

    const nowIso = new Date().toISOString();
    const { data: updatedRow, error: updateErr } = await this.client
      .from("examination_attempts")
      .update({
        answers_json: mergedAnswers,
        last_autosaved_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", attemptId)
      .eq("user_id", verifiedUserId)
      .eq("status", "in_progress")
      .select("*")
      .single();

    if (updateErr) throw mapSupabaseError(updateErr);

    await this.upsertNormalizedExamAnswers(attemptId, answers);

    return this.mapAttemptRow(updatedRow as Record<string, unknown>, mergedAnswers);
  }

  async submitExamAttempt(
    userId: string | null,
    attemptId: string,
    finalAnswers?: Record<string, ExamAnswerRecord>
  ): Promise<{ result: ExamResult; attempt: ExamAttempt }> {
    const verifiedUserId = await assertAuthenticatedSession(this.client, userId ?? "");
    if (!isUuid(attemptId)) {
      throw new EntityNotFoundError("Mã phiên làm bài không hợp lệ.");
    }

    const { data: attemptRow, error: fetchErr } = await this.client
      .from("examination_attempts")
      .select("*")
      .eq("id", attemptId)
      .eq("user_id", verifiedUserId)
      .maybeSingle();

    if (fetchErr) throw mapSupabaseError(fetchErr);
    if (!attemptRow) {
      throw new EntityNotFoundError("Không tìm thấy phiên làm bài thi.");
    }

    const hydratedAnswers = await this.hydrateAttemptAnswers(attemptRow as Record<string, unknown>);

    if (attemptRow.status === "graded" || attemptRow.status === "submitted") {
      const existingResult = await this.getExamResultByAttemptId(verifiedUserId, attemptId);
      if (existingResult) {
        return {
          result: existingResult,
          attempt: this.mapAttemptRow(attemptRow as Record<string, unknown>, hydratedAnswers),
        };
      }
      throw new ConflictError("Bài thi đã được nộp trước đó.");
    }

    if (attemptRow.status !== "in_progress") {
      throw new ConflictError(`Không thể nộp bài khi trạng thái là ${String(attemptRow.status)}.`);
    }

    const nowMs = Date.now();
    const expiresMs = new Date(String(attemptRow.expires_at)).getTime();
    const GRACE_PERIOD_MS = 60_000;

    if (nowMs > expiresMs + GRACE_PERIOD_MS) {
      await this.client
        .from("examination_attempts")
        .update({ status: "expired", updated_at: new Date().toISOString() })
        .eq("id", attemptId)
        .eq("user_id", verifiedUserId);
      throw new ConflictError("Phiên làm bài đã quá thời hạn nộp bài.");
    }

    const mergedAnswers: Record<string, ExamAnswerRecord> = finalAnswers
      ? { ...hydratedAnswers, ...finalAnswers }
      : hydratedAnswers;

    if (finalAnswers) {
      const { error: mergeErr } = await this.client
        .from("examination_attempts")
        .update({ answers_json: mergedAnswers, updated_at: new Date().toISOString() })
        .eq("id", attemptId)
        .eq("user_id", verifiedUserId)
        .eq("status", "in_progress");
      if (mergeErr) throw mapSupabaseError(mergeErr);
      await this.upsertNormalizedExamAnswers(attemptId, finalAnswers);
    }

    const dbExam = await this.resolveExamination(String(attemptRow.examination_id));
    const fullExam = await this.loadExaminationForGrading(dbExam);

    const totalExamQuestions = (fullExam.sections || []).reduce(
      (sum, sec) => sum + (sec.questions?.length ?? 0),
      0
    );
    if (!fullExam.sections || fullExam.sections.length === 0 || totalExamQuestions === 0) {
      throw new PersistenceError(
        "Dữ liệu câu hỏi của đề thi không hợp lệ hoặc đang bị thiếu. Vui lòng thử lại sau.",
        "INVALID_EXAM_DATA",
        422
      );
    }

    // Server-authoritative deterministic scoring
    const { result } = gradeExaminationAttempt(fullExam, mergedAnswers, attemptId, verifiedUserId);

    const nowIso = new Date().toISOString();
    const startedMs = new Date(String(attemptRow.started_at)).getTime();
    const durationSeconds = Number.isFinite(startedMs)
      ? Math.max(0, Math.round((nowMs - startedMs) / 1000))
      : 0;
    const isPassedBoolean = Boolean(result.isPassed);
    const safeTotalScore = Number.isFinite(result.totalScore) ? result.totalScore : 0;
    const safeMaxScore = Number.isFinite(result.maxScore) ? result.maxScore : 0;
    const safePercentage = Number.isFinite(result.percentage) ? result.percentage : 0;

    const { client: writer } = this.getPrivilegedWriter();

    // Insert authoritative graded result (service_role after Migration 015, or session client pre-015)
    const { error: resInsertErr } = await writer.from("examination_results").insert({
      id: isUuid(result.id) ? result.id : undefined,
      attempt_id: attemptId,
      user_id: verifiedUserId,
      examination_id: dbExam.id,
      exam_slug: dbExam.slug ?? fullExam.id,
      exam_title: fullExam.title,
      language_code: fullExam.languageCode,
      level_code: fullExam.levelCode,
      total_score: safeTotalScore,
      max_score: safeMaxScore,
      percentage: safePercentage,
      is_passed: isPassedBoolean,
      grading_status: result.gradingStatus ?? "complete",
      pending_review_count: result.pendingReviewCount ?? 0,
      section_scores: result.sectionScores,
      correct_count: result.correctCount,
      incorrect_count: result.incorrectCount,
      unanswered_count: result.unansweredCount,
      duration_seconds: durationSeconds,
      graded_at: result.gradedAt,
    });

    if (resInsertErr) {
      if (resInsertErr.code === "23505") {
        // Recover cleanly if a previous submission inserted the result before updating attempt.status
        if (attemptRow.status === "in_progress") {
          await writer
            .from("examination_attempts")
            .update({
              status: "graded",
              submitted_at: nowIso,
              duration_seconds: durationSeconds,
              updated_at: nowIso,
            })
            .eq("id", attemptId)
            .eq("user_id", verifiedUserId);
        }
        const existingResult = await this.getExamResultByAttemptId(verifiedUserId, attemptId);
        const latestAttempt = await this.getExamAttemptById(verifiedUserId, attemptId);
        if (existingResult && latestAttempt) {
          return { result: existingResult, attempt: latestAttempt };
        }
      }
      throw mapSupabaseError(resInsertErr);
    }

    const { data: gradedAttemptRow, error: updErr } = await writer
      .from("examination_attempts")
      .update({
        status: "graded",
        submitted_at: nowIso,
        duration_seconds: durationSeconds,
        updated_at: nowIso,
      })
      .eq("id", attemptId)
      .eq("user_id", verifiedUserId)
      .select("*")
      .single();

    if (updErr) throw mapSupabaseError(updErr);

    const xpAmount = result.isPassed ? 100 : 40;
    await this.awardXp(verifiedUserId, xpAmount, `Hoàn thành bài thi ${fullExam.title}`, {
      source: "exam_submit",
      idempotencyKey: `exam_submit:${attemptId}`,
      metadata: {
        attempt_id: attemptId,
        examination_id: dbExam.id,
        percentage: result.percentage,
      },
    });

    const persistedResult = (await this.getExamResultByAttemptId(verifiedUserId, attemptId)) ?? {
      ...result,
      examinationId: dbExam.slug ?? dbExam.id,
    };

    return {
      result: persistedResult,
      attempt: this.mapAttemptRow(gradedAttemptRow as Record<string, unknown>, mergedAnswers),
    };
  }

  private mapResultRow(row: Record<string, unknown>): ExamResult {
    return {
      id: String(row.id),
      attemptId: String(row.attempt_id),
      userId: String(row.user_id),
      examinationId: (row.exam_slug as string | null) ?? String(row.examination_id),
      totalScore: Number(row.total_score),
      maxScore: Number(row.max_score),
      percentage: Number(row.percentage),
      isPassed: Boolean(row.is_passed),
      gradingStatus: (row.grading_status as "complete" | "pending_review") ?? "complete",
      pendingReviewCount: Number(row.pending_review_count ?? 0),
      durationSeconds:
        row.duration_seconds !== null && row.duration_seconds !== undefined
          ? Number(row.duration_seconds)
          : undefined,
      sectionScores: (row.section_scores as ExamResult["sectionScores"]) ?? {},
      correctCount: Number(row.correct_count),
      incorrectCount: Number(row.incorrect_count),
      unansweredCount: Number(row.unanswered_count),
      gradedAt: String(row.graded_at),
      examinationTitle: (row.exam_title as string | undefined) ?? undefined,
      languageCode: (row.language_code as LanguageCode | undefined) ?? undefined,
      levelCode: (row.level_code as string | undefined) ?? undefined,
    };
  }

  async getExamResultByAttemptId(userId: string | null, attemptId: string): Promise<ExamResult | null> {
    await assertAuthenticatedSession(this.client, userId ?? "");
    if (!isUuid(attemptId)) return null;

    const { data, error } = await this.client
      .from("examination_results")
      .select("*")
      .eq("attempt_id", attemptId)
      .maybeSingle();

    if (error) throw mapSupabaseError(error);
    if (!data) return null;
    return this.mapResultRow(data as Record<string, unknown>);
  }

  async getExamResultsByUserId(userId: string): Promise<ExamResult[]> {
    await assertAuthenticatedSession(this.client, userId);

    const { data, error } = await this.client
      .from("examination_results")
      .select("*")
      .eq("user_id", userId)
      .order("graded_at", { ascending: false });

    if (error) throw mapSupabaseError(error);
    return (data ?? []).map((row) => this.mapResultRow(row as Record<string, unknown>));
  }

  // =========================================================================
  // GROUPS F & G: XP & TIMEZONE-AWARE LEARNING STREAK
  // =========================================================================

  async getUserStreak(userId: string): Promise<UserStreak> {
    await assertAuthenticatedSession(this.client, userId);

    const [streakRes, profileRes] = await Promise.all([
      this.client
        .from("user_streaks")
        .select("user_id, current_streak, longest_streak, last_active_date")
        .eq("user_id", userId)
        .maybeSingle(),
      this.client
        .from("profiles")
        .select("timezone")
        .eq("id", userId)
        .maybeSingle(),
    ]);

    if (streakRes.error) throw mapSupabaseError(streakRes.error);
    if (profileRes.error) throw mapSupabaseError(profileRes.error);

    if (!streakRes.data) {
      return {
        userId,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: "",
      };
    }

    const tz = String(profileRes.data?.timezone || "Asia/Ho_Chi_Minh");
    const todayLocal = getLocalIsoDateForTimezone(new Date(), tz);
    const yesterdayLocal = getPreviousIsoDate(todayLocal);
    const lastActive = streakRes.data.last_active_date ? String(streakRes.data.last_active_date) : "";

    const rawCurrent = Number(streakRes.data.current_streak ?? 0);
    const effectiveCurrent =
      lastActive === todayLocal || lastActive === yesterdayLocal ? rawCurrent : 0;

    return {
      userId: String(streakRes.data.user_id),
      currentStreak: effectiveCurrent,
      longestStreak: Number(streakRes.data.longest_streak ?? 0),
      lastActiveDate: lastActive,
    };
  }

  async awardXp(
    userId: string,
    amount: number,
    descriptionVi: string,
    options?: {
      source?: string;
      idempotencyKey?: string;
      metadata?: Record<string, unknown>;
    }
  ): Promise<XpAwardSummary> {
    await assertAuthenticatedSession(this.client, userId);

    const { client: writer, isElevated } = this.getPrivilegedWriter();
    const rpcArgs: Record<string, unknown> = {
      p_amount: Math.min(Math.max(Math.round(amount), 1), 200),
      p_source: options?.source ?? "activity",
      p_description_vi: descriptionVi,
      p_idempotency_key: options?.idempotencyKey ?? null,
      p_metadata: options?.metadata ?? {},
    };
    if (isElevated) {
      rpcArgs.p_target_user_id = userId;
    }

    const { data, error } = await writer.rpc("award_xp_and_update_streak", rpcArgs);

    if (error) throw mapSupabaseError(error);
    const row = (data ?? {}) as Record<string, unknown>;
    return {
      awarded: Boolean(row.awarded),
      totalXp: Number(row.total_xp ?? 0),
      currentStreak: Number(row.current_streak ?? 0),
      longestStreak: Number(row.longest_streak ?? 0),
      lastActiveDate: (row.last_active_date as string | null) ?? null,
      idempotencyKey: (row.idempotency_key as string | null) ?? null,
    };
  }

  async getUserTotalXp(userId: string): Promise<number> {
    await assertAuthenticatedSession(this.client, userId);

    // Prefer exact SQL SUM via RPC (migration 015) to avoid PostgREST 1,000-row cap
    if (typeof this.client.rpc === "function") {
      const { data: rpcTotal, error: rpcErr } = await this.client.rpc("get_user_total_xp");
      if (!rpcErr && rpcTotal !== null && rpcTotal !== undefined) {
        const numeric = Number(rpcTotal);
        if (Number.isFinite(numeric)) return numeric;
      }
    }

    // Fallback: paginate through all rows in 1,000-row batches so totals never silently truncate
    const PAGE_SIZE = 1000;
    let total = 0;
    let offset = 0;
    while (true) {
      let query = this.client
        .from("xp_transactions")
        .select("amount")
        .eq("user_id", userId);
      if (typeof query.range === "function") {
        query = query.range(offset, offset + PAGE_SIZE - 1);
      }
      const { data, error } = await query;
      if (error) throw mapSupabaseError(error);
      const rows = data ?? [];
      for (const row of rows) {
        total += Number(row.amount ?? 0);
      }
      if (rows.length < PAGE_SIZE || typeof query.range !== "function") break;
      offset += PAGE_SIZE;
    }
    return total;
  }

  async getXpTransactions(userId: string, limit = 25): Promise<XpTransaction[]> {
    await assertAuthenticatedSession(this.client, userId);

    const { data, error } = await this.client
      .from("xp_transactions")
      .select("id, user_id, amount, source, description_vi, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit, 1), 100));

    if (error) throw mapSupabaseError(error);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      amount: Number(row.amount),
      source: String(row.source),
      descriptionVi: String(row.description_vi ?? ""),
      createdAt: String(row.created_at),
    }));
  }

  /**
   * Paginated full XP transaction export for CR-04 data portability (never truncates at 100 rows).
   */
  async getAllXpTransactions(userId: string): Promise<XpTransaction[]> {
    await assertAuthenticatedSession(this.client, userId);

    const PAGE_SIZE = 1000;
    const all: XpTransaction[] = [];
    let offset = 0;

    while (true) {
      const { data, error } = await this.client
        .from("xp_transactions")
        .select("id, user_id, amount, source, description_vi, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1);

      if (error) throw mapSupabaseError(error);
      const batch = data ?? [];
      for (const row of batch) {
        all.push({
          id: String(row.id),
          userId: String(row.user_id),
          amount: Number(row.amount),
          source: String(row.source),
          descriptionVi: String(row.description_vi ?? ""),
          createdAt: String(row.created_at),
        });
      }
      if (batch.length < PAGE_SIZE) break;
      offset += PAGE_SIZE;
    }

    return all;
  }
}