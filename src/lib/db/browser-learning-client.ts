"use client";

import {
  ConflictError,
  EntityNotFoundError,
  ForbiddenError,
  OfflineError,
  PersistenceError,
  PersistenceUnavailableError,
  SessionExpiredError,
  type ExamAnswerRecord,
  type LessonProgressDetail,
  type SrsHistoryEntry,
  type VocabularyBookmarkRecord,
  type XpAwardSummary,
} from "@/lib/db/persistence-errors";
import type {
  ExamAttempt,
  Examination,
  ExamResult,
  GuidedContentType,
  GuidedLearningSession,
  GuidedStepKey,
  GuidedStepStatus,
  LanguageCode,
  ReviewRating,
  TodayLearningPlanResponse,
  UserStreak,
  VocabularyReview,
  XpTransaction,
} from "@/types";

export { OfflineError };

export interface LearningSummaryResponse {
  userId: string;
  totalXp: number;
  streak: UserStreak;
  lessonProgress: Record<string, boolean>;
  lessonProgressDetails: LessonProgressDetail[];
  srsReviews: VocabularyReview[];
  srsHistory: SrsHistoryEntry[];
  bookmarks: VocabularyBookmarkRecord[];
  examResults: ExamResult[];
  examAttempts: ExamAttempt[];
  recentXpTransactions: XpTransaction[];
  persistenceMode: "supabase";
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new OfflineError();
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new OfflineError(
      "Mất kết nối mạng hoặc không thể tiếp cận máy chủ ChMany. Thay đổi chưa được lưu."
    );
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    payload = {};
  }

  if (!response.ok) {
    const message = typeof payload.error === "string" ? payload.error : undefined;
    const code = typeof payload.code === "string" ? payload.code : "REQUEST_FAILED";

    if (response.status === 401) {
      throw new SessionExpiredError(message);
    }
    if (response.status === 403) {
      throw new ForbiddenError(message);
    }
    if (response.status === 404) {
      throw new EntityNotFoundError(message);
    }
    if (response.status === 409) {
      throw new ConflictError(message);
    }
    if (response.status >= 500) {
      throw new PersistenceUnavailableError(message);
    }
    throw new PersistenceError(message || "Không thể lưu dữ liệu học tập.", code, response.status);
  }

  return payload as unknown as T;
}

