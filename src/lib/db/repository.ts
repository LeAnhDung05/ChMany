import {
  BillingCycle,
  ContentEditorialStatus,
  Course,
  CourseUnit,
  ExamAttempt,
  Examination,
  ExamResult,
  GrammarTopic,
  LanguageCode,
  Lesson,
  Profile,
  ProficiencyLevel,
  QuestionBankItem,
  QuestionSkill,
  ReviewRating,
  SpeakingSubmission,
  SubscriptionTier,
  UserLanguageEnrollment,
  UserRole,
  UserStreak,
  VocabularyItem,
  VocabularyReview,
  VocabularySourceDocument,
  VocabularyImportBatch,
  WritingSubmission,
  XpTransaction,
  ContentSource,
  ResearchJob,
  DiscoveredResource,
  GeneratedLearningContent,
  ContentProvenance,
  ContentReview,
  ResearchJobLog,
  ResearchSchedule,
  AiUsageMetric,
  JobStatus,
  GenerationStatus,
  TrustTier,
  CurriculumRequirement,
  CurriculumObjective,
  CurriculumCoverage,
  CurriculumGap,
  CurriculumRecommendation,
  CurriculumContentPlan,
  CurriculumGapHistory,
  CurriculumAnalysisRun,
  CurriculumIntelligenceSettings,
  CurriculumFramework,
  CurriculumSkill,
  GapWorkflowStatus,
  GapPriority,
  GapClassification,
  SkillPerformanceMetric,
  SubscriptionOrder,
  PaymentTransaction,
  OrderStatus,
  ContentIssueReport,
  IssueStatus,
} from "@/types";
import {
  SEED_COURSES,
  SEED_EXAMINATIONS,
  SEED_GRAMMAR,
  SEED_LESSONS,
  SEED_LEVELS,
  SEED_QUESTIONS,
  SEED_UNITS,
  SEED_VOCABULARY,
} from "./seed-data";
import {
  INITIAL_RESEARCH_SOURCES,
  INITIAL_DISCOVERED_RESOURCES,
  INITIAL_RESEARCH_JOBS,
  INITIAL_GENERATED_CONTENT,
} from "./research-seed-data";
import {
  OFFICIAL_CURRICULUM_REQUIREMENTS,
  INITIAL_CURRICULUM_OBJECTIVES,
  DEFAULT_CURRICULUM_SETTINGS,
} from "@/lib/curriculum/matrix-data";
import {
  CurriculumIntelligenceEngine,
  DatabaseContentSnapshot,
} from "@/services/curriculum/curriculum-intelligence-engine";
import { AIContentPlannerService } from "@/services/curriculum/ai-content-planner";
import { StudentPerformanceIntelligenceService } from "@/services/curriculum/student-performance-intelligence";
import { calculateSM2 } from "@/services/srs/sm2";
import { gradeExaminationAttempt } from "@/services/scoring/scoring-engine";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import {
  EntityNotFoundError,
  PersistenceUnavailableError,
  type LessonProgressDetail,
  type SrsHistoryEntry,
  type VocabularyBookmarkRecord,
  type XpAwardSummary,
} from "@/lib/db/persistence-errors";
import type { SupabaseLearningAdapter } from "@/lib/db/supabase-learning-adapter";
import { getWave1Catalog } from "@/lib/curriculum/wave1-curriculum";
import {
  ALL_CENTRAL_PUBLISHED_VOCABULARY,
  CENTRAL_SOURCE_DOCUMENTS,
  CENTRAL_IMPORT_BATCHES,
  CENTRAL_VOCABULARY_AUDIT_SUMMARY,
} from "./central-vocabulary-data";
import {
  OPEN_VOCABULARY_IMPORT_BATCHES,
  OPEN_VOCABULARY_PUBLISHED_ITEMS,
  OPEN_VOCABULARY_SOURCE_DOCUMENTS,
} from "./open-vocabulary-published-data";
import {
  PHASE2_EXPANSION_LESSONS,
  PHASE2_EXPANSION_UNITS,
} from "./phase2-curriculum-data";
import {
  OPEN_VOCAB_EXPANSION_LESSONS,
  OPEN_VOCAB_EXPANSION_UNITS,
} from "./open-vocab-lessons-data";
import {
  PHASE3_EXPANSION_EXAMINATIONS,
  PHASE3_EXPANSION_QUESTIONS,
} from "./phase3-exams-data";

export function shouldUseInMemoryRepository(): boolean {
  if (process.env.NODE_ENV === "test") return true;
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.CHMANY_ALLOW_IN_MEMORY_LEARNING === "true"
  ) {
    return true;
  }
  return false;
}

type ServerAdapterFactory = () => SupabaseLearningAdapter;
let registeredServerAdapterFactory: ServerAdapterFactory | null = null;

export function registerServerAdapterFactory(factory: ServerAdapterFactory): void {
  registeredServerAdapterFactory = factory;
}

const WAVE1_CATALOG = getWave1Catalog();

function inferSeedFramework(languageCode: LanguageCode, levelCode: string): string | undefined {
  if (languageCode === "de") return "cefr";
  if (/^hsk\s*/i.test(levelCode)) return "hsk_legacy";
  if (/tocfl|band/i.test(levelCode)) return "tocfl";
  return undefined;
}

/**
 * In-memory / Persisted Mock Database State
 */
class ChManyRepository {
  private profiles: Map<string, Profile> = new Map();
  private enrollments: Map<string, UserLanguageEnrollment[]> = new Map();
  private levels: ProficiencyLevel[] = [...SEED_LEVELS, ...WAVE1_CATALOG.levels];
  private courses: Course[] = [...SEED_COURSES, ...WAVE1_CATALOG.courses].map((course) => {
    const level = this.levels.find((item) => item.id === course.levelId);
    return {
      ...course,
      frameworkId: course.frameworkId || level?.frameworkId,
      levelCode: course.levelCode || level?.levelCode,
    };
  });
  private units: CourseUnit[] = [
    ...SEED_UNITS,
    ...PHASE2_EXPANSION_UNITS,
    ...OPEN_VOCAB_EXPANSION_UNITS,
    ...WAVE1_CATALOG.units,
  ];
  private lessons: Lesson[] = [
    ...SEED_LESSONS,
    ...PHASE2_EXPANSION_LESSONS,
    ...OPEN_VOCAB_EXPANSION_LESSONS,
    ...WAVE1_CATALOG.lessons,
  ];
  private vocabularySourceDocuments: VocabularySourceDocument[] = [
    ...CENTRAL_SOURCE_DOCUMENTS,
    ...OPEN_VOCABULARY_SOURCE_DOCUMENTS,
  ];
  private vocabularyImportBatches: VocabularyImportBatch[] = [
    ...CENTRAL_IMPORT_BATCHES,
    ...OPEN_VOCABULARY_IMPORT_BATCHES,
  ];
  private vocabulary: VocabularyItem[] = (() => {
    const map = new Map<string, VocabularyItem>();
    for (const item of [
      ...ALL_CENTRAL_PUBLISHED_VOCABULARY,
      ...OPEN_VOCABULARY_PUBLISHED_ITEMS,
      ...SEED_VOCABULARY,
      ...WAVE1_CATALOG.vocabulary,
    ]) {
      const frameworkId = item.frameworkId || inferSeedFramework(item.languageCode, item.levelCode);
      map.set(item.id, { ...item, frameworkId });
    }
    return Array.from(map.values());
  })();
  private grammar: GrammarTopic[] = [...SEED_GRAMMAR, ...WAVE1_CATALOG.grammar].map((item) => ({
    ...item,
    frameworkId: item.frameworkId || inferSeedFramework(item.languageCode, item.levelCode),
  }));
  private questions: QuestionBankItem[] = [
    ...SEED_QUESTIONS,
    ...WAVE1_CATALOG.questions,
    ...PHASE3_EXPANSION_QUESTIONS,
  ].map((item) => ({
    ...item,
    frameworkId: item.frameworkId || inferSeedFramework(item.languageCode, item.levelCode),
  }));
  private examinations: Examination[] = [...SEED_EXAMINATIONS, ...PHASE3_EXPANSION_EXAMINATIONS];
  private attempts: Map<string, ExamAttempt> = new Map();
  private results: Map<string, ExamResult> = new Map();
  private srsReviews: Map<string, VocabularyReview> = new Map(); // key: `${userId}_${vocabId}`
  private srsHistory: Map<string, SrsHistoryEntry[]> = new Map(); // key: userId
  private vocabularyBookmarks: Map<string, VocabularyBookmarkRecord> = new Map(); // key: `${userId}_${vocabId}`
  private lessonProgress: Map<string, boolean> = new Map(); // key: `${userId}_${lessonId}`
  private lessonProgressDetails: Map<string, LessonProgressDetail> = new Map(); // key: `${userId}_${lessonId}`
  private streaks: Map<string, UserStreak> = new Map();
  private xpTransactions: XpTransaction[] = [];
  private writingSubmissions: WritingSubmission[] = [];
  private speakingSubmissions: SpeakingSubmission[] = [];
  private subscriptionOrders: Map<number, SubscriptionOrder> = new Map();
  private paymentTransactions: PaymentTransaction[] = [];
  private issueReports: ContentIssueReport[] = [];
  private accountDeletionRequests: Array<{
    id: string;
    userId: string | null;
    userEmail: string;
    reason: string;
    status: "pending" | "in_review" | "completed" | "cancelled";
    adminNote?: string;
    requestedAt: string;
    processedAt?: string;
    processedBy?: string;
    targetUserIdHash?: string;
    authUserDeleted: boolean;
    legalBasis: string;
    executionSummary?: Record<string, unknown>;
  }> = [];

  // AI Learning Research Engine State
  private contentSources: ContentSource[] = [...INITIAL_RESEARCH_SOURCES];
  private researchJobs: ResearchJob[] = [...INITIAL_RESEARCH_JOBS];
  private discoveredResources: DiscoveredResource[] = [...INITIAL_DISCOVERED_RESOURCES];
  private generatedContent: GeneratedLearningContent[] = [...INITIAL_GENERATED_CONTENT];
  private contentProvenanceList: ContentProvenance[] = [];
  private contentReviewsList: ContentReview[] = [];
  private researchJobLogsList: ResearchJobLog[] = [];
  private bookmarkedResourceMap: Map<string, Set<string>> = new Map();
  private researchSchedulesList: ResearchSchedule[] = [
    {
      id: "sched_001",
      name: "Quét nguồn học tiếng Đức CEFR A1-B2 hàng tuần",
      language: "de",
      cronExpression: "0 9 * * 1",
      frequency: "weekly",
      jobTemplate: {
        language: "de",
        framework: "cefr",
        targetLevel: "A1-B2",
        subject: "Allgemeines Deutsch",
        skill: "general",
        topic: "Essen, Wohnen, Arbeit & Grammatik",
        keywords: ["Goethe A1-B2", "DW Deutsch Lernen", "vhs-Lernportal"],
      },
      isEnabled: true,
      lastRunAt: "2026-10-25T09:00:00Z",
      nextRunAt: "2026-11-08T09:00:00Z",
    },
    {
      id: "sched_002",
      name: "Cập nhật đề cương & từ vựng HSK 3.0 & TOCFL định kỳ",
      language: "zh",
      cronExpression: "0 10 * * 3",
      frequency: "weekly",
      jobTemplate: {
        language: "zh",
        framework: "hsk_3_0",
        targetLevel: "HSK 1-3",
        subject: "Hán ngữ cơ bản",
        skill: "vocabulary",
        topic: "Core Vocabulary & Pinyin",
        keywords: ["chinesetest syllabus", "TOCFL Band A", "CLEC HSK3.0"],
      },
      isEnabled: true,
      lastRunAt: "2026-10-27T10:00:00Z",
      nextRunAt: "2026-11-10T10:00:00Z",
    },
  ];
  private aiUsageMetricsList: AiUsageMetric[] = [
    {
      id: "usage_today",
      date: new Date().toISOString().split("T")[0],
      searchQueriesCount: 32,
      aiCallsCount: 48,
      tokensConsumed: 78500,
      contentGeneratedCount: 8,
      estimatedCostUsd: 0.156,
      providerBreakdown: {
        gemini: { calls: 38, tokens: 62000, cost: 0.098 },
        tavily: { calls: 24, tokens: 0, cost: 0.024 },
        deterministic: { calls: 10, tokens: 16500, cost: 0.0 },
      },
    },
  ];

  // AI Curriculum Intelligence & Gap Analysis Engine State
  private curriculumRequirements: CurriculumRequirement[] = [...OFFICIAL_CURRICULUM_REQUIREMENTS];
  private curriculumObjectives: CurriculumObjective[] = [...INITIAL_CURRICULUM_OBJECTIVES];
  private curriculumCoverageMap: Map<string, CurriculumCoverage> = new Map();
  private curriculumGapsMap: Map<string, CurriculumGap> = new Map();
  private curriculumRecommendationsMap: Map<string, CurriculumRecommendation> = new Map();
  private curriculumContentPlansMap: Map<string, CurriculumContentPlan> = new Map();
  private curriculumGapHistoryList: CurriculumGapHistory[] = [];
  private curriculumAnalysisRunsList: CurriculumAnalysisRun[] = [];
  private curriculumSettings: CurriculumIntelligenceSettings = { ...DEFAULT_CURRICULUM_SETTINGS };

  constructor() {
    this.seedCurriculumIntelligence();
  }

  // User & Profile
  async getProfile(userId: string): Promise<Profile | null> {
    return this.profiles.get(userId) || null;
  }

  async getProfileByEmail(email: string): Promise<Profile | null> {
    for (const p of this.profiles.values()) {
      if (p.email.toLowerCase() === email.toLowerCase()) return p;
    }
    return null;
  }

  async createProfile(profile: Profile): Promise<Profile> {
    this.profiles.set(profile.id, profile);
    return profile;
  }

  async createUser(profile: Profile): Promise<Profile> {
    return this.createProfile(profile);
  }

  async getAllUsers(): Promise<Profile[]> {
    return Array.from(this.profiles.values());
  }

  async updateUserRoles(userId: string, roles: UserRole[]): Promise<void> {
    const p = this.profiles.get(userId);
    if (p) {
      p.roles = roles;
      this.profiles.set(userId, p);
    }
  }

