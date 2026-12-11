# CHMANY — CHECKLIST BIẾN MÔI TRƯỜNG & SẴN SÀNG PRODUCTION

> **Hệ thống Production:** `https://chmany.vercel.app` (Vercel Project `wearefarmers/chmany`, ID: `prj_PFYtBsB8obM7C419cOg5wOU56kza`)  
> **Project Supabase Cloud:** `nxmxpzmeunsmxfgyxdkn` (`ap-southeast-1`, `https://nxmxpzmeunsmxfgyxdkn.supabase.co`)  
> **Cập nhật sau đối soát trực tiếp:** **11/12/2026**

---

## 1. Trạng thái biến môi trường trên Vercel Production

Đã xác minh trực tiếp qua Vercel API và `GET https://chmany.vercel.app/api/health`:

| Biến môi trường | Bắt buộc? | Trạng thái Production | Ghi chú kỹ thuật |
| :--- | :---: | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | **Có** | **Đã cấu hình** | Trỏ tới `https://nxmxpzmeunsmxfgyxdkn.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Có** | **Đã cấu hình** | Publishable key cho SSR cookies & RLS |
| `SUPABASE_SECRET_KEY` | **Có (Admin, Payment, RL)** | **Đã cấu hình (Secret)** | Không có tiền tố `NEXT_PUBLIC_`; dùng cho `createAdminClient()`, atomic RPCs và rate limit |
| `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_SITE_URL` | **Có** | **Đã cấu hình** | `https://chmany.vercel.app` |
| `ADMIN_EMAILS` | **Có** | **Đã cấu hình** | Danh sách email quản trị viên truy cập `/admin` |
| `NEXT_PUBLIC_STORAGE_BUCKET` | **Có** | **Đã cấu hình** | `chmany-assets` |
| `GEMINI_API_KEY` | **Quản lý qua Runtime DB** | **Đã cấu hình (`platform_settings`)** | `GET /api/health` xác nhận Writing, Speaking, AI Tutor sẵn sàng |
| `PAYMENT_*` / `PAYOS_CHECKSUM_KEY` | **Khi mở bán** | **Đang khóa an toàn (`unconfigured`)** | Chỉ mở sau khi hoàn tất pháp lý (`CR-01`) và kiểm thử giao dịch thật |
| `UPSTASH_REDIS_REST_*` | Tùy chọn | Chưa gắn *(đang dùng `supabase_postgres`)* | Rate limit phân tán đã chạy atomic PostgreSQL RPC |

---

## 2. Trạng thái Migrations & Security Hardening

- [x] **Migrations `001` → `032`:** Đã xác minh áp dụng trực tiếp trên Supabase Cloud (`nxmxpzmeunsmxfgyxdkn`). Xem chi tiết tại `docs/CHMANY_DATABASE_MIGRATION.md`.
- [x] **Migration `033_commercial_integrity_and_compliance.sql`:** Bổ sung RPC thanh toán nguyên tử `complete_subscription_order_atomic`, bảng `user_legal_consents`, trigger lưu bằng chứng đồng ý điều khoản và `ON DELETE SET NULL` cho bằng chứng xóa tài khoản.
- [x] **Migration `034_storage_and_ai_quota_hardening.sql` (`20261211043005`):** Siết giới hạn dung lượng (15 MB) & allowlist MIME trực tiếp trên `storage.buckets` (`chmany-assets`); bổ sung bảng/RPC hạn mức AI hằng ngày theo gói (`ai_daily_quota_usage`, `ai_user_usage_logs`, `consume_ai_daily_quota`, `record_ai_usage_event`).
- [x] **Rate-Limit Fail-Closed (`CM-03`):** Các route auth, thanh toán và xóa tài khoản trả `503 RATE_LIMIT_UNAVAILABLE` (fail-closed + structured log) nếu backend phân tán gặp sự cố trên Production thay vì fallback âm thầm sang bộ nhớ cục bộ.
- [x] **Application-Level Leaked Password Protection (`CM-02` miễn phí):** `/api/auth/register` và `/api/auth/reset-password` kiểm tra độ mạnh mật khẩu + chặn mật khẩu rò rỉ bằng HaveIBeenPwned k-anonymity API (`Add-Padding: true`, chỉ gửi 5 ký tự đầu SHA-1, timeout 2,5s fail-open) ngay trên gói Supabase Free.
- [x] **AI Tutor Live Published RAG:** Truy xuất ngữ cảnh RAG từ dữ liệu `published` thực tế trên Supabase (TTL cache 5 phút, tách biệt tuyệt đối Đức – Trung, fallback an toàn).
- [x] **Health Check (`PS-02`):** Tách `/api/health?mode=live` (liveness 200 nhanh) và `/api/health` (readiness có probe kết nối DB + schema thực tế).
- [x] **CSP Consistency:** Đồng bộ custom Supabase hostname giữa `next.config.js` và `src/middleware.ts`.
- [x] **No Demo Accounts in Prod (`CR-05`):** Đã kiểm tra `auth.users` live — không có tài khoản `lingualab.edu.vn` hay mật khẩu mặc định.
- [x] **GitHub Branch Protection (`QA-03`):** Đã xác minh trực tiếp qua GitHub API (`protected: true`) — chặn push trực tiếp lên `main`, bắt buộc đi qua Pull Request và vượt qua status checks.
- [ ] **Thao tác thủ công trên Dashboard (chủ sở hữu):**
  - *(Khi nâng Supabase Pro)* Bật thêm cờ **Leaked Password Protection** gốc trong Supabase Auth Settings để tắt cảnh báo `auth_leaked_password_protection` trên Dashboard (ứng dụng đã có lớp chặn HIBP k-anonymity riêng).
  - Điền thông tin pháp nhân & kênh liên hệ pháp lý thật vào `src/app/terms/page.tsx` và `src/app/privacy/page.tsx` trước khi bật thanh toán (`CR-01`).
