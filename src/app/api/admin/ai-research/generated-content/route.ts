import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { LanguageCode, QuestionSkill } from "@/types";
import { GenerationStatus } from "@/types/research";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const researchJobId = searchParams.get("jobId") || undefined;
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const level = searchParams.get("level") || undefined;
    const skill = (searchParams.get("skill") as QuestionSkill | "general") || undefined;
    const status = (searchParams.get("status") as GenerationStatus) || undefined;
    const search = searchParams.get("search") || undefined;

    const content = await repository.getGeneratedLearningContent({
      researchJobId,
      language,
      level,
      skill,
      status,
      search,
    });

    return NextResponse.json({
      success: true,
      content,
      total: content.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi khi lấy danh sách bản thảo nội dung" },
      { status: 500 }
    );
  }
}
