# CẤU HÌNH AUTH CALLBACK & CHUYỂN HƯỚNG AN TOÀN – CHMANY (2026)

## 1. Mục tiêu và Vai trò của Endpoint Callback

Tệp [src/app/auth/callback/route.ts](file:///Users/admin/Documents/CHmany/src/app/auth/callback/route.ts) đóng vai trò là điểm tiếp nhận trung tâm của toàn bộ các liên kết xác thực từ người dùng:
1. Xác minh email đăng ký mới (Signup Email Confirmation).
2. Đăng nhập qua liên kết thần kỳ (Magic Link).
3. Đổi mật khẩu và khôi phục tài khoản (Password Recovery).
4. Xác minh thay đổi email (Email Change).
5. Đăng nhập liên kết OAuth trong tương lai (Google, Apple).

---

## 2. Hỗ trợ đa cơ chế xác thực (Dual-Flow Verification)

Hệ thống callback của ChMany hỗ trợ đầy đủ cả 2 chuẩn trao đổi token của Supabase:

### A. Chuẩn PKCE Authorization Code (`?code=...`)
- Được kích hoạt tự động bởi `@supabase/ssr` và các email template chuẩn mới.
- Xử lý qua:
  ```typescript
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  ```
- Tự động lưu trữ session tokens vào HttpOnly cookies an toàn.

### B. Chuẩn OTP Token Hash (`?token_hash=...&type=...`)
- Hỗ trợ các liên kết sử dụng mã băm OTP trực tiếp (`signup`, `recovery`, `email`, `magiclink`).
- Xử lý qua:
  ```typescript
  const { data, error } = await supabase.auth.verifyOtp({ token_hash, type });
  ```

---

## 3. Cơ chế phòng vệ tấn công chuyển hướng hở (Open Redirect Defense)

Để ngăn chặn tin tặc lợi dụng tham số `next` để chuyển hướng học viên tới trang web lừa đảo (phishing), hàm `sanitizeDestination` áp dụng thuật toán kiểm duyệt nghiêm ngặt:

```typescript
function sanitizeDestination(rawNext: string | null, defaultDestination: string): string {
  if (!rawNext) return defaultDestination;

  const trimmed = rawNext.trim();
  // 1. Phải bắt đầu bằng dấu gạch chéo đơn "/"
  if (!trimmed.startsWith("/")) return defaultDestination;
  // 2. Không được bắt đầu bằng "//" hoặc "/\" (giao thức tương đối)
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return defaultDestination;
  // 3. Không chứa dấu hai chấm ":" trước dấu gạch chéo tiếp theo (ngăn javascript:, data:, https:)
  if (trimmed.includes(":") && trimmed.indexOf(":") < trimmed.indexOf("/")) return defaultDestination;

  return trimmed;
}
```

- Nếu `type === "recovery"` hoặc `next === "/reset-password"`: Tự động chuyển hướng về `/reset-password`.
- Với các xác nhận email thành công: Chuyển hướng về `/onboarding?verified=1` hoặc `/dashboard`.

---

## 4. Danh sách URL chuyển hướng được phép trên Supabase Dashboard

Quản trị viên cần đảm bảo các URL sau được cấu hình trong mục **Authentication -> URL Configuration -> Redirect URLs** trên bảng điều khiển Supabase:

| Môi trường | URL được phép | Mục đích |
|---|---|---|
| **Production** | `https://chmany.vercel.app/**` | Toàn bộ các đường dẫn nội bộ của ChMany |
| **Production** | `https://chmany.vercel.app/auth/callback` | Điểm tiếp nhận mã xác thực chính |
| **Production** | `https://chmany.vercel.app/reset-password` | Trang đặt lại mật khẩu |
| **Production** | `https://chmany.vercel.app/onboarding` | Trang khởi đầu cho học viên mới |
| **Local Dev** | `http://localhost:3000/**` | Hỗ trợ phát triển và kiểm thử nội bộ |
| **Local Dev** | `http://localhost:3000/auth/callback` | Callback môi trường phát triển |

