import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { LanguageCode, TrustTier } from "@/types";
import { qualityEvaluator } from "@/services/research/analysis/quality-evaluator";
import { licenseManager } from "@/services/research/analysis/license-manager";
import { ContentSource } from "@/types/research";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const trustTier = (searchParams.get("trustTier") as TrustTier) || undefined;
    const status = searchParams.get("status") || undefined;
    const search = searchParams.get("search") || undefined;

    const sources = await repository.getContentSources({
      language,
      trustTier,
      status: status as any,
      search,
    });

    return NextResponse.json({
      success: true,
      sources,
      total: sources.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi khi lấy danh sách nguồn học liệu" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    // In production enforce admin roles; in local demo allow authorized actions
    const body = await request.json();
    const {
      name,
      domain,
      baseUrl,
      language,
      institution,
      country = "VN",
      description = "",
      sourceType = "institutional_portal",
      targetFrameworks = ["cefr"],
      targetLevels = ["A1", "A2"],
      targetCategories = ["vocabulary", "grammar"],
    } = body;

    if (!name || !baseUrl || !language) {
      return NextResponse.json(
        { success: false, error: "Thiếu thông tin bắt buộc (name, baseUrl, language)" },
        { status: 400 }
      );
    }

    // Auto evaluate quality and license from domain & url
    const quality = qualityEvaluator.evaluateSource(baseUrl, institution);
    const license = licenseManager.detectLicense(baseUrl);

    const parsedDomain = domain || new URL(baseUrl).hostname;

    const newSource: ContentSource = {
      id: `src_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name,
      domain: parsedDomain,
      baseUrl,
      language,
      institution: institution || name,
      country,
      description,
      sourceType,
      trustTier: quality.tier,
      qualityScore: quality.score,
      licenseType: license.licenseType,
      reusePermission: license.reusePermission,
      robotsStatus: "allowed",
      sourceStatus: "active",
      targetFrameworks,
      targetLevels,
      targetCategories,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await repository.createContentSource(newSource);

    return NextResponse.json({
      success: true,
      source: saved,
      message: "Đã thêm nguồn học liệu mới thành công",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi khi tạo mới nguồn học liệu" },
      { status: 500 }
    );
  }
}
