# CHMANY — BÁO CÁO TRIỂN KHAI LƯU TRỮ DỮ LIỆU HỌC TẬP BỀN VỮNG (PHASE 01A)

> **Dự án:** ChMany (`https://chmany.vercel.app`)  
> **Nhánh làm việc:** `feat/phase-01a-persistent-data` (Checkpoint gốc `checkpoint/before-phase-01a` = `5e379cd`)  
> **Trạng thái bản vá:** Đã hoàn thiện mã nguồn, test và production build tại workspace local; **chưa tự động deploy lên Vercel Production** và **chưa áp dụng migration 013–014 lên Supabase Cloud** (chờ thao tác SQL Editor của chủ dự án).

---

## 1. TỔNG QUAN THAY ĐỔI KIẾN TRÚC LƯU TRỮ

Trong phiên bản trước, các nhóm dữ liệu học tập A–G tại `src/lib/db/repository.ts` lưu vào `Map`/`Array` trong RAM và gọi `syncToSupabase()` âm thầm nuốt lỗi bằng client ẩn danh không có session JWT. Phase 01A chuyển toàn bộ đọc/ghi sang **Supabase PostgreSQL xác thực bằng cookie SSR JWT + Row Level Security (RLS)**:

1. **Cách ly môi trường In-Memory (`shouldUseInMemoryRepository`):**
   - Trong `src/lib/db/repository.ts`, chế độ in-memory **chỉ** kích hoạt khi `NODE_ENV === "test"` (hoặc `NODE_ENV === "development"` kèm `CHMANY_ALLOW_IN_MEMORY_LEARNING="true"`).
   - Khi `NODE_ENV === "production"`, `shouldUseInMemoryRepository()` luôn trả về `false`. Nếu trình duyệt hoặc server không kết nối được Supabase hoặc hết phiên đăng nhập, hệ thống **bắt buộc ném lỗi tường minh**, tuyệt đối không báo `"Đã lưu"` giả.
2. **Tách rõ Boundary Browser / Server / Admin:**
   - **Browser Client (`src/lib/db/browser-learning-client.ts`):** Không bao giờ import `next/headers`. Giao tiếp với hệ thống qua các API Route Handlers có session cookies, phân loại lỗi tường minh (`SessionExpiredError`, `OfflineError`, `PersistenceUnavailableError`, `ConflictError`, `EntityNotFoundError`, `ForbiddenError`).
   - **Request-Scoped Server Adapter (`src/lib/db/server-learning-adapter.ts`):** Tạo mới `SupabaseLearningAdapter` cho từng request dựa trên `createClient()` (`src/lib/supabase/server.ts`) mang cookie session của người dùng hiện tại. Tuyệt đối không dùng singleton toàn cục để tránh rò rỉ dữ liệu giữa hai tài khoản.
   - **Isolated Admin Client (`src/lib/supabase/admin.ts`):** Chặn thực thi trên trình duyệt, bắt buộc `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY`, **gỡ bỏ hoàn toàn** fallback sang `ANON_KEY` từng tồn tại trong `src/lib/supabase/server.ts` và `src/lib/supabase/db-client.ts`.
   - **Public Read-only Client (`src/lib/supabase/db-client.ts`):** Gỡ bỏ `syncToSupabase()` nuốt lỗi; chỉ giữ `getDbClient()` bằng anon key cho truy vấn đọc danh mục công khai.

---

## 2. ÁNH XẠ CHUYỂN ĐỔI CÁC NHÓM DỮ LIỆU A–G

| Nhóm dữ liệu | Lưu trữ cũ (`Map`/`Array`) | Bảng PostgreSQL & RPC chính thức | Cơ chế đồng bộ & Chống gian lận |
| :--- | :--- | :--- | :--- |
| **A. Lesson Progress** | `lessonProgress` Map & `localStorage` `lesson_notes_*` | `public.lesson_progress` + RPC `complete_lesson_progress()` | Slug (VD `lesson_de_hello`) ánh xạ UUIDv5 qua `slug TEXT UNIQUE`. Bài không tồn tại trả `404`, không lưu tiến độ. Ghi chú & phần trăm hoàn thành lưu DB. |
| **B. SRS Review Queue** | `srsReviews` Map | `public.vocabulary_reviews` + `public.user_vocabulary_bookmarks` | Thuật toán SM-2 (`calculateSM2`) chạy server-side; bookmark/mastered lưu bảng `user_vocabulary_bookmarks`. |
| **C. SRS Review History** | Không lưu lịch sử | `public.vocabulary_review_history` | Append-only audit log với `idempotency_key UNIQUE(user_id, idempotency_key)` chống click đúp / retry mạng. |
| **D. Exam Attempts** | `attempts` Map & `localStorage` `exam_draft_*` | `public.examination_attempts` (`answers_json`, `last_autosaved_at`, `duration_seconds`) | Partial unique index `uq_exam_attempt_active_per_user` đảm bảo tối đa 1 bài `in_progress`/đề/user. Local backup khóa theo `chmany_exam_draft_${userId}_${examId}` và xóa khi đăng xuất. |
| **E. Exam Answers & Results** | `results` Map | `public.examination_answers` + `public.examination_results` | Chấm điểm hoàn toàn trên server (`gradeExaminationAttempt`), giữ 60s grace window. Bảng kết quả chỉ `INSERT` một lần cho bài `in_progress`/`submitted`, không cho học viên `UPDATE`/`DELETE`. |
| **F. XP & Statistics** | `xpTransactions` Array + `120 XP` giả mặc định | `public.xp_transactions` + RPC `award_xp_and_update_streak()` | Khởi đầu trung thực từ `0 XP`. `idempotency_key` chặn cộng trùng XP khi làm lại bài, nộp bài 2 lần hoặc đua lệnh. |
| **G. Learning Streak** | `streaks` Map + streak `1` giả mặc định | `public.user_streaks` + `profiles.timezone` | Khởi đầu `0 ngày`. Tính ngày địa phương theo `profiles.timezone` (mặc định `Asia/Ho_Chi_Minh`) với `pg_advisory_xact_lock`. |

