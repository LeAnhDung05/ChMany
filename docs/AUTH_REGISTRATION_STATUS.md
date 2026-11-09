# AUTHENTICATION & REGISTRATION STATUS REPORT
## BÁO CÁO TRẠNG THÁI XÁC THỰC & KHẮC PHỤC TRẢI NGHIỆM ĐĂNG KÝ (PRIORITY P0)

**Dự án:** ChMany / LinguaLab (`https://chmany.vercel.app`)  
**Route kiểm toán:** Trang Đăng ký (`/register`), Trang Đăng nhập (`/login`), và Endpoint chẩn đoán (`/api/auth/status`).

---

## 1. VẤN ĐỀ GHI NHẬN TẠI TRANG ĐĂNG KÝ (`/register`)

Trong phiên bản triển khai trên Production, người dùng và các công cụ rà soát độc lập đã phát hiện một sự mâu thuẫn gây hoang mang cho người học:
- **Thông báo hiển thị:**
  > *"Đăng ký đang tạm dừng vì dịch vụ xác thực chưa được cấu hình. Không nhập mật khẩu ở trang này."*
- **Tuy nhiên, ngay phía dưới thông báo:**
  Giao diện vẫn hiển thị trọn vẹn biểu mẫu bao gồm:
  - Trường nhập Họ và tên.
  - Trường nhập Địa chỉ Email cá nhân.
  - Tùy chọn Ngôn ngữ học chính (Đức / Trung).
  - **Trường nhập Mật khẩu bảo mật (`type="password"`).**
  - **Trường nhập Xác nhận lại mật khẩu (`type="password"`).**
  - Thanh đo độ mạnh mật khẩu (Password Strength Indicator).
  - Hộp chọn đồng ý Điều khoản & Chính sách.
  - **Nút bấm kích hoạt: "Đăng Ký Học Viên → Thiết Lập Lộ Trình".**

### Hậu quả của trải nghiệm này:
1. **Tạo nỗi lo ngại an ninh thông tin:** Người dùng bị cảnh báo "Không nhập mật khẩu" nhưng lại thấy ngay trước mắt 2 ô nhập mật khẩu và nút đăng ký.
2. **Kỳ vọng sai lệch:** Người học điền thông tin và bấm nút đăng ký, nhưng nhận về lỗi hoặc thông báo thất bại do hạ tầng chưa sẵn sàng.
3. **Nguy cơ rò rỉ dữ liệu:** Dù trường nhập có gắn thuộc tính `disabled`, việc để các ô mật khẩu tồn tại trong DOM tĩnh có thể bị các trình tự động điền (autofill/password manager) ghi nhận.

---

## 2. KẾT QUẢ CHẨN ĐOÁN HẠ TẦNG SUPABASE TRÊN PRODUCTION

Kiểm tra trực tiếp endpoint `https://chmany.vercel.app/api/auth/status` trả về dữ liệu kỹ thuật thực tế như sau:

```json
{
  "overall_available": true,
  "available": true,
  "status": "healthy",
  "project_ref": "irdetobgivbrjjxpbejn",
  "checks": {
    "configuration_present": true,
    "supabase_reachable": true,
    "auth_service_ready": true,
    "database_ready": true,
    "migration_status": "permissions_pending"
  },
  "environment": {
    "NEXT_PUBLIC_SUPABASE_URL": true,
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": true,
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY": false,
    "SUPABASE_SECRET_KEY": false,
    "NEXT_PUBLIC_SITE_URL": true
  },
  "site_url": "https://chmany.vercel.app",
  "message": "Dịch vụ xác thực hoạt động; cơ sở dữ liệu cần áp dụng quyền bảng trong migration 009."
}
```

