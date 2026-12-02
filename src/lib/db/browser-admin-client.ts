"use client";

import type {
  ContentEditorialStatus,
  Course,
  CourseUnit,
  Examination,
  GrammarTopic,
  Lesson,
  Profile,
  QuestionBankItem,
  UserRole,
  VocabularyImportBatch,
  VocabularyItem,
  VocabularySourceDocument,
} from "@/types";

export interface VocabularyAuditSummary {
  generatedAt: string;
  germanPdf: {
    source?: string;
    sourceTitle: string;
    totalExtracted: number;
    publishedCount: number;
    stagedCount: number;
    stagingMappedToPublished?: number;
    needsReviewCount?: number;
    rejectedCount?: number;
    flaggedCount: number;
    totalTopics: number;
    levelCounts?: Record<string, number>;
    duplicateWordCount: number;
    entriesWithoutVietnameseMeaning: number;
    entriesMissingGermanArticle: number;
  };
  chineseHsk: {
    source?: string;
    sourceTitle: string;
    totalExtracted: number;
    publishedCount: number;
    stagedCount: number;
    stagingMappedToPublished?: number;
    needsReviewCount?: number;
    rejectedCount?: number;
    flaggedCount: number;
    levelCounts: Record<string, number>;
    unclassifiedCount: number;
    duplicateWordCount: number;
    entriesMissingPinyin: number;
    entriesMissingVietnameseMeaning: number;
  };
  chineseTocfl?: {
    source?: string;
    sourceTitle: string;
    authoredCount: number;
    publishedCount: number;
    needsReviewCount: number;
    rejectedCount: number;
    levelCounts: Record<string, number>;
  };
  baselineSeed?: {
    germanCefr: number;
    chineseHskLegacy: number;
    chineseTocfl: number;
    totalBaseline: number;
  };
  totals: {
    totalExtracted: number;
    totalPublished: number;
    totalPublishedCentral?: number;
    totalStaged: number;
    totalStagingMappedToPublished?: number;
    totalNeedsReview?: number;
    totalRejected?: number;
    totalFlagged: number;
    totalBatches?: number;
  };
}

export interface AdminDashboardResponse {
  inventory: {
    totalCourses: number;
    totalModules: number;
    totalLessons: number;
    totalVocabulary: number;
    totalGrammar: number;
    totalReadings: number;
    totalListening: number;
    totalExercises: number;
    pendingReview: number;
    publishedContent: number;
    licenseReviewRequired: number;
  };
  catalogBreakdown: {
    germanVocabCount: number;
    chineseVocabCount: number;
  };
  telemetry: {
    available: boolean;
    totalUsers: number | null;
    germanLearners: number | null;
    chineseLearners: number | null;
    completedAttempts: number | null;
    passRatePercent: number | null;
  };
}

export interface AdminAuditLogEntry {
  id: string;
  action: string;
  actorId: string | null;
  actorEmail: string | null;
  targetType: string | null;
  targetId: string | null;
  ipAddress: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
}

async function adminApi<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof payload.error === "string"
        ? payload.error
        : `Yêu cầu quản trị thất bại (HTTP ${response.status}).`;
    throw new Error(message);
  }
  return payload as T;
}

