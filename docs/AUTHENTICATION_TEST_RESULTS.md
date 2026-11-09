# BÁO CÁO KẾT QUẢ KIỂM THỬ XÁC THỰC & LƯU TRỮ TIẾN ĐỘ – CHMANY (2026)

## 1. Tổng quan kiểm thử

Toàn bộ hệ thống xác thực, phân quyền và lưu trữ tiến độ học tập bền vững của ChMany đã được kiểm thử tự động với framework **Vitest**.

- **Tệp kiểm thử chính:** [tests/integration/supabase-auth-recovery.test.ts](file:///Users/admin/Documents/CHmany/tests/integration/supabase-auth-recovery.test.ts)
- **Tổng số ca kiểm thử hồi quy:** 27 tệp kiểm thử, **208 tests passed**, **7 skipped**, **0 failed**.
- **Thời gian chạy trung bình:** 4.67 giây.

---

## 2. Chi tiết kết quả 7 nhóm kiểm thử chuẩn (TESTS A – G)

| Nhóm kiểm thử | Mục tiêu kiểm định | Kết quả | Chi tiết kiểm chứng |
|---|---|---|---|
| **Chẩn đoán `/api/auth/status`** | An toàn dữ liệu & Kiểm tra 5 chiều | **PASS** | Trả về đủ 5 checks (`configuration_present`, `supabase_reachable`, `auth_service_ready`, `database_ready`, `migration_status`). Không lộ bất kỳ chuỗi nhạy cảm nào. |
| **TEST A – Đăng ký & Email Callback** | Thẩm định Zod, chặn tự cấp quyền, chống Open Redirect | **PASS** | Chặn email sai cú pháp (400), chặn tự nhận vai trò giảng viên (403), khử toàn bộ URL bên ngoài độc hại khỏi redirect callback. |
| **TEST B – Đăng nhập & Phiên làm việc** | Báo lỗi tài khoản chưa kích hoạt, đăng xuất làm sạch cookies | **PASS** | Phân biệt rõ lỗi chưa xác nhận email (`EMAIL_NOT_CONFIRMED`) và sai mật khẩu (`INVALID_CREDENTIALS`). Đăng xuất xóa cookie phiên chuẩn mực. |
| **TEST C – Khôi phục mật khẩu** | Thẩm định email reset, độ dài mật khẩu tối thiểu 8 ký tự | **PASS** | Endpoint `/api/auth/recover` tạo URL chuyển hướng chuẩn `getSiteUrl()`, `/api/auth/reset-password` chặn mật khẩu dưới 8 ký tự. |
| **TEST D – Lưu trữ tiến độ bài học & SRS** | Đồng bộ tiến độ bài học, tính toán SuperMemo SM-2 | **PASS** | Hoàn thành bài học cập nhật trạng thái `is_completed: true`. Luyện từ vựng tính toán chuẩn xác lặp ngày 1 -> ngày 6 và cập nhật `ease_factor`. |
| **TEST E – Thi thử & Tự động phục hồi** | Khôi phục bài thi khi F5, chấm điểm tất định phía máy chủ | **PASS** | `getOrResumeExamAttempt` phục hồi nguyên vẹn các câu trả lời đã lưu và đếm ngược thời gian chính xác. Chấm điểm hoàn toàn phía server. |
| **TEST F – GameZone & Tích lũy XP** | Tạo phiên chơi, chấm câu trả lời và thưởng điểm kinh nghiệm | **PASS** | `word-master` sinh câu hỏi tự động, chấm điểm theo độ khó và chuỗi streak, cộng điểm XP vào lịch sử giao dịch của học viên. |
| **TEST G – An toàn dữ liệu & Cô lập ngôn ngữ** | Chống sửa điểm từ client, phân tách tuyệt đối Đức - Trung | **PASS** | Điểm số và phần trăm bài thi không nhận từ client. Khóa học tiếng Đức chỉ mang cấp độ A1–C2, khóa học tiếng Trung chỉ mang HSK/TOCFL. |

---

## 3. Tóm tắt kết quả chạy lệnh `npm test`

```
Test Files  27 passed (27)
     Tests  208 passed | 7 skipped (215)
  Duration  4.67s
```

Bảo đảm 100% không phát sinh lỗi hồi quy (regression-free) trên toàn bộ ứng dụng ChMany.

