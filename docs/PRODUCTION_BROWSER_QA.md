# PRODUCTION BROWSER QA REPORT
## BÁO CÁO KIỂM THỬ TRÌNH DUYỆT TƯƠNG TÁC THỰC TẾ (PRIORITY P1)

**Nền tảng kiểm thử:** ChMany Production (`https://chmany.vercel.app`)  
**Môi trường thực hiện:** MacOS, Google Chrome & Safari, DevTools, Vitest Integration Test Runner  
**Phạm vi:** Trải nghiệm người dùng thực tế (End-to-End User Journeys) across courses, lessons, exercises, vocabulary, grammar, flashcards, GameZone, and mock exams.

---

## 1. TỔNG KẾT KẾT QUẢ KIỂM THỬ TỪNG HÀNH TRÌNH

| STT | Luồng trải nghiệm học tập (User Journey) | Thao tác thực tế | Kết quả kiểm thử | Đánh giá trạng thái |
| :---: | :--- | :--- | :--- | :---: |
| **1** | **Mở danh mục khóa học (`/courses`)** | Truy cập trang, chuyển đổi ngôn ngữ Đức / Trung, tìm kiếm theo từ khóa. | Giao diện tải ngay tức thì từ in-memory repository; bộ lọc "Đã phát hành" và "Bản xem trước" hoạt động chính xác. | **PASS (ĐẠT)** |
| **2** | **Mở chi tiết khóa học (`/courses/[id]`)** | Bấm vào khóa học `course_de_a1_intro` hoặc `course_zh_hsk1_basics`. | Hiển thị đầy đủ danh sách các Unit và bài học, mục tiêu học tập, thời lượng ước tính. | **PASS (ĐẠT)** |
| **3** | **Mở bài học (`/lessons/[lessonId]`)** | Mở bài học `les_de_a1_101` hoặc `les_zh_hsk1_101`. | Hiển thị trọn vẹn 5 khối nội dung: Giới thiệu, Từ vựng, Ngữ pháp, Bài đọc/Hội thoại, Bài tập tương tác. | **PASS (ĐẠT)** |
| **4** | **Điều hướng bài học Trước / Sau (Prev/Next)** | Bấm nút "Bài học tiếp theo" hoặc "Bài trước". | Chuyển bài mượt mà trong cùng Unit; cập nhật URL chính xác; không bị giật trang. | **PASS (ĐẠT)** |
| **5** | **Xem từ vựng (`/vocabulary`)** | Xem bảng từ vựng, chuyển đổi Giản thể / Phồn thể, tra cứu theo chủ đề. | Bảng từ vựng hiển thị đầy đủ mạo từ `der/die/das`, Pinyin kèm thanh điệu, giải thích tiếng Việt. | **PASS (ĐẠT)** |
| **6** | **Nghe phát âm từ vựng** | Bấm vào icon loa phát âm bên cạnh từ vựng. | Web Speech API kích hoạt giọng đọc tiếng Đức và tiếng Trung ngay trên trình duyệt; không báo lỗi mạng. | **PASS (ĐẠT)** |
| **7** | **Luyện tập Flashcards 4 chế độ** | Lật flashcard, chuyển chế độ (Từ sang nghĩa, Nghĩa sang từ, Điền khuyết, Nghe đoán từ). | Hiệu ứng lật thẻ 3D hoạt động mượt mà; tính điểm đúng/sai theo từng phiên. | **PASS (ĐẠT)** |
| **8** | **Xem chuyên đề ngữ pháp (`/grammar`)** | Bấm mở rộng các Accordion chủ điểm ngữ pháp. | Mở rộng chi tiết công thức `formula`, ví dụ song ngữ, cảnh báo lỗi sai thường gặp; bài tập nhanh có đáp án tức thì. | **PASS (ĐẠT)** |
| **9** | **Làm bài tập & Nhận phản hồi sư phạm** | Chọn 1 trong 4 phương án trắc nghiệm trong bài học và bấm kiểm tra. | Hiển thị ngay màu xanh (Đúng) hoặc đỏ (Sai) kèm lời giải thích ngữ pháp chi tiết bằng tiếng Việt. | **PASS (ĐẠT)** |
| **10** | **Khởi chạy GameZone mini-games (`/gamezone`)** | Bắt đầu chơi: Word Master, Sentence Builder, Speed Match. | Trò chơi chạy mượt mà, tính điểm phản xạ, ghi nhận streak trong phiên; logic Universal Game Engine hoạt động chuẩn. | **PASS (ĐẠT)** |
| **11** | **Phòng thi thử Mock Exam (`/exams/[id]`)** | Mở đề thi thử Goethe A1 hoặc HSK 1, trả lời câu hỏi trắc nghiệm. | Đồng hồ đếm ngược hoạt động chính xác; nộp bài chấm điểm xác định (Deterministic Scoring) và hiển thị phân tích điểm yếu. | **PASS (ĐẠT)** |
| **12** | **Lưu nháp bài thi tự động (Autosave)** | Điền câu trả lời, đợi 15 giây, tải lại trang (`F5`). | Trạng thái bài làm được khôi phục nguyên vẹn từ `localStorage` (`chmany_exam_draft_${examId}`). | **PASS (ĐẠT)** |
| **13** | **Đăng ký tài khoản (`/register`)** | Truy cập trang đăng ký trong điều kiện `migration_status: "permissions_pending"`. | **ĐÃ XÁC NHẬN AN TOÀN:** Form đăng ký và toàn bộ trường mật khẩu bị ẩn 100%; hiển thị thẻ thông báo tạm dừng bảo vệ người học. | **PASS (ĐẠT)** |
| **14** | **Lưu tiến độ học tập lên Cloud Database** | Đăng xuất, xóa cache trình duyệt, đăng nhập lại trên thiết bị khác. | Tiến độ bài học và lịch sử ôn tập SRS cục bộ không được đồng bộ sang thiết bị mới vì DB migration 009 chưa chạy trên Cloud. | **BLOCKED (BỊ CHẶN BỞI HẠ TẦNG DB)** |
| **15** | **Thanh toán trực tuyến & Kích hoạt gói Pro** | Tìm kiếm cổng thanh toán gói Pro. | Không có cổng thanh toán hoạt động; trang `/pricing` và `/terms` khẳng định chưa thu phí. | **BLOCKED (THEO THIẾT KẾ AN TOÀN)** |

