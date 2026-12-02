# CHMANY — BÁO CÁO KIỂM THỬ BẢO MẬT & ROW LEVEL SECURITY (RLS)

> **Cập nhật:** 02/12/2026  
> **Project Supabase Cloud:** `nxmxpzmeunsmxfgyxdkn` (`ap-southeast-1`)  
> **Phạm vi kiểm tra:** Xác thực cookie SSR, phân quyền RLS PostgreSQL, Supabase Security Advisor, IDOR trên Route Handlers, Distributed Rate Limiting (CM-007), CSP Production (CM-008), và cách ly `SUPABASE_SECRET_KEY`.

---

## 1. CÁC BIỆN PHÁP BẢO MẬT ĐÃ TRIỂN KHAI & XÁC MINH

| # | Hạng mục bảo mật | Biện pháp đã triển khai & xác minh live | Vị trí mã nguồn / SQL |
| :-: | :--- | :--- | :--- |
| 1 | Cách ly Admin Secret Key | `src/lib/supabase/admin.ts` yêu cầu bắt buộc `SUPABASE_SECRET_KEY`, chặn gọi từ browser, **tuyệt đối không fallback sang anon key**. | `src/lib/supabase/admin.ts`, `src/lib/supabase/server.ts` |
| 2 | RLS bảng dữ liệu học tập (`11` bảng cốt lõi + `rate_limit_buckets`) | Đã bật `ENABLE ROW LEVEL SECURITY` trên toàn bộ bảng nhạy cảm; `public.rate_limit_buckets` thu hồi toàn bộ quyền `PUBLIC/anon/authenticated`, chỉ cấp `service_role`. | `001`–`019` trên `nxmxpzmeunsmxfgyxdkn` |
| 3 | Chống leo thang điểm/vai trò (Triggers + Atomic RPCs) | Triển khai `guard_profiles_sensitive_columns`, `guard_exam_attempt_student_columns`, `award_xp_and_update_streak` (lấy `auth.uid()` từ JWT), `complete_lesson_progress`, `merge_exam_attempt_answers`. | `013`, `015` trên `nxmxpzmeunsmxfgyxdkn` |
| 4 | Distributed Rate Limiting (**CM-007**) | Triển khai 3 tầng: `upstash_redis` → `supabase_postgres` (atomic RPC `public.consume_rate_limit` với `SET search_path = public`) → `memory`. Đã chuyển toàn bộ **14/14 API routes** nhạy cảm sang `await enforceRateLimitAsync(...)`. | `supabase/migrations/019_distributed_rate_limit.sql`, `src/lib/security/rate-limit.ts` |
| 5 | Siết Content-Security-Policy (**CM-008**) | Loại bỏ `'unsafe-eval'` khỏi `script-src` ở Production (`NODE_ENV === "production"`), bật `upgrade-insecure-requests`, giữ `frame-ancestors 'none'`, `object-src 'none'`. | `next.config.js` |
| 6 | Cách ly dữ liệu cục bộ theo User ID | Nháp thi thử `chmany_exam_draft_${user.id}_${examId}` tách theo user và tự dọn khi `logout()`. | `src/app/(student)/exams/[examId]/page.tsx`, `src/stores/auth-store.ts` |

---

## 2. KẾT QUẢ SUPABASE SECURITY ADVISOR & LIVE PROBE (02/12/2026)

1. **Supabase Security Advisor (`supabase_mcp:get_advisors(type="security")`) trên `nxmxpzmeunsmxfgyxdkn`:**
   - **0 ERRORs** trên toàn bộ `80` bảng public và `11` RPCs/triggers.
   - `public.rate_limit_buckets` và `public.consume_rate_limit`: **0 lints / 0 warnings**.
2. **Xác thực HTTP 401 khi không có phiên đăng nhập (Live `https://chmany.vercel.app`):**
   - Toàn bộ endpoint học viên (`/api/progress/lessons`, `/api/progress/summary`, `/api/srs/queue`, `/api/srs/review`, `/api/srs/history`, `/api/srs/bookmarks`, `/api/exams/attempts`, `/api/user/profile`) từ chối truy cập ẩn danh với `HTTP 401`.
3. **Cách ly User A vs User B (TEST E — `tests/integration/persistent-learning-data.test.ts`):**
   - Chặn đọc/sửa/nộp `examination_attempts` giữa hai user khác nhau (`EntityNotFoundError` / `ForbiddenError` / PostgreSQL `42501`).
   - Không rò rỉ đáp án đúng (`correctAnswerId`) trong payload đề thi trước khi nộp bài.