  async upgradeUserSubscription(
    userId: string,
    tier: SubscriptionTier = "pro",
    billingCycle: BillingCycle = "monthly"
  ): Promise<Profile> {
    let p = this.profiles.get(userId);
    if (!p) {
      p = {
        id: userId,
        email: `${userId}@chmany.edu.vn`,
        fullName: "Học Viên",
        preferredLocale: "vi-VN",
        preferredChineseScript: "simplified",
        timezone: "Asia/Ho_Chi_Minh",
        roles: ["student"],
        createdAt: new Date().toISOString(),
      };
    }

    const expiresAt =
      billingCycle === "lifetime"
        ? undefined
        : new Date(
            Date.now() + (billingCycle === "yearly" ? 365 : 30) * 24 * 60 * 60 * 1000
          ).toISOString();

    const updated: Profile = {
      ...p,
      isPremium: true,
      subscriptionTier: tier,
      subscriptionExpiresAt: expiresAt,
      billingCycle,
    };

    this.profiles.set(userId, updated);
    return updated;
  }

  // Commercial Payment & Subscription Orders
  async saveSubscriptionOrder(order: SubscriptionOrder): Promise<SubscriptionOrder> {
    this.subscriptionOrders.set(order.orderCode, { ...order });
    return { ...order };
  }

  async getSubscriptionOrderByCode(orderCode: number): Promise<SubscriptionOrder | null> {
    const o = this.subscriptionOrders.get(orderCode);
    return o ? { ...o } : null;
  }

  async getSubscriptionOrderById(orderId: string): Promise<SubscriptionOrder | null> {
    for (const o of this.subscriptionOrders.values()) {
      if (o.id === orderId) return { ...o };
    }
    return null;
  }

  async updateSubscriptionOrderStatus(
    orderCode: number,
    status: OrderStatus,
    metadata?: Record<string, any>
  ): Promise<SubscriptionOrder | null> {
    const existing = this.subscriptionOrders.get(orderCode);
    if (!existing) return null;

    const updated: SubscriptionOrder = {
      ...existing,
      status,
      completedAt: status === "completed" ? new Date().toISOString() : existing.completedAt,
      updatedAt: new Date().toISOString(),
      metadata: metadata ? { ...existing.metadata, ...metadata } : existing.metadata,
    };
    this.subscriptionOrders.set(orderCode, updated);
    return { ...updated };
  }

  async savePaymentTransaction(tx: PaymentTransaction): Promise<PaymentTransaction> {
    const existing = this.paymentTransactions.find((item) => item.orderId === tx.orderId);
    if (existing) {
      return { ...existing };
    }
    this.paymentTransactions.push({ ...tx });
    return { ...tx };
  }

  async listPaymentTransactions(): Promise<PaymentTransaction[]> {
    return [...this.paymentTransactions];
  }

  async listSubscriptionOrders(userId?: string): Promise<SubscriptionOrder[]> {
    const all = Array.from(this.subscriptionOrders.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (userId) {
      return all.filter((o) => o.userId === userId);
    }
    return all;
  }

  // Learner Error Reporting & Support CMS
  async saveIssueReport(report: ContentIssueReport): Promise<ContentIssueReport> {
    this.issueReports.unshift({ ...report });
    return { ...report };
  }

  async listIssueReports(filter?: {
    status?: IssueStatus;
    language?: LanguageCode;
  }): Promise<ContentIssueReport[]> {
    let result = [...this.issueReports];
    if (filter?.status) {
      result = result.filter((r) => r.status === filter.status);
    }
    if (filter?.language) {
      result = result.filter((r) => r.language === filter.language);
    }
    return result.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getIssueReportById(id: string): Promise<ContentIssueReport | null> {
    const found = this.issueReports.find((r) => r.id === id);
    return found ? { ...found } : null;
  }

  async updateIssueReportStatus(
    id: string,
    status: IssueStatus,
    adminNote?: string
  ): Promise<ContentIssueReport | null> {
    const index = this.issueReports.findIndex((r) => r.id === id);
    if (index === -1) return null;

    const existing = this.issueReports[index];
    const updated: ContentIssueReport = {
      ...existing,
      status,
      adminNote: adminNote !== undefined ? adminNote : existing.adminNote,
      updatedAt: new Date().toISOString(),
      resolvedAt: status === "resolved" ? new Date().toISOString() : existing.resolvedAt,
    };

    this.issueReports[index] = updated;
    return { ...updated };
  }

  // Enrollments
  async getEnrollments(userId: string): Promise<UserLanguageEnrollment[]> {
    return this.enrollments.get(userId) || [];
  }

  async setEnrollment(enrollment: UserLanguageEnrollment): Promise<void> {
    const list = this.enrollments.get(enrollment.userId) || [];
    const filtered = list.filter((e) => e.languageCode !== enrollment.languageCode);
    filtered.push(enrollment);
    this.enrollments.set(enrollment.userId, filtered);
  }

  // Levels & Frameworks
  async getLevels(frameworkId?: string): Promise<ProficiencyLevel[]> {
    if (!frameworkId) return this.levels;
    return this.levels.filter((l) => l.frameworkId === frameworkId);
  }

  // Courses, Units & Lessons
  async getCourses(language?: LanguageCode, levelId?: string, frameworkId?: string): Promise<Course[]> {
    return this.courses.filter((c) => {
      if (language && c.languageCode !== language) return false;
      if (levelId && c.levelId !== levelId) return false;
      if (frameworkId && c.frameworkId !== frameworkId) return false;
      return true;
    });
  }


  async getCourseById(courseId: string): Promise<{ course: Course; units: CourseUnit[] } | null> {
    const course = this.courses.find((c) => c.id === courseId);
    if (!course) return null;

    const courseUnits = this.units
      .filter((u) => u.courseId === courseId)
      .map((u) => {
        const unitLessons = this.lessons.filter((l) => l.unitId === u.id);
        return { ...u, lessons: unitLessons };
      });

    return { course, units: courseUnits };
  }

  async getLessonById(lessonId: string): Promise<Lesson | null> {
    const lesson = this.lessons.find((l) => l.id === lessonId);
    if (!lesson) return null;

    const unit = this.units.find((item) => item.id === lesson.unitId);
    const course = unit && this.courses.find((item) => item.id === unit.courseId);
    return course ? { ...lesson, languageCode: course.languageCode } : lesson;
  }

  async createCourse(course: Course): Promise<Course> {
    this.courses.push(course);
    return course;
  }

  async updateCourse(courseId: string, updates: Partial<Course>): Promise<Course | null> {
    const idx = this.courses.findIndex((c) => c.id === courseId);
    if (idx === -1) return null;
    this.courses[idx] = { ...this.courses[idx], ...updates };
    return this.courses[idx];
  }

  async deleteCourse(courseId: string): Promise<boolean> {
    const initialLen = this.courses.length;
    this.courses = this.courses.filter((c) => c.id !== courseId);
    return this.courses.length < initialLen;
  }

  async createLesson(lesson: Lesson): Promise<Lesson> {
    this.lessons.push(lesson);
    const unit = this.units.find((u) => u.id === lesson.unitId);
    if (unit) {
      const course = this.courses.find((c) => c.id === unit.courseId);
      if (course) {
        course.totalLessons = (course.totalLessons || 0) + 1;
      }
    }
    return lesson;
  }

  async updateLesson(lessonId: string, updates: Partial<Lesson>): Promise<Lesson | null> {
    const idx = this.lessons.findIndex((l) => l.id === lessonId);
    if (idx === -1) return null;
    this.lessons[idx] = { ...this.lessons[idx], ...updates };
    return this.lessons[idx];
  }

  async deleteLesson(lessonId: string): Promise<boolean> {
    const initialLen = this.lessons.length;
    const lesson = this.lessons.find((l) => l.id === lessonId);
    if (lesson) {
      const unit = this.units.find((u) => u.id === lesson.unitId);
      if (unit) {
        const course = this.courses.find((c) => c.id === unit.courseId);
        if (course && (course.totalLessons || 0) > 0) {
          course.totalLessons = (course.totalLessons || 1) - 1;
        }
      }
    }
    this.lessons = this.lessons.filter((l) => l.id !== lessonId);
    return this.lessons.length < initialLen;
  }

  async reorderLessons(unitId: string, lessonIdsInOrder: string[]): Promise<boolean> {
    lessonIdsInOrder.forEach((id, index) => {
      const lesson = this.lessons.find((l) => l.id === id && l.unitId === unitId);
      if (lesson) {
        lesson.orderIndex = index + 1;
      }
    });
    return true;
  }

  async createUnit(unit: CourseUnit): Promise<CourseUnit> {
    this.units.push(unit);
    return unit;
  }

  async updateUnit(unitId: string, updates: Partial<CourseUnit>): Promise<CourseUnit | null> {
    const idx = this.units.findIndex((u) => u.id === unitId);
    if (idx === -1) return null;
    this.units[idx] = { ...this.units[idx], ...updates };
    return this.units[idx];
  }

  async deleteUnit(unitId: string): Promise<boolean> {
    const initialLen = this.units.length;
    this.units = this.units.filter((u) => u.id !== unitId);
    this.lessons = this.lessons.filter((l) => l.unitId !== unitId);
    return this.units.length < initialLen;
  }

  async reorderUnits(courseId: string, unitIdsInOrder: string[]): Promise<boolean> {
    unitIdsInOrder.forEach((id, index) => {
      const unit = this.units.find((u) => u.id === id && u.courseId === courseId);
      if (unit) {
        unit.orderIndex = index + 1;
      }
    });
    return true;
  }

  async updateContentEditorialStatus(
    entityType: "course" | "unit" | "lesson" | "vocabulary" | "grammar" | "question" | "exam",
    entityId: string,
    targetStatus: ContentEditorialStatus,
    reviewerRole?: UserRole
  ): Promise<{ success: boolean; messageVi: string }> {
    const authorizedRoles: UserRole[] = ["content_editor", "admin", "super_admin"];
    if (!reviewerRole || !authorizedRoles.includes(reviewerRole)) {
      throw new Error("Chỉ người có thẩm quyền (content_editor, admin, super_admin) mới được duyệt và xuất bản học liệu.");
    }

    if (entityType === "course") {
      const course = this.courses.find((c) => c.id === entityId);
      if (!course) throw new Error("Không tìm thấy khóa học");
      if (targetStatus === "published" && course.editorialStatus !== "approved" && course.editorialStatus !== "published") {
        throw new Error("Khóa học phải được duyệt (approved) trước khi xuất bản.");
      }
      course.editorialStatus = targetStatus;
      course.isPublished = targetStatus === "published";
    } else if (entityType === "lesson") {
      const lesson = this.lessons.find((l) => l.id === entityId);
      if (!lesson) throw new Error("Không tìm thấy bài học");
      if (targetStatus === "published" && lesson.editorialStatus !== "approved" && lesson.editorialStatus !== "published") {
        throw new Error("Bài học phải được duyệt (approved) trước khi xuất bản.");
      }
      lesson.editorialStatus = targetStatus;
      lesson.isPublished = targetStatus === "published";
    } else if (entityType === "vocabulary") {
      const vocab = this.vocabulary.find((v) => v.id === entityId);
      if (!vocab) throw new Error("Không tìm thấy từ vựng");
      vocab.editorialStatus = targetStatus;
    } else if (entityType === "grammar") {
      const gram = this.grammar.find((g) => g.id === entityId);
      if (!gram) throw new Error("Không tìm thấy chủ điểm ngữ pháp");
      gram.editorialStatus = targetStatus;
    } else if (entityType === "question") {
      const q = this.questions.find((item) => item.id === entityId);
      if (!q) throw new Error("Không tìm thấy câu hỏi");
      q.editorialStatus = targetStatus;
      q.isPublished = targetStatus === "published";
    } else if (entityType === "exam") {
      const exam = this.examinations.find((item) => item.id === entityId);
      if (!exam) throw new Error("Không tìm thấy đề thi");
      exam.editorialStatus = targetStatus;
      exam.isPublished = targetStatus === "published";
    }

    return { success: true, messageVi: `Đã cập nhật trạng thái biên tập thành '${targetStatus}'.` };
  }

  async getContentInventoryStats() {
    const totalCourses = this.courses.length;
    const totalModules = this.units.length;
    const totalLessons = this.lessons.length;
    const totalVocabulary = this.vocabulary.length;
    const totalGrammar = this.grammar.length;

    // Readings: lessons with reading block or reading content
    const totalReadings = this.lessons.filter((l) =>
      l.blocks?.some((b) => b.blockType === "rich_text" && (b.content?.title?.toLowerCase().includes("đọc") || b.content?.body?.length > 100))
    ).length;

    // Listening: lessons with dialogue or audio blocks
    const totalListening = this.lessons.filter((l) =>
      l.blocks?.some((b) => b.blockType === "dialogue" || b.blockType === "audio")
    ).length;

    // Exercises: questions bank items + embedded exercises
    const totalExercises = this.questions.length;

    const pendingReview = [
      ...this.courses.filter((c) => c.editorialStatus === "pending_review" || c.editorialStatus === "needs_human_review" || c.editorialStatus === "draft"),
      ...this.lessons.filter((l) => l.editorialStatus === "pending_review" || l.editorialStatus === "needs_human_review" || l.editorialStatus === "draft"),
      ...this.vocabulary.filter((v) => v.editorialStatus === "pending_review" || v.editorialStatus === "needs_human_review" || v.editorialStatus === "draft"),
      ...this.grammar.filter((g) => g.editorialStatus === "pending_review" || g.editorialStatus === "needs_human_review" || g.editorialStatus === "draft"),
      ...this.questions.filter((q) => q.editorialStatus === "pending_review" || q.editorialStatus === "needs_human_review" || q.editorialStatus === "draft"),
    ].length;

    const publishedContent = [
      ...this.courses.filter((c) => c.isPublished),
      ...this.lessons.filter((l) => l.isPublished),
      ...this.questions.filter((q) => q.isPublished),
    ].length;

    const licenseReviewRequired = [
      ...this.vocabulary.filter((v) => v.rightsStatus?.includes("review_required") || v.rightsStatus?.includes("syllabus_mapping")),
      ...this.courses.filter((c) => c.rightsStatus?.includes("review_required")),
    ].length;

    return {
      totalCourses,
      totalModules,
      totalLessons,
      totalVocabulary,
      totalGrammar,
      totalReadings,
      totalListening,
      totalExercises,
      pendingReview,
      publishedContent,
      licenseReviewRequired,
    };
  }

  public getAllLessons(): Lesson[] {
    return this.lessons;
  }

  public getAllQuestions(): QuestionBankItem[] {
    return this.questions;
  }

  public getAllUnits(): CourseUnit[] {
    return this.units;
  }

  // Vocabulary
  async getVocabulary(filter?: {
    language?: LanguageCode;
    levelCode?: string;
    frameworkId?: string;
    topic?: string;
    topicId?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<VocabularyItem[]> {
    const normFilterFramework =
      filter?.frameworkId === "hsk_3"
        ? "hsk_3_0"
        : filter?.frameworkId === "hsk"
          ? "hsk_legacy"
          : filter?.frameworkId;

    let result = this.vocabulary.filter((item) => {
      if (filter?.language && item.languageCode !== filter.language) return false;
      if (filter?.levelCode && item.levelCode !== filter.levelCode) return false;
      if (normFilterFramework) {
        const normItemFramework =
          item.frameworkId === "hsk_3"
            ? "hsk_3_0"
            : item.frameworkId === "hsk"
              ? "hsk_legacy"
              : item.frameworkId;
        if (normItemFramework !== normFilterFramework) return false;
      }
      if (filter?.topic && item.topic !== filter.topic) return false;
      if (filter?.topicId && item.topicId !== filter.topicId) return false;
      if (filter?.search) {
        const q = filter.search.toLowerCase().trim();
        const matchesWord = item.word.toLowerCase().includes(q);
        const matchesLemma = item.lemma?.toLowerCase().includes(q) || false;
        const matchesVi = item.translationVi.toLowerCase().includes(q);
        const matchesPinyin = item.zhPinyin?.toLowerCase().includes(q) || false;
        const matchesTrad = item.zhTraditional?.includes(q) || false;
        if (!matchesWord && !matchesLemma && !matchesVi && !matchesPinyin && !matchesTrad) return false;
      }
      return true;
    });

    if (filter?.offset && filter.offset > 0) {
      result = result.slice(filter.offset);
    }
    if (filter?.limit && filter.limit > 0) {
      result = result.slice(0, filter.limit);
    }
    return result;
  }

  async getVocabularyTopics(language?: LanguageCode): Promise<{ id: string; name: string; count: number }[]> {
    const counts = new Map<string, { id: string; name: string; count: number }>();
    for (const item of this.vocabulary) {
      if (language && item.languageCode !== language) continue;
      if (!item.topic) continue;
      const key = item.topicId || item.topic;
      const existing = counts.get(key) || { id: item.topicId || item.topic, name: item.topic, count: 0 };
      existing.count += 1;
      counts.set(key, existing);
    }
    return Array.from(counts.values()).sort((a, b) => {
      const numA = parseInt(a.id, 10);
      const numB = parseInt(b.id, 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.name.localeCompare(b.name);
    });
  }

  async getVocabularySourceDocuments(): Promise<VocabularySourceDocument[]> {
    return this.vocabularySourceDocuments;
  }

  async getVocabularyImportBatches(): Promise<VocabularyImportBatch[]> {
    return this.vocabularyImportBatches;
  }

  getVocabularyAuditSummary(): typeof CENTRAL_VOCABULARY_AUDIT_SUMMARY {
    return CENTRAL_VOCABULARY_AUDIT_SUMMARY;
  }


  async addVocabularyItem(item: VocabularyItem): Promise<VocabularyItem> {
    this.vocabulary.push(item);
    return item;
  }

  async updateVocabularyItem(id: string, updates: Partial<VocabularyItem>): Promise<VocabularyItem | null> {
    const idx = this.vocabulary.findIndex((v) => v.id === id);
    if (idx === -1) return null;
    this.vocabulary[idx] = { ...this.vocabulary[idx], ...updates };
    return this.vocabulary[idx];
  }

  async deleteVocabularyItem(id: string): Promise<boolean> {
    const initialLen = this.vocabulary.length;
    this.vocabulary = this.vocabulary.filter((v) => v.id !== id);
    return this.vocabulary.length < initialLen;
  }

  // Spaced Repetition (SM-2)
  async getSrsQueue(userId: string, language: LanguageCode, frameworkId?: string, levelCode?: string): Promise<VocabularyReview[]> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getSrsQueue(language, frameworkId, levelCode);
      }
      return this.getServerAdapter().getSrsQueue(userId, language, frameworkId, levelCode);
    }

    const now = new Date();
    const reviews: VocabularyReview[] = [];

    // Check existing reviews
    for (const rev of this.srsReviews.values()) {
      if (
        rev.userId === userId &&
        rev.vocabulary?.languageCode === language &&
        (!frameworkId || rev.vocabulary.frameworkId === frameworkId) &&
        (!levelCode || rev.vocabulary.levelCode === levelCode)
      ) {
        if (new Date(rev.nextReviewAt) <= now) {
          reviews.push(rev);
        }
      }
    }

    // If queue has few items, add some unreviewed words for practice
    if (reviews.length < 5) {
      const langVocab = this.vocabulary.filter((v) =>
        v.languageCode === language &&
        (!frameworkId || v.frameworkId === frameworkId) &&
        (!levelCode || v.levelCode === levelCode)
      );
      for (const v of langVocab) {
        if (!this.srsReviews.has(`${userId}_${v.id}`)) {
          const newRev: VocabularyReview = {
            id: `rev_new_${v.id}`,
            userId,
            vocabularyId: v.id,
            repetitionCount: 0,
            intervalDays: 0,
            easeFactor: 2.5,
            nextReviewAt: now.toISOString(),
            status: "new",
            vocabulary: v,
          };
          reviews.push(newRev);
          if (reviews.length >= 8) break;
        }
      }
    }

    return reviews;
  }

  async recordSrsReview(
    userId: string,
    vocabularyId: string,
    rating: ReviewRating,
    options?: { idempotencyKey?: string }
  ): Promise<VocabularyReview> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.recordSrsReview(
          vocabularyId,
          rating,
          options?.idempotencyKey
        );
      }
      return this.getServerAdapter().recordSrsReview(userId, vocabularyId, rating, options);
    }

