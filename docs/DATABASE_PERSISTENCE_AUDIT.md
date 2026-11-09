# BÁO CÁO KIỂM TOÁN LƯU TRỮ TIẾN ĐỘ HỌC TẬP (PERSISTENCE AUDIT) – CHMANY (2026)

## 1. Mục tiêu kiểm toán

Kiểm tra và đảm bảo toàn bộ dữ liệu tương tác học tập của học viên đều được gắn chặt với danh tính (`user_id`), lưu trữ bền vững (Durable Persistence) trên Supabase PostgreSQL và không bao giờ dựa dẫm đơn thuần vào bộ nhớ tạm hay localStorage của trình duyệt.

---

## 2. Danh mục thực thể học tập & Cấu trúc bảng bền vững

Toàn bộ các thực thể học tập đã được thiết kế sẵn trong các tệp migration từ `001_initial_schema.sql` đến `009_grant_public_schema_permissions.sql`:

| Thực thể dữ liệu | Bảng cơ sở dữ liệu tương ứng | Khóa chính & Ràng buộc toàn vẹn | Cơ chế đồng bộ bền vững |
|---|---|---|---|
| **Tiến độ bài học** | `lesson_progress` | `UNIQUE(user_id, lesson_id)` | Ghi nhận trạng thái hoàn thành (`is_completed`), thời điểm hoàn thành (`completed_at`). |
| **Tiến độ khóa học** | `lesson_progress` + `courses` | Được tính toán server-authoritative từ số lượng bài học hoàn thành trong khóa. | Truy vấn thời gian thực từ database. |
| **Hàng đợi ôn tập SRS** | `vocabulary_reviews` | `UNIQUE(user_id, vocabulary_id)` | Lưu số lần lặp (`repetition_count`), khoảng cách ngày (`interval_days`), hệ số dễ (`ease_factor`), ngày ôn tiếp theo (`next_review_at`). |
| **Lịch sử thi thử** | `examination_attempts` | `id (UUID / CUID)` | Trạng thái (`in_progress`, `submitted`, `graded`, `expired`), thời gian bắt đầu và hết hạn (`expires_at`). |
| **Câu trả lời thi thử** | `examination_answers` | `UNIQUE(attempt_id, question_id)` | Tự động lưu (Autosave) sau mỗi 10-30 giây, phục hồi chính xác khi tải lại trang hoặc rớt mạng. |
| **Kết quả thi chính thức** | `examination_results` | `id (UUID / CUID)` | Điểm số, phần trăm đạt, chi tiết điểm từng phần (`section_scores`), số câu đúng/sai, thời điểm chấm điểm. |
| **Phiên chơi GameZone** | `game_sessions` | `id (UUID)` | Ghi nhận trạng thái, thời gian chơi, độ chính xác, số điểm kiếm được. |
| **Kết quả GameZone** | `game_results` | `id (UUID)` | Tỷ lệ chính xác, bảng phân tích điểm mạnh/điểm yếu từ vựng. |
| **Giao dịch kinh nghiệm (XP)**| `xp_transactions` | `id (UUID)` | Số lượng XP, nguồn thưởng (`lesson`, `exam`, `game`, `srs`), mô tả tiếng Việt. |
| **Chuỗi học tập (Streak)** | `user_streaks` | `user_id (PK)` | Chuỗi ngày liên tiếp hiện tại (`current_streak`), kỷ lục (`longest_streak`), ngày học gần nhất. |
| **Thành tựu học tập** | `game_user_achievements` | `UNIQUE(user_id, achievement_id)` | Thời điểm mở khóa danh hiệu thành tích. |

---

## 3. Kiến trúc Cầu nối Đồng bộ (Persistence Synchronization Bridge)

Để đảm bảo hiệu năng tối đa mà không gây nghẽn luồng xử lý chính, ChMany triển khai cơ chế đồng bộ nền qua `syncToSupabase` trong [src/lib/supabase/db-client.ts](file:///Users/admin/Documents/CHmany/src/lib/supabase/db-client.ts):

```
       [Học viên tương tác / Gửi bài tập]
                       │
                       ▼
          [ChMany Repository Service]
          ┌───────────────────────────┐
          │  Cập nhật trạng thái RAM  │
          └─────────────┬─────────────┘
                        │
          ┌─────────────┴─────────────┐
          │     syncToSupabase()      │
          └─────────────┬─────────────┘
                        │ (Bất đồng bộ - Không nghẽn UI)
                        ▼
          [Supabase PostgreSQL RLS]
          - lesson_progress (Upsert)
          - vocabulary_reviews (Upsert)
          - examination_attempts (Upsert)
          - xp_transactions (Insert)
```

### Đặc tính nổi bật:
- **Tự động phục hồi:** Khi học viên tải lại trang thi thử, hệ thống gọi `getOrResumeExamAttempt` để khôi phục toàn bộ câu trả lời đã autosave và thời gian làm bài còn lại chính xác từng giây.
- **Không ghi đè dữ liệu cũ:** Sử dụng cú pháp `ON CONFLICT DO UPDATE` với kiểm tra điều kiện logic, đảm bảo kết quả thi đã chấm không bị học viên sửa đổi trái phép.