export const browserAdminClient = {
  getDashboard(): Promise<AdminDashboardResponse> {
    return adminApi("/api/admin/dashboard");
  },

  getAuditLogs(): Promise<{
    logs: AdminAuditLogEntry[];
    persistenceAvailable: boolean;
    message?: string;
  }> {
    return adminApi("/api/admin/audit-logs");
  },

  getUsers(): Promise<{
    users: Profile[];
    persistenceMode: string;
    notice?: string;
  }> {
    return adminApi("/api/admin/users");
  },

  provisionUserRole(payload: {
    fullName: string;
    email: string;
    role: UserRole;
  }): Promise<{ message: string; user?: Profile }> {
    return adminApi("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateUserRoles(userId: string, roles: UserRole[]): Promise<{ userId: string; roles: UserRole[] }> {
    return adminApi("/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({ userId, roles }),
    });
  },

  updateUserSubscription(
    userId: string,
    action: "grant_lifetime_pro" | "revoke_pro"
  ): Promise<{
    userId: string;
    isPremium: boolean;
    subscriptionTier: "free" | "pro";
    billingCycle: "lifetime" | null;
    message: string;
  }> {
    return adminApi("/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({ userId, action }),
    });
  },

  // CMS Read endpoints
  getCourses(): Promise<{ courses: Course[]; persistenceMode: string }> {
    return adminApi("/api/admin/cms?resource=courses");
  },

  getCourseById(id: string): Promise<{ course: Course; units: CourseUnit[]; persistenceMode: string }> {
    return adminApi(`/api/admin/cms?resource=course&id=${encodeURIComponent(id)}`);
  },

  getLessonById(id: string): Promise<{ lesson: Lesson; persistenceMode: string }> {
    return adminApi(`/api/admin/cms?resource=lesson&id=${encodeURIComponent(id)}`);
  },

  getVocabularyBundle(): Promise<{
    items: VocabularyItem[];
    sourceDocs: VocabularySourceDocument[];
    batches: VocabularyImportBatch[];
    auditSummary: VocabularyAuditSummary;
    persistenceMode: string;
  }> {
    return adminApi("/api/admin/cms?resource=vocabulary");
  },

  getGrammarTopics(): Promise<{ topics: GrammarTopic[]; persistenceMode: string }> {
    return adminApi("/api/admin/cms?resource=grammar");
  },

  getQuestions(): Promise<{ questions: QuestionBankItem[]; persistenceMode: string }> {
    return adminApi("/api/admin/cms?resource=questions");
  },

  getExaminations(): Promise<{ exams: Examination[]; persistenceMode: string }> {
    return adminApi("/api/admin/cms?resource=exams");
  },

  // CMS Create endpoints
  createCourse(course: Course): Promise<{ course: Course }> {
    return adminApi("/api/admin/cms", {
      method: "POST",
      body: JSON.stringify({ action: "create_course", course }),
    });
  },

  createUnit(unit: CourseUnit): Promise<{ unit: CourseUnit }> {
    return adminApi("/api/admin/cms", {
      method: "POST",
      body: JSON.stringify({ action: "create_unit", unit }),
    });
  },

  createLesson(lesson: Lesson): Promise<{ lesson: Lesson }> {
    return adminApi("/api/admin/cms", {
      method: "POST",
      body: JSON.stringify({ action: "create_lesson", lesson }),
    });
  },

  addVocabularyItem(item: VocabularyItem): Promise<{ item: VocabularyItem }> {
    return adminApi("/api/admin/cms", {
      method: "POST",
      body: JSON.stringify({ action: "create_vocabulary", item }),
    });
  },

  importVocabularyBatch(
    records: Array<{ mode: "new" | "updated"; item: Partial<VocabularyItem> }>
  ): Promise<{ appliedCount: number }> {
    return adminApi("/api/admin/cms", {
      method: "POST",
      body: JSON.stringify({ action: "import_vocabulary_batch", records }),
    });
  },

  addGrammarTopic(topic: GrammarTopic): Promise<{ topic: GrammarTopic }> {
    return adminApi("/api/admin/cms", {
      method: "POST",
      body: JSON.stringify({ action: "create_grammar", topic }),
    });
  },

  addQuestion(question: QuestionBankItem): Promise<{ question: QuestionBankItem }> {
    return adminApi("/api/admin/cms", {
      method: "POST",
      body: JSON.stringify({ action: "create_question", question }),
    });
  },

  createExamination(exam: Examination): Promise<{ exam: Examination }> {
    return adminApi("/api/admin/cms", {
      method: "POST",
      body: JSON.stringify({ action: "create_exam", exam }),
    });
  },

  // CMS Update endpoints
  updateCourse(id: string, updates: Partial<Course>): Promise<{ course: Course }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "update_course", id, updates }),
    });
  },

  reorderUnits(courseId: string, unitIds: string[]): Promise<{ success: boolean }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "reorder_units", courseId, unitIds }),
    });
  },

  reorderLessons(unitId: string, lessonIds: string[]): Promise<{ success: boolean }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "reorder_lessons", unitId, lessonIds }),
    });
  },

  updateLesson(id: string, updates: Partial<Lesson>): Promise<{ lesson: Lesson }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "update_lesson", id, updates }),
    });
  },

  updateEditorialStatus(
    entityType: "course" | "lesson" | "vocabulary" | "grammar" | "question",
    id: string,
    status: ContentEditorialStatus
  ): Promise<{ success: boolean }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "update_editorial_status", entityType, id, status }),
    });
  },

  updateVocabularyItem(id: string, updates: Partial<VocabularyItem>): Promise<{ item: VocabularyItem }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "update_vocabulary", id, updates }),
    });
  },

  updateGrammarTopic(id: string, updates: Partial<GrammarTopic>): Promise<{ topic: GrammarTopic }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "update_grammar", id, updates }),
    });
  },

  updateQuestion(id: string, updates: Partial<QuestionBankItem>): Promise<{ question: QuestionBankItem }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "update_question", id, updates }),
    });
  },

  updateExamination(id: string, updates: Partial<Examination>): Promise<{ exam: Examination }> {
    return adminApi("/api/admin/cms", {
      method: "PATCH",
      body: JSON.stringify({ action: "update_exam", id, updates }),
    });
  },

  // CMS Delete endpoints
  deleteResource(
    resource: "vocabulary" | "grammar" | "question" | "exam",
    id: string
  ): Promise<{ success: boolean }> {
    return adminApi("/api/admin/cms", {
      method: "DELETE",
      body: JSON.stringify({ resource, id }),
    });
  },
};
