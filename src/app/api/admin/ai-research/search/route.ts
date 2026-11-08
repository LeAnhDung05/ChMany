import { NextRequest, NextResponse } from "next/server";
import { searchService } from "@/services/research/search/search-service";
import { LanguageCode } from "@/types";

export async function GET() {
  try {
    const status = searchService.getProviderStatus();
    return NextResponse.json({
      success: true,
      providerStatus: status,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, language = "de", maxResults = 5 } = body;

    if (!query) {
      return NextResponse.json({ success: false, error: "Thiếu từ khóa tìm kiếm" }, { status: 400 });
    }

    const results = await searchService.search({
      query,
      language: language as LanguageCode,
      maxResults,
    });

    return NextResponse.json({
      success: true,
      results,
      total: results.length,
      provider: searchService.getProviderStatus(),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
