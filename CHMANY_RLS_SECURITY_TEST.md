# CHMANY — BÁO CÁO KIỂM THỬ BẢO MẬT & ROW LEVEL SECURITY (RLS)

> **Phạm vi kiểm tra:** Xác thực cookie SSR, phân quyền RLS PostgreSQL, IDOR trên Route Handlers, rò rỉ đáp án đề thi và cách ly `SUPABASE_SECRET_KEY`.

---

## 1. CÁC LỖ HỔNG ĐÃ PHÁT HIỆN VÀ KHẮC PHỤC TRONG PHASE 01A

| # | Vấn đề trước Phase 01A | Biện pháp khắc phục đã triển khai | Vị trí mã nguồn / SQL |
| :-: | :--- | :--- | :--- |
| 1 | `createAdminClient()` trong `server.ts` và `getDbClient()` trong `db-client.ts` tự fallback sang `ANON_KEY` khi thiếu `SUPABASE_SECRET_KEY`. | Tách `src/lib/supabase/admin.ts` yêu cầu bắt buộc secret key, chặn browser, **không fallback anon**. | `src/lib/supabase/admin.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/db-client.ts` |
| 2 | Thiếu `UPDATE` policy trên `public.examination_attempts`, khiến autosave/submit qua JWT người dùng thất bại dưới RLS. | Bổ sung policy `"Users can update own attempts"` chỉ cho phép chủ sở hữu sửa khi status ở `'in_progress'` hoặc `'submitted'` (khóa sau khi đã `'graded'`). | `supabase/migrations/013_persistent_learning_data.sql` |
| 3 | Thiếu `INSERT` policy trên `public.examination_results` cho luồng SSR cookie user; không có ràng buộc chống ghi điểm cho user khác. | Thêm policy `"Users can insert own result for active attempt"` ràng buộc `auth.uid() = user_id` + attempt đang mở của chính user + không tạo policy `UPDATE`/`DELETE` cho học viên. | `supabase/migrations/013_persistent_learning_data.sql` |
| 4 | Không có giới hạn `amount` khi insert trực tiếp bảng `xp_transactions`. | Ràng buộc RLS `amount > 0 AND amount <= 1000` + RPC `award_xp_and_update_streak` luôn lấy `auth.uid()` (tuyệt đối không nhận `p_user_id`). | `supabase/migrations/013_persistent_learning_data.sql` |
| 5 | `examination_answers` thiếu grace window 60s tại ranh giới hết giờ so với API server. | Cập nhật policy `NOW() <= ea.expires_at + INTERVAL '60 seconds'` đồng bộ với server. | `supabase/migrations/013_persistent_learning_data.sql` |
| 6 | Nháp thi thử trong `localStorage` (`exam_draft_${examId}`) và `lesson_notes_${lessonId}` không tách theo `user.id`. | Đổi khóa lưu cục bộ sang `chmany_exam_draft_${user.id}_${examId}` và tự dọn sạch nháp cũ khi `logout()` trong `auth-store.ts`. | `src/app/(student)/exams/[examId]/page.tsx`, `src/stores/auth-store.ts` |
| 7 | Kiểm tra truy cập `/api/...` khi chưa đăng nhập trên server build thực tế (`next start`). | Đã test tự động cả 10 endpoint mới/cập nhật khi không có cookie session -> **10/10 trả HTTP 401**. | `src/app/api/progress/*`, `src/app/api/srs/*`, `src/app/api/exams/*`, `src/app/api/user/profile` |

---

## 2. KẾT QUẢ KIỂM THỬ ISOLATION & IDOR (TỰ ĐỘNG + LIVE CLOUD PROBE)

### 2.1. Kiểm thử HTTP 401 trên `next start` thực tế
Đo bằng script Playwright / Node `fetch` trên bản production build (`http://127.0.0.1:3000`):
- `GET /api/progress/lessons` -> **401**
- `POST /api/progress/lessons` -> **401**
- `GET /api/progress/summary` -> **401**
- `GET /api/srs/queue?language=de` -> **401**
- `POST /api/srs/review` -> **401**
- `GET /api/srs/history` -> **401**
- `GET /api/srs/bookmarks` -> **401**
- `POST /api/exams/exam_goethe_a1_mock/start` -> **401**
- `GET /api/exams/attempts` -> **401**
- `PATCH /api/user/profile` -> **401**

### 2.2. Kiểm thử Live Anon REST trên Supabase Cloud (`irdetobgivbrjjxpbejn`)
Đo bằng `/opt/homebrew/bin/node scripts/verify_supabase_persistence.mjs`:
- `anon SELECT lesson_progress`: **HTTP 401** (`42501 permission denied`)
- `anon SELECT vocabulary_reviews`: **HTTP 401** (`42501 permission denied`)
- `anon SELECT examination_attempts`: **HTTP 401** (`42501 permission denied`)
- `anon SELECT examination_answers`: **HTTP 401** (`42501 permission denied`)
- `anon SELECT examination_results`: **HTTP 401** (`42501 permission denied`)
- `anon SELECT xp_transactions`: **HTTP 401** (`42501 permission denied`)
- `anon SELECT user_streaks`: **HTTP 401** (`42501 permission denied`)

### 2.3. Kiểm thử TEST E — Cách ly User A vs User B (Stateful RLS Simulator trong `vitest`)
Trong `tests/integration/persistent-learning-data.test.ts`:
- `User A` hoàn thành bài học và tạo/lưu bài thi `examination_attempts`.
- `User B` truy vấn `getUserTotalXp(USER_B)`, `getUserLessonProgress(USER_B)`, `getExamAttemptsByUserId(USER_B)`, `getExamAttemptById(USER_B, attemptA.id)` đều nhận kết quả rỗng/null (`0` rò rỉ).
- `User B` gọi `saveExamAnswers` hoặc `submitExamAttempt` lên `attemptA.id` bị chặn bởi `EntityNotFoundError` (do RLS lọc mất dòng của A).
- `User B` truyền giả mạo `expectedUserId = USER_A` bị adapter chặn bằng `ForbiddenError`.
- `User B` insert trực tiếp PostgREST vào `examination_attempts` hoặc `examination_results` với `user_id = USER_A` bị RLS trả mã lỗi `42501`.
- **Giới hạn ghi nhận trung thực:** Do chưa có tài khoản học viên thật xác thực qua email trên Cloud trong phiên kiểm thử này và `013`/`014` chưa được chạy trên Cloud SQL Editor, bài kiểm tra cross-user E2E trên Cloud thực tế bằng hai JWT thực chưa thực hiện được; phần RLS đã được kiểm chứng trên bộ mô phỏng RLS phản ánh đúng policy của `001`/`002`/`009`/`013`.

