# HƯỚNG DẪN & CHECKLIST CẤU HÌNH VERCEL & SUPABASE PRODUCTION – CHMANY (2026)

## 1. Tổng quan các bước triển khai

Để hệ thống xác thực Supabase và cơ sở dữ liệu học tập của ChMany hoạt động đồng bộ và ổn định 100% trên tên miền chính thức `https://chmany.vercel.app`, quản trị viên cần kiểm tra danh mục bên dưới.

---

## 2. Checklist Biến môi trường trên Bảng điều khiển Vercel

Truy cập: **Vercel Dashboard -> Project `chmany` -> Settings -> Environment Variables**

Đảm bảo các biến sau đã được thêm đầy đủ cho môi trường **Production** (và **Preview** nếu muốn thử nghiệm):

| Tên biến môi trường | Giá trị mẫu / Định dạng | Môi trường áp dụng | Trạng thái hiện tại |
|---|---|---|---|
| **`NEXT_PUBLIC_SUPABASE_URL`** | `https://irdetobgivbrjjxpbejn.supabase.co` | Production, Preview, Development | ✅ Đã cấu hình qua Vercel CLI |
| **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` | Production, Preview, Development | ✅ Đã cấu hình qua Vercel CLI |
| **`NEXT_PUBLIC_SITE_URL`** | `https://chmany.vercel.app` | Production, Preview | ✅ Đã cấu hình qua Vercel CLI |
| **`SUPABASE_SECRET_KEY`** *(Tùy chọn)* | Khóa bí mật `service_role` của Supabase | Production (Server-only) | Tùy chọn cho tác vụ backend nâng cao |

> [!IMPORTANT]
> Biến môi trường mới trên Vercel chỉ có hiệu lực với **các bản build/deploy được tạo sau thời điểm thêm biến**. Nếu chưa triển khai bản build mới, hãy kích hoạt Redeploy hoặc đẩy commit mới lên git.

---

## 3. Checklist Cấu hình trên Bảng điều khiển Supabase

Truy cập: **Supabase Dashboard -> Project `irdetobgivbrjjxpbejn`**

### A. Cấu hình URL & Chuyển hướng (Authentication -> URL Configuration)
- **Site URL:** Điền chính xác `https://chmany.vercel.app`
- **Redirect URLs:** Thêm các dòng sau vào danh sách cho phép (Allow List):
  - `https://chmany.vercel.app/**`
  - `https://chmany.vercel.app/auth/callback`
  - `https://chmany.vercel.app/reset-password`
  - `https://chmany.vercel.app/onboarding`
  - `http://localhost:3000/**`

### B. Cấu hình Email & Đăng ký (Authentication -> Providers -> Email)
- **Enable Email provider:** `ON` (Bật)
- **Confirm email:** `ON` (Bắt buộc xác thực email để kích hoạt tài khoản) hoặc `OFF` nếu muốn học viên vào học ngay sau khi điền biểu mẫu.
- **Secure email change:** `ON`
- **Minimum password length:** `8` ký tự.

### C. Chạy Migration cấp quyền (SQL Editor)
Nếu gặp mã lỗi `42501` khi truy vấn dữ liệu học tập qua REST API, quản trị viên mở mục **SQL Editor** trên Supabase Dashboard và dán chạy nội dung tệp:
👉 `supabase/migrations/009_grant_public_schema_permissions.sql`

---

## 4. Kiểm tra nghiệm thu sau triển khai (Verification Steps)

1. **Kiểm tra endpoint chẩn đoán:**
   Truy cập bằng trình duyệt hoặc curl:
   ```bash
   curl -s https://chmany.vercel.app/api/auth/status
   ```
   Kết quả mong đợi:
   ```json
   {
     "overall_available": true,
     "available": true,
     "status": "healthy",
     "checks": {
       "configuration_present": true,
       "supabase_reachable": true,
       "auth_service_ready": true,
       "database_ready": true,
       "migration_status": "ready"
     }
   }
   ```
2. **Kiểm tra giao diện đăng nhập:**
   Truy cập: `https://chmany.vercel.app/login`
   - Thông báo "Dịch vụ xác thực chưa sẵn sàng" màu vàng biến mất hoàn toàn.
   - Nút đăng nhập chuyển sang trạng thái sẵn sàng thao tác.