    const key = `${userId}_${vocabularyId}`;
    const existing = this.srsReviews.get(key) || {
      id: `rev_${Date.now()}`,
      userId,
      vocabularyId,
      repetitionCount: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: new Date().toISOString(),
      status: "new" as const,
      vocabulary: this.vocabulary.find((v) => v.id === vocabularyId),
    };

    const sm2Result = calculateSM2(
      {
        repetitionCount: existing.repetitionCount,
        intervalDays: existing.intervalDays,
        easeFactor: existing.easeFactor,
      },
      rating
    );

    const nowIso = new Date().toISOString();
    const updated: VocabularyReview = {
      ...existing,
      repetitionCount: sm2Result.repetitionCount,
      intervalDays: sm2Result.intervalDays,
      easeFactor: sm2Result.easeFactor,
      nextReviewAt: sm2Result.nextReviewAt.toISOString(),
      lastReviewedAt: nowIso,
      status: sm2Result.status,
    };

    this.srsReviews.set(key, updated);
    const list = this.srsHistory.get(userId) ?? [];
    list.unshift({
      id: `hist_${Date.now()}`,
      vocabularyId,
      vocabularySlug: vocabularyId,
      languageCode: existing.vocabulary?.languageCode ?? null,
      rating: rating === "again" ? 1 : rating === "hard" ? 2 : rating === "good" ? 4 : 5,
      previousStatus: existing.status,
      newStatus: sm2Result.status,
      previousIntervalDays: existing.intervalDays,
      newIntervalDays: sm2Result.intervalDays,
      previousEaseFactor: existing.easeFactor,
      newEaseFactor: sm2Result.easeFactor,
      idempotencyKey: options?.idempotencyKey ?? null,
      reviewedAt: nowIso,
    });
    this.srsHistory.set(userId, list);
    await this.awardXp(userId, 5, "Học từ vựng thông minh SRS");

