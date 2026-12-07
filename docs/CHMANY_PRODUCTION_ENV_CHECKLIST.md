# CHMANY — CHECKLIST BIẾN MÔI TRƯỜNG & SẴN SÀNG PRODUCTION

> **Hệ thống Production:** `https://chmany.vercel.app` (Project Vercel: `wearefarmers/chmany`, ID: `prj_PFYtBsB8obM7C419cOg5wOU56kza`)  
> **Project Supabase Cloud:** `nxmxpzmeunsmxfgyxdkn` (`ap-southeast-1`, `https://nxmxpzmeunsmxfgyxdkn.supabase.co`)  
> **Cập nhật sau kiểm tra thực tế:** 02/12/2026

---

## 1. TRẠNG THÁI BIẾN MÔI TRƯỜNG (VERCEL PRODUCTION)

Xác minh trực tiếp qua `vercel env ls --environment production` và `GET https://chmany.vercel.app/api/health`:

| Biến môi trường | Bắt buộc? | Vercel Production | Ghi chú kỹ thuật |
| :--- | :---: | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | **Có** | **Đã cấu hình** | Trỏ trực tiếp tới `nxmxpzmeunsmxfgyxdkn.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Có** | **Đã cấu hình** | Public publishable key dùng cho SSR cookies & RLS |
| `SUPABASE_SECRET_KEY` | **Có (Admin & Distributed RL)** | **Đã cấu hình (Secret)** | Không có tiền tố `NEXT_PUBLIC_`; dùng cho `createAdminClient()` và RPC `consume_rate_limit` (CM-007) |
| `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_SITE_URL` | **Có** | **Đã cấu hình** | `https://chmany.vercel.app` cho Auth callback & SEO metadata |
| `ADMIN_EMAILS` | **Có** | **Đã cấu hình** | Danh sách email quản trị viên được phép truy cập CMS |
| `NEXT_PUBLIC_STORAGE_BUCKET` | **Có** | **Đã cấu hình** | `chmany-assets` |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` *(hoặc `KV_REST_API_*`)* | **Tùy chọn nâng cao** | Chưa gắn *(đang chạy Tier 2: `supabase_postgres`)* | Hệ thống Rate Limit phân tán đã chạy **atomic PostgreSQL RPC (`supabase_postgres`)** trên toàn bộ Vercel Serverless instances; nếu gắn thêm Upstash Redis sẽ tự động ưu tiên Tier 1 (`upstash_redis`). |
| `GEMINI_API_KEY` | **Quản lý qua DB Runtime** | **Đã cấu hình trong `public.platform_settings`** | `GET /api/health` xác nhận `ai.writingAvailable: true`, `speakingAvailable: true`, `tutorAiAvailable: true`. |

---

## 2. TRẠNG THÁI DATABASE MIGRATIONS TRÊN SUPABASE CLOUD

- [x] **001 – 012:** Schema cốt lõi, RLS, phân quyền, thanh toán, hỗ trợ, provenance từ vựng — **APPLIED**.
- [x] **013_persistent_learning_data.sql:** Slug-to-UUID, bảng lịch sử SRS/bookmark, RPC `award_xp_and_update_streak` & `complete_lesson_progress` — **APPLIED**.
- [x] **014_seed_learning_catalog.sql:** Catalog đầy đủ (`18` khóa học, `61` bài học, `1.442` từ vựng đã kiểm định, `10` đề thi) — **SEEDED & VERIFIED**.
- [x] **015 – 017:** Security RLS hardening, `guard_*` triggers, atomic exam merge RPC, learning ecosystem — **APPLIED**.
- [x] **018_platform_runtime_settings.sql:** Cấu hình runtime AI & Payment lưu DB — **APPLIED (`2` rows)**.
- [x] **019_distributed_rate_limit.sql:** Bảng `public.rate_limit_buckets` + RPC `public.consume_rate_limit` — **APPLIED & TESTED LIVE**.

---

## 3. TRẠNG THÁI BẢO MẬT & KIỂM ĐỊNH (CM-001 → CM-009)

- [x] **CM-001:** Migrations `001`–`019` và catalog `1.442` từ đã xác minh trực tiếp trên Supabase Cloud `nxmxpzmeunsmxfgyxdkn`.
- [x] **CM-004:** Thống kê trong `content/data/vocabulary_audit_summary.json` khớp 100% toán học, tách riêng `HSK 3.0 (509)` và `TOCFL (100)`.
- [x] **CM-005:** Đã bổ sung giải nghĩa đa âm tự (`多音字`) cho `40` chữ đa âm HSK 1–2 trên JSON, UI và Supabase Cloud.
- [x] **CM-006:** Đã tách sạch metadata nguồn bên thứ 3 và ban hành `CHMANY_CONTENT_PROVENANCE_AND_LICENSING.md`.
- [x] **CM-007:** Đã triển khai Rate Limit phân tán 3 tầng (`upstash_redis` → `supabase_postgres` → `memory`) trên toàn bộ `14` API routes bảo vệ.
- [x] **CM-008:** Đã bỏ `'unsafe-eval'` khỏi `Content-Security-Policy` trong `next.config.js` trên môi trường Production và bật `upgrade-insecure-requests`.
- [x] **CM-002 / CM-003 / CM-009:** Đã kiểm chứng API & bảo vệ route trực tiếp trên Production `https://chmany.vercel.app` (xem chi tiết tại `CHMANY_LEARNING_DATA_TEST.md`).
