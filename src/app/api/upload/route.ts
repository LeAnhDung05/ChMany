import { NextRequest, NextResponse } from "next/server";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { validateUploadedFile } from "@/lib/validation/upload-security";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

const UPLOAD_ROLES = ["admin", "super_admin", "content_editor", "teacher"] as const;

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, [...UPLOAD_ROLES]);
  if (auth.response) return auth.response;

  const rateLimited = await enforceRateLimitAsync(
    request,
    { namespace: "cms:upload", limit: 30, windowMs: 15 * 60_000 },
    auth.user.id
  );
  if (rateLimited) return rateLimited;

  if (!hasAdminSecretConfigured()) {
    return NextResponse.json(
      {
        error:
          "Tải tệp lên chưa khả dụng vì máy chủ chưa cấu hình SUPABASE_SECRET_KEY / Supabase Storage.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng đính kèm tệp hợp lệ trong trường 'file'." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const validation = validateUploadedFile(
      file.name,
      file.type,
      file.size,
      new Uint8Array(arrayBuffer)
    );
    if (!validation.isValid || !validation.sanitizedFilename) {
      return NextResponse.json(
        { error: validation.error || "Tệp tải lên không vượt qua kiểm tra bảo mật." },
        { status: 400 }
      );
    }

    const bucket = process.env.NEXT_PUBLIC_STORAGE_BUCKET?.trim() || "chmany-assets";
    const folder = validation.category === "audio" ? "audio" : "images";
    const storagePath = `${folder}/${validation.sanitizedFilename}`;

    const admin = createAdminClient();
    const { error: uploadError } = await admin.storage
      .from(bucket)
      .upload(storagePath, Buffer.from(arrayBuffer), {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message || "Không thể lưu tệp lên Supabase Storage." },
        { status: 502 }
      );
    }

    const { data: publicUrlData } = admin.storage.from(bucket).getPublicUrl(storagePath);

    return NextResponse.json(
      {
        success: true,
        bucket,
        path: storagePath,
        category: validation.category,
        url: publicUrlData.publicUrl,
        size: file.size,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi máy chủ khi tải tệp lên." },
      { status: 500 }
    );
  }
}
