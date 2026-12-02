import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { authorizeRoute } from "@/lib/auth/server-auth";

const ADMIN_RESEARCH_ROLES = ["admin", "super_admin", "content_editor"] as const;

const SourcePatchSchema = z
  .object({
    name: z.string().trim().min(2).max(200).optional(),
    baseUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => {
        try {
          const p = new URL(u).protocol;
          return p === "http:" || p === "https:";
        } catch {
          return false;
        }
      }, "Chỉ chấp nhận URL http hoặc https")
      .optional(),
    institution: z.string().trim().max(200).optional(),
    description: z.string().trim().max(2000).optional(),
    sourceStatus: z.enum(["active", "inactive", "under_review", "flagged"]).optional(),
    targetLevels: z.array(z.string().trim().max(40)).max(15).optional(),
  })
  .strict();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const source = await repository.getContentSourceById(id);
    if (!source) {
      return NextResponse.json({ success: false, error: "Nguồn không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, source });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authorizeRoute(request, [...ADMIN_RESEARCH_ROLES]);
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const rawBody = await request.json().catch(() => null);
    const parsed = SourcePatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu cập nhật nguồn không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await repository.updateContentSource(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Nguồn không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, source: updated });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const deleted = await repository.deleteContentSource(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Nguồn không tồn tại" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Đã xóa nguồn thành công" });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Lỗi máy chủ" },
      { status: 500 }
    );
  }
}
