# BÁO CÁO BẢO MẬT ROW LEVEL SECURITY (RLS) – CHMANY (2026)

## 1. Nguyên tắc thiết kế bảo mật cơ sở dữ liệu

Tất cả bảng dữ liệu người dùng và nội dung nhạy cảm trên ChMany đều áp dụng triệt để chính sách **Row Level Security (RLS)** trên PostgreSQL theo nguyên tắc:
1. **Mặc định từ chối (Default Deny):** Bất kỳ truy vấn nào từ client mà không khớp với policy đều bị từ chối truy cập.
2. **Cô lập dữ liệu học viên (Strict Data Isolation):** Học viên chỉ có thể đọc và ghi nhận dữ liệu của chính mình (`auth.uid() = user_id`).
3. **Chống tấn công IDOR (Insecure Direct Object References):** Ngăn chặn học viên can thiệp vào câu trả lời thi, hàng đợi từ vựng hay kết quả học tập của người khác bằng cách thay đổi ID trong URL hoặc payload.
4. **Không tin cậy điểm số từ Client:** Điểm số, phần trăm thi đạt, và số lượng XP kiếm được bắt buộc phải do server tính toán và ghi nhận, không nhận điểm số truyền từ trình duyệt.

---

## 2. Bảng ma trận phân quyền Row Level Security (RLS Matrix)

| Bảng dữ liệu | Thao tác | Đối tượng | Điều kiện RLS Policy | Nguy cơ bảo vệ |
|---|---|---|---|---|
| **`profiles`** | `SELECT` | Chủ sở hữu / Admin / Teacher | `auth.uid() = id OR public.is_admin() OR public.is_teacher()` | Chống rò rỉ thông tin cá nhân học viên |
| **`profiles`** | `UPDATE` | Chỉ chủ sở hữu | `auth.uid() = id` | Ngăn chặn sửa đổi thông tin người khác |
| **`user_roles`** | `SELECT` | Chủ sở hữu / Admin | `auth.uid() = user_id OR public.is_admin()` | Minh bạch quyền hạn cá nhân |
| **`user_roles`** | `ALL` | Chỉ Admin | `public.is_admin()` | Chặn tự cấp quyền leo thang đặc quyền (Privilege Escalation) |
| **`user_language_enrollments`** | `ALL` | Chỉ chủ sở hữu | `auth.uid() = user_id` | Cô lập mục tiêu học tập tiếng Đức/Trung |
| **`lesson_progress`** | `ALL` | Chỉ chủ sở hữu / Teacher xem | `auth.uid() = user_id` | Chống can thiệp tiến độ học viên khác |
| **`vocabulary_reviews`** | `ALL` | Chỉ chủ sở hữu | `auth.uid() = user_id` | Độc lập hóa dữ liệu thuật toán lặp lại ngắt quãng SRS |
| **`examination_attempts`** | `SELECT` | Chủ sở hữu / Teacher | `auth.uid() = user_id OR public.is_teacher()` | Bảo vệ đề thi và bài làm |
| **`examination_attempts`** | `INSERT` | Chỉ chủ sở hữu | `auth.uid() = user_id` | Ngăn tạo bài thi giả danh |
| **`examination_answers`** | `INSERT / UPDATE`| Chủ sở hữu khi đề thi còn hạn | `ea.user_id = auth.uid() AND ea.status = 'in_progress' AND NOW() < ea.expires_at` | Chặn nộp bài sau khi hết giờ thi |
| **`examination_results`** | `SELECT` | Chủ sở hữu / Teacher / Admin | `auth.uid() = user_id OR public.is_teacher()` | Giữ kín bảng điểm cá nhân |
| **`question_bank`** | `SELECT` | Học viên (chỉ nội dung xuất bản) | `is_published = TRUE OR public.is_content_editor()` | Giấu đáp án đúng trước khi học viên nộp bài |
| **`question_bank`** | `ALL` | Content Editor / Admin | `public.is_content_editor()` | Chỉ người biên soạn mới được chỉnh sửa ngân hàng câu hỏi |
| **`xp_transactions`** | `SELECT` | Chỉ chủ sở hữu | `auth.uid() = user_id` | Minh bạch bảng tích lũy điểm kinh nghiệm |
| **`audit_logs`** | `SELECT` | Chỉ Quản trị viên | `public.is_admin()` | Bảo mật nhật ký kiểm toán hệ thống |

---

## 3. Bản cập nhật phân quyền cơ sở dữ liệu `009_grant_public_schema_permissions.sql`

Trong Supabase, trước khi RLS có hiệu lực lọc từng dòng, role `anon` và `authenticated` phải có quyền truy cập ở cấp độ bảng (`GRANT SELECT ON ...`).

Bản migration [supabase/migrations/009_grant_public_schema_permissions.sql](file:///Users/admin/Documents/CHmany/supabase/migrations/009_grant_public_schema_permissions.sql) đã được tạo để đảm bảo:
- Quyền đọc bảng học liệu công khai (`languages`, `courses`, `lessons`, `vocabulary_items`, `examinations`) được cấp cho cả khách vãng lai (`anon`) và người dùng đã đăng nhập (`authenticated`).
- Toàn bộ bảng người dùng (`profiles`, `user_roles`, `lesson_progress`, `vocabulary_reviews`, `examination_attempts`) chỉ cấp quyền cho `authenticated`, và bắt buộc kích hoạt `ROW LEVEL SECURITY`.

