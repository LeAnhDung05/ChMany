import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { z } from "zod";

const RegisterSchema = z.object({
  fullName: z.string().min(2, "Họ và tên tối thiểu 2 ký tự"),
  email: z.string().email("Địa chỉ email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải chứa ít nhất 6 ký tự"),
  role: z.enum(["student", "teacher"]).default("student"),
  language: z.enum(["de", "zh"]).default("de"),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch(() => ({}));
    const parsed = RegisterSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu đăng ký không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { fullName, email, password, role, language } = parsed.data;

    // Check existing email
    const existing = await repository.getProfileByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "Địa chỉ email này đã được sử dụng. Vui lòng đăng nhập hoặc sử dụng email khác." },
        { status: 400 }
      );
    }

    const user = await repository.registerUser({
      fullName,
      email,
      password,
      roles: [role],
    });

    // Create default enrollment for registered language
    const enrollment = {
      id: `enr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: user.id,
      languageCode: language,
      targetFramework: language === "de" ? "cefr" : "hsk",
      targetLevel: language === "de" ? "A1" : "HSK 1",
      learningGoal: role === "teacher" ? "teaching" : "exam_prep",
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    await repository.setEnrollment(enrollment);

    const response = NextResponse.json({
      success: true,
      message: "Chúc mừng bạn đã tạo tài khoản thành công!",
      user,
      enrollments: [enrollment],
    });

    // Set cookie for session persistence
    response.cookies.set("auth-user-id", user.id, {
      path: "/",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: "lax",
    });

    return response;
  } catch (error: any) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: error?.message || "Không thể đăng ký tài khoản lúc này." },
      { status: 500 }
    );
  }
}

