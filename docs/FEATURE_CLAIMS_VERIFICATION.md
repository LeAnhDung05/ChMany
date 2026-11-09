# FEATURE CLAIMS VERIFICATION REPORT
## KIỂM CHỨNG 9 TUYÊN BỐ TÍNH NĂNG CỐT LÕI (PRIORITY P0)

**Dự án:** ChMany / LinguaLab (`https://chmany.vercel.app`)  
**Tài liệu tham chiếu:** Trang Tính năng (`/features`), Bảng giá (`/pricing`), Trang chủ (`/`), Trang giới thiệu (`/about`), và Mã nguồn Backend/API.

---

## 1. MỤC ĐÍCH & PHƯƠNG PHÁP KIỂM CHỨNG

Trước đợt rà soát này, một số tài liệu tiếp thị và phiên bản cũ của trang `/features` đã đưa ra những tuyên bố vượt quá năng lực kỹ thuật thực tế của hệ thống (như: "SRS 9 chế độ", "AI chấm phát âm", "giáo viên nhận xét chuyên sâu", "thanh toán VietQR tự động kích hoạt 10-30s"). Trong khi đó, các trang `/pricing` và `/about` lại khẳng định các dịch vụ này chưa sẵn sàng, gây ra mâu thuẫn trực tiếp và làm giảm độ tin cậy của nền tảng.

Quy trình kiểm chứng được thực hiện qua 4 bước độc lập:
1. **Kiểm tra mã nguồn Frontend:** Kiểm tra các thành phần React UI, hooks, state và logic xử lý sự kiện trong `src/app/` và `src/components/`.
2. **Kiểm tra API Routes & Services:** Rà soát các endpoint xử lý dữ liệu tại `src/app/api/` và tầng nghiệp vụ tại `src/services/`.
3. **Kiểm tra Cơ sở dữ liệu & Hạ tầng:** Đọc chẩn đoán kết nối Supabase, các schema bảng và trạng thái migration.
4. **Kiểm thử Trình duyệt Thực tế:** Tương tác trực tiếp trên giao diện người dùng để ghi nhận hành vi thực tế.

Hệ thống quy chuẩn phân loại bắt buộc theo 3 trạng thái duy nhất:
- **Available and production-tested** (Đang hoạt động và đã kiểm thử)
- **In development** (Đang phát triển)
- **Not available** (Chưa khả dụng)

---

## 2. BẢNG TỔNG HỢP KIỂM CHỨNG 9 TUYÊN BỐ TÍNH NĂNG

| STT | Tuyên bố tính năng | Phân loại chính thức | Hiện trạng kiểm chứng kỹ thuật | Kết luận xử lý trên giao diện |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **SRS với 9 chế độ luyện tập** | **Chưa khả dụng** *(Not available)* | Mã nguồn `src/app/(student)/vocabulary/page.tsx` chỉ triển khai **4 chế độ flashcards**: `word_to_meaning`, `meaning_to_word`, `fill_in_blank`, `audio_to_word`. Không tồn tại 9 chế độ trong codebase. | Đã đính chính minh bạch trên `/features`: nền tảng hỗ trợ 4 chế độ flashcards thực tế; loại bỏ hoàn toàn con số "9 chế độ". |
| **2** | **Mock exam autosave mỗi 15 giây** | **Đang phát triển** *(In development)* | Cơ chế autosave được triển khai qua hook `useExamAutoSave`, định kỳ ghi nhận câu trả lời vào `localStorage` của trình duyệt (`chmany_exam_draft_${examId}`). **Chưa có đồng bộ ngầm lên database đám mây**. | Phân loại chính xác: "Lưu bản nháp cục bộ vào trình duyệt mỗi 15 giây; tính năng đồng bộ đám mây đang phát triển". |
| **3** | **Khôi phục phiên làm bài thi** | **Đang phát triển** *(In development)* | Khi người học tải lại trang hoặc vô tình đóng tab trên **cùng một trình duyệt**, hệ thống khôi phục trạng thái bài làm từ `localStorage`. Nếu đổi máy hoặc đổi trình duyệt, phiên thi không khôi phục được từ server. | Phân loại chính xác: "Khôi phục phiên làm bài trên cùng một thiết bị; chưa hỗ trợ khôi phục qua tài khoản đám mây giữa các thiết bị". |
| **4** | **Chấm điểm xác định trên máy chủ** | **Đang hoạt động** *(Available & production-tested)* | Tầng nghiệp vụ `src/services/scoring/` triển khai thuật toán chấm điểm khách quan độc lập, xác định (deterministic) cho toàn bộ câu hỏi trắc nghiệm; hiển thị ngay đáp án đúng và lời giải thích bằng tiếng Việt. | Giữ nguyên trạng thái khả dụng cho phần thi trắc nghiệm; ghi chú rõ bài thi tự luận viết/nói chưa được chấm tự động. |
| **5** | **Nghe giọng bản xứ chuẩn Đức & Trung** | **Đang phát triển** *(In development)* | Hiện hệ thống sử dụng bộ tổng hợp giọng nói của trình duyệt (`window.speechSynthesis` qua `src/lib/speech.ts`). Tệp âm thanh `.mp3` chất lượng phòng thu do người bản xứ đọc chỉ có ở một số đoạn hội thoại mẫu, chưa bao phủ toàn bộ 144+ từ vựng. | Đính chính rõ: "Hiện phát âm qua bộ tổng hợp Web Speech API; thư viện âm thanh phòng thu người bản ngữ đang được biên soạn theo lộ trình". |
| **6** | **Xưởng luyện viết & Chấm điểm theo Rubric** | **Đang phát triển** *(In development)* | Giao diện luyện viết có bộ đếm từ, đếm ký tự và dàn ý hướng dẫn. Endpoint `api/ai/evaluate-writing` hỗ trợ chấm điểm tham khảo theo tiêu chí CEFR/HSK nhưng yêu cầu cấu hình API key ngoài và người học phải chủ động xác nhận đồng ý gửi bài. | Phân loại: "Đang phát triển: Hỗ trợ dàn ý và chấm thử nghiệm AI khi có API key cấu hình và học viên đồng ý gửi bài; chưa có chấm điểm chính thức". |
| **7** | **Giáo viên nhận xét và sửa lỗi chuyên sâu** | **Chưa khả dụng** *(Not available)* | Hệ thống cấm tự đăng ký vai trò giảng viên (`403 Forbidden` tại `api/auth/register`). Chưa có quy trình phân bổ bài nộp cho giáo viên người thật hay bảng giao việc sư phạm trong production. | Xóa bỏ hoàn toàn khỏi mục tính năng khả dụng; ghi nhận rõ dịch vụ giáo viên nhận xét chuyên sâu chưa được cung cấp. |
| **8** | **Luyện nói có lưu trữ lịch sử bài nói** | **Chưa khả dụng** *(Not available)* | Trang `/speaking` sử dụng `MediaRecorder API` để thu âm và phát lại ngay trên trình duyệt qua Object URL. File âm thanh **hoàn toàn không được lưu trữ vào máy chủ hoặc cơ sở dữ liệu** và sẽ mất khi người dùng rời khỏi trang. | Đính chính minh bạch: "Thu âm và nghe lại trực tiếp trên trình duyệt; không tải lên máy chủ và không lưu trữ lịch sử bài nói". |
| **9** | **AI phân tích phát âm & độ trôi chảy** | **Chưa khả dụng** *(Not available)* | Endpoint `api/ai/evaluate-speaking` chỉ là khung giả định (stub/mock) hoặc trả về nhận xét tĩnh, chưa tích hợp mô hình nhận diện giọng nói (ASR - Automatic Speech Recognition) hay phân tích âm vị học (phonetic alignment). | Khẳng định dứt khoát: "Chưa khả dụng: Nền tảng chưa tích hợp công nghệ AI nhận diện và chấm điểm phát âm từ micro". |

