import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { LanguageCode, TrustTier } from "@/types";
import { searchService } from "@/services/research/search/search-service";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

const ManualDiscoverySchema = z
  .object({
    url: z
      .string()
      .trim()
      .url("Địa chỉ URL không hợp lệ")
      .refine((u) => {
        try {
          const p = new URL(u).protocol;
          return p === "http:" || p === "https:";
        } catch {
          return false;
        }
      }, "Chỉ chấp nhận URL giao thức http/https"),
    jobId: z.string().trim().max(120).optional(),
  })
  .strict();

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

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
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Lỗi khi lấy danh sách tài nguyên đã phát hiện",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = ManualDiscoverySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Địa chỉ URL cần nhập thủ công không hợp lệ",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const discovery = await searchService.importManualUrl(parsed.data.url, parsed.data.jobId);

    return NextResponse.json({
      success: true,
      discovery,
      message: "Đã trích xuất và thẩm định URL thủ công thành công",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi khi nhập URL thủ công",
      },
      { status: 400 }
    );
  }
}
