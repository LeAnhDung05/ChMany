# Kế Hoạch & Hướng Dẫn Vận Hành Thử Nghiệm Kín (Closed Beta Guide)
## ChMany EdTech Platform – Vietnam Market Launch

Tài liệu này xác định quy trình tổ chức giai đoạn **Closed Beta** cho 100 học viên đầu tiên (50 học viên Tiếng Đức và 50 học viên Tiếng Trung) nhằm đánh giá chất lượng sư phạm, tính ổn định của hệ thống trò chơi GameZone và quy trình thanh toán tự động VietQR Napas trước khi mở cổng thương mại đại trà.

---

## 1. Mục Tiêu Giai Đoạn Thử Nghiệm Kín (Closed Beta Objectives)

1. **Kiểm chứng chất lượng giáo trình:** Đảm bảo toàn bộ ngân hàng câu hỏi Tiếng Đức (Goethe A1-B2) và Tiếng Trung (HSK 1-6) chính xác về mặt ngữ pháp, dịch nghĩa tiếng Việt tự nhiên và audio phát âm rõ ràng.
2. **Đánh giá mức độ hào hứng với GameZone:** Đo lường tỷ lệ hoàn thành vòng chơi (Completion Rate), độ khó thích ứng (Adaptive Difficulty) và số lượt làm lại bài tập bị sai qua Spaced Repetition (SRS).
3. **Thử nghiệm đối soát thanh toán tự động:** Kiểm thử luồng quét mã VietQR Napas từ các ứng dụng ngân hàng nội địa phổ biến (Vietcombank, MBBank, Techcombank, VPBank, ACB, BIDV) và ghi nhận kích hoạt Pro tức thì trong vòng 15 giây.
4. **Vận hành quy trình phản hồi lỗi học viên (Support CMS):** Thời gian xử lý phản hồi câu hỏi (SLA) dưới 24 giờ.

---

## 2. Kịch Bản Kiểm Thử Dành Cho Học Viên Beta (Beta Tester Protocol)

### Kịch Bản 01: Trải nghiệm GameZone 5 trò chơi
1. Truy cập vào menu **GameZone** trên thanh điều hướng.
2. Học viên Tiếng Đức:
   - Thử nghiệm **Word Master** (Ghép nghĩa từ vựng chuyên ngành / đời sống).
   - Thử nghiệm **Sentence Builder** (Xếp câu đảo ngữ V2: *Heute lerne ich Deutsch*).
   - Thử nghiệm **Listening Detective** (Nghe nhận diện từ ngữ ở tốc độ 0.75x và 1.0x).
3. Học viên Tiếng Trung:
   - Thử nghiệm **Hanzi & Tone Master** (Nhận diện thanh điệu HSK và ghép nét chữ Hán).
   - Thử nghiệm **Sentence Builder** (Cấu trúc câu chữ 把 và chữ 被).
4. Kiểm tra xem điểm kinh nghiệm (XP) và Streak có được cộng chính xác vào bảng xếp hạng tuần hay không.

### Kịch Bản 02: Nâng cấp gói học viên VIP Pro qua VietQR Napas
1. Chọn một khóa học nâng cao (ví dụ: *Tiếng Đức B1* hoặc *HSK 4*) hoặc bấm nút **Nâng Cấp VIP Pro**.
2. Chọn gói *Theo Tháng (199.000đ)* hoặc *Theo Năm (1.490.000đ)*.
3. Bấm **Thanh Toán VietQR Napas 24/7 (Kích Hoạt Tự Động)**.
4. Hệ thống mở cửa sổ mã QR động kèm thông tin chuyển khoản chuẩn:
   - Ngân hàng: *MBBank*
   - STK: *0398889999*
   - Tên tài khoản: *CHMANY EDTECH VIETNAM*
   - Nội dung chuyển khoản: *CHMANY <mã-đơn-hàng>*
5. Trong môi trường thử nghiệm: Bấm nút **Mô phỏng thanh toán thành công (Sandbox)**.
6. Xác nhận giao diện hiển thị thông báo chúc mừng, bản quyền Pro được kích hoạt và mở khóa toàn bộ bài học.

### Kịch Bản 03: Gửi báo lỗi câu hỏi & Thực thi quyền riêng tư (Nghị định 13)
1. Trong khi học bài hoặc làm đề thi, nếu phát hiện lỗi:
   - Bấm nút **Báo lỗi câu hỏi** để mở cửa sổ góp ý.
   - Chọn loại vấn đề: *Sai đáp án*, *Lỗi âm thanh* hoặc *Lỗi chính tả*.
   - Nhập mô tả lỗi và bấm **Gửi báo cáo**.
2. Kiểm tra trang quản trị `/admin/support`: Quản trị viên/Giảng viên nhìn thấy báo cáo, cập nhật trạng thái *Đang kiểm tra* hoặc *Đã giải quyết*.
3. Truy cập trang cá nhân `/profile`:
   - Thử nghiệm tính năng **Xóa toàn bộ bản ghi âm giọng nói**.
   - Thử nghiệm tính năng **Tải dữ liệu học tập (Xuất JSON)**.

---

## 3. Tiêu Chí Nghiệm Thu Đạt Chuẩn Ra Mắt Chính Thức (Go-Live Exit Criteria)

- [x] **Thương hiệu:** 100% tên gọi và email chuẩn hóa thành `ChMany` / `chmany.edu.vn`.
- [x] **Bảo mật:** Middleware ngăn chặn giả mạo vai trò admin; Webhook có chữ ký HMAC-SHA256.
- [x] **Học thuật:** Tách biệt tuyệt đối giữa Tiếng Đức (CEFR) và Tiếng Trung (HSK/TOCFL).
- [x] **GameZone:** 5 loại trò chơi tích hợp Engine dùng chung, chấm điểm server-side, chống gian lận XP.
- [x] **Thanh toán:** Cổng VietQR Napas hoạt động trơn tru với cơ chế Idempotent.
- [x] **Pháp lý:** Chính sách bảo mật và Điều khoản dịch vụ tuân thủ Nghị định 13/2023/NĐ-CP và Luật Bảo vệ NTD.
- [x] **Hỗ trợ học viên:** Module tiếp nhận và xử lý báo lỗi nội dung `/admin/support`.
- [x] **Kiểm thử tự động:** Toàn bộ 18 tệp kiểm thử (142 tests) và Next.js build đạt 100% không lỗi.