export const browserLearningClient = {
  async saveLessonProgress(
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
    return apiJson("/api/progress/lessons", {
      method: "POST",
      body: JSON.stringify({
        lessonId,
        isCompleted: options.isCompleted,
        lastBlockIndex: options.lastBlockIndex,
        completionPercent: options.completionPercent,
        notesText: options.notesText,
      }),
    });
  },

  async getLessonProgress(lessonId: string): Promise<boolean> {
    const res = await apiJson<{ progress?: LessonProgressDetail | null; isCompleted?: boolean }>(
      `/api/progress/lessons?lessonId=${encodeURIComponent(lessonId)}`
    );
    return Boolean(res.isCompleted ?? res.progress?.isCompleted);
  },

  async getLessonProgressDetail(lessonId: string): Promise<LessonProgressDetail | null> {
    const res = await apiJson<{ progress: LessonProgressDetail | null }>(
      `/api/progress/lessons?lessonId=${encodeURIComponent(lessonId)}`
    );
    return res.progress ?? null;
  },

  async getUserLessonProgress(): Promise<Record<string, boolean>> {
    const res = await apiJson<{ progressMap: Record<string, boolean> }>("/api/progress/lessons");
    return res.progressMap ?? {};
  },

  async getUserLessonProgressDetails(): Promise<LessonProgressDetail[]> {
    const res = await apiJson<{ details: LessonProgressDetail[] }>("/api/progress/lessons");
    return res.details ?? [];
  },

  async getSrsQueue(
    language: LanguageCode,
    frameworkId?: string,
    levelCode?: string
  ): Promise<VocabularyReview[]> {
    const params = new URLSearchParams({ language });
    if (frameworkId) params.set("frameworkId", frameworkId);
    if (levelCode) params.set("levelCode", levelCode);
    const res = await apiJson<{ queue: VocabularyReview[] }>(`/api/srs/queue?${params.toString()}`);
    return res.queue ?? [];
  },

  async recordSrsReview(
    vocabularyId: string,
    rating: ReviewRating,
    idempotencyKey?: string
  ): Promise<VocabularyReview> {
    const res = await apiJson<{ review: VocabularyReview }>("/api/srs/review", {
      method: "POST",
      body: JSON.stringify({ vocabularyId, rating, idempotencyKey }),
    });
    return res.review;
  },

  async getSrsReviewHistory(limit = 50): Promise<SrsHistoryEntry[]> {
    const res = await apiJson<{ history: SrsHistoryEntry[] }>(`/api/srs/history?limit=${limit}`);
    return res.history ?? [];
  },

  async getVocabularyBookmarks(language?: LanguageCode): Promise<VocabularyBookmarkRecord[]> {
    const query = language ? `?language=${encodeURIComponent(language)}` : "";
    const res = await apiJson<{ bookmarks: VocabularyBookmarkRecord[] }>(
      `/api/srs/bookmarks${query}`
    );
    return res.bookmarks ?? [];
  },

  async toggleVocabularyBookmark(
    vocabularyId: string,
    patch: { isBookmarked?: boolean; isMastered?: boolean }
  ): Promise<VocabularyBookmarkRecord> {
    const res = await apiJson<{ bookmark: VocabularyBookmarkRecord }>("/api/srs/bookmarks", {
      method: "POST",
      body: JSON.stringify({ vocabularyId, ...patch }),
    });
    return res.bookmark;
  },

  async getOrResumeExamAttempt(
    examId: string
  ): Promise<{
    attempt: ExamAttempt;
    exam?: Examination;
    isResumed: boolean;
    remainingSeconds: number;
  }> {
    return apiJson(`/api/exams/${encodeURIComponent(examId)}/start`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async saveExamAnswers(
    attemptId: string,
    answers: Record<string, ExamAnswerRecord>
  ): Promise<ExamAttempt> {
    const res = await apiJson<{ attempt: ExamAttempt }>(
      `/api/exams/attempts/${encodeURIComponent(attemptId)}/autosave`,
      {
        method: "POST",
        body: JSON.stringify({ answers }),
      }
    );
    return res.attempt;
  },

  async submitExamAttempt(
    attemptId: string,
    finalAnswers?: Record<string, ExamAnswerRecord>
  ): Promise<{ result: ExamResult; attempt: ExamAttempt }> {
    return apiJson(`/api/exams/attempts/${encodeURIComponent(attemptId)}/submit`, {
      method: "POST",
      body: JSON.stringify({ finalAnswers }),
    });
  },

  async getExamAttemptDetail(attemptId: string): Promise<{
    attempt: ExamAttempt | null;
    result: ExamResult | null;
    exam?: Examination | null;
  }> {
    return apiJson(`/api/exams/attempts/${encodeURIComponent(attemptId)}`);
  },

  async getExamAttemptById(attemptId: string): Promise<ExamAttempt | null> {
    const res = await this.getExamAttemptDetail(attemptId);
    return res.attempt ?? null;
  },

  async getExamResultByAttemptId(attemptId: string): Promise<ExamResult | null> {
    const res = await this.getExamAttemptDetail(attemptId);
    return res.result ?? null;
  },

  async getExamAttemptsByUser(): Promise<ExamAttempt[]> {
    const res = await apiJson<{ attempts: ExamAttempt[] }>("/api/exams/attempts");
    return res.attempts ?? [];
  },

  async getExamResultsByUser(): Promise<ExamResult[]> {
    const res = await apiJson<{ results: ExamResult[] }>("/api/exams/attempts");
    return res.results ?? [];
  },

  async getLearningSummary(): Promise<LearningSummaryResponse> {
    return apiJson("/api/progress/summary");
  },

  async getUserStreak(): Promise<UserStreak> {
    const summary = await this.getLearningSummary();
    return summary.streak;
  },

  async getUserTotalXp(): Promise<number> {
    const summary = await this.getLearningSummary();
    return summary.totalXp;
  },

  async awardPracticeXp(payload: {
    amount: number;
    source:
      | "speed_quiz"
      | "shadowing"
      | "listening_practice"
      | "reading_practice"
      | "writing_practice"
      | "speaking_practice"
      | "practice_activity"
      | "beginner_step"
      | "story_reading"
      | "daily_challenge"
      | "gamezone";
    descriptionVi: string;
    idempotencyKey: string;
    metadata?: Record<string, unknown>;
  }): Promise<{ xpResult: XpAwardSummary }> {
    return apiJson("/api/progress/xp", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async migrateLocalLearningState(payload: {
    lessonNotes?: Record<string, string>;
    bookmarkedVocabularyIds?: string[];
    masteredVocabularyIds?: string[];
  }): Promise<{
    migratedNotes: number;
    migratedBookmarks: number;
    skipped: number;
  }> {
    return apiJson("/api/progress/migrate-local", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateUserProfile(payload: {
    fullName: string;
    preferredLocale?: string;
    preferredChineseScript: "simplified" | "traditional";
    timezone?: string;
    activeEnrollment?: {
      languageCode: LanguageCode;
      targetFramework: string;
      targetLevel: string;
      learningGoal?: string;
    };
    enrollments?: Array<{
      languageCode: LanguageCode;
      targetFramework: string;
      targetLevel: string;
      learningGoal?: string;
    }>;
    dailyGoalMinutes?: number;
  }): Promise<{
    profile: Record<string, unknown>;
    enrollments: unknown[];
  }> {
    return apiJson("/api/user/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async saveStudyPlan(payload: {
    languageCode: LanguageCode;
    targetFramework: string;
    currentLevel: string;
    targetLevel: string;
    dailyMinutes: number;
    learningPurpose: "communication" | "study_abroad" | "exam_prep" | "work" | "travel";
    targetDate?: string | null;
    showOnLeaderboard?: boolean;
  }): Promise<{
    success: boolean;
    plan: {
      languageCode: LanguageCode;
      targetFramework: string;
      currentLevel: string;
      targetLevel: string;
      dailyMinutes: number;
      learningPurpose: string;
    };
  }> {
    return apiJson("/api/study-plan", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getTodayLearningPlan(language?: LanguageCode): Promise<TodayLearningPlanResponse> {
    const query = language ? `?language=${encodeURIComponent(language)}` : "";
    return apiJson(`/api/learning-loop/today${query}`);
  },

  async createOrResumeGuidedSession(payload: {
    languageCode: LanguageCode;
    contentType?: GuidedContentType;
    contentRef?: string;
    targetMinutes?: number;
    idempotencyKey?: string;
  }): Promise<{
    success: boolean;
    created: boolean;
    session: GuidedLearningSession;
  }> {
    return apiJson("/api/learning-loop/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateGuidedSessionStep(
    sessionId: string,
    payload: {
      answers?: Record<string, string>;
      firstAnswers?: Record<string, string>;
      stepKey?: GuidedStepKey;
      stepStatus?: GuidedStepStatus;
      stepDurationSeconds?: number;
      elapsedSeconds?: number;
      status?: "in_progress" | "abandoned";
    }
  ): Promise<{
    success: boolean;
    session: GuidedLearningSession;
  }> {
    return apiJson(`/api/learning-loop/sessions/${encodeURIComponent(sessionId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async completeGuidedSession(
    sessionId: string,
    payload?: { elapsedSeconds?: number }
  ): Promise<{
    success: boolean;
    alreadyCompleted: boolean;
    session: GuidedLearningSession;
    completion: {
      canComplete: boolean;
      isFullCompletion: boolean;
      completedCount: number;
      skippedCount: number;
      unresolvedSteps: GuidedStepKey[];
    };
    xpAwarded: number;
  }> {
    return apiJson(`/api/learning-loop/sessions/${encodeURIComponent(sessionId)}/complete`, {
      method: "POST",
      body: JSON.stringify(payload ?? {}),
    });
  },
};