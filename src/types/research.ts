import { LanguageCode, QuestionSkill, QuestionType } from "./index";

export type TrustTier = "TIER_A" | "TIER_B" | "TIER_C" | "TIER_D";

export type SourceType =
  | "official_authority"
  | "university"
  | "language_institute"
  | "educational_portal"
  | "grammar_reference"
  | "dictionary"
  | "podcast_media"
  | "open_repository"
  | "unverified";

export type LicenseType =
  | "public_domain"
  | "cc0"
  | "cc_by"
  | "cc_by_sa"
  | "cc_by_nc"
  | "cc_by_nc_sa"
  | "cc_by_nc_nd"
  | "cc_by_nd"
  | "all_rights_reserved"
  | "permission_required"
  | "unknown"
  | "link_only";

export type ReusePermission =
  | "full_reproduce"
  | "attribution_required"
  | "summary_only"
  | "synthesis_only"
  | "link_only"
  | "prohibited";

export type JobStatus =
  | "pending"
  | "in_progress"
  | "searching"
  | "analyzing"
  | "extracting"
  | "generating"
  | "validating"
  | "awaiting_review"
  | "completed"
  | "failed"
  | "cancelled"
  | "paused";

export type GenerationContentType =
  | "vocabulary_pack"
  | "grammar_breakdown"
  | "dialogue_listening"
  | "reading_passage"
  | "writing_rubric"
  | "speaking_prompt"
  | "exercise_bank"
  | "integrated_lesson"
  | "lesson_bundle";

export type GenerationStatus =
  | "draft"
  | "validating"
  | "validation_failed"
  | "awaiting_approval"
  | "approved"
  | "rejected"
  | "published"
  | "archived";

export interface ContentSource {
  id: string;
  name: string;
  domain: string;
  baseUrl: string;
  language: LanguageCode;
  institution: string;
  country: string;
  description: string;
  sourceType: SourceType;
  trustTier: TrustTier;
  qualityScore: number; // 0 - 100
  licenseType: LicenseType;
  licenseUrl?: string;
  reusePermission: ReusePermission;
  robotsStatus: "allowed" | "restricted" | "disallowed" | "unknown";
  sourceStatus: "active" | "inactive" | "under_review" | "flagged";
  targetFrameworks: string[];
  targetLevels: string[];
  targetCategories: string[];
  lastCheckedAt?: string;
  lastSuccessfulScanAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchJob {
  id: string;
  createdBy: string;
  jobName: string;
  language: LanguageCode;
  framework: "cefr" | "hsk_legacy" | "hsk_3_0" | "tocfl";
  targetLevel: string;
  subject: string;
  skill: QuestionSkill | "general";
  topic: string;
  resourceType: string;
  sourceCategories: string[];
  keywords: string[];
  searchParameters: {
    maxResults: number;
    minQualityScore: number;
    dateRange?: string;
    contentGenerationEnabled: boolean;
    autoScheduleEnabled?: boolean;
  };
  jobStatus: JobStatus;
  discoveredCount: number;
  generatedCount: number;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  createdAt: string;
}

export interface DiscoveredResource {
  id: string;
  researchJobId: string;
  sourceId?: string;
  title: string;
  originalUrl: string;
  canonicalUrl: string;
  author?: string;
  institution?: string;
  publicationDate?: string;
  lastUpdatedDate?: string;
  resourceLanguage: LanguageCode;
  resourceType: "article" | "exercise_sheet" | "audio_dialogue" | "grammar_guide" | "vocab_list" | "exam_spec" | "curriculum";
  description: string;
  extractedContent?: string;
  educationalTopics: string[];
  levelMapping: {
    suggestedLevel: string;
    framework: string;
    confidence: number; // 0 - 100
    mappingExplanation: string;
    estimatedStudyMinutes?: number;
  };
  contentLicense: LicenseType;
  sourceQualityScore: number;
  trustTier: TrustTier;
  discoveryStatus: "discovered" | "analyzed" | "content_extracted" | "used_for_generation" | "ignored" | "flagged";
  isPermittedForReuse: boolean;
  createdAt: string;
}

export interface ContentProvenance {
  id: string;
  generatedContentId: string;
  discoveredResourceId: string;
  sourceUrl: string;
  sourceTitle: string;
  author?: string;
  institution?: string;
  license: LicenseType;
  attribution: string;
  evidenceDescription: string;
  createdAt: string;
}

export interface ContentValidationScores {
  linguisticAccuracy: number; // 0 - 100
  educationalQuality: number; // 0 - 100
  levelAppropriateness: number; // 0 - 100
  sourceConfidence: number; // 0 - 100
  originality: number; // 0 - 100
  citationCompleteness: number; // 0 - 100
  validationSummary: string;
  passedChecks: boolean;
  flaggedIssues: string[];
}

export interface ContentDeduplicationCheck {
  isDuplicate: boolean;
  similarityScore: number; // 0 - 100
  matchedContentId?: string;
  matchedContentTitle?: string;
  recommendation: "none" | "merge" | "update" | "reject";
}

export interface GeneratedLearningContent {
  id: string;
  researchJobId: string;
  sourceDiscoveryIds: string[];
  title: string;
  language: LanguageCode;
  framework: "cefr" | "hsk_legacy" | "hsk_3_0" | "tocfl";
  level: string;
  skill: QuestionSkill | "general";
  contentType: GenerationContentType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  structuredContent: any;
  learningObjectives: string[];
  qualityScores: ContentValidationScores;
  generationModel: string;
  generationStatus: GenerationStatus;
  provenance: ContentProvenance[];
  duplicateCheck: ContentDeduplicationCheck;
  reviewerId?: string;
  reviewerName?: string;
  reviewNotes?: string;
  approvedAt?: string;
  publishedAt?: string;
  targetLessonId?: string;
  targetCourseId?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContentReview {
  id: string;
  generatedContentId: string;
  reviewerId: string;
  reviewerName: string;
  reviewStatus: "approved" | "rejected" | "request_changes";
  reviewNotes: string;
  accuracyFeedback?: string;
  licenseFeedback?: string;
  reviewedAt: string;
}

export interface ResearchJobLog {
  id: string;
  researchJobId: string;
  logLevel: "info" | "warn" | "error" | "success";
  eventType:
    | "search_initiated"
    | "search_completed"
    | "page_fetched"
    | "content_extracted"
    | "license_checked"
    | "level_mapped"
    | "duplicate_detected"
    | "content_generated"
    | "validation_passed"
    | "validation_failed"
    | "status_changed";
  message: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface SourceChangeHistory {
  id: string;
  sourceId: string;
  oldVersionHash: string;
  newVersionHash: string;
  detectedAt: string;
  changeSummary: string;
}

export interface BookmarkedResource {
  id: string;
  userId: string;
  resourceId: string;
  createdAt: string;
}

export interface ResearchSchedule {
  id: string;
  name: string;
  language: LanguageCode;
  cronExpression: string;
  frequency: "daily" | "weekly" | "monthly";
  jobTemplate: Partial<ResearchJob>;
  isEnabled: boolean;
  lastRunAt?: string;
  nextRunAt?: string;
}

export interface AiUsageMetric {
  id: string;
  date: string;
  searchQueriesCount: number;
  aiCallsCount: number;
  tokensConsumed: number;
  contentGeneratedCount: number;
  estimatedCostUsd: number;
  providerBreakdown: Record<string, { calls: number; tokens: number; cost: number }>;
}
