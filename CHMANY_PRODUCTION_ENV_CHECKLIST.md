# CHMANY — CHECKLIST BIẾN MÔI TRƯỜNG & SẴN SÀNG PRODUCTION (PHASE 01A)

> **Hệ thống:** `https://chmany.vercel.app` (Project Vercel: `wearefarmers/chmany`)  
> **Project Supabase Cloud:** `irdetobgivbrjjxpbejn` (`https://irdetobgivbrjjxpbejn.supabase.co`)  
> **Cập nhật sau kiểm tra thực tế:** 12/11/2026

---

## 1. TRẠNG THÁI BIẾN MÔI TRƯỜNG (VERCEL & LOCAL)

Kiểm tra thực tế qua `vercel env ls --non-interactive` và `/api/auth/status`:

| Biến môi trường | Bắt buộc? | Local (`.env.local`) | Vercel Production | Vercel Preview | Ghi chú kỹ thuật |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | **Có** | Đã cấu hình | **Đã cấu hình** | **Đã cấu hình** | Endpoint Supabase Cloud |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Có** | Đã cấu hình | **Đã cấu hình** | **Đã cấu hình** | Public anon key chạy cùng SSR cookies & RLS |
| `NEXT_PUBLIC_SITE_URL` | **Có** | *Dùng `NEXT_PUBLIC_APP_URL`* | **Đã cấu hình** | **Đã cấu hình** | `https://chmany.vercel.app` cho Auth callbacks |
| `SUPABASE_SECRET_KEY` *(hoặc `SUPABASE_SERVICE_ROLE_KEY`)* | **Tùy chọn server admin** | Chưa đặt | **Chưa đặt** | **Chưa đặt** | **Lưu trữ học viên A–G chạy bằng JWT + RLS nên hoạt động bình thường không cần biến này.** Chỉ bắt buộc khi kích hoạt các job/API admin gọi `createAdminClient()` (`src/lib/supabase/admin.ts`). Tuyệt đối không gắn tiền tố `NEXT_PUBLIC_`. |
| `GEMINI_API_KEY` | **Tùy chọn AI** | Chưa đặt | Chưa đặt | Chưa đặt | Khi chưa đặt, API AI trả `503` minh bạch (không mock giả). |

---

## 2. TRẠNG THÁI DATABASE MIGRATIONS TRÊN SUPABASE CLOUD

Kiểm tra thực tế bằng `/opt/homebrew/bin/node scripts/verify_supabase_persistence.mjs`:

- [x] **001 – 009 + 012:** Các bảng nền tảng (`profiles`, `lesson_progress`, `vocabulary_reviews`, `examination_attempts`, `examination_answers`, `examination_results`, `xp_transactions`, `user_streaks`) đã tồn tại trên Cloud và **chặn hoàn toàn anon SELECT (`HTTP 401`)**.
- [ ] **013_persistent_learning_data.sql:** **CHƯA CHẠY TRÊN CLOUD** *(xác nhận cột `lessons.slug` chưa tồn tại và bảng `vocabulary_review_history` trả `404`)*.
- [ ] **014_seed_learning_catalog.sql:** **CHƯA CHẠY TRÊN CLOUD** *(Cloud `courses`, `lessons`, `vocabulary_items`, `examinations` đang có 0 dòng; nếu chưa chạy 014, mọi thao tác ghi `lesson_progress`/`examination_attempts` sẽ gặp lỗi khóa ngoại `23503`)*.

---

## 3. QUY TRÌNH PHÁT HÀNH LÊN PRODUCTION (SAU KHI ĐƯỢC CHỦ DỰ ÁN PHÊ DUYỆT)

Thực hiện **theo đúng thứ tự** dưới đây:

1. **Bước 1 — Chạy SQL Migrations trên Supabase Cloud SQL Editor:**
   - Chạy `supabase/migrations/013_persistent_learning_data.sql` trước.
   - Chạy `supabase/migrations/014_seed_learning_catalog.sql` ngay sau đó.
   - Chạy `scripts/verify_supabase_persistence.mjs` tại máy trạm để xác nhận:
     - `lessons?select=id,slug` trả HTTP `200` với tổng `49` bài học.
     - `vocabulary_items?select=id,slug` trả HTTP `200` với `764` từ.
     - `examinations?select=id,slug` trả HTTP `200` với `10` đề thi.
     - Toàn bộ bảng riêng tư vẫn trả HTTP `401` với anon key.
2. **Bước 2 — Cấu hình Environment Variables (nếu cần tác vụ Admin Secret Key):**
   - Nếu cần sử dụng tính năng elevated admin server jobs:
     ```bash
     npx vercel env add SUPABASE_SECRET_KEY production
     ```
3. **Bước 3 — Hợp nhất nhánh & Chạy Release Gate:**
   - `npm run typecheck && npm run lint && npm run build && npm test`
   - Kiểm tra `/api/auth/status` trên Production sau deploy phải báo `checks.learning_persistence_migrated: true` và `checks.catalog_seeded: true`.
4. **Bước 4 — Xác nhận không còn fallback tạm trên Production:**
   - Vì `shouldUseInMemoryRepository()` luôn trả `false` khi `NODE_ENV === "production"`, **không deploy mã nguồn Phase 01A lên Production trước khi hoàn tất Bước 1 (chạy migration `013` + `014`)**, nếu không học viên lưu tiến độ trên live sẽ nhận thông báo lỗi cơ sở dữ liệu (`503` / `500`) thay vì lưu thành công.

