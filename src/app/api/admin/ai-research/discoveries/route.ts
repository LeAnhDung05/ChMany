import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { LanguageCode, TrustTier } from "@/types";
import { searchService } from "@/services/research/search/search-service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const researchJobId = searchParams.get("jobId") || undefined;
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const trustTier = (searchParams.get("trustTier") as TrustTier) || undefined;
    const permittedOnly = searchParams.get("permittedOnly") === "true";
    const search = searchParams.get("search") || undefined;

    const discoveries = await repository.getDiscoveredResources({
      researchJobId,
      language,
      trustTier,
      permittedOnly,
      search,
    });

    return NextResponse.json({
      success: true,
      discoveries,
      total: discoveries.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi khi lấy danh sách tài nguyên đã phát hiện" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, jobId } = body;

    if (!url) {
      return NextResponse.json(
        { success: false, error: "Thiếu địa chỉ URL cần nhập thủ công" },
        { status: 400 }
      );
    }

    const discovery = await searchService.importManualUrl(url, jobId);

    return NextResponse.json({
      success: true,
      discovery,
      message: "Đã trích xuất và thẩm định URL thủ công thành công",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi khi nhập URL thủ công" },
      { status: 500 }
    );
  }
}
