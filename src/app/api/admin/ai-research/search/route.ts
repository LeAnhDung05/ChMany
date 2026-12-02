import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { searchService } from "@/services/research/search/search-service";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

const SearchBodySchema = z
  .object({
    query: z.string().trim().min(2).max(200),
    language: z.enum(["de", "zh"]).default("de"),
    maxResults: z.number().int().min(1).max(20).default(5),
  })
  .strict();

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const status = searchService.getProviderStatus();
    return NextResponse.json({
      success: true,
      providerStatus: status,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => null);
    const parsed = SearchBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Từ khóa tìm kiếm không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const results = await searchService.search(parsed.data);

    return NextResponse.json({
      success: true,
      results,
      total: results.length,
      provider: searchService.getProviderStatus(),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}