---

## 3. DANH SÁCH TỆP MÃ NGUỒN ĐÃ TẠO & CẬP NHẬT

### Tệp mới tạo
- `src/lib/supabase/admin.ts` — Admin client tách biệt, ném lỗi nếu thiếu secret key hoặc chạy ở browser.
- `src/lib/db/slug-uuid.ts` — Bộ chuyển đổi RFC-4122 UUIDv5 tất định giữa slug danh mục và PostgreSQL UUID (`toCatalogUuid`, `isUuid`).
- `src/lib/db/persistence-errors.ts` — Phân lớp lỗi & kiểu phản hồi chung (`SessionExpiredError`, `OfflineError`, `PersistenceUnavailableError`, `EntityNotFoundError`, `ConflictError`, `ForbiddenError`).
- `src/lib/db/supabase-learning-adapter.ts` — Adapter PostgreSQL đầy đủ cho nhóm A–G, giải quyết slug -> UUID, RLS & RPC.
- `src/lib/db/browser-learning-client.ts` — HTTP client cho Client Components qua `/api/...`.
- `src/lib/db/server-learning-adapter.ts` — Factory tạo adapter theo request SSR cookies và mapper phản hồi lỗi HTTP.
- `src/components/shared/PersistenceStatusBanner.tsx` — Banner trạng thái thống nhất (`Đang đồng bộ`, `Đang lưu`, `Đã lưu xác nhận trên máy chủ`, `Ngoại tuyến`, `Hết phiên`, `Lỗi DB` + nút thử lại).
- `src/app/api/progress/lessons/route.ts` (`GET`, `POST`)
- `src/app/api/progress/summary/route.ts` (`GET`)
- `src/app/api/progress/migrate-local/route.ts` (`POST`)
- `src/app/api/srs/history/route.ts` (`GET`)
- `src/app/api/srs/bookmarks/route.ts` (`GET`, `POST`)
- `src/app/api/exams/attempts/route.ts` (`GET`)
- `src/app/api/exams/attempts/[attemptId]/route.ts` (`GET`)
- `src/app/api/user/profile/route.ts` (`PATCH`)
- `supabase/migrations/013_persistent_learning_data.sql`
- `supabase/migrations/014_seed_learning_catalog.sql`
- `scripts/data-engine/generate_learning_catalog_sql.ts`
- `scripts/verify_supabase_persistence.mjs`
- `tests/integration/persistent-learning-data.test.ts`

### Tệp đã cập nhật
- `src/lib/supabase/server.ts`, `src/lib/supabase/db-client.ts`, `src/lib/db/repository.ts`
- `src/stores/auth-store.ts` (dọn nháp cá nhân khi đăng xuất)
- `src/app/api/auth/status/route.ts` (bổ sung probe `learning_persistence_migrated` và `catalog_seeded`)
- `src/app/api/srs/queue/route.ts`, `src/app/api/srs/review/route.ts`
- `src/app/api/exams/[examId]/start/route.ts`, `src/app/api/exams/attempts/[attemptId]/autosave/route.ts`, `src/app/api/exams/attempts/[attemptId]/submit/route.ts`
- `src/app/api/gamezone/session/[id]/answer/route.ts`, `src/app/api/gamezone/session/[id]/hint/route.ts`
- Giao diện học viên: `src/app/(student)/lessons/[lessonId]/page.tsx`, `src/app/(student)/courses/[courseId]/page.tsx`, `src/app/(student)/vocabulary/page.tsx`, `src/app/(student)/exams/[examId]/page.tsx`, `src/app/(student)/exam-attempts/[attemptId]/page.tsx`, `src/app/(student)/exam-history/page.tsx`, `src/app/(student)/analytics/page.tsx`, `src/app/(student)/progress/page.tsx`, `src/app/(student)/profile/page.tsx`.

