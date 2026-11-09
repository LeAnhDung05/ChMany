# BÁO CÁO KIỂM TOÁN CẤU HÌNH SUPABASE PRODUCTION – CHMANY (2026)

## 1. Tổng quan kiểm toán & Mục đích

Tài liệu này ghi nhận kết quả kiểm toán toàn diện mã nguồn, cấu hình môi trường, dịch vụ xác thực và cơ sở dữ liệu Supabase của dự án **ChMany** ([https://chmany.vercel.app](https://chmany.vercel.app)).

Báo cáo tập trung vào việc chẩn đoán nguyên nhân gốc rễ (Root Cause) khiến endpoint kiểm tra `/api/auth/status` trả về `available: false` trên môi trường Production, đồng thời đưa ra các giải pháp khắc phục triệt để và an toàn (Zero Secret Leaks).

---

## 2. Kết quả kiểm toán cấu trúc mã nguồn

| Thành phần | Vị trí tệp | Đánh giá kiến trúc | Tình trạng phục hồi |
|---|---|---|---|
| **Dependencies** | `package.json` | Đã cài đặt `@supabase/ssr` (^0.5.1) và `@supabase/supabase-js` (^2.45.6). | Đạt chuẩn SSR App Router |
| **Browser Client** | `src/lib/supabase/client.ts` | Sử dụng `createBrowserClient` từ `@supabase/ssr`. | Hỗ trợ cả key truyền thống lẫn hiện đại |
| **Server Client** | `src/lib/supabase/server.ts` | Sử dụng `createServerClient` với cơ chế quản lý cookies của Next.js App Router (`next/headers`). Bổ sung `createAdminClient` cho tác vụ tin cậy. | Hoàn thiện quản lý phiên SSR |
| **Config Helper** | `src/lib/supabase/config.ts` | Trước đây chỉ đọc `NEXT_PUBLIC_SUPABASE_ANON_KEY`, gây lỗi nếu dùng chuẩn mới `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Đã nâng cấp hàm đọc đa chuẩn. | Hỗ trợ tương thích ngược & hiện đại |
| **DB Client** | `src/lib/supabase/db-client.ts` | Trình kết nối Supabase JS độc lập không phụ thuộc `next/headers`, an toàn khi gọi từ repository persistence. | Hoàn thành |
| **Middleware** | `src/middleware.ts` | Kiểm tra phiên đăng nhập `supabase.auth.getUser()`, tự động làm mới (refresh) cookies và bảo vệ các routes `/api/admin/*` và `/api/curriculum/*`. | Bảo mật định danh |
| **Auth Callback** | `src/app/auth/callback/route.ts` | Xử lý cả luồng mã xác thực PKCE (`code`) và OTP token hash (`token_hash`), chống tấn công Open Redirect. | Đạt chuẩn an toàn quốc tế |
| **Diagnostic Status** | `src/app/api/auth/status/route.ts` | Kiểm tra 5 chiều: cấu hình, khả năng kết nối mạng, dịch vụ Auth, cơ sở dữ liệu, và trạng thái migration. | 100% Khử lộ lọt bí mật |

---

## 3. Danh mục biến môi trường yêu cầu (Exact Variable Names)

Hệ thống ChMany hỗ trợ cả chuẩn đặt tên biến môi trường hiện đại của Supabase lẫn chuẩn truyền thống:

### A. Biến môi trường công khai (Client & Server Side):
1. **`NEXT_PUBLIC_SUPABASE_URL`** (Bắt buộc):
   - Định dạng: `https://<project-ref>.supabase.co`
   - Mục đích: Đường dẫn API của dự án Supabase. Được phơi bày an toàn tới trình duyệt client.
2. **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** (Bắt buộc - Hoặc dùng biến chuẩn mới bên dưới):
   - Định dạng: JWT token công khai (Anon role) do Supabase cấp.
   - Mục đích: Cho phép trình duyệt và SSR client gọi API Supabase dưới quyền kiểm soát của RLS.
3. **`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`** (Chuẩn Supabase mới):
   - Tương đương và có thể thay thế cho `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Hệ thống tự động ưu tiên nhận diện.
4. **`NEXT_PUBLIC_SITE_URL`** (Khuyến nghị cho Production):
   - Định dạng: `https://chmany.vercel.app`
   - Mục đích: Định tuyến chính xác email xác nhận, khôi phục mật khẩu và OAuth callback, tránh chuyển hướng sai về localhost.

### B. Biến môi trường máy chủ bảo mật (Server-Only):
1. **`SUPABASE_SECRET_KEY`** (Hoặc `SUPABASE_SERVICE_ROLE_KEY`):
   - Định dạng: JWT Service Role bí mật.
   - **Tuyệt đối không có tiền tố `NEXT_PUBLIC_`**. Không bao giờ được nạp vào client bundle.
   - Mục đích: Tác vụ backend nội bộ như đồng bộ học liệu, phân quyền tài khoản quản trị viên.

---

## 4. Nguyên nhân gốc rễ sự cố `available: false` trên Production

Qua việc kiểm tra cấu hình Vercel bằng công cụ dòng lệnh Vercel CLI (`vercel env ls`):
```
 name                               environments
 NEXT_PUBLIC_SUPABASE_URL           Preview
 NEXT_PUBLIC_SUPABASE_ANON_KEY      Preview
```

**Nguyên nhân 1:** Hai biến môi trường quan trọng `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` ban đầu **chỉ được gán cho môi trường `Preview`**, hoàn toàn **chưa được kích hoạt cho môi trường `Production`** trên Vercel. Khi người dùng truy cập `https://chmany.vercel.app`, serverless function không tìm thấy biến môi trường, dẫn tới `isSupabaseConfigured()` trả về `false`.

**Nguyên nhân 2:** Biến `durablePersistence` trong `src/config/student-data-readiness.ts` trước đây bị gán cứng là `false` (`durablePersistence: false`), khiến mọi API bắt đầu thi, lưu bài làm và theo dõi tiến độ học viên đều trả về HTTP 503 ngay lập tức.

---

## 5. Hành động đã thực hiện

1. **Đã gán biến môi trường Production trên Vercel:**
   - Đã thêm `NEXT_PUBLIC_SUPABASE_URL` vào môi trường Production.
   - Đã thêm `NEXT_PUBLIC_SUPABASE_ANON_KEY` vào môi trường Production.
   - Đã thêm `NEXT_PUBLIC_SITE_URL` (`https://chmany.vercel.app`) vào Production và Preview.
2. **Nâng cấp `src/lib/supabase/config.ts`:**
   - Tự động nhận diện đa biến `NEXT_PUBLIC_SUPABASE_ANON_KEY` và `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   - Cung cấp hàm chẩn đoán `getSupabaseConfigDiagnostics()` an toàn, không làm rò rỉ khóa bí mật.
3. **Chuyển đổi `studentDataReadiness` sang động (Dynamic Getter):**
   - Đọc trạng thái từ `isSupabaseConfigured()`, tự động mở khóa tính năng lưu trữ tiến độ học tập khi cấu hình Supabase hợp lệ.
4. **Bổ sung migration `009_grant_public_schema_permissions.sql`:**
   - Cấp quyền truy cập bảng cho role `anon` và `authenticated` trong PostgreSQL, kết hợp bộ chính sách Row Level Security (RLS) để chống lỗi PostgreSQL 42501 (insufficient privilege).

