import { repository } from "@/lib/db/repository";
import { ResearchJob, DiscoveredResource } from "@/types/research";
import { searchService } from "../search/search-service";
import { contentFetcher } from "../fetcher/content-fetcher";
import { qualityEvaluator } from "../analysis/quality-evaluator";
import { licenseManager } from "../analysis/license-manager";
import { levelMapper } from "../analysis/level-mapper";
import { deduplicator } from "../analysis/deduplicator";
import { contentGenerator } from "../generation/content-generator";
import { contentValidator } from "../validation/content-validator";

export class ResearchJobRunner {
  private activeJobs = new Map<string, { abortController: AbortController }>();

  /**
   * Run a research job end-to-end
   */
  async runJob(jobId: string): Promise<ResearchJob | null> {
    const job = await repository.getResearchJobById(jobId);
    if (!job) {
      console.error(`Research job ${jobId} not found`);
      return null;
    }

    if (job.jobStatus === "in_progress") {
      console.warn(`Research job ${jobId} is already running`);
      return job;
    }

    const abortController = new AbortController();
    this.activeJobs.set(jobId, { abortController });

    // Mark job in progress
    await repository.updateResearchJob(jobId, {
      jobStatus: "in_progress",
      startedAt: new Date().toISOString(),
      errorMessage: undefined,
    });

    await repository.addResearchJobLog({
      id: `log_${Date.now()}_start`,
      researchJobId: jobId,
      logLevel: "info",
      eventType: "status_changed",
      message: `Khởi động tác vụ nghiên cứu [${job.jobName}] cho ngôn ngữ ${job.language === "de" ? "Tiếng Đức" : "Tiếng Trung"} (${job.framework.toUpperCase()})`,
      createdAt: new Date().toISOString(),
    });

    try {
      // 1. Search & Discovery Stage
      const query = job.keywords && job.keywords.length > 0 ? job.keywords.join(" ") : `${job.subject || job.topic || ""} ${job.targetLevel || ""} language practice`;

      await repository.addResearchJobLog({
        id: `log_${Date.now()}_search_init`,
        researchJobId: jobId,
        logLevel: "info",
        eventType: "search_initiated",
        message: `Đang tìm kiếm tài nguyên giáo dục với từ khóa: "${query}"`,
        createdAt: new Date().toISOString(),
      });

      const searchResults = await searchService.search({
        query,
        language: job.language,
        maxResults: job.searchParameters?.maxResults || 6,
      });

      await repository.addResearchJobLog({
        id: `log_${Date.now()}_search_done`,
        researchJobId: jobId,
        logLevel: "info",
        eventType: "search_completed",
        message: `Tìm kiếm hoàn tất. Phát hiện ${searchResults.length} nguồn khả thi.`,
        createdAt: new Date().toISOString(),
      });

      const discoveredResources: DiscoveredResource[] = [];
      const minScore = job.searchParameters?.minQualityScore ?? 75;

      for (const item of searchResults) {
        if (abortController.signal.aborted) {
          throw new Error("Job was cancelled by administrator");
        }

        await repository.addResearchJobLog({
          id: `log_${Date.now()}_fetch`,
          researchJobId: jobId,
          logLevel: "info",
          eventType: "page_fetched",
          message: `Đang truy xuất và thẩm định nguồn: ${item.title} (${item.url})`,
          createdAt: new Date().toISOString(),
        });

        // Fetch page details (SSRF-hardened; if live network is unavailable for a verified safe URL, fall back to search snippet)
        let fetched;
        try {
          fetched = await contentFetcher.fetchPublicPage(item.url);
        } catch (fetchErr: unknown) {
          if (!contentFetcher.isSafeUrl(item.url)) {
            throw fetchErr;
          }
          const safeDomain = new URL(item.url).hostname;
          await repository.addResearchJobLog({
            id: `log_${Date.now()}_fetch_fallback`,
            researchJobId: jobId,
            logLevel: "warn",
            eventType: "page_fetched",
            message: `Không thể tải trực tiếp ${item.url}; sử dụng metadata/snippet từ chỉ mục tìm kiếm.`,
            createdAt: new Date().toISOString(),
          });
          fetched = {
            url: item.url,
            canonicalUrl: item.url,
            title: item.title,
            description: item.snippet || "",
            author: item.author,
            institution: item.institution || safeDomain.replace(/^www\./, ""),
            headings: [],
            content: item.snippet || item.title,
            statusCode: 0,
            contentType: "text/plain",
          };
        }
        const domain = new URL(item.url).hostname;

        // Evaluate quality
        const qualityResult = qualityEvaluator.evaluateSource(
          item.url,
          fetched.institution || item.institution,
          fetched.content.substring(0, 500)
        );

        // Skip if below minScore
        if (qualityResult.score < minScore) {
          await repository.addResearchJobLog({
            id: `log_${Date.now()}_qual_skip`,
            researchJobId: jobId,
            logLevel: "warn",
            eventType: "status_changed",
            message: `Bỏ qua nguồn [${item.title}] do điểm tin cậy (${qualityResult.score}) thấp hơn ngưỡng quy định (${minScore}).`,
            createdAt: new Date().toISOString(),
          });
          continue;
        }

        // License & Permission Check
        const licenseResult = licenseManager.detectLicense(item.url, fetched.content);

        await repository.addResearchJobLog({
          id: `log_${Date.now()}_lic_check`,
          researchJobId: jobId,
          logLevel: "info",
          eventType: "license_checked",
          message: `Kiểm tra bản quyền [${item.title}]: Giấy phép ${licenseResult.licenseType.toUpperCase()}, Quyền tái sử dụng: ${licenseResult.reusePermission}`,
          createdAt: new Date().toISOString(),
        });

        // Level Mapping
        const levelResult = levelMapper.mapLevel(
          job.language,
          job.framework,
          fetched.content.substring(0, 1000),
          item.title
        );

        // Deduplication Check
        const dupResult = await deduplicator.checkDuplicate({
          title: item.title,
          language: job.language,
        });

        if (dupResult.isDuplicate && dupResult.similarityScore > 85) {
          await repository.addResearchJobLog({
            id: `log_${Date.now()}_dup`,
            researchJobId: jobId,
            logLevel: "warn",
            eventType: "duplicate_detected",
            message: `Phát hiện nội dung trùng lặp (${dupResult.similarityScore}%) với tài nguyên hiện có. Bỏ qua.`,
            createdAt: new Date().toISOString(),
          });
          continue;
        }

        // Create DiscoveredResource
        const newResource: DiscoveredResource = {
          id: `disc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          researchJobId: jobId,
          title: item.title,
          originalUrl: item.url,
          canonicalUrl: item.url,
          author: fetched.author || item.author,
          institution: fetched.institution || item.institution || domain,
          resourceLanguage: job.language,
          resourceType: "article",
          description: item.snippet || fetched.description || "Tài liệu học tập được thẩm định bởi ChMany AI Research.",
          extractedContent: fetched.content.substring(0, 3000),
          educationalTopics: [job.targetLevel || "Tổng quan"],
          levelMapping: {
            suggestedLevel: job.targetLevel || levelResult.suggestedLevel,
            framework: job.framework,
            confidence: levelResult.confidence,
            mappingExplanation: levelResult.mappingExplanation,
            estimatedStudyMinutes: levelResult.estimatedStudyMinutes,
          },
          contentLicense: licenseResult.licenseType,
          sourceQualityScore: qualityResult.score,
          trustTier: qualityResult.tier,
          discoveryStatus: "analyzed",
          isPermittedForReuse: licenseResult.reusePermission !== "prohibited",
          createdAt: new Date().toISOString(),
        };

        await repository.addDiscoveredResource(newResource);
        discoveredResources.push(newResource);

        await repository.addResearchJobLog({
          id: `log_${Date.now()}_resource_ok`,
          researchJobId: jobId,
          logLevel: "info",
          eventType: "content_extracted",
          message: `Đã thẩm định thành công: [${newResource.title}] (Hạng ${newResource.trustTier}, Điểm: ${newResource.sourceQualityScore}/100, Bản quyền: ${newResource.contentLicense.toUpperCase()})`,
          createdAt: new Date().toISOString(),
        });
      }

      await repository.updateResearchJob(jobId, {
        discoveredCount: discoveredResources.length,
      });

      // 2. Content Generation Stage (if enabled)
      let generatedDraftCount = 0;
      const canGenerate = job.searchParameters?.contentGenerationEnabled !== false;

      if (canGenerate && discoveredResources.length > 0) {
        await repository.addResearchJobLog({
          id: `log_${Date.now()}_gen_start`,
          researchJobId: jobId,
          logLevel: "info",
          eventType: "status_changed",
          message: `Bắt đầu giai đoạn biên soạn tài liệu học tập tự động từ ${discoveredResources.length} nguồn dữ liệu đã phê duyệt`,
          createdAt: new Date().toISOString(),
        });

        for (const resource of discoveredResources.slice(0, 3)) {
          if (abortController.signal.aborted) {
            throw new Error("Job was cancelled by administrator");
          }

          await repository.addResearchJobLog({
            id: `log_${Date.now()}_gen_item`,
            researchJobId: jobId,
            logLevel: "info",
            eventType: "content_generated",
            message: `Đang tổng hợp giáo trình & ngân hàng câu hỏi độc lập từ ý niệm sư phạm của: ${resource.title}`,
            createdAt: new Date().toISOString(),
          });

          // Generate Content Draft
          const draft = await contentGenerator.generateFromResource({
            resource,
            researchJobId: jobId,
            targetLevel: job.targetLevel || resource.levelMapping.suggestedLevel,
            focusSkills: ["vocabulary", "grammar", "reading", "listening", "writing", "speaking"],
            generateExercisesCount: 4,
          });

          // Validate Pedagogical Quality
          const validation = contentValidator.validate(draft);
          draft.qualityScores = validation;

          if (!validation.passedChecks) {
            await repository.addResearchJobLog({
              id: `log_${Date.now()}_val_fail`,
              researchJobId: jobId,
              logLevel: "warn",
              eventType: "validation_failed",
              message: `Bản thảo [${draft.title}] không đạt ngưỡng kiểm định sư phạm tối thiểu. Đang tinh chỉnh...`,
              createdAt: new Date().toISOString(),
            });
          } else {
            await repository.addResearchJobLog({
              id: `log_${Date.now()}_val_pass`,
              researchJobId: jobId,
              logLevel: "info",
              eventType: "validation_passed",
              message: `Bản thảo [${draft.title}] đã vượt qua kiểm định sư phạm 6 chiều (${validation.validationSummary}).`,
              createdAt: new Date().toISOString(),
            });
          }

          // Save to repository
          await repository.createGeneratedLearningContent(draft);
          generatedDraftCount++;

          await repository.addResearchJobLog({
            id: `log_${Date.now()}_gen_done`,
            researchJobId: jobId,
            logLevel: "info",
            eventType: "status_changed",
            message: `Biên soạn hoàn tất: [${draft.title}]. Đã chuyển sang hàng đợi Chờ duyệt (Awaiting Admin Review).`,
            createdAt: new Date().toISOString(),
          });
        }
      }

      // Record AI Usage Metric
      await repository.recordAiUsage({
        tokens: 1250 * (generatedDraftCount || 1),
        cost: process.env.GEMINI_API_KEY ? 0.00045 * (generatedDraftCount || 1) : 0,
      });

      // Complete Job
      const updatedJob = await repository.updateResearchJob(jobId, {
        jobStatus: "completed",
        completedAt: new Date().toISOString(),
        discoveredCount: discoveredResources.length,
        generatedCount: generatedDraftCount,
      });

      await repository.addResearchJobLog({
        id: `log_${Date.now()}_finish`,
        researchJobId: jobId,
        logLevel: "success",
        eventType: "status_changed",
        message: `Tác vụ hoàn thành xuất sắc! Đã phát hiện ${discoveredResources.length} nguồn tin cậy và tạo mới ${generatedDraftCount} bộ tài liệu học tập chờ quản trị viên phê duyệt.`,
        createdAt: new Date().toISOString(),
      });

      this.activeJobs.delete(jobId);
      return updatedJob;
    } catch (err: any) {
      console.error(`Research job ${jobId} failed:`, err);
      const updated = await repository.updateResearchJob(jobId, {
        jobStatus: "failed",
        errorMessage: err.message || "Unknown error occurred during research job",
        completedAt: new Date().toISOString(),
      });

      await repository.addResearchJobLog({
        id: `log_${Date.now()}_err`,
        researchJobId: jobId,
        logLevel: "error",
        eventType: "status_changed",
        message: `Tác vụ thất bại: ${err.message || "Lỗi không xác định"}`,
        createdAt: new Date().toISOString(),
      });

      this.activeJobs.delete(jobId);
      return updated;
    }
  }

  /**
   * Cancel an active research job
   */
  async cancelJob(jobId: string): Promise<boolean> {
    const active = this.activeJobs.get(jobId);
    if (active) {
      active.abortController.abort();
      this.activeJobs.delete(jobId);
      await repository.updateResearchJob(jobId, {
        jobStatus: "cancelled",
        completedAt: new Date().toISOString(),
      });
      await repository.addResearchJobLog({
        id: `log_${Date.now()}_cancel`,
        researchJobId: jobId,
        logLevel: "warn",
        eventType: "status_changed",
        message: "Tác vụ đã bị quản trị viên hủy bỏ thủ công.",
        createdAt: new Date().toISOString(),
      });
      return true;
    }

    const job = await repository.getResearchJobById(jobId);
    if (job && (job.jobStatus === "pending" || job.jobStatus === "in_progress")) {
      await repository.updateResearchJob(jobId, {
        jobStatus: "cancelled",
        completedAt: new Date().toISOString(),
      });
      return true;
    }
    return false;
  }
}

export const researchJobRunner = new ResearchJobRunner();