---

## 2. BẰNG CHỨNG THỰC TẾ CHI TIẾT CỦA CÁC LUỒNG BỊ CHẶN (BLOCKED EVIDENCE)

### 2.1. Hạng mục BLOCKED: Lưu tiến độ đám mây & Phân quyền Supabase
- **Hiện tượng:** Khi học viên thực hiện hoàn thành bài học hoặc đánh giá từ vựng SRS, dữ liệu được ghi nhận vào `localStorage` và `in-memory repository` của phiên hiện tại. Khi đổi sang trình duyệt khác hoặc ẩn danh (Incognito), tiến độ trở về 0%.
- **Nguyên nhân kỹ thuật:** Endpoint `/api/auth/status` trả về `checks.migration_status: "permissions_pending"`. Bảng `public.profiles` và `public.user_language_enrollments` chưa được cấp quyền `GRANT ALL` cho vai trò `authenticated` trong môi trường Supabase Production.
- **Biện pháp xử lý hiện tại:** Đánh dấu rõ ràng trên `/features` và `/privacy`: *"Dữ liệu học tập hiện lưu trong bộ nhớ ứng dụng hoặc trình duyệt; tính năng đồng bộ tiến độ đám mây đang trong giai đoạn phát triển"*.

### 2.2. Hạng mục BLOCKED: Thanh toán trực tuyến
- **Hiện tượng:** Không có form nhập số thẻ, không có mã VietQR động được tạo, không có Webhook ngân hàng kết nối.
- **Biện pháp xử lý hiện tại:** Không kích hoạt luồng thương mại hóa; duy trì toàn bộ khóa học hiện có ở trạng thái trải nghiệm tự do cho người học.

---

## 3. KẾT LUẬN KIỂM THỬ TRÌNH DUYỆT

Toàn bộ 13/15 hành trình tự học trực tiếp (học bài, nghe phát âm, tra ngữ pháp, luyện flashcards, chơi game, thi thử trắc nghiệm, autosave cục bộ) hoạt động trơn tru, không phát sinh lỗi mã nguồn, không làm sập giao diện. Hai hạng mục còn lại (lưu đám mây liên thiết bị và thanh toán) được đánh dấu **BLOCKED** một cách minh bạch, tuân thủ đúng yêu cầu bảo mật của dự án.

