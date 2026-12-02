import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { LanguageCode } from "@/types";
import { ResearchJob, JobStatus } from "@/types/research";
import { researchJobRunner } from "@/services/research/orchestrator/research-job-runner";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

const CreateJobSchema = z.object({
  jobName: z.string().trim().min(2).max(200),
  language: z.enum(["de", "zh"]),
  framework: z.enum(["cefr", "hsk_legacy", "hsk_3_0", "tocfl"]).optional(),
  targetLevel: z.string().trim().min(1).max(40).optional(),
  subject: z.string().trim().max(160).optional(),
  skill: z
    .enum(["listening", "reading", "writing", "speaking", "grammar", "vocabulary", "general"])
    .optional(),
  topic: z.string().trim().max(200).optional(),
  resourceType: z.string().trim().max(80).optional(),
  sourceCategories: z.array(z.string().trim().max(60)).max(10).optional(),
  keywords: z.array(z.string().trim().max(100)).max(20).optional(),
  searchParameters: z
    .object({
      maxResults: z.number().int().min(1).max(20).default(6),
      minQualityScore: z.number().min(0).max(100).default(75),
      contentGenerationEnabled: z.boolean().default(true),
    })
    .optional(),
  autoStart: z.boolean().optional().default(true),
});

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const framework = (searchParams.get("framework") as ResearchJob["framework"]) || undefined;
    const status = (searchParams.get("status") as JobStatus) || undefined;
    const search = searchParams.get("search") || undefined;

    const jobs = await repository.getResearchJobs({
      language,
      framework,
      status,
      search,
    });

    return NextResponse.json({
      success: true,
      jobs,
      total: jobs.length,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Lỗi khi lấy danh sách tác vụ nghiên cứu",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = CreateJobSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Thiếu hoặc sai thông tin tác vụ nghiên cứu",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const newJob: ResearchJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdBy: auth.user.id,
      jobName: data.jobName,
      language: data.language,
      framework: data.framework ?? (data.language === "de" ? "cefr" : "hsk_3_0"),
      targetLevel: data.targetLevel ?? (data.language === "de" ? "A1" : "HSK 1"),
      subject: data.subject ?? "General Language Acquisition",
      skill: data.skill ?? "general",
      topic: data.topic ?? "Comprehensive Language Skills",
      resourceType: data.resourceType ?? "article",
      sourceCategories: data.sourceCategories ?? ["institutional", "textbook_ref"],
      keywords: data.keywords && data.keywords.length > 0 ? data.keywords : [data.jobName],
      searchParameters: data.searchParameters ?? {
        maxResults: 6,
        minQualityScore: 75,
        contentGenerationEnabled: true,
      },
      jobStatus: "pending",
      discoveredCount: 0,
      generatedCount: 0,
      createdAt: new Date().toISOString(),
    };

    const saved = await repository.createResearchJob(newJob);

    if (data.autoStart) {
      // Await execution directly instead of fire-and-forget (serverless functions freeze after response)
      const finished = await researchJobRunner.runJob(saved.id).catch((err) => {
        console.error(`Auto-started research job ${saved.id} error:`, err);
        return saved;
      });
      return NextResponse.json({
        success: true,
        job: finished || saved,
        message: "Đã khởi tạo và thực thi tác vụ nghiên cứu",
      });
    }

    return NextResponse.json({
      success: true,
      job: saved,
      message: "Đã tạo tác vụ nghiên cứu mới",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi khi tạo tác vụ nghiên cứu",
      },
      { status: 500 }
    );
  }
}
