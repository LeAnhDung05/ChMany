import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { LanguageCode, QuestionSkill } from "@/types";
import { ResearchJob } from "@/types/research";
import { researchJobRunner } from "@/services/research/orchestrator/research-job-runner";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const framework = (searchParams.get("framework") as any) || undefined;
    const status = (searchParams.get("status") as any) || undefined;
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
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi khi lấy danh sách tác vụ nghiên cứu" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ success: false, error: "Yêu cầu đăng nhập." }, { status: 401 });
    const userId = user.id;
    const body = await request.json();

    const {
      jobName,
      language,
      framework = language === "de" ? "cefr" : "hsk_3_0",
      targetLevel = language === "de" ? "A1" : "HSK 1",
      subject = "General Language Acquisition",
      skill = "general",
      topic = "Comprehensive Language Skills",
      resourceType = "article",
      sourceCategories = ["institutional", "textbook_ref"],
      keywords = [],
      searchParameters = {
        maxResults: 6,
        minQualityScore: 75,
        contentGenerationEnabled: true,
      },
      autoStart = true,
    } = body;

    if (!jobName || !language) {
      return NextResponse.json(
        { success: false, error: "Thiếu thông tin bắt buộc (jobName, language)" },
        { status: 400 }
      );
    }

    const newJob: ResearchJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdBy: userId,
      jobName,
      language,
      framework,
      targetLevel,
      subject,
      skill,
      topic,
      resourceType,
      sourceCategories,
      keywords: Array.isArray(keywords) && keywords.length > 0 ? keywords : [jobName],
      searchParameters,
      jobStatus: "pending",
      discoveredCount: 0,
      generatedCount: 0,
      createdAt: new Date().toISOString(),
    };

    const saved = await repository.createResearchJob(newJob);

    // If autoStart is requested, trigger runner in background
    if (autoStart) {
      // Fire-and-forget job run in server background
      researchJobRunner.runJob(saved.id).catch((err) => {
        console.error(`Auto-started research job ${saved.id} error:`, err);
      });
    }

    return NextResponse.json({
      success: true,
      job: saved,
      message: autoStart ? "Đã khởi tạo và đang thực thi tác vụ nghiên cứu" : "Đã tạo tác vụ nghiên cứu mới",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi khi tạo tác vụ nghiên cứu" },
      { status: 500 }
    );
  }
}