    return updated;
  }

  // Grammar
  async getGrammarTopics(language?: LanguageCode, levelCode?: string, frameworkId?: string): Promise<GrammarTopic[]> {
    return this.grammar.filter((g) => {
      if (language && g.languageCode !== language) return false;
      if (levelCode && g.levelCode !== levelCode) return false;
      if (frameworkId && g.frameworkId !== frameworkId) return false;
      return true;
    });
  }


  async getGrammarTopicById(topicId: string): Promise<GrammarTopic | null> {
    return this.grammar.find((g) => g.id === topicId) || null;
  }

  async addGrammarTopic(topic: GrammarTopic): Promise<GrammarTopic> {
    this.grammar.push(topic);
    return topic;
  }

  async updateGrammarTopic(id: string, updates: Partial<GrammarTopic>): Promise<GrammarTopic | null> {
    const idx = this.grammar.findIndex((g) => g.id === id);
    if (idx === -1) return null;
    this.grammar[idx] = { ...this.grammar[idx], ...updates };
    return this.grammar[idx];
  }

  async deleteGrammarTopic(id: string): Promise<boolean> {
    const initialLen = this.grammar.length;
    this.grammar = this.grammar.filter((g) => g.id !== id);
    return this.grammar.length < initialLen;
  }

  // Questions
  async getQuestions(filter?: {
    language?: LanguageCode;
    skill?: string;
    level?: string;
    frameworkId?: string;
  }): Promise<QuestionBankItem[]> {
    return this.questions.filter((q) => {
      if (filter?.language && q.languageCode !== filter.language) return false;
      if (filter?.skill && q.skill !== filter.skill) return false;
      if (filter?.level && q.levelCode !== filter.level) return false;
      if (filter?.frameworkId && q.frameworkId !== filter.frameworkId) return false;
      return true;
    });
  }


  async addQuestion(question: QuestionBankItem): Promise<QuestionBankItem> {
    this.questions.push(question);
    return question;
  }

  async updateQuestion(id: string, updates: Partial<QuestionBankItem>): Promise<QuestionBankItem | null> {
    const idx = this.questions.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    this.questions[idx] = { ...this.questions[idx], ...updates };
    return this.questions[idx];
  }

  async deleteQuestion(id: string): Promise<boolean> {
    const initialLen = this.questions.length;
    this.questions = this.questions.filter((q) => q.id !== id);
    return this.questions.length < initialLen;
  }

  // Examinations
  async getExaminations(
    language?: LanguageCode,
    framework?: string,
    levelCode?: string
  ): Promise<Examination[]> {
    const requestedFramework = framework?.trim().toLocaleLowerCase("en-US");
    const normalizedFramework = requestedFramework === "hsk" ? "hsk_legacy" : requestedFramework;
    const normalizedLevel = levelCode?.trim().normalize("NFKC").toLocaleLowerCase("en-US");
    return this.examinations.filter((e) => {
      if (language && e.languageCode !== language) return false;
      if (normalizedFramework !== undefined && e.examFramework.toLocaleLowerCase("en-US") !== normalizedFramework) return false;
      if (normalizedLevel !== undefined && e.levelCode.trim().normalize("NFKC").toLocaleLowerCase("en-US") !== normalizedLevel) return false;
      return true;
    });
  }

  async getPublishedExaminations(
    language?: LanguageCode,
    framework?: string,
    levelCode?: string
  ): Promise<Examination[]> {
    return (await this.getExaminations(language, framework, levelCode)).filter((exam) => exam.isPublished);
  }

  async getPublishedExaminationById(id: string, sanitizeAnswers = true): Promise<Examination | null> {
    const exam = await this.getExaminationById(id, sanitizeAnswers);
    return exam?.isPublished ? exam : null;
  }


  async getExaminationById(id: string, sanitizeAnswers = true): Promise<Examination | null> {
    const exam = this.examinations.find((e) => e.id === id);
    if (!exam) return null;

    if (!sanitizeAnswers) return exam;

    // Sanitize correct answers for student security: never expose solutions before review!
    const sanitized: Examination = {
      ...exam,
      sections: exam.sections?.map((sec) => ({
        ...sec,
        questions: sec.questions?.map((q) => {
          // Return copy with correct answers and explanations strictly removed
          return {
            ...q,
            correctAnswer: undefined,
            explanationVi: undefined,
          };
        }),
      })),
    };

    return sanitized;
  }

  async createExamination(exam: Examination): Promise<Examination> {
    this.examinations.push(exam);
    return exam;
  }

  async updateExamination(id: string, updates: Partial<Examination>): Promise<Examination | null> {
    const idx = this.examinations.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    this.examinations[idx] = { ...this.examinations[idx], ...updates };
    return this.examinations[idx];
  }

  async deleteExamination(id: string): Promise<boolean> {
    const initialLen = this.examinations.length;
    this.examinations = this.examinations.filter((e) => e.id !== id);
    return this.examinations.length < initialLen;
  }

  public getCatalogVocabularySnapshot(): VocabularyItem[] {
    return this.vocabulary;
  }

  public getCatalogExaminationsSnapshot(): Examination[] {
    return this.examinations;
  }

  public getCmsCatalogSnapshot() {
    const unitCourseMap = new Map<string, Course>();
    for (const unit of this.units) {
      const course = this.courses.find((c) => c.id === unit.courseId);
      if (course) unitCourseMap.set(unit.id, course);
    }

    const enrichedLessons = this.lessons.map((lesson) => {
      if (lesson.languageCode) return lesson;
      const course = unitCourseMap.get(lesson.unitId);
      return course ? { ...lesson, languageCode: course.languageCode } : lesson;
    });

    return {
      courses: this.courses,
      units: this.units,
      lessons: enrichedLessons,
      vocabulary: this.vocabulary,
      grammar: this.grammar,
      questions: this.questions,
      exams: this.examinations,
    };
  }

  private getServerAdapter(): SupabaseLearningAdapter {
    if (!registeredServerAdapterFactory) {
      throw new PersistenceUnavailableError(
        "Server SupabaseLearningAdapter chưa được đăng ký cho phiên làm việc này."
      );
    }
    return registeredServerAdapterFactory();
  }

  // Exam Attempt Lifecycle & Grading
  async createExamAttempt(userId: string, examId: string): Promise<ExamAttempt> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        const { attempt } = await browserLearningClient.getOrResumeExamAttempt(examId);
        return attempt;
      }
      return this.getServerAdapter().createExamAttempt(userId, examId);
    }

    const exam = this.examinations.find((e) => e.id === examId);
    if (!exam) throw new Error("Examination not found");

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + exam.durationMinutes * 60 * 1000);

    const attempt: ExamAttempt = {
      id: `attempt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      examinationId: examId,
      status: "in_progress",
      startedAt: startedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      answers: {},
    };

    this.attempts.set(attempt.id, attempt);

    return attempt;
  }

  /**
   * Resumes an existing active in-progress attempt for a user, or starts a fresh one if expired/none.
   * Ensures attempts are recovered across page refreshes and network fluctuation.
   */
  async getOrResumeExamAttempt(
    userId: string,
    examId: string
  ): Promise<{ attempt: ExamAttempt; isResumed: boolean; remainingSeconds: number }> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getOrResumeExamAttempt(examId);
      }
      return this.getServerAdapter().getOrResumeExamAttempt(userId, examId);
    }

    const exam = this.examinations.find((e) => e.id === examId);
    if (!exam) throw new Error("Examination not found");

    const now = Date.now();

    // Check for an active in-progress attempt
    for (const a of this.attempts.values()) {
      if (a.userId === userId && a.examinationId === examId && a.status === "in_progress") {
        const expiresTime = new Date(a.expiresAt).getTime();
        if (now < expiresTime) {
          const remainingSeconds = Math.max(0, Math.floor((expiresTime - now) / 1000));
          return { attempt: a, isResumed: true, remainingSeconds };
        } else {
          // Mark as expired if deadline passed
          a.status = "expired";
          this.attempts.set(a.id, a);
        }
      }
    }

    // Start fresh attempt
    const newAttempt = await this.createExamAttempt(userId, examId);
    return {
      attempt: newAttempt,
      isResumed: false,
      remainingSeconds: exam.durationMinutes * 60,
    };
  }

  async getExamAttemptById(attemptId: string): Promise<ExamAttempt | null> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getExamAttemptById(attemptId);
      }
      return this.getServerAdapter().getExamAttemptById(null, attemptId);
    }
    return this.attempts.get(attemptId) || null;
  }

  async getExamAttemptsByUserId(userId: string): Promise<ExamAttempt[]> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getExamAttemptsByUser();
      }
      return this.getServerAdapter().getExamAttemptsByUserId(userId);
    }
    return Array.from(this.attempts.values()).filter((a) => a.userId === userId);
  }

  async saveExamAnswers(
    attemptId: string,
    answers: Record<string, { studentAnswer: any; isFlagged: boolean }>
  ): Promise<ExamAttempt> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.saveExamAnswers(attemptId, answers);
      }
      return this.getServerAdapter().saveExamAnswers(null, attemptId, answers);
    }

    const attempt = this.attempts.get(attemptId);
    if (!attempt) throw new Error("Attempt not found");

    // Enforce active status
    if (attempt.status !== "in_progress") {
      throw new Error(`Cannot save answers. Attempt is not in progress (Current status: ${attempt.status})`);
    }

    // Server-side timing expiration check (with 60-second grace period for network latency)
    const now = Date.now();
    const expiresTime = new Date(attempt.expiresAt).getTime();
    const GRACE_PERIOD_MS = 60000;

    if (now > expiresTime + GRACE_PERIOD_MS) {
      attempt.status = "expired";
      this.attempts.set(attemptId, attempt);
      throw new Error("Examination attempt has expired. Answers can no longer be accepted.");
    }

    // Merge answers
    attempt.answers = {
      ...(attempt.answers || {}),
      ...answers,
    };
    this.attempts.set(attemptId, attempt);
    return attempt;
  }

  async submitExamAttempt(
    attemptId: string,
    finalAnswers?: Record<string, { studentAnswer: any; isFlagged: boolean }>
  ): Promise<{ result: ExamResult; attempt: ExamAttempt }> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.submitExamAttempt(attemptId, finalAnswers);
      }
      return this.getServerAdapter().submitExamAttempt(null, attemptId, finalAnswers);
    }

    const attempt = this.attempts.get(attemptId);
    if (!attempt) throw new Error("Attempt not found");

    // 1. Prevent duplicate submissions
    if (attempt.status === "graded" || attempt.status === "submitted") {
      const existingResult = this.results.get(attemptId);
      if (existingResult) {
        return { result: existingResult, attempt };
      }
      throw new Error("Attempt has already been submitted and graded (Duplicate submission blocked)");
    }

    if (attempt.status !== "in_progress") {
      throw new Error(`Attempt cannot be submitted because status is ${attempt.status}`);
    }

    // 2. Server-side timing expiration check (with 60s grace period)
    const now = Date.now();
    const expiresTime = new Date(attempt.expiresAt).getTime();
    const GRACE_PERIOD_MS = 60000;

    if (now > expiresTime + GRACE_PERIOD_MS) {
      attempt.status = "expired";
      this.attempts.set(attemptId, attempt);
      throw new Error("Examination attempt has expired. The submission deadline has passed.");
    }

    if (finalAnswers) {
      attempt.answers = {
        ...(attempt.answers || {}),
        ...finalAnswers,
      };
    }

    const exam = this.examinations.find((e) => e.id === attempt.examinationId);
    if (!exam) throw new Error("Associated exam not found");

    // 3. Execute server-side deterministic scoring
    const { result } = gradeExaminationAttempt(exam, attempt.answers || {}, attemptId, attempt.userId);

    // 4. Update status and persist results
    attempt.status = "graded";
    attempt.submittedAt = new Date().toISOString();
    this.attempts.set(attemptId, attempt);
    this.results.set(attemptId, result);

    // Award XP based on exam completion (awarded exactly once)
    await this.awardXp(attempt.userId, result.isPassed ? 100 : 40, `Hoàn thành bài thi ${exam.title}`);

    return { result, attempt };
  }

  async getExamResultByAttemptId(attemptId: string): Promise<ExamResult | null> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getExamResultByAttemptId(attemptId);
      }
      return this.getServerAdapter().getExamResultByAttemptId(null, attemptId);
    }
    return this.results.get(attemptId) || null;
  }

  async getExamResultsByUserId(userId: string): Promise<ExamResult[]> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getExamResultsByUser();
      }
      return this.getServerAdapter().getExamResultsByUserId(userId);
    }

    const list: ExamResult[] = [];
    for (const r of this.results.values()) {
      if (r.userId === userId) list.push(r);
    }
    return list.sort((a, b) => new Date(b.gradedAt).getTime() - new Date(a.gradedAt).getTime());
  }

  // Progress, Streaks & Gamification
  async saveLessonProgress(userId: string, lessonId: string, isCompleted: boolean): Promise<void> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        await browserLearningClient.saveLessonProgress(lessonId, {
          isCompleted,
          completionPercent: isCompleted ? 100 : undefined,
        });
        return;
      }
      await this.getServerAdapter().saveLessonProgress(userId, lessonId, isCompleted);
      return;
    }

    const key = `${userId}_${lessonId}`;
    const wasCompleted = this.lessonProgress.get(key) || false;
    this.lessonProgress.set(key, isCompleted);
    if (isCompleted && !wasCompleted) {
      await this.awardXp(userId, 20, "Hoàn thành bài học mới");
    }
  }

  async getLessonProgress(userId: string, lessonId: string): Promise<boolean> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getLessonProgress(lessonId);
      }
      return this.getServerAdapter().getLessonProgress(userId, lessonId);
    }
    return this.lessonProgress.get(`${userId}_${lessonId}`) || false;
  }

  async getUserLessonProgress(userId: string): Promise<Record<string, boolean>> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getUserLessonProgress();
      }
      return this.getServerAdapter().getUserLessonProgress(userId);
    }

    const result: Record<string, boolean> = {};
    const prefix = `${userId}_`;
    for (const [key, val] of this.lessonProgress.entries()) {
      if (key.startsWith(prefix)) {
        const lessonId = key.substring(prefix.length);
        result[lessonId] = val;
      }
    }
    return result;
  }

  async getUserStreak(userId: string): Promise<UserStreak> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getUserStreak();
      }
      return this.getServerAdapter().getUserStreak(userId);
    }

    return (
      this.streaks.get(userId) || {
        userId,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: "",
      }
    );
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
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        throw new PersistenceUnavailableError(
          "Thao tác cộng XP chỉ được thực hiện từ phía máy chủ."
        );
      }
      return this.getServerAdapter().awardXp(userId, amount, descriptionVi, options);
    }

    const today = new Date().toISOString().split("T")[0];
    const idempotencyKey = options?.idempotencyKey ?? null;
    const alreadyExists =
      Boolean(idempotencyKey) &&
      this.xpTransactions.some(
        (t) =>
          t.userId === userId &&
          (t as XpTransaction & { idempotencyKey?: string }).idempotencyKey === idempotencyKey
      );

    if (!alreadyExists) {
      this.xpTransactions.push({
        id: `xp_${Date.now()}_${Math.random()}`,
        userId,
        amount,
        source: options?.source || "activity",
        descriptionVi,
        createdAt: new Date().toISOString(),
        ...(idempotencyKey ? { idempotencyKey } : {}),
      } as XpTransaction);

      const prev = this.streaks.get(userId);
      if (!prev) {
        this.streaks.set(userId, {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: today,
        });
      } else if (prev.lastActiveDate !== today) {
        const nextCurrent = prev.currentStreak + 1;
        this.streaks.set(userId, {
          userId,
          currentStreak: nextCurrent,
          longestStreak: Math.max(prev.longestStreak, nextCurrent),
          lastActiveDate: today,
        });
      }
    }

    const totalXp = await this.getUserTotalXp(userId);
    const streak = await this.getUserStreak(userId);

    return {
      awarded: !alreadyExists,
      totalXp,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastActiveDate: streak.lastActiveDate || today,
      idempotencyKey,
    };
  }

  async getUserTotalXp(userId: string): Promise<number> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getUserTotalXp();
      }
      return this.getServerAdapter().getUserTotalXp(userId);
    }

    return this.xpTransactions
      .filter((t) => t.userId === userId)
      .reduce((sum, t) => sum + t.amount, 0);
  }

  async getXpTransactions(userId: string, limit = 25): Promise<XpTransaction[]> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        const summary = await browserLearningClient.getLearningSummary();
        return summary.recentXpTransactions.slice(0, limit);
      }
      return this.getServerAdapter().getXpTransactions(userId, limit);
    }
    return this.xpTransactions
      .filter((t) => t.userId === userId)
      .slice(-limit)
      .reverse();
  }

  async getAllXpTransactions(userId: string): Promise<XpTransaction[]> {
    if (!shouldUseInMemoryRepository()) {
      return this.getServerAdapter().getAllXpTransactions(userId);
    }
    return this.xpTransactions
      .filter((t) => t.userId === userId)
      .slice()
      .reverse();
  }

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
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.saveLessonProgress(lessonId, options);
      }
      return this.getServerAdapter().updateLessonProgress(userId, lessonId, options);
    }

    const lesson = this.lessons.find((l) => l.id === lessonId);
    if (!lesson) {
      throw new EntityNotFoundError(`Không tìm thấy bài học ${lessonId}.`);
    }

    const key = `${userId}_${lessonId}`;
    const existing = this.lessonProgressDetails.get(key);
    const wasCompleted = existing?.isCompleted ?? this.lessonProgress.get(key) ?? false;
    const effectiveCompleted = wasCompleted || options.isCompleted;
    this.lessonProgress.set(key, effectiveCompleted);

    const nowIso = new Date().toISOString();
    const detail: LessonProgressDetail = {
      lessonId: lesson.id,
      lessonSlug: lesson.id,
      courseId: null,
      isCompleted: effectiveCompleted,
      status: effectiveCompleted ? "completed" : "in_progress",
      completionPercent: effectiveCompleted
        ? 100
        : Math.max(existing?.completionPercent ?? 0, options.completionPercent ?? 10),
      lastBlockIndex: Math.max(existing?.lastBlockIndex ?? 0, options.lastBlockIndex ?? 0),
      notesText: options.notesText !== undefined ? options.notesText : (existing?.notesText ?? null),
      completedAt: effectiveCompleted ? (existing?.completedAt ?? nowIso) : null,
      lastAccessedAt: nowIso,
      updatedAt: nowIso,
    };
    this.lessonProgressDetails.set(key, detail);

    if (effectiveCompleted && !wasCompleted) {
      await this.awardXp(userId, 30, `Hoàn thành bài học ${lesson.titleVi}`);
    }

    return {
      lessonId: lesson.id,
      lessonSlug: lesson.id,
      isCompleted: detail.isCompleted,
      status: detail.status,
      completionPercent: detail.completionPercent,
      xpResult: null,
    };
  }

  async getLessonProgressDetail(userId: string, lessonId: string): Promise<LessonProgressDetail | null> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getLessonProgressDetail(lessonId);
      }
      return this.getServerAdapter().getLessonProgressDetail(userId, lessonId);
    }
    return this.lessonProgressDetails.get(`${userId}_${lessonId}`) ?? null;
  }

  async getUserLessonProgressDetails(userId: string): Promise<LessonProgressDetail[]> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getUserLessonProgressDetails();
      }
      return this.getServerAdapter().getUserLessonProgressDetails(userId);
    }
    const prefix = `${userId}_`;
    const list: LessonProgressDetail[] = [];
    for (const [k, v] of this.lessonProgressDetails.entries()) {
      if (k.startsWith(prefix)) list.push(v);
    }
    return list;
  }

  async getSrsReviewHistory(userId: string, limit = 50): Promise<SrsHistoryEntry[]> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getSrsReviewHistory(limit);
      }
      return this.getServerAdapter().getSrsReviewHistory(userId, limit);
    }
    return (this.srsHistory.get(userId) ?? []).slice(0, limit);
  }

  async getAllSrsReviewHistory(userId: string): Promise<SrsHistoryEntry[]> {
    if (!shouldUseInMemoryRepository()) {
      return this.getServerAdapter().getAllSrsReviewHistory(userId);
    }
    return [...(this.srsHistory.get(userId) ?? [])];
  }

  // Account Deletion Requests & Complete Data Erasure (CR-03 In-Memory Mirror for Acceptance Testing)
  createAccountDeletionRequest(params: {
    userId: string;
    userEmail: string;
    reason: string;
    legalBasis: string;
  }) {
    const existing = this.accountDeletionRequests.find(
      (r) => r.userId === params.userId && r.status === "pending"
    );
    if (existing) {
      return { request: { ...existing }, alreadySubmitted: true };
    }
    const created = {
      id: `del_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      userId: params.userId,
      userEmail: params.userEmail,
      reason: params.reason,
      status: "pending" as const,
      requestedAt: new Date().toISOString(),
      authUserDeleted: false,
      legalBasis: params.legalBasis,
    };
    this.accountDeletionRequests.unshift(created);
    return { request: { ...created }, alreadySubmitted: false };
  }

  listAccountDeletionRequests(filter?: { userId?: string; status?: string }) {
    return this.accountDeletionRequests
      .filter((r) => {
        if (filter?.userId && r.userId !== filter.userId) return false;
        if (filter?.status && r.status !== filter.status) return false;
        return true;
      })
      .map((r) => ({ ...r }));
  }

  getAccountDeletionRequestById(requestId: string) {
    const found = this.accountDeletionRequests.find((r) => r.id === requestId);
    return found ? { ...found } : null;
  }

  updateAccountDeletionRequest(
    requestId: string,
    patch: Partial<{
      userId: string | null;
      userEmail: string;
      reason: string;
      status: "pending" | "in_review" | "completed" | "cancelled";
      adminNote: string;
      processedAt: string;
      processedBy: string;
      targetUserIdHash: string;
      authUserDeleted: boolean;
      executionSummary: Record<string, unknown>;
    }>
  ) {
    const idx = this.accountDeletionRequests.findIndex((r) => r.id === requestId);
    if (idx === -1) return null;
    this.accountDeletionRequests[idx] = {
      ...this.accountDeletionRequests[idx],
      ...patch,
    };
    return { ...this.accountDeletionRequests[idx] };
  }

  purgeUserDataInMemory(userId: string): {
    profileDeleted: boolean;
    enrollmentsDeleted: number;
    lessonProgressDeleted: number;
    srsReviewsDeleted: number;
    srsHistoryDeleted: number;
    bookmarksDeleted: number;
    xpTransactionsDeleted: number;
    examAttemptsDeleted: number;
    examResultsDeleted: number;
  } {
    const profileDeleted = this.profiles.delete(userId);
    const enrollmentsDeleted = (this.enrollments.get(userId) ?? []).length;
    this.enrollments.delete(userId);
    this.streaks.delete(userId);
    this.bookmarkedResourceMap.delete(userId);

    let lessonProgressDeleted = 0;
    const prefix = `${userId}_`;
    for (const k of Array.from(this.lessonProgress.keys())) {
      if (k.startsWith(prefix)) {
        this.lessonProgress.delete(k);
        lessonProgressDeleted++;
      }
    }
    for (const k of Array.from(this.lessonProgressDetails.keys())) {
      if (k.startsWith(prefix)) this.lessonProgressDetails.delete(k);
    }

    let srsReviewsDeleted = 0;
    for (const k of Array.from(this.srsReviews.keys())) {
      if (k.startsWith(prefix)) {
        this.srsReviews.delete(k);
        srsReviewsDeleted++;
      }
    }
    const srsHistoryDeleted = (this.srsHistory.get(userId) ?? []).length;
    this.srsHistory.delete(userId);

    let bookmarksDeleted = 0;
    for (const k of Array.from(this.vocabularyBookmarks.keys())) {
      if (k.startsWith(prefix)) {
        this.vocabularyBookmarks.delete(k);
        bookmarksDeleted++;
      }
    }

    const beforeXp = this.xpTransactions.length;
    this.xpTransactions = this.xpTransactions.filter((t) => t.userId !== userId);
    const xpTransactionsDeleted = beforeXp - this.xpTransactions.length;

    let examAttemptsDeleted = 0;
    for (const [k, a] of Array.from(this.attempts.entries())) {
      if (a.userId === userId) {
        this.attempts.delete(k);
        examAttemptsDeleted++;
      }
    }

    let examResultsDeleted = 0;
    for (const [k, r] of Array.from(this.results.entries())) {
      if (r.userId === userId) {
        this.results.delete(k);
        examResultsDeleted++;
      }
    }

    this.writingSubmissions = this.writingSubmissions.filter((w) => w.userId !== userId);
    this.speakingSubmissions = this.speakingSubmissions.filter((s) => s.userId !== userId);

    return {
      profileDeleted,
      enrollmentsDeleted,
      lessonProgressDeleted,
      srsReviewsDeleted,
      srsHistoryDeleted,
      bookmarksDeleted,
      xpTransactionsDeleted,
      examAttemptsDeleted,
      examResultsDeleted,
    };
  }

  async getAllSrsReviews(userId: string, language?: LanguageCode): Promise<VocabularyReview[]> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        const summary = await browserLearningClient.getLearningSummary();
        return language
          ? summary.srsReviews.filter((r) => r.vocabulary?.languageCode === language)
          : summary.srsReviews;
      }
      return this.getServerAdapter().getAllSrsReviews(userId, language);
    }
    const items: VocabularyReview[] = [];
    for (const rev of this.srsReviews.values()) {
      if (rev.userId !== userId) continue;
      if (language && rev.vocabulary?.languageCode !== language) continue;
      items.push(rev);
    }
    return items;
  }

  async getVocabularyBookmarks(userId: string, language?: LanguageCode): Promise<VocabularyBookmarkRecord[]> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.getVocabularyBookmarks(language);
      }
      return this.getServerAdapter().getVocabularyBookmarks(userId, language);
    }
    const prefix = `${userId}_`;
    const out: VocabularyBookmarkRecord[] = [];
    for (const [k, b] of this.vocabularyBookmarks.entries()) {
      if (!k.startsWith(prefix)) continue;
      if (language && b.languageCode !== language) continue;
      out.push(b);
    }
    return out;
  }

  async toggleVocabularyBookmark(
    userId: string,
    vocabularyId: string,
    patch: { isBookmarked?: boolean; isMastered?: boolean }
  ): Promise<VocabularyBookmarkRecord> {
    if (!shouldUseInMemoryRepository()) {
      if (typeof window !== "undefined") {
        return browserLearningClient.toggleVocabularyBookmark(vocabularyId, patch);
      }
      return this.getServerAdapter().toggleVocabularyBookmark(userId, vocabularyId, patch);
    }
    const vocab = this.vocabulary.find((v) => v.id === vocabularyId);
    if (!vocab) {
      throw new EntityNotFoundError(`Không tìm thấy từ vựng ${vocabularyId}.`);
    }
    const key = `${userId}_${vocabularyId}`;
    const existing = this.vocabularyBookmarks.get(key);
    const updated: VocabularyBookmarkRecord = {
      vocabularyId: vocab.id,
      vocabularySlug: vocab.id,
      languageCode: vocab.languageCode,
      isBookmarked: patch.isBookmarked !== undefined ? patch.isBookmarked : (existing?.isBookmarked ?? false),
      isMastered: patch.isMastered !== undefined ? patch.isMastered : (existing?.isMastered ?? false),
      updatedAt: new Date().toISOString(),
    };
    this.vocabularyBookmarks.set(key, updated);
    return updated;
  }

  // Writing & Speaking Submissions
  async submitWriting(submission: WritingSubmission): Promise<WritingSubmission> {
    this.writingSubmissions.push(submission);
    this.awardXp(submission.userId, 25, "Nộp bài luyện viết");
    return submission;
  }

  async getWritingSubmissions(userId?: string): Promise<WritingSubmission[]> {
    if (userId) {
      return this.writingSubmissions.filter((s) => s.userId === userId);
    }
    return this.writingSubmissions;
  }

  async submitSpeaking(submission: SpeakingSubmission): Promise<SpeakingSubmission> {
    this.speakingSubmissions.push(submission);
    this.awardXp(submission.userId, 25, "Nộp bài luyện nói");
    return submission;
  }

  async getSpeakingSubmissions(userId?: string): Promise<SpeakingSubmission[]> {
    if (userId) {
      return this.speakingSubmissions.filter((s) => s.userId === userId);
    }
    return this.speakingSubmissions;
  }

  // ============================================================================
  // AI LEARNING RESEARCH ENGINE REPOSITORY METHODS
  // ============================================================================

  // 1. Content Sources
  async getContentSources(filter?: {
    language?: LanguageCode;
    trustTier?: TrustTier;
    status?: string;
    search?: string;
  }): Promise<ContentSource[]> {
    let result = [...this.contentSources];
    if (filter?.language) {
      result = result.filter((s) => s.language === filter.language);
    }
    if (filter?.trustTier) {
      result = result.filter((s) => s.trustTier === filter.trustTier);
    }
    if (filter?.status && filter.status !== "all") {
      result = result.filter((s) => s.sourceStatus === filter.status);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.domain.toLowerCase().includes(q) ||
          s.institution.toLowerCase().includes(q)
      );
    }
    return result;
  }

  async getContentSourceById(id: string): Promise<ContentSource | null> {
    return this.contentSources.find((s) => s.id === id) || null;
  }

  async createContentSource(source: ContentSource): Promise<ContentSource> {
    const existingIdx = this.contentSources.findIndex((s) => s.id === source.id || s.domain === source.domain);
    if (existingIdx >= 0) {
      this.contentSources[existingIdx] = { ...this.contentSources[existingIdx], ...source, updatedAt: new Date().toISOString() };
      return this.contentSources[existingIdx];
    }
    this.contentSources.unshift(source);
    return source;
  }

  async updateContentSource(id: string, updates: Partial<ContentSource>): Promise<ContentSource | null> {
    const index = this.contentSources.findIndex((s) => s.id === id);
    if (index === -1) return null;
    this.contentSources[index] = {
      ...this.contentSources[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.contentSources[index];
  }

  async deleteContentSource(id: string): Promise<boolean> {
    const initialLen = this.contentSources.length;
    this.contentSources = this.contentSources.filter((s) => s.id !== id);
    return this.contentSources.length < initialLen;
  }

  // 2. Research Jobs
  async getResearchJobs(filter?: {
    language?: LanguageCode;
    framework?: string;
    status?: JobStatus;
    search?: string;
  }): Promise<ResearchJob[]> {
    let result = [...this.researchJobs];
    if (filter?.language) {
      result = result.filter((j) => j.language === filter.language);
    }
    if (filter?.framework) {
      result = result.filter((j) => j.framework === filter.framework);
    }
    if (filter?.status && filter.status !== ("all" as any)) {
      result = result.filter((j) => j.jobStatus === filter.status);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (j) =>
          j.jobName.toLowerCase().includes(q) ||
          j.topic.toLowerCase().includes(q) ||
          j.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getResearchJobById(id: string): Promise<ResearchJob | null> {
    return this.researchJobs.find((j) => j.id === id) || null;
  }

  async createResearchJob(job: ResearchJob): Promise<ResearchJob> {
    this.researchJobs.unshift(job);
    await this.addResearchJobLog({
      id: `log_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      researchJobId: job.id,
      logLevel: "info",
      eventType: "status_changed",
      message: `Khởi tạo nhiệm vụ nghiên cứu: "${job.jobName}" [${job.language.toUpperCase()} ${job.targetLevel}]`,
      createdAt: new Date().toISOString(),
    });
    return job;
  }

  async updateResearchJob(id: string, updates: Partial<ResearchJob>): Promise<ResearchJob | null> {
    const index = this.researchJobs.findIndex((j) => j.id === id);
    if (index === -1) return null;
    this.researchJobs[index] = {
      ...this.researchJobs[index],
      ...updates,
    };
    return this.researchJobs[index];
  }

  // 3. Discovered Resources
  async getDiscoveredResources(filter?: {
    researchJobId?: string;
    language?: LanguageCode;
    trustTier?: TrustTier;
    permittedOnly?: boolean;
    search?: string;
  }): Promise<DiscoveredResource[]> {
    let result = [...this.discoveredResources];
    if (filter?.researchJobId) {
      result = result.filter((r) => r.researchJobId === filter.researchJobId);
    }
    if (filter?.language) {
      result = result.filter((r) => r.resourceLanguage === filter.language);
    }
    if (filter?.trustTier) {
      result = result.filter((r) => r.trustTier === filter.trustTier);
    }
    if (filter?.permittedOnly) {
      result = result.filter((r) => r.isPermittedForReuse);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          (r.institution && r.institution.toLowerCase().includes(q))
      );
    }
    return result;
  }

  async getDiscoveredResourceById(id: string): Promise<DiscoveredResource | null> {
    return this.discoveredResources.find((r) => r.id === id) || null;
  }

  async addDiscoveredResource(resource: DiscoveredResource): Promise<DiscoveredResource> {
    const existing = this.discoveredResources.findIndex((r) => r.canonicalUrl === resource.canonicalUrl);
    if (existing >= 0) {
      this.discoveredResources[existing] = { ...this.discoveredResources[existing], ...resource };
      return this.discoveredResources[existing];
    }
    this.discoveredResources.unshift(resource);

    // Update job discoveredCount
    if (resource.researchJobId) {
      const job = this.researchJobs.find((j) => j.id === resource.researchJobId);
      if (job) {
        job.discoveredCount = (job.discoveredCount || 0) + 1;
      }
    }

    return resource;
  }

  async updateDiscoveredResource(id: string, updates: Partial<DiscoveredResource>): Promise<DiscoveredResource | null> {
    const index = this.discoveredResources.findIndex((r) => r.id === id);
    if (index === -1) return null;
    this.discoveredResources[index] = { ...this.discoveredResources[index], ...updates };
    return this.discoveredResources[index];
  }

  // 4. Generated Learning Content
  async getGeneratedLearningContent(filter?: {
    researchJobId?: string;
    language?: LanguageCode;
    level?: string;
    skill?: QuestionSkill | "general";
    status?: GenerationStatus;
    search?: string;
  }): Promise<GeneratedLearningContent[]> {
    let result = [...this.generatedContent];
    if (filter?.researchJobId) {
      result = result.filter((c) => c.researchJobId === filter.researchJobId);
    }
    if (filter?.language) {
      result = result.filter((c) => c.language === filter.language);
    }
    if (filter?.level) {
      result = result.filter((c) => c.level === filter.level);
    }
    if (filter?.skill && filter.skill !== "general") {
      result = result.filter((c) => c.skill === filter.skill);
    }
    if (filter?.status && filter.status !== ("all" as any)) {
      result = result.filter((c) => c.generationStatus === filter.status);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter((c) => c.title.toLowerCase().includes(q));
    }
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getGeneratedLearningContentById(id: string): Promise<GeneratedLearningContent | null> {
    return this.generatedContent.find((c) => c.id === id) || null;
  }

  async createGeneratedLearningContent(content: GeneratedLearningContent): Promise<GeneratedLearningContent> {
    this.generatedContent.unshift(content);

    // Update job generatedCount
    if (content.researchJobId) {
      const job = this.researchJobs.find((j) => j.id === content.researchJobId);
      if (job) {
        job.generatedCount = (job.generatedCount || 0) + 1;
      }
    }

    // Save provenance if provided
    if (content.provenance && content.provenance.length > 0) {
      for (const prov of content.provenance) {
        this.contentProvenanceList.push(prov);
      }
    }

    return content;
  }

  async updateGeneratedLearningContent(
    id: string,
    updates: Partial<GeneratedLearningContent>
  ): Promise<GeneratedLearningContent | null> {
    const index = this.generatedContent.findIndex((c) => c.id === id);
    if (index === -1) return null;
    this.generatedContent[index] = {
      ...this.generatedContent[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.generatedContent[index];
  }

  // 5. Content Provenance & Review
  async getContentProvenance(generatedContentId: string): Promise<ContentProvenance[]> {
    return this.contentProvenanceList.filter((p) => p.generatedContentId === generatedContentId);
  }

  async addContentProvenance(provenance: ContentProvenance): Promise<ContentProvenance> {
    this.contentProvenanceList.push(provenance);
    return provenance;
  }

  async getContentReviews(generatedContentId?: string): Promise<ContentReview[]> {
    if (generatedContentId) {
      return this.contentReviewsList.filter((r) => r.generatedContentId === generatedContentId);
    }
    return this.contentReviewsList;
  }

  async addContentReview(review: ContentReview): Promise<ContentReview> {
    this.contentReviewsList.push(review);
    // Automatically update the status of the content
    const content = this.generatedContent.find((c) => c.id === review.generatedContentId);
    if (content) {
      if (review.reviewStatus === "approved") {
        content.generationStatus = "approved";
        content.approvedAt = new Date().toISOString();
        content.reviewerId = review.reviewerId;
        content.reviewerName = review.reviewerName;
        content.reviewNotes = review.reviewNotes;
      } else if (review.reviewStatus === "rejected") {
        content.generationStatus = "rejected";
        content.reviewerId = review.reviewerId;
        content.reviewerName = review.reviewerName;
        content.reviewNotes = review.reviewNotes;
      }
    }
    return review;
  }

  // 6. Research Job Logs
  async getResearchJobLogs(jobId: string): Promise<ResearchJobLog[]> {
    return this.researchJobLogsList
      .filter((l) => l.researchJobId === jobId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async addResearchJobLog(log: ResearchJobLog): Promise<ResearchJobLog> {
    this.researchJobLogsList.push(log);
    return log;
  }

  // 7. Bookmarks (Student Facing)
  async getBookmarkedResources(userId: string): Promise<DiscoveredResource[]> {
    const bookmarkedIds = this.bookmarkedResourceMap.get(userId);
    if (!bookmarkedIds || bookmarkedIds.size === 0) return [];
    return this.discoveredResources.filter((r) => bookmarkedIds.has(r.id));
  }

  async toggleBookmarkResource(userId: string, resourceId: string): Promise<boolean> {
    let userBookmarks = this.bookmarkedResourceMap.get(userId);
    if (!userBookmarks) {
      userBookmarks = new Set();
      this.bookmarkedResourceMap.set(userId, userBookmarks);
    }

    if (userBookmarks.has(resourceId)) {
      userBookmarks.delete(resourceId);
      return false; // unbookmarked
    } else {
      userBookmarks.add(resourceId);
      return true; // bookmarked
    }
  }

  async isResourceBookmarked(userId: string, resourceId: string): Promise<boolean> {
    const userBookmarks = this.bookmarkedResourceMap.get(userId);
    return userBookmarks ? userBookmarks.has(resourceId) : false;
  }

  // 8. Research Schedules & AI Usage
  async getResearchSchedules(): Promise<ResearchSchedule[]> {
    return this.researchSchedulesList;
  }

  async createResearchSchedule(schedule: ResearchSchedule): Promise<ResearchSchedule> {
    this.researchSchedulesList.push(schedule);
    return schedule;
  }

  async updateResearchSchedule(id: string, updates: Partial<ResearchSchedule>): Promise<ResearchSchedule | null> {
    const idx = this.researchSchedulesList.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    this.researchSchedulesList[idx] = { ...this.researchSchedulesList[idx], ...updates };
    return this.researchSchedulesList[idx];
  }

  async getAiUsageMetrics(): Promise<AiUsageMetric[]> {
    return this.aiUsageMetricsList;
  }

  async recordAiUsage(metrics: {
    searchQueries?: number;
    aiCalls?: number;
    tokens?: number;
    generatedContent?: number;
    cost?: number;
    provider?: string;
  }): Promise<void> {
    const today = new Date().toISOString().split("T")[0];
    let todayMetric = this.aiUsageMetricsList.find((m) => m.date === today);
    if (!todayMetric) {
      todayMetric = {
        id: `usage_${today}`,
        date: today,
        searchQueriesCount: 0,
        aiCallsCount: 0,
        tokensConsumed: 0,
        contentGeneratedCount: 0,
        estimatedCostUsd: 0,
        providerBreakdown: {},
      };
      this.aiUsageMetricsList.push(todayMetric);
    }

    todayMetric.searchQueriesCount += metrics.searchQueries || 0;
    todayMetric.aiCallsCount += metrics.aiCalls || 0;
    todayMetric.tokensConsumed += metrics.tokens || 0;
    todayMetric.contentGeneratedCount += metrics.generatedContent || 0;
    todayMetric.estimatedCostUsd += metrics.cost || 0;

    if (metrics.provider) {
      const p = todayMetric.providerBreakdown[metrics.provider] || { calls: 0, tokens: 0, cost: 0 };
      p.calls += metrics.aiCalls || 1;
      p.tokens += metrics.tokens || 0;
      p.cost += metrics.cost || 0;
      todayMetric.providerBreakdown[metrics.provider] = p;
    }
  }

  // ============================================================================
  // LMS INTEGRATION: DIRECT PUBLICATION INTO COURSES, LESSONS, VOCAB & EXERCISES
  // ============================================================================
  async publishGeneratedContentToLms(
    contentId: string,
    options?: {
      targetCourseId?: string;
      targetUnitId?: string;
    }
  ): Promise<{
    success: boolean;
    lessonId?: string;
    vocabCount?: number;
    questionCount?: number;
    grammarId?: string;
  }> {
    const content = await this.getGeneratedLearningContentById(contentId);
    if (!content) throw new Error("Generated content not found");
    if (content.generationStatus === "published") {
      throw new Error("Content has already been published");
    }
    if (
      content.generationStatus !== "approved" ||
      !content.reviewerId ||
      !content.approvedAt ||
      !content.qualityScores.passedChecks ||
      content.qualityScores.flaggedIssues.length > 0
    ) {
      throw new Error("Content must pass validation and receive an authorized human review before publication");
    }

    const frameworkLanguages: Record<CurriculumFramework, LanguageCode> = {
      cefr: "de",
      hsk_legacy: "zh",
      hsk_3_0: "zh",
      tocfl: "zh",
    };
    if (frameworkLanguages[content.framework] !== content.language) {
      throw new Error(`Language ${content.language} is incompatible with framework ${content.framework}`);
    }

    const normalizeLevel = (value: string) => value.trim().normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");
    const normalizedContentLevel = normalizeLevel(content.level);
    const contentLevelNumber = content.level.match(/\d+/)?.[0];
    const targetLevel = this.levels.find((level) => {
      if (level.frameworkId !== content.framework) return false;
      if (content.framework === "tocfl") {
        // The only TOCFL seed level currently available is a combined Band A
        // (Levels 1–2) course. Accept only explicit aliases for that level;
        // substring matching lets empty or malformed values route incorrectly.
        const tocflBandAAliases = new Set([
          "banda",
          "bandalevel12",
          "level1",
          "level2",
        ]);
        return normalizeLevel(level.levelCode) === "bandalevel12" &&
          tocflBandAAliases.has(normalizedContentLevel);
      }
      if (normalizeLevel(level.levelCode) === normalizedContentLevel) return true;
      if (content.framework === "hsk_3_0" && contentLevelNumber) {
        return normalizeLevel(level.levelCode) === `hsk3level${contentLevelNumber}` ||
          normalizeLevel(level.levelCode) === `hsk30level${contentLevelNumber}`;
      }
      return false;
    });

    if (!targetLevel) {
      throw new Error(`No curriculum level exists for ${content.framework} / ${content.level}`);
    }

    const matchingCourse = (options?.targetCourseId
      ? this.courses.find((course) => course.id === options.targetCourseId)
      : this.courses.find((course) => course.levelId === targetLevel.id && course.languageCode === content.language));
    if (!matchingCourse || matchingCourse.levelId !== targetLevel.id || matchingCourse.languageCode !== content.language) {
      throw new Error(`No course exists for ${content.framework} / ${content.level}`);
    }

    const courseUnits = this.units.filter((unit) => unit.courseId === matchingCourse.id);
    const targetUnit = options?.targetUnitId
      ? courseUnits.find((unit) => unit.id === options.targetUnitId)
      : courseUnits[0];
    if (!targetUnit) {
      throw new Error(`No unit exists for course ${matchingCourse.id}`);
    }

    let publishedVocabCount = 0;
    let publishedQuestionCount = 0;
    let publishedLessonId: string | undefined = undefined;
    let publishedGrammarId: string | undefined = undefined;

    // 1. If it contains vocabulary items, ingest directly into SRS Vocabulary database
    if (content.structuredContent?.vocabularyItems && Array.isArray(content.structuredContent.vocabularyItems)) {
      for (const v of content.structuredContent.vocabularyItems) {
        const newVocab: VocabularyItem = {
          id: `vocab_${content.language}_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          languageCode: content.language,
          levelCode: content.level,
          word: v.word,
          translationVi: v.translationVi,
          translationEn: v.translationEn,
          pronunciation: v.pronunciation || v.zhPinyin,
          partOfSpeech: v.partOfSpeech,
          topic: v.topic || content.title,
          deArticle: v.deArticle,
          dePlural: v.dePlural,
          zhSimplified: v.zhSimplified,
          zhTraditional: v.zhTraditional,
          zhPinyin: v.zhPinyin,
          exampleSentence: v.exampleSentence,
          exampleTranslationVi: v.exampleTranslationVi,
        };
        this.vocabulary.unshift(newVocab);
        publishedVocabCount++;
      }
    }

    // 2. If it contains grammar breakdown, ingest into Grammar Topic catalog
    if (content.contentType === "grammar_breakdown" || content.structuredContent?.ruleExplanationVi) {
      const newGrammar: GrammarTopic = {
        id: `gram_${content.language}_${Date.now()}`,
        languageCode: content.language,
        levelCode: content.level,
        titleVi: content.title,
        summaryVi: content.structuredContent?.summaryVi || content.title,
        ruleExplanationVi: content.structuredContent?.ruleExplanationVi || "",
        examples: content.structuredContent?.examples || [],
        exceptionsVi: content.structuredContent?.exceptionsVi,
        orderIndex: this.grammar.length + 1,
      };
      this.grammar.unshift(newGrammar);
      publishedGrammarId = newGrammar.id;
    }

    // 3. If it contains practice questions, ingest into Question Bank
    const questionsList =
      content.structuredContent?.interactivePracticeQuestions ||
      content.structuredContent?.exerciseItems;

    if (questionsList && Array.isArray(questionsList)) {
      for (const q of questionsList) {
        const newQuestion: QuestionBankItem = {
          id: `qb_ai_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          languageCode: content.language,
          levelCode: content.level,
          skill: content.skill === "general" ? "grammar" : content.skill,
          questionType: "single_choice",
          difficulty: "medium",
          promptVi: q.promptVi || q.questionText || q.prompt,
          options: q.options || [],
          correctAnswer: q.correctAnswer || (q.options ? q.options[q.correctIndex || 0] : ""),
          explanationVi: q.explanationVi,
          defaultPoints: 1.0,
          isPublished: true,
          materialOrigin: "original_practice",
          disclaimerVi: "Câu hỏi luyện tập biên soạn bởi ChMany AI Research Engine dựa trên chuẩn khảo thí quốc tế.",
        };
        this.questions.unshift(newQuestion);
        publishedQuestionCount++;
      }
    }

    // 4. Create an integrated Lesson in the specified Course/Unit or default matching Course
    const lessonId = `les_ai_${Date.now()}`;
    const newLesson: Lesson = {
      id: lessonId,
      unitId: targetUnit.id,
      titleVi: content.title,
      objectives: content.learningObjectives,
      estimatedMinutes: 25,
      orderIndex: 99,
      isPublished: true,
      blocks: [
        {
          id: `blk_${lessonId}_1`,
          lessonId,
          blockType: "rich_text",
          content: {
            html: `<div class="p-4 bg-indigo-50/60 rounded-xl border border-indigo-100 mb-4"><p class="text-sm font-semibold text-indigo-900">${content.structuredContent?.summaryVi || content.title}</p></div>`,
          },
          orderIndex: 1,
        },
        {
          id: `blk_${lessonId}_2`,
          lessonId,
          blockType: "vocabulary_spotlight",
          content: {
            items: content.structuredContent?.vocabularyItems || [],
          },
          orderIndex: 2,
        },
      ],
    };
    this.lessons.push(newLesson);
    publishedLessonId = newLesson.id;
    matchingCourse.totalLessons = (matchingCourse.totalLessons || 0) + 1;

    // Mark as published
    content.generationStatus = "published";
    content.publishedAt = new Date().toISOString();
    content.targetLessonId = publishedLessonId;
    content.targetCourseId = matchingCourse?.id;

    return {
      success: true,
      lessonId: publishedLessonId,
      vocabCount: publishedVocabCount,
      questionCount: publishedQuestionCount,
      grammarId: publishedGrammarId,
    };
  }

  // ============================================================================
  // CURRICULUM INTELLIGENCE & GAP ANALYSIS ENGINE METHODS
  // ============================================================================

  public getContentSnapshot(): DatabaseContentSnapshot {
    return {
      courses: this.courses,
      lessons: this.lessons,
      grammar: this.grammar,
      vocabulary: this.vocabulary,
      questions: this.questions,
      examinations: this.examinations,
      attempts: Array.from(this.attempts.values()),
      results: Array.from(this.results.values()),
      srsReviews: Array.from(this.srsReviews.values()),
    };
  }

  private seedCurriculumIntelligence() {
    const engine = new CurriculumIntelligenceEngine(this.curriculumSettings);
    const snapshot = this.getContentSnapshot();

    let germanCoverageSum = 0;
    let germanObjCount = 0;
    let chineseCoverageSum = 0;
    let chineseObjCount = 0;

    let criticalCount = 0;
    let highCount = 0;
    let perfGapCount = 0;
    let currGapCount = 0;

    for (const obj of this.curriculumObjectives) {
      const cov = engine.calculateCoverage(obj, snapshot);
      this.curriculumCoverageMap.set(obj.id, cov);

      if (obj.language === "de") {
        germanCoverageSum += cov.coverageScore;
        germanObjCount++;
      } else {
        chineseCoverageSum += cov.coverageScore;
        chineseObjCount++;
      }

      const gap = engine.detectGap(obj, cov, snapshot);
      if (gap) {
        this.curriculumGapsMap.set(gap.id, gap);
        if (gap.priority === "critical") criticalCount++;
        else if (gap.priority === "high") highCount++;

        if (gap.classification === "learner_performance_gap") perfGapCount++;
        else currGapCount++;

        this.curriculumGapHistoryList.push({
          id: `hist_init_${gap.id}`,
          gapId: gap.id,
          action: "INITIAL_DISCOVERY",
          actorId: "system_ai_engine",
          actorName: "ChMany Curriculum Intelligence Engine",
          previousStatus: "none",
          newStatus: "new",
          notes: "Hệ thống tự động phát hiện trong đợt kiểm định giáo trình ban đầu.",
          timestamp: new Date().toISOString(),
        });

        // Automatically prepare proposal content plan
        const plan = AIContentPlannerService.generateContentPlanForGap(gap);
        this.curriculumContentPlansMap.set(plan.id, plan);
        gap.contentPlanId = plan.id;
      }
    }

    const overallGermanCoverage = germanObjCount > 0 ? Math.round((germanCoverageSum / germanObjCount) * 10) / 10 : 0;
    const overallChineseCoverage = chineseObjCount > 0 ? Math.round((chineseCoverageSum / chineseObjCount) * 10) / 10 : 0;

    const initialRun: CurriculumAnalysisRun = {
      id: "run_init_audit",
      triggeredBy: "manual",
      runType: "full_audit",
      targetLanguage: "all",
      targetFramework: "all",
      status: "completed",
      startedAt: new Date(Date.now() - 3600000).toISOString(),
      completedAt: new Date().toISOString(),
      summary: {
        totalObjectivesChecked: this.curriculumObjectives.length,
        overallGermanCoverage,
        overallChineseCoverage,
        totalGapsDetected: this.curriculumGapsMap.size,
        criticalGapsCount: criticalCount,
        highGapsCount: highCount,
        performanceGapsCount: perfGapCount,
        curriculumGapsCount: currGapCount,
      },
    };

    this.curriculumAnalysisRunsList.unshift(initialRun);
  }

  // 1. Requirements Query
  public getCurriculumRequirements(filters?: {
    language?: LanguageCode;
    framework?: CurriculumFramework;
    level?: string;
  }): CurriculumRequirement[] {
    return this.curriculumRequirements.filter((req) => {
      if (filters?.language && req.language !== filters.language) return false;
      if (filters?.framework && req.framework !== filters.framework) return false;
      if (filters?.level && req.level !== filters.level) return false;
      return true;
    });
  }


  // 2. Objectives Query
  public getCurriculumObjectives(filters?: {
    language?: LanguageCode;
    framework?: CurriculumFramework;
    level?: string;
    skill?: CurriculumSkill;
  }): CurriculumObjective[] {
    return this.curriculumObjectives.filter((obj) => {
      if (filters?.language && obj.language !== filters.language) return false;
      if (filters?.framework && obj.framework !== filters.framework) return false;
      if (filters?.level && obj.level !== filters.level) return false;
      if (filters?.skill && obj.skill !== filters.skill) return false;
      return true;
    });
  }


  public getCurriculumObjectiveById(id: string): CurriculumObjective | undefined {
    return this.curriculumObjectives.find((o) => o.id === id);
  }

  public addCurriculumObjective(objective: CurriculumObjective): CurriculumObjective {
    this.curriculumObjectives.push(objective);
    // Calculate coverage for new objective
    const engine = new CurriculumIntelligenceEngine(this.curriculumSettings);
    const cov = engine.calculateCoverage(objective, this.getContentSnapshot());
    this.curriculumCoverageMap.set(objective.id, cov);
    const gap = engine.detectGap(objective, cov, this.getContentSnapshot());
    if (gap) {
      this.curriculumGapsMap.set(gap.id, gap);
    }
    return objective;
  }

  // 3. Coverage Query
  public getCurriculumCoverage(filters?: {
    language?: LanguageCode;
    framework?: CurriculumFramework;
    level?: string;
    skill?: CurriculumSkill;
  }): CurriculumCoverage[] {
    const list = Array.from(this.curriculumCoverageMap.values());
    return list.filter((cov) => {
      if (filters?.language && cov.language !== filters.language) return false;
      if (filters?.framework && cov.framework !== filters.framework) return false;
      if (filters?.level && cov.level !== filters.level) return false;
      if (filters?.skill && cov.skill !== filters.skill) return false;
      return true;
    });
  }


  public getCurriculumCoverageSummary(language?: LanguageCode) {
    const coverages = this.getCurriculumCoverage(language ? { language } : undefined);

    let deScoreSum = 0;
    let deCount = 0;
    let zhScoreSum = 0;
    let zhCount = 0;

    const byLevel: Record<string, { level: string; framework: string; language: LanguageCode; coverageScore: number; objectivesCount: number; coveredCount: number; gapsCount: number }> = {};
    const bySkill: Record<string, { skill: CurriculumSkill; language: LanguageCode; coverageScore: number; count: number; totalScore: number }> = {};

    coverages.forEach((cov) => {
      if (cov.language === "de") {
        deScoreSum += cov.coverageScore;
        deCount++;
      } else {
        zhScoreSum += cov.coverageScore;
        zhCount++;
      }

      // Group by level
      const lvlKey = `${cov.language}_${cov.level}`;
      if (!byLevel[lvlKey]) {
        byLevel[lvlKey] = {
          level: cov.level,
          framework: cov.framework,
          language: cov.language,
          coverageScore: 0,
          objectivesCount: 0,
          coveredCount: 0,
          gapsCount: 0,
        };
      }
      byLevel[lvlKey].objectivesCount++;
      byLevel[lvlKey].coverageScore += cov.coverageScore;
      if (cov.isFullyCovered) byLevel[lvlKey].coveredCount++;
      else byLevel[lvlKey].gapsCount++;

      // Group by skill
      const sklKey = `${cov.language}_${cov.skill}`;
      if (!bySkill[sklKey]) {
        bySkill[sklKey] = {
          skill: cov.skill,
          language: cov.language,
          coverageScore: 0,
          count: 0,
          totalScore: 0,
        };
      }
      bySkill[sklKey].count++;
      bySkill[sklKey].totalScore += cov.coverageScore;
    });

    Object.values(byLevel).forEach((lvl) => {
      lvl.coverageScore = Math.round((lvl.coverageScore / (lvl.objectivesCount || 1)) * 10) / 10;
    });

    Object.values(bySkill).forEach((skl) => {
      skl.coverageScore = Math.round((skl.totalScore / (skl.count || 1)) * 10) / 10;
    });

    return {
      overallGermanCoverage: deCount > 0 ? Math.round((deScoreSum / deCount) * 10) / 10 : 0,
      overallChineseCoverage: zhCount > 0 ? Math.round((zhScoreSum / zhCount) * 10) / 10 : 0,
      totalObjectives: coverages.length,
      byLevel: Object.values(byLevel),
      bySkill: Object.values(bySkill),
    };
  }

  // 4. Gaps Query & Management
  public getCurriculumGaps(filters?: {
    language?: LanguageCode;
    framework?: CurriculumFramework;
    level?: string;
    skill?: CurriculumSkill;
    status?: GapWorkflowStatus;
    priority?: GapPriority;
    classification?: GapClassification;
  }): CurriculumGap[] {
    const list = Array.from(this.curriculumGapsMap.values());
    return list
      .filter((gap) => {
        if (filters?.language && gap.language !== filters.language) return false;
        if (filters?.framework && gap.framework !== filters.framework) return false;
        if (filters?.level && gap.level !== filters.level) return false;
        if (filters?.skill && gap.skill !== filters.skill) return false;
        if (filters?.status && gap.status !== filters.status) return false;
        if (filters?.priority && gap.priority !== filters.priority) return false;
        if (filters?.classification && gap.classification !== filters.classification) return false;
        return true;
      })
      .sort((a, b) => {
        const priorityOrder: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
        return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
      });
  }


  public getCurriculumGapById(gapId: string): CurriculumGap | undefined {
    return this.curriculumGapsMap.get(gapId);
  }

  public createCurriculumGap(
    gapData: Partial<CurriculumGap>,
    actor: { id: string; name: string } = { id: "admin_user", name: "Ban Biên Tập ChMany" }
  ): CurriculumGap {
    const newGap: CurriculumGap = {
      id: gapData.id || `gap_custom_${Date.now()}`,
      gapCode: gapData.gapCode || `GAP-CUSTOM-${Date.now().toString().slice(-4)}`,
      title: gapData.title || "Lỗ hổng giáo trình được ghi nhận thủ công",
      language: gapData.language || "de",
      framework: gapData.framework || "cefr",
      level: gapData.level || "B1",
      skill: gapData.skill || "grammar",
      topic: gapData.topic || "Chủ đề tự chọn",
      objectiveId: gapData.objectiveId,
      gapType: gapData.gapType || "insufficient_lessons",
      classification: gapData.classification || "curriculum_gap",
      status: gapData.status || "new",
      priority: gapData.priority || "high",
      calculatedPriority: gapData.calculatedPriority || gapData.priority || "high",
      priorityJustification: gapData.priorityJustification || "Ưu tiên do quản trị viên thiết lập thủ công.",
      confidence: gapData.confidence || 90,
      importance: gapData.importance || "high",
      descriptionVi: gapData.descriptionVi || "",
      evidence: gapData.evidence || {
        missingLearningObjectives: [],
        existingRelevantContent: [],
        currentCoverageScore: 0,
        reasoning: "Tạo thủ công bởi quản trị viên",
      },
      recommendedNewContentVi: gapData.recommendedNewContentVi || "",
      acceptanceCriteria: gapData.acceptanceCriteria || {
        requiredLessonsPublished: 1,
        requiredPracticePublished: 3,
        requiredAssessmentPublished: 1,
        minQualityScore: 85,
        mustCoverObjectives: [],
        currentStatus: {
          lessonsPublished: 0,
          practicePublished: 0,
          assessmentPublished: 0,
          qualityScore: 0,
          criteriaMet: false,
        },
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.curriculumGapsMap.set(newGap.id, newGap);

    this.curriculumGapHistoryList.push({
      id: `hist_${Date.now()}`,
      gapId: newGap.id,
      action: "CREATED",
      actorId: actor.id,
      actorName: actor.name,
      previousStatus: "none",
      newStatus: newGap.status,
      notes: "Tạo mới lỗ hổng giáo trình vào hệ thống.",
      timestamp: new Date().toISOString(),
    });

    return newGap;
  }

  public updateCurriculumGap(
    gapId: string,
    updates: Partial<CurriculumGap>,
    actor: { id: string; name: string } = { id: "admin_user", name: "Ban Quản Trị" }
  ): CurriculumGap {
    const gap = this.curriculumGapsMap.get(gapId);
    if (!gap) throw new Error(`Không tìm thấy lỗ hổng với ID: ${gapId}`);

    const oldStatus = gap.status;
    const oldPriority = gap.priority;

    Object.assign(gap, updates, { updatedAt: new Date().toISOString() });

    if (updates.priority && updates.priority !== oldPriority) {
      this.curriculumGapHistoryList.push({
        id: `hist_${Date.now()}`,
        gapId,
        action: "PRIORITY_OVERRIDE",
        actorId: actor.id,
        actorName: actor.name,
        previousStatus: oldStatus,
        newStatus: gap.status,
        notes: `Quản trị viên thay đổi mức ưu tiên từ ${oldPriority.toUpperCase()} sang ${gap.priority.toUpperCase()}`,
        timestamp: new Date().toISOString(),
      });
    }

    return gap;
  }

  /**
   * Section 8: Gap Management Workflow State Transitions.
   */
  public updateGapWorkflowStatus(
    gapId: string,
    newStatus: GapWorkflowStatus,
    actor: { id: string; name: string },
    notes?: string,
    rejectionReason?: string
  ): { success: boolean; gap?: CurriculumGap; error?: string } {
    const gap = this.curriculumGapsMap.get(gapId);
    if (!gap) return { success: false, error: "Không tìm thấy lỗ hổng" };

    const oldStatus = gap.status;
    gap.status = newStatus;
    gap.updatedAt = new Date().toISOString();

    if (newStatus === "rejected") {
      gap.rejectionReason = rejectionReason || notes || "Quản trị viên từ chối khuyến nghị này.";
    }

    this.curriculumGapHistoryList.push({
      id: `hist_${Date.now()}`,
      gapId,
      action: `STATUS_CHANGE_TO_${newStatus.toUpperCase()}`,
      actorId: actor.id,
      actorName: actor.name,
      previousStatus: oldStatus,
      newStatus,
      notes: notes || `Chuyển trạng thái từ ${oldStatus} sang ${newStatus}.`,
      timestamp: new Date().toISOString(),
    });

    // Auto-trigger research if confirmed and setting enabled
    if (newStatus === "confirmed" && this.curriculumSettings.autoResearchOnConfirmedGap && !gap.researchJobId) {
      this.startAiResearchForGap(gapId, actor);
    }

    return { success: true, gap };
  }

  /**
   * Section 10: Content Improvement Feedback Loop & Verification.
   * A gap must NOT be marked resolved simply because a new lesson was created.
   * Checks explicit acceptance criteria.
   */
  public verifyAndResolveGap(
    gapId: string,
    actor: { id: string; name: string },
    qualityScore: number = 90,
    notes?: string
  ): { success: boolean; criteriaMet: boolean; gap?: CurriculumGap; details: string } {
    const gap = this.curriculumGapsMap.get(gapId);
    if (!gap) return { success: false, criteriaMet: false, details: "Không tìm thấy lỗ hổng" };

    const engine = new CurriculumIntelligenceEngine(this.curriculumSettings);
    const snapshot = this.getContentSnapshot();

    // Get live objective coverage
    let currentCoverage = this.curriculumCoverageMap.get(gap.objectiveId || "");
    if (gap.objectiveId) {
      const obj = this.curriculumObjectives.find((o) => o.id === gap.objectiveId);
      if (obj) {
        currentCoverage = engine.calculateCoverage(obj, snapshot);
        this.curriculumCoverageMap.set(obj.id, currentCoverage);
      }
    }

    if (!currentCoverage) {
      // Mock fallback coverage calculation based on current db
      currentCoverage = {
        id: `cov_${gap.id}`,
        objectiveId: gap.objectiveId || gap.id,
        language: gap.language,
        framework: gap.framework,
        level: gap.level,
        skill: gap.skill,
        topic: gap.topic,
        exists: true,
        isComplete: false,
        passedQualityReview: false,
        isPublished: false,
        isActivelyUsed: false,
        lessonsCount: 0,
        explanationsCount: 0,
        practiceCount: 0,
        assessmentsCount: 0,
        publishedLessonsCount: 0,
        publishedPracticeCount: 0,
        publishedAssessmentsCount: 0,
        coverageScore: 0,
        isFullyCovered: false,
        evidence: {
          matchedLessonIds: [],
          matchedGrammarTopicIds: [],
          matchedVocabularyIds: [],
          matchedQuestionIds: [],
          matchedExamIds: [],
        },
        lastCalculatedAt: new Date().toISOString(),
      };
    }

    const verification = engine.verifyAcceptanceCriteria(gap, currentCoverage, qualityScore);
    gap.acceptanceCriteria.currentStatus = verification.updatedStatus;

    if (!verification.criteriaMet) {
      // Record failed resolution attempt in history
      this.curriculumGapHistoryList.push({
        id: `hist_${Date.now()}`,
        gapId,
        action: "RESOLUTION_CRITERIA_FAILED",
        actorId: actor.id,
        actorName: actor.name,
        previousStatus: gap.status,
        newStatus: gap.status,
        notes: `Từ chối đánh dấu Hoàn tất vì chưa thỏa tiêu chuẩn nghiệm thu: ${verification.details}`,
        timestamp: new Date().toISOString(),
      });

      return {
        success: false,
        criteriaMet: false,
        gap,
        details: verification.details,
      };
    }

    // Criteria passed! Mark as resolved
    const oldStatus = gap.status;
    gap.status = "resolved";
    gap.resolvedAt = new Date().toISOString();
    gap.resolvedBy = actor.id;
    gap.resolutionNotes = notes || "Đã kiểm định đầy đủ tiêu chuẩn nghiệm thu (bài giảng, bài tập, bài thi và chất lượng).";
    gap.updatedAt = new Date().toISOString();

    this.curriculumGapHistoryList.push({
      id: `hist_${Date.now()}`,
      gapId,
      action: "RESOLVED",
      actorId: actor.id,
      actorName: actor.name,
      previousStatus: oldStatus,
      newStatus: "resolved",
      notes: `Đã giải quyết thành công lỗ hổng. ${verification.details}`,
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
      criteriaMet: true,
      gap,
      details: verification.details,
    };
  }

  // 5. AI Research Integration (Section 9)
  public startAiResearchForGap(
    gapId: string,
    actor: { id: string; name: string }
  ): { success: boolean; jobId: string; gap: CurriculumGap } {
    const gap = this.curriculumGapsMap.get(gapId);
    if (!gap) throw new Error("Không tìm thấy lỗ hổng");

    const researchJobPartial = AIContentPlannerService.prepareResearchJobForGap(gap, actor.id);
    const newJob: ResearchJob = {
      id: researchJobPartial.id || `job_gap_${Date.now()}`,
      createdBy: actor.id,
      jobName: researchJobPartial.jobName || `Nghiên cứu ${gap.topic}`,
      language: gap.language,
      framework: gap.framework,
      targetLevel: gap.level,
      subject: gap.topic,
      skill: researchJobPartial.skill || "general",
      topic: gap.topic,
      resourceType: researchJobPartial.resourceType || "grammar_guide",
      sourceCategories: ["official_authority", "educational_portal"],
      keywords: [gap.topic, gap.level, gap.framework],
      searchParameters: {
        maxResults: 5,
        minQualityScore: 85,
        contentGenerationEnabled: true,
      },
      jobStatus: "analyzing",
      discoveredCount: 2,
      generatedCount: 0,
      startedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    this.researchJobs.unshift(newJob);
    gap.researchJobId = newJob.id;
    if (gap.status === "confirmed" || gap.status === "new") {
      gap.status = "in_development";
    }

    this.curriculumGapHistoryList.push({
      id: `hist_${Date.now()}`,
      gapId,
      action: "AI_RESEARCH_STARTED",
      actorId: actor.id,
      actorName: actor.name,
      previousStatus: gap.status,
      newStatus: gap.status,
      notes: `Đã kết nối với AI Learning Research Engine để tìm kiếm nguồn học liệu xác thực (Job ID: ${newJob.id}).`,
      timestamp: new Date().toISOString(),
    });

    return { success: true, jobId: newJob.id, gap };
  }

  // 6. Content Plans (Section 5)
  public generateContentPlanForGap(
    gapId: string,
    actor?: { id: string; name: string }
  ): CurriculumContentPlan {
    const gap = this.curriculumGapsMap.get(gapId);
    if (!gap) throw new Error("Không tìm thấy lỗ hổng");

    const plan = AIContentPlannerService.generateContentPlanForGap(gap);
    this.curriculumContentPlansMap.set(plan.id, plan);
    gap.contentPlanId = plan.id;

    if (gap.status === "new" || gap.status === "confirmed") {
      gap.status = "proposed";
    }

    if (actor) {
      this.curriculumGapHistoryList.push({
        id: `hist_${Date.now()}`,
        gapId,
        action: "CONTENT_PLAN_GENERATED",
        actorId: actor.id,
        actorName: actor.name,
        previousStatus: gap.status,
        newStatus: gap.status,
        notes: `Tạo đề xuất kế hoạch biên soạn học liệu: ${plan.title}`,
        timestamp: new Date().toISOString(),
      });
    }

    return plan;
  }

  public getContentPlans(gapId?: string): CurriculumContentPlan[] {
    const list = Array.from(this.curriculumContentPlansMap.values());
    if (gapId) return list.filter((p) => p.gapId === gapId);
    return list;
  }

  public getContentPlanById(planId: string): CurriculumContentPlan | undefined {
    return this.curriculumContentPlansMap.get(planId);
  }

  public updateContentPlanStatus(
    planId: string,
    status: CurriculumContentPlan["status"],
    actor: { id: string; name: string }
  ): CurriculumContentPlan {
    const plan = this.curriculumContentPlansMap.get(planId);
    if (!plan) throw new Error("Không tìm thấy kế hoạch");

    plan.status = status;
    plan.updatedAt = new Date().toISOString();

    if (status === "approved") {
      plan.approvedBy = actor.id;
      plan.approvedAt = new Date().toISOString();

      // Update linked gap to approved
      const gap = this.curriculumGapsMap.get(plan.gapId);
      if (gap) {
        gap.status = "approved";
        this.curriculumGapHistoryList.push({
          id: `hist_${Date.now()}`,
          gapId: gap.id,
          action: "PLAN_APPROVED",
          actorId: actor.id,
          actorName: actor.name,
          previousStatus: gap.status,
          newStatus: "approved",
          notes: `Quản trị viên đã phê duyệt kế hoạch biên soạn nội dung ${plan.title}`,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return plan;
  }

  // 7. Audit History
  public getGapHistory(gapId: string): CurriculumGapHistory[] {
    return this.curriculumGapHistoryList
      .filter((h) => h.gapId === gapId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  // 8. Automated Analysis Run (Section 11)
  public runCurriculumAnalysis(params?: {
    triggeredBy?: "manual" | "weekly_schedule" | "monthly_audit" | "content_update_trigger";
    runType?: "full_audit" | "quick_scan" | "single_level";
    targetLanguage?: LanguageCode | "all";
    targetFramework?: CurriculumFramework | "all";
  }): CurriculumAnalysisRun {
    const triggeredBy = params?.triggeredBy || "manual";
    const runType = params?.runType || "full_audit";
    const targetLanguage = params?.targetLanguage || "all";
    const targetFramework = params?.targetFramework || "all";

    const engine = new CurriculumIntelligenceEngine(this.curriculumSettings);
    const snapshot = this.getContentSnapshot();

    const startedAt = new Date().toISOString();
    let germanCoverageSum = 0;
    let germanObjCount = 0;
    let chineseCoverageSum = 0;
    let chineseObjCount = 0;

    let criticalCount = 0;
    let highCount = 0;
    let perfGapCount = 0;
    let currGapCount = 0;

    const filteredObjectives = this.curriculumObjectives.filter((obj) => {
      if (targetLanguage !== "all" && obj.language !== targetLanguage) return false;
      if (targetFramework !== "all" && obj.framework !== targetFramework) return false;
      return true;
    });

    for (const obj of filteredObjectives) {
      const cov = engine.calculateCoverage(obj, snapshot);
      this.curriculumCoverageMap.set(obj.id, cov);

      if (obj.language === "de") {
        germanCoverageSum += cov.coverageScore;
        germanObjCount++;
      } else {
        chineseCoverageSum += cov.coverageScore;
        chineseObjCount++;
      }

      const existingGap = this.curriculumGapsMap.get(`gap_curr_${obj.id}`) || this.curriculumGapsMap.get(`gap_perf_${obj.id}`);

      if (existingGap) {
        // Update current status
        existingGap.evidence.currentCoverageScore = cov.coverageScore;
        existingGap.acceptanceCriteria.currentStatus.lessonsPublished = cov.publishedLessonsCount;
        existingGap.acceptanceCriteria.currentStatus.practicePublished = cov.publishedPracticeCount;
        existingGap.acceptanceCriteria.currentStatus.assessmentPublished = cov.publishedAssessmentsCount;
        existingGap.updatedAt = new Date().toISOString();

        if (existingGap.priority === "critical") criticalCount++;
        else if (existingGap.priority === "high") highCount++;

        if (existingGap.classification === "learner_performance_gap") perfGapCount++;
        else currGapCount++;
      } else {
        const gap = engine.detectGap(obj, cov, snapshot);
        if (gap) {
          this.curriculumGapsMap.set(gap.id, gap);
          if (gap.priority === "critical") criticalCount++;
          else if (gap.priority === "high") highCount++;

          if (gap.classification === "learner_performance_gap") perfGapCount++;
          else currGapCount++;

          this.curriculumGapHistoryList.push({
            id: `hist_${Date.now()}_${gap.id}`,
            gapId: gap.id,
            action: "DISCOVERED_IN_AUDIT",
            actorId: "system_ai_engine",
            actorName: "Curriculum Intelligence Audit",
            previousStatus: "none",
            newStatus: "new",
            notes: `Phát hiện lỗ hổng mới trong phiên rà soát ${runType}.`,
            timestamp: new Date().toISOString(),
          });
        }
      }
    }

    const overallGermanCoverage = germanObjCount > 0 ? Math.round((germanCoverageSum / germanObjCount) * 10) / 10 : 0;
    const overallChineseCoverage = chineseObjCount > 0 ? Math.round((chineseCoverageSum / chineseObjCount) * 10) / 10 : 0;

    const runRecord: CurriculumAnalysisRun = {
      id: `run_${Date.now()}`,
      triggeredBy,
      runType,
      targetLanguage,
      targetFramework,
      status: "completed",
      startedAt,
      completedAt: new Date().toISOString(),
      summary: {
        totalObjectivesChecked: filteredObjectives.length,
        overallGermanCoverage,
        overallChineseCoverage,
        totalGapsDetected: criticalCount + highCount + perfGapCount,
        criticalGapsCount: criticalCount,
        highGapsCount: highCount,
        performanceGapsCount: perfGapCount,
        curriculumGapsCount: currGapCount,
      },
    };

    this.curriculumAnalysisRunsList.unshift(runRecord);
    return runRecord;
  }

  public getAnalysisRuns(): CurriculumAnalysisRun[] {
    return this.curriculumAnalysisRunsList;
  }

  // 9. Settings
  public getCurriculumSettings(): CurriculumIntelligenceSettings {
    return { ...this.curriculumSettings };
  }

  public updateCurriculumSettings(
    newSettings: Partial<CurriculumIntelligenceSettings>
  ): CurriculumIntelligenceSettings {
    this.curriculumSettings = {
      ...this.curriculumSettings,
      ...newSettings,
      weights: {
        ...this.curriculumSettings.weights,
        ...(newSettings.weights || {}),
      },
    };
    return this.curriculumSettings;
  }

  // 10. Student Performance Metrics
  public getStudentPerformanceMetrics(language?: LanguageCode, level?: string): SkillPerformanceMetric[] {
    const objectives = this.getCurriculumObjectives(language ? { language, level } : undefined);
    const snapshot = this.getContentSnapshot();

    const perfMap = new Map();
    for (const obj of objectives) {
      const cov = this.curriculumCoverageMap.get(obj.id);
      const perf = StudentPerformanceIntelligenceService.analyzeObjectivePerformance(obj, {
        results: snapshot.results || [],
        attempts: snapshot.attempts || [],
        questions: snapshot.questions,
        srsReviews: snapshot.srsReviews || [],
        hasCompleteContent: cov?.isComplete ?? false,
        isPublished: cov?.isPublished ?? false,
      });
      perfMap.set(obj.id, perf);
    }

    return StudentPerformanceIntelligenceService.summarizeSkillMetrics(objectives, perfMap);
  }
}

// Export singleton repository instance
export const repository = new ChManyRepository();

