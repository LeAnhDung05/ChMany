import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { z } from "zod";

const LoginSchema = z.object({
  email: z.string().email("Địa chỉ email không hợp lệ"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch(() => ({}));
    const parsed = LoginSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Thông tin đăng nhập không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    const user = await repository.authenticateUser(email, password);
    if (!user) {
      return NextResponse.json(
        { error: "Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại." },
        { status: 401 }
      );
    }

    const enrollments = await repository.getEnrollments(user.id);

    const response = NextResponse.json({
      success: true,
      message: `Chào mừng trở lại, ${user.fullName}!`,
      user,
      enrollments,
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
    console.error("Login error:", error);
    return NextResponse.json(
      { error: error?.message || "Không thể đăng nhập lúc này." },
      { status: 500 }
    );
  }
}

