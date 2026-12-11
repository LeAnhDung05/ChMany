import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, authUnavailableMessage, getSiteUrl } from "@/lib/supabase/config";
import { getProfileForAuthUser, getUserEnrollments } from "@/lib/auth/server-auth";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import { validatePasswordSecurity } from "@/lib/security/password-policy";
import {
  CURRENT_PRIVACY_VERSION,
  CURRENT_TERMS_VERSION,
  hashIdentifierForAudit,
} from "@/lib/legal/versions";

const RegisterSchema = z.object({
  fullName: z.string().trim().min(2, "Họ và tên tối thiểu 2 ký tự").max(100),
  email: z.string().email("Địa chỉ email không hợp lệ").max(254),
  password: z.string().min(8, "Mật khẩu phải chứa ít nhất 8 ký tự").max(128),
  role: z.string().optional().default("student"),
  language: z.enum(["de", "zh"]).default("de"),
  termsAccepted: z.boolean().optional(),
  termsVersion: z.string().trim().max(40).optional(),
  privacyVersion: z.string().trim().max(40).optional(),
});

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimitAsync(request, {
    namespace: "auth:register",
    limit: 8,
    windowMs: 15 * 60 * 1000,
    failClosed: true,
  });
  if (limited) return limited;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = RegisterSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu đăng ký không hợp lệ", details: parsed.error.issues },
      { status: 400 }
    );
  }
  if (parsed.data.role !== "student") {
    return NextResponse.json(
      {
        error:
          "Không thể tự đăng ký vai trò giảng viên hoặc quản trị viên. Hệ thống chỉ mở đăng ký cho Học viên; tài khoản Quản trị (Admin) và Giảng viên được cấp riêng.",
      },
      { status: 403 }
    );
  }
  if (parsed.data.termsAccepted !== true) {
    return NextResponse.json(
      {
        error: "Bạn cần đồng ý với Điều khoản sử dụng và Chính sách bảo mật trước khi đăng ký.",
        code: "TERMS_NOT_ACCEPTED",
      },
      { status: 400 }
    );
  }

  const passwordCheck = await validatePasswordSecurity(parsed.data.password, {
    email: parsed.data.email,
  });
  if (!passwordCheck.allowed) {
    return NextResponse.json(
      {
        error: passwordCheck.error || "Mật khẩu chưa đạt yêu cầu bảo mật.",
        code: passwordCheck.code || "WEAK_PASSWORD",
      },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }

  const termsAcceptedAt = new Date().toISOString();
  const termsVersion = parsed.data.termsVersion || CURRENT_TERMS_VERSION;
  const privacyVersion = parsed.data.privacyVersion || CURRENT_PRIVACY_VERSION;
  const rawIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    null;
  const consentIpHash = hashIdentifierForAudit(rawIp);
  const consentUserAgent = (request.headers.get("user-agent") || "").slice(0, 200) || null;

  try {
    const supabase = createClient();
    const { data: existingSession } = await supabase.auth.getUser();
    if (existingSession.user) {
      return NextResponse.json(
        { error: "Hãy đăng xuất trước khi đăng ký tài khoản mới." },
        { status: 409 }
      );
    }
    const emailRedirectTo = new URL("/auth/callback", getSiteUrl()).toString();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email.trim().toLowerCase(),
      password: parsed.data.password,
      options: {
        emailRedirectTo,
        data: {
          full_name: parsed.data.fullName,
          language: parsed.data.language,
          terms_version: termsVersion,
          privacy_version: privacyVersion,
          terms_accepted_at: termsAcceptedAt,
          consent_ip_hash: consentIpHash,
          consent_user_agent: consentUserAgent,
        },
      },
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Không thể hoàn tất đăng ký. Vui lòng kiểm tra lại email hoặc thử lại sau." },
        { status: error ? 400 : 502 }
      );
    }

    const consentRecorded = {
      termsVersion,
      privacyVersion,
      acceptedAt: termsAcceptedAt,
    };

    if (!data.session || !data.user.email_confirmed_at) {
      if (data.session) await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: true,
          requiresEmailVerification: true,
          consentRecorded,
          message: "Hãy mở email xác minh để kích hoạt tài khoản trước khi đăng nhập.",
        },
        { status: 202 }
      );
    }

    const user = await getProfileForAuthUser(supabase, data.user);
    if (!user) {
      return NextResponse.json(
        { error: "Tài khoản đã tạo nhưng hồ sơ chưa sẵn sàng." },
        { status: 503 }
      );
    }
    const enrollments = await getUserEnrollments(supabase, user.id);
    return NextResponse.json(
      { success: true, user, enrollments, consentRecorded },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }
}
