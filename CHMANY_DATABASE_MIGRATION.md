# CHMANY — TÀI LIỆU MIGRATION CƠ SỞ DỮ LIỆU (PHASE 01A)

> **Migrations mới bổ sung:** `013_persistent_learning_data.sql` và `014_seed_learning_catalog.sql`  
> **Tính chất:** Cộng thêm (additive), bảo toàn dữ liệu hiện có, chạy lại nhiều lần an toàn (`IF NOT EXISTS` / `ON CONFLICT`).  
> **Trạng thái Supabase Cloud (`irdetobgivbrjjxpbejn`) tại thời điểm kiểm tra:** **Chưa áp dụng trên Cloud** *(xác nhận qua `scripts/verify_supabase_persistence.mjs`: `lessons.slug` trả HTTP 400 `column lessons.slug does not exist` và `vocabulary_review_history` trả 404)*.

---

## 1. CHI TIẾT MIGRATION `013_persistent_learning_data.sql` (559 dòng)

### 1.1. Ánh xạ Slug -> UUID trên các bảng danh mục
Do mã nguồn & URL dùng slug chuỗi (ví dụ `lesson_de_hello`, `exam_goethe_a1_mock`, `voc_de_a1_0001`) trong khi khóa ngoại Postgres dùng kiểu `UUID`:
- Bổ sung cột `slug TEXT` + Partial Unique Index (`WHERE slug IS NOT NULL`) cho:
  - `public.courses` (`uq_courses_slug`)
  - `public.course_units` (`uq_course_units_slug`)
  - `public.lessons` (`uq_lessons_slug`, thêm `course_id`, `program_id`)
  - `public.vocabulary_items` (`uq_vocabulary_items_slug`)
  - `public.examinations` (`uq_examinations_slug`, thêm `program_id`)
  - `public.question_bank` (`uq_question_bank_slug`)

### 1.2. Mở rộng & Tạo mới bảng dữ liệu học tập A–G
1. **`public.lesson_progress`:** Thêm `course_id`, `lesson_slug`, `status` (`not_started` / `in_progress` / `completed`), `completion_percent` (`0..100`), `notes_text`, `last_accessed_at`, `updated_at`; backfill dòng cũ; thêm index `(user_id, updated_at DESC)`.
2. **`public.vocabulary_reviews`:** Thêm `language_code`, `framework_id`, `level_code`, `vocabulary_slug`, `last_rating` (`1..5`), `updated_at` và index `(user_id, next_review_at)`.
3. **Bảng mới `public.vocabulary_review_history`:** Lưu nhật ký từng lần ôn thẻ (`rating`, `previous_status`, `new_status`, `previous_interval_days`, `new_interval_days`, `previous_ease_factor`, `new_ease_factor`, `idempotency_key`, `reviewed_at`) + Unique Index `uq_vocab_review_history_idempotency(user_id, idempotency_key)`.
4. **Bảng mới `public.user_vocabulary_bookmarks`:** Lưu trạng thái đánh dấu yêu thích (`is_bookmarked`) và tự đánh giá thuộc (`is_mastered`) theo `UNIQUE(user_id, vocabulary_id)`.
5. **`public.examination_attempts`:**
   - Cập nhật CHECK constraint `status` hỗ trợ đầy đủ: `('in_progress', 'submitted', 'abandoned', 'graded', 'expired', 'timed_out')`.
   - Thêm `exam_slug`, `answers_json JSONB`, `last_autosaved_at`, `duration_seconds`, `updated_at`.
   - Thêm Partial Unique Index `uq_exam_attempt_active_per_user ON public.examination_attempts(user_id, examination_id) WHERE status = 'in_progress'`.
6. **`public.examination_results`:** Cho phép `is_passed` nullable (cho bài có câu tự luận chờ chấm); thêm `exam_slug`, `exam_title`, `language_code`, `level_code`, `grading_status`, `pending_review_count`, `duration_seconds`.
7. **`public.xp_transactions` & `public.user_streaks`:** Thêm `idempotency_key` + `metadata` JSONB + Unique Index `uq_xp_transactions_idempotency(user_id, idempotency_key)`; thêm `updated_at` trên `user_streaks`.