---

## 3. ĐỐI CHIẾU TÍNH NHẤT QUÁN GIỮA CÁC TRANG CÔNG KHAI

Sau khi kiểm chứng, các trang sau đã được chuẩn hóa đồng bộ để không còn bất kỳ mâu thuẫn nào:

### 3.1. Trang Features (`/features`)
- **Trước chỉnh sửa:** Đưa ra danh sách quảng cáo với 9 chế độ SRS, AI chấm nói, giáo viên nhận xét, tự động kích hoạt gói Pro.
- **Sau chỉnh sửa:** Tổ chức thành 3 khối phân loại trực quan (`Đang hoạt động & Đã kiểm thử`, `Đang phát triển`, `Chưa khả dụng`) kèm **Bảng đối chiếu 9 tuyên bố tính năng trọng tâm** giải thích cặn kẽ bản chất kỹ thuật của từng mục.

### 3.2. Trang Pricing (`/pricing`)
- Phân tách rõ 3 trạng thái:
  - **Đang có:** Mở toàn bộ bài học và bài tập hiện có miễn phí để học viên trải nghiệm.
  - **Đang phát triển:** Lưu tiến độ bền vững, mở rộng bài tập cho 6 kỹ năng.
  - **Chưa khả dụng:** Gói Pro/VIP trả phí và mọi cơ chế thanh toán trực tuyến.
- Không có bất kỳ nút "Thanh toán ngay" hay form thu thập thông tin tài chính nào.

### 3.3. Trang Homepage (`/`) & About (`/about`)
- Thống nhất các khóa học có sẵn: Tiếng Đức A1.1–A2.2 (CEFR), Tiếng Trung HSK 1–2 (khung truyền thống), và Tiếng Hoa TOCFL Band A (Level 1).
- Tách biệt rõ các khóa học mới thuộc Wave 1 và Wave 1B là **Bản xem trước & Đang kiểm duyệt nội bộ (Preview / Needs Review)**.
- Khẳng định tính chất tự học độc lập, không đại diện hay cấp chứng chỉ thay cho Viện Goethe, telc, HSK hay TOCFL.

---

## 4. KẾT LUẬN & CAM KẾT CHẤT LƯỢNG

Toàn bộ 9 tuyên bố tính năng gây tranh cãi đã được rà soát và khắc phục triệt để trong mã nguồn workspace. Trang `/features` hiện tại là tấm gương phản chiếu trung thực 100% năng lực kỹ thuật của ChMany, đảm bảo không gây hiểu lầm cho người học, không tạo rủi ro pháp lý và sẵn sàng cho các đợt kiểm định tiếp theo.

