import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser, requireAuth } from "@/lib/auth/server-auth";
import { validateUploadedFile } from "@/lib/validation/upload-security";

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để tải lên tệp tin (Unauthorized)" },
        { status: 401 }
      );
    }

    // 2. Parse form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Vui lòng chọn tệp tin tải lên (File is required)" },
        { status: 400 }
      );
    }

    // 3. Validate file with security engine
    const validation = validateUploadedFile(file.name, file.type, file.size);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // 4. Return safe upload record
    const mockStorageUrl = `/storage/uploads/${validation.category}s/${validation.sanitizedFilename}`;

    return NextResponse.json({
      success: true,
      fileUrl: mockStorageUrl,
      fileName: validation.sanitizedFilename,
      category: validation.category,
      sizeBytes: file.size,
      uploadedBy: authUser.id,
      uploadedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Quá trình tải lên tệp thất bại" },
      { status: error.status || 500 }
    );
  }
}