### 1.3. Server-Side PostgreSQL RPCs (`SECURITY DEFINER`)
1. **`public.award_xp_and_update_streak(p_amount, p_source, p_description_vi, p_idempotency_key, p_metadata)`**
   - Luôn lấy `v_user_id := auth.uid()` từ JWT (không bao giờ nhận `p_user_id` từ client).
   - Khóa tuần tự theo user bằng `pg_advisory_xact_lock(hashtext(v_user_id::text))`.
   - Tính ngày theo múi giờ IANA `profiles.timezone` (kiểm tra hợp lệ qua `pg_timezone_names`, fallback `Asia/Ho_Chi_Minh`).
   - Kiểm tra `ON CONFLICT (user_id, idempotency_key) DO NOTHING`: chỉ cộng XP và cập nhật chuỗi ngày khi thực sự ghi nhận giao dịch mới.
2. **`public.complete_lesson_progress(p_lesson_slug_or_id, p_is_completed, p_last_block_index, p_completion_percent, p_notes_text)`**
   - Lấy `auth.uid()`, tra cứu bài học qua `id` hoặc `slug` trong `public.lessons` (nếu không tồn tại thì ném `'LESSON_NOT_FOUND'`).
   - Upsert `public.lesson_progress` và gọi `award_xp_and_update_streak(30, ...)` duy nhất trong lần hoàn thành đầu tiên (`idempotency_key = 'lesson_complete:' || v_lesson.id::text`).

---

## 2. CHI TIẾT MIGRATION `014_seed_learning_catalog.sql` (1.518 dòng)

Sinh tự động bằng `scripts/data-engine/generate_learning_catalog_sql.ts` sử dụng hàm `toCatalogUuid()` tất định để ánh xạ toàn bộ danh mục học liệu đang chạy trên UI thành hàng thật trong PostgreSQL giúp các khóa ngoại (FK) không bị lỗi `23503`:
- **Proficiency Levels:** 19 cấp độ (CEFR A1–C2, HSK 1–6, HSK 3.0 Level 1–2, TOCFL)
- **Courses:** 18 khóa học Đức & Trung
- **Course Units:** 38 chương học
- **Lessons:** 49 bài học (kèm 253 Lesson Blocks)
- **Vocabulary Items:** 764 mục từ đã xuất bản (kèm `vocab_source_documents` & `vocab_import_batches`)
- **Question Bank:** 100 câu hỏi chấm tự động & tự luận (gồm cả các câu hỏi nhúng trong đề thi)
- **Examinations:** 10 đề thi thử, 25 sections, 43 bản ghi `examination_questions`

---

## 3. HƯỚNG DẪN CHẠY TRÊN SUPABASE CLOUD PRODUCTION

> Do máy trạm không có mật khẩu Postgres trực tiếp hoặc `supabase`/`psql` CLI được xác thực sẵn, cần thực thi thủ công 2 bước sau trong **Supabase Dashboard -> SQL Editor** của dự án `irdetobgivbrjjxpbejn`:

1. Mở tệp `supabase/migrations/013_persistent_learning_data.sql`, copy toàn bộ nội dung -> dán vào SQL Editor -> bấm **Run** (chỉ định vai trò thực thi mặc định `postgres`).
2. Mở tệp `supabase/migrations/014_seed_learning_catalog.sql` (648 KB), copy toàn bộ nội dung -> dán vào SQL Editor -> bấm **Run**.
3. Kiểm chứng lại ngay bằng lệnh local:
   ```bash
   /opt/homebrew/bin/node scripts/verify_supabase_persistence.mjs
   ```
   Và kiểm tra endpoint `/api/auth/status`: `checks.learning_persistence_migrated` và `checks.catalog_seeded` phải cùng chuyển từ `false` sang `true`.

---

## 4. PHƯƠNG ÁN ROLLBACK AN TOÀN

- Nếu cần quay lại schema trước 013 mà không mất dữ liệu cũ: các cột mới đều additive hoặc nullable (`slug`, `answers_json`, `notes_text`, `idempotency_key`), không xóa dữ liệu bảng gốc; có thể `DROP FUNCTION IF EXISTS public.complete_lesson_progress(...); DROP FUNCTION IF EXISTS public.award_xp_and_update_streak(...); DROP TABLE IF EXISTS public.vocabulary_review_history; DROP TABLE IF EXISTS public.user_vocabulary_bookmarks;`.
- Toàn bộ git checkpoint trước Phase 01A được giữ nguyên tại nhánh/tag `checkpoint/before-phase-01a` (`5e379cd`).

