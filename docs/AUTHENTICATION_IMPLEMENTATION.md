# KIẾN TRÚC & HỆ THỐNG XÁC THỰC SUPABASE – CHMANY (2026)

## 1. Nguyên tắc kiến trúc cốt lõi

Hệ thống xác thực của ChMany được thiết kế dựa trên các nguyên tắc bất biến:
1. **Server-Authoritative:** Mọi phiên đăng nhập và định danh đều được xác minh phía server qua Supabase GoTrue Auth API và HttpOnly cookies. Không bao giờ tin tưởng client headers hay unsigned cookie values.
2. **Next.js App Router SSR Native:** Sử dụng thư viện `@supabase/ssr` phiên bản mới nhất, quản lý cookies nhất quán giữa Server Components, Route Handlers, Server Actions và Middleware.
3. **Phân quyền vai trò nghiêm ngặt (RBAC):** Người dùng đăng ký mặc định chỉ nhận vai trò `student`. Không ai có thể tự cấp vai trò `teacher`, `content_editor`, `admin` hay `super_admin`.
4. **Tự chữa lành hồ sơ (Self-Healing Profiles):** Đảm bảo mỗi học viên đăng ký luôn có đầy đủ bản ghi trong `profiles`, `user_roles` và `user_language_enrollments`, dù trigger cơ sở dữ liệu có bị trễ hay không.

---

## 2. Chi tiết các luồng nghiệp vụ xác thực

### A. Luồng Đăng ký tài khoản (`/api/auth/register`)
- **Đầu vào kiểm tra qua Zod Schema:**
  - `email`: Định dạng email hợp lệ, tối đa 254 ký tự.
  - `password`: Tối thiểu 8 ký tự, tối đa 128 ký tự.
  - `fullName`: Tối thiểu 2 ký tự, chuẩn hóa khoảng trắng.
  - `role`: Mặc định là `student`. Nếu yêu cầu `teacher` hoặc `admin` -> Chặn ngay lập tức với mã lỗi HTTP 403 Forbidden.
  - `language`: `de` hoặc `zh` (ngôn ngữ học mục tiêu).
- **Quy trình xử lý:**
  1. Kiểm tra session hiện có (nếu đã đăng nhập, yêu cầu đăng xuất trước).
  2. Tạo đường dẫn chuyển hướng xác minh: `new URL("/auth/callback", getSiteUrl()).toString()`.
  3. Gọi `supabase.auth.signUp(...)` kèm metadata `full_name` và `language`.
  4. Nếu Supabase yêu cầu xác minh email (`email_confirmed_at` rỗng): Trả về HTTP 202 Accepted cùng chỉ dẫn mở hộp thư.
  5. Nếu đã xác minh: Khởi tạo hồ sơ học viên an toàn và trả về thông tin người dùng.

### B. Luồng Đăng nhập (`/api/auth/login`)
- Gọi `supabase.auth.signInWithPassword({ email, password })`.
- Xử lý các mã phản hồi chi tiết:
  - Nếu email chưa xác minh: Trả về mã lỗi `EMAIL_NOT_CONFIRMED` với thông báo hướng dẫn người dùng kiểm tra email.
  - Nếu sai thông tin: Trả về mã `INVALID_CREDENTIALS` (HTTP 401).
  - Khi thành công: Thiết lập cookie phiên làm việc an toàn, tải hồ sơ học viên và danh sách khóa học đã đăng ký (`enrollments`).

### C. Luồng Đăng xuất (`/api/auth/logout`)
- Gọi `supabase.auth.signOut()` trên server client.
- Xóa sạch cookies phiên đăng nhập và làm sạch client state trong `zustand/auth-store`.

### D. Luồng Kiểm tra phiên làm việc (`/api/auth/me`)
- Thực hiện `supabase.auth.getUser()`.
- Tự động tải thông tin hồ sơ `profiles` và danh sách ghi danh `user_language_enrollments`.
- Trả về cấu trúc JSON chuẩn:
  ```json
  {
    "authenticated": true,
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "fullName": "Nguyen Van A",
      "roles": ["student"],
      "preferredLocale": "vi-VN"
    },
    "enrollments": [...]
  }
  ```

### E. Luồng Khôi phục mật khẩu (`/api/auth/recover` & `/api/auth/reset-password`)
- Gửi liên kết khôi phục an toàn với tham số `redirectTo: https://chmany.vercel.app/auth/callback?type=recovery`.
- Trang xác nhận mật khẩu mới `/reset-password` kiểm tra độ dài mật khẩu tối thiểu 8 ký tự và thực thi `supabase.auth.updateUser({ password })`.

---

## 3. Khởi tạo hồ sơ tự động & Tránh trùng lặp (Self-Healing Profile)

Hàm `ensureStudentProfile` trong `src/lib/auth/server-auth.ts` phối hợp với trigger cơ sở dữ liệu `handle_auth_user_created` thực thi chiến lược phòng vệ 2 lớp:
1. **Lớp Cơ sở dữ liệu (PostgreSQL Trigger):**
   - Trigger `AFTER INSERT ON auth.users` tự động ghi nhận vào `public.profiles`, `public.user_roles`, và `public.user_language_enrollments` với câu lệnh `ON CONFLICT DO NOTHING`.
2. **Lớp Ứng dụng (Application Server):**
   - Khi hàm `getProfileForAuthUser` phát hiện hồ sơ chưa tồn tại (ví dụ: đăng ký qua OAuth hoặc trigger DB bị hoãn), hệ thống tự động gọi `ensureStudentProfile(supabase, authUser)` để bù đắp dữ liệu ngay trong cùng request.

```mermaid
sequenceDiagram
    autonumber
    actor User as Học Viên
    participant API as /api/auth/register
    participant Supa as Supabase GoTrue Auth
    participant DB as PostgreSQL (Profiles & Roles)

    User->>API: Gửi thông tin (Email, Password, Họ tên, Ngôn ngữ)
    API->>API: Xác thực Zod (Chặn tự cấp quyền Teacher/Admin)
    API->>Supa: signUp(email, password, metadata)
    Supa->>DB: Trigger handle_auth_user_created()
    Note over DB: Tạo profiles, gán role="student", tạo enrollment
    Supa-->>API: Trả về kết quả User
    API-->>User: HTTP 202 (Yêu cầu xác nhận email)
```

