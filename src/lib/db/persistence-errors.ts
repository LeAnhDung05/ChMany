export class PersistenceError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "PersistenceError";
    this.code = code;
    this.status = status;
  }
}

export class SessionExpiredError extends PersistenceError {
  constructor(message = "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.") {
    super(message, "SESSION_EXPIRED", 401);
    this.name = "SessionExpiredError";
  }
}

export class ForbiddenError extends PersistenceError {
  constructor(message = "Bạn không có quyền truy cập hoặc chỉnh sửa dữ liệu này.") {
    super(message, "FORBIDDEN", 403);
    this.name = "ForbiddenError";
  }
}

export class EntityNotFoundError extends PersistenceError {
  constructor(message = "Không tìm thấy nội dung hoặc dữ liệu học tập yêu cầu.") {
    super(message, "NOT_FOUND", 404);
    this.name = "EntityNotFoundError";
  }
}

export class ConflictError extends PersistenceError {
  constructor(message = "Trạng thái dữ liệu đã thay đổi hoặc hết hạn.") {
    super(message, "CONFLICT", 409);
    this.name = "ConflictError";
  }
}

export class PersistenceUnavailableError extends PersistenceError {
  constructor(
    message = "Hệ thống cơ sở dữ liệu học tập hiện không khả dụng. Dữ liệu chưa được lưu lên máy chủ."
  ) {
    super(message, "DATABASE_UNAVAILABLE", 503);
    this.name = "PersistenceUnavailableError";
  }
}

export class OfflineError extends PersistenceError {
  constructor(
    message = "Thiết bị đang ngoại tuyến. Không thể đồng bộ dữ liệu học tập lên máy chủ."
  ) {
    super(message, "OFFLINE", 0);
    this.name = "OfflineError";
  }
}

export interface LessonProgressDetail {
  lessonId: string;
  lessonSlug: string | null;
  courseId: string | null;
  isCompleted: boolean;
  status: "not_started" | "in_progress" | "completed";
  completionPercent: number;
  lastBlockIndex: number;
  notesText: string | null;
  completedAt: string | null;
  lastAccessedAt: string | null;
  updatedAt: string | null;
}

export interface SrsHistoryEntry {
  id: string;
  vocabularyId: string;
  vocabularySlug: string | null;
  languageCode: string | null;
  rating: number;
  previousStatus: string | null;
  newStatus: string;
  previousIntervalDays: number;
  newIntervalDays: number;
  previousEaseFactor: number | null;
  newEaseFactor: number;
  idempotencyKey: string | null;
  reviewedAt: string;
}

export interface VocabularyBookmarkRecord {
  vocabularyId: string;
  vocabularySlug: string | null;
  languageCode: string | null;
  isBookmarked: boolean;
  isMastered: boolean;
  updatedAt: string;
}

export interface XpAwardSummary {
  awarded: boolean;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  idempotencyKey: string | null;
}

export interface ExamAnswerRecord {
  studentAnswer: unknown;
  isFlagged: boolean;
}