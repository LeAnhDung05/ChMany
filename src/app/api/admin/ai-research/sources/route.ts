import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { LanguageCode, TrustTier } from "@/types";
import { qualityEvaluator } from "@/services/research/analysis/quality-evaluator";
import { licenseManager } from "@/services/research/analysis/license-manager";
import { ContentSource } from "@/types/research";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

const SafeHttpUrlSchema = z
  .string()
  .trim()
  .url("URL nguồn không hợp lệ")
  .refine((u) => {
    try {
      const p = new URL(u).protocol;
      return p === "http:" || p === "https:";
    } catch {
      return false;
    }
  }, "Chỉ chấp nhận URL http hoặc https");

const CreateSourceSchema = z.object({
  name: z.string().trim().min(2).max(200),
  domain: z.string().trim().max(200).optional(),
  baseUrl: SafeHttpUrlSchema,
  language: z.enum(["de", "zh"]),
  institution: z.string().trim().max(200).optional(),
  country: z.string().trim().max(60).optional().default("VN"),
  description: z.string().trim().max(2000).optional().default(""),
  sourceType: z
    .enum([
      "official_authority",
      "university",
      "language_institute",
      "educational_portal",
      "grammar_reference",
      "dictionary",
      "podcast_media",
      "open_repository",
      "unverified",
    ])
    .optional()
    .default("educational_portal"),
  targetFrameworks: z.array(z.string().trim().max(40)).max(10).optional().default(["cefr"]),
  targetLevels: z.array(z.string().trim().max(40)).max(15).optional().default(["A1", "A2"]),
  targetCategories: z
    .array(z.string().trim().max(40))
    .max(15)
    .optional()
    .default(["vocabulary", "grammar"]),
});

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const trustTier = (searchParams.get("trustTier") as TrustTier) || undefined;
    const status = (searchParams.get("status") as ContentSource["sourceStatus"]) || undefined;
    const search = searchParams.get("search") || undefined;

    const sources = await repository.getContentSources({
      language,
      trustTier,
      status,
      search,
    });

    return NextResponse.json({
      success: true,
      sources,
      total: sources.length,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Lỗi khi lấy danh sách nguồn học liệu",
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
    const parsed = CreateSourceSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Thông tin nguồn học liệu không hợp lệ (name, baseUrl http/https, language)",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const quality = qualityEvaluator.evaluateSource(data.baseUrl, data.institution);
    const license = licenseManager.detectLicense(data.baseUrl);
    const parsedDomain = data.domain || new URL(data.baseUrl).hostname;

    const newSource: ContentSource = {
      id: `src_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: data.name,
      domain: parsedDomain,
      baseUrl: data.baseUrl,
      language: data.language,
      institution: data.institution || data.name,
      country: data.country,
      description: data.description,
      sourceType: data.sourceType,
      trustTier: quality.tier,
      qualityScore: quality.score,
      licenseType: license.licenseType,
      reusePermission: license.reusePermission,
      robotsStatus: "allowed",
      sourceStatus: "active",
      targetFrameworks: data.targetFrameworks as ContentSource["targetFrameworks"],
      targetLevels: data.targetLevels,
      targetCategories: data.targetCategories,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await repository.createContentSource(newSource);

    return NextResponse.json({
      success: true,
      source: saved,
      message: "Đã thêm nguồn học liệu mới thành công",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi khi tạo mới nguồn học liệu",
      },
      { status: 500 }
    );
  }
}