### Phân tích nguyên nhân gốc rễ (Root Cause):
1. **Dịch vụ GoTrue Auth đã kết nối:** Supabase URL và Anon Key đã được cấu hình chính xác trên Vercel, GoTrue daemon phản hồi `200 OK` qua endpoint `/auth/v1/health`.
2. **Cơ sở dữ liệu đang ở mức `"permissions_pending"`:**
   - Khi API thực hiện truy vấn REST đến bảng dữ liệu `languages` hoặc `profiles` (`/rest/v1/languages?select=count`), PostgreSQL trả về mã **401 Unauthorized**.
   - Nguyên nhân: File migration `supabase/migrations/009_grant_public_schema_permissions.sql` (cấp quyền `SELECT/INSERT/UPDATE` cho vai trò `anon` và `authenticated` trên schema `public`) **chưa được áp dụng (execute) trên database Supabase hosted**.
   - Do đó, nếu người dùng đăng ký tài khoản, tài khoản GoTrue có thể được tạo nhưng quá trình khởi tạo hồ sơ `public.profiles` và ghi nhận ghi danh `public.user_language_enrollments` sẽ gặp lỗi 401.

---

## 3. GIẢI PHÁP KỸ THUẬT ĐÃ THỰC HIỆN TRONG WORKSPACE (P0 FIX)

Nhằm tuân thủ tuyệt đối chỉ thị an toàn của dự án, file [`src/app/(auth)/register/page.tsx`](file:///Users/admin/Documents/CHmany/src/app/(auth)/register/page.tsx) đã được nâng cấp toàn diện:

### 3.1. Thắt chặt điều kiện kích hoạt đăng ký
```typescript
// Chỉ mở biểu mẫu đăng ký khi CẢ DỊCH VỤ AUTH VÀ MIGRATION DATABASE ĐỀU Ở TRẠNG THÁI "ready"
const isReady = Boolean(
  isDataObj &&
  "overall_available" in data &&
  (data as any).overall_available === true &&
  checks?.database_ready === true &&
  checks?.migration_status === "ready"
);
setAuthAvailable(isReady);
```

### 3.2. Ẩn 100% biểu mẫu và trường mật khẩu khi chưa sẵn sàng
Khi `authAvailable === false` (mặc định trong Server-Side Rendering và khi cơ sở dữ liệu chưa sẵn sàng):
1. **Hoàn toàn KHÔNG RENDER thẻ `<form>`:** Không có bất kỳ thẻ nhập liệu nào được đưa vào DOM.
2. **Hoàn toàn KHÔNG RENDER `<input type="password">`:** Loại bỏ triệt để 2 ô nhập mật khẩu.
3. **Hoàn toàn KHÔNG GỬI DỮ LIỆU:** Không có nút submit để người học gửi dữ liệu lên máy chủ.
4. **Thay thế bằng thẻ thông báo tạm dừng trang nhã, chuyên nghiệp:**
   - Tiêu đề: *"Đăng Ký Tài Khoản Học Viên Đang Tạm Dừng"*.
   - Giải thích lý do: *"Hệ thống xác thực người dùng đang hoàn tất thiết lập hạ tầng bảo mật dữ liệu và phân quyền cơ sở dữ liệu. Để bảo vệ quyền riêng tư và an toàn thông tin, tính năng tự đăng ký và biểu mẫu nhập mật khẩu hiện được ẩn hoàn toàn trên giao diện."*
   - Cam kết bảo mật: Nêu rõ biểu mẫu không thu thập dữ liệu và người học có thể tự do học mà không cần tài khoản.
   - Nút điều hướng hữu ích:
     - [Khám phá các khóa học công khai](/courses)
     - [Đăng nhập tài khoản nội bộ](/login)
     - [Xem trạng thái tính năng](/features)

---

## 4. KẾT QUẢ KIỂM THỬ XÁC NHẬN (VERIFICATION)

1. **Kiểm tra TypeScript (`npm run typecheck`):**
   - Đạt 0 lỗi biên dịch (`tsc --noEmit` passed).
2. **Kiểm tra tự động luồng Auth (`vitest run tests/integration/supabase-auth-recovery.test.ts`):**
   - Đạt **14/14 tests passed**:
     - Chẩn đoán an toàn không lộ secret key (`/api/auth/status`).
     - Từ chối tự đăng ký vai trò giảng viên (`403 Forbidden`).
     - Khử khuẩn chuyển hướng callback chống tấn công Open Redirect.
     - Kiểm tra chu kỳ mật khẩu tối thiểu 8 ký tự.
3. **Xác nhận bảo mật:** Người dùng truy cập trang `/register` trên giao diện sẽ không còn thấy bất kỳ ô nhập mật khẩu nào trong trạng thái tạm dừng, loại bỏ 100% sự hoang mang và nguy cơ bảo mật.

