# CHMANY GO-LIVE ROADMAP (8-WEEK MASTER PLAN)
**Document ID:** `CHMANY-ROADMAP-2026-11`  
**Effective Date:** 08/11/2026  
**Target Public Launch Date:** 03/01/2027  
**Objective:** Transform ChMany into a commercially viable, educationally validated, AI-powered German and Chinese learning ecosystem in Vietnam.

---

## 1. Executive Roadmap Overview

The 8-week launch plan is structured around a dual-track release strategy:
1. **Educational & Gameplay Excellence:** Completing German A1 (CEFR) and Chinese HSK 1 (CLEC) with the interactive **ChMany GameZone** ecosystem.
2. **Commercial & Legal Viability:** Securing the application with Vietnamese legal compliance (Decree 13/2023/NĐ-CP), real Vietnamese payment processing (PayOS / VietQR / MoMo), and robust security.

```mermaid
flowchart LR
    W1["Tuần 1<br/>Audit & Sửa Nền Tảng"] --> W2["Tuần 2<br/>Hoàn Thiện Giáo Trình MVP"]
    W2 --> W3["Tuần 3<br/>Hoàn Thiện GameZone"]
    W3 --> W4["Tuần 4<br/>Hoàn Thiện AI Systems"]
    W4 --> W5["Tuần 5<br/>Pháp Lý & Thanh Toán"]
    W5 --> W6["Tuần 6<br/>Closed Beta (30-50 users)"]
    W6 --> W7["Tuần 7<br/>Tối Ưu & Sửa Lỗi"]
    W7 --> W8["Tuần 8<br/>Public Launch"]
```

---

## 2. Weekly Execution Breakdown

### Tuần 1: Audit & Sửa Nền Tảng (Foundation Hardening)
- **Mục tiêu:** Rà soát toàn diện mã nguồn, xóa bỏ dữ liệu rác/thương hiệu cũ, và vá lỗ hổng bảo mật.
- **Nhiệm vụ trọng tâm:**
  1. Hoàn tất kiểm định kỹ thuật 14 module cốt lõi (Xem `docs/CHMANY_CURRENT_STATE.md`).
  2. **Vá lỗ hổng bảo mật Middleware:** Thay thế kiểm tra header `x-user-role` bằng xác thực token JWT bảo mật với Supabase Auth.
  3. **Quét sạch tên thương hiệu cũ:** Thay thế 100% các chuỗi `LinguaLab`, `lingualab.edu.vn` thành `ChMany` và `chmany.edu.vn`.
  4. Đảm bảo toàn bộ 15 test suite với 118 unit & integration tests tiếp tục vượt qua 100%.
- **Deliverable:** Báo cáo audit hoàn tất, repository sạch mã lỗi, bảo mật phân quyền RBAC được siết chặt.

---

### Tuần 2: Hoàn Thiện Giáo Trình MVP (German A1 & Chinese HSK 1)
- **Mục tiêu:** Thẩm định chất lượng sư phạm của 2 chương trình chủ lực; loại bỏ hoàn toàn lỗi ngữ liệu.
- **Nhiệm vụ trọng tâm:**
  1. **Tiếng Đức A1 (CEFR):**
     - Đầy đủ mạo từ `der, die, das`, dạng số nhiều có biến đổi nguyên âm (Umlaut: `ä, ö, ü`), phiên âm IPA chuẩn Duden.
     - 100% câu ví dụ có dịch nghĩa tiếng Việt tự nhiên và giải thích chi tiết.
     - Đề thi thử Goethe-Zertifikat A1 & telc Deutsch A1 với 4 kỹ năng chuẩn quy cách.
  2. **Tiếng Trung HSK 1 (HSK 3.0 & TOCFL Band A):**
     - Chuẩn hóa chữ Hán giản thể, phồn thể, Pinyin có dấu thanh điệu, và chú âm Phù hiệu (Zhuyin) cho phân hệ TOCFL.
     - Ngữ pháp: Câu chữ 是, Trợ từ 吗, Lượng từ cơ bản, Cấu trúc câu thời gian - địa điểm.
  3. Cập nhật và kiểm định ngân hàng câu hỏi `question_bank` với giải thích sư phạm rõ ràng cho từng phương án sai.
- **Deliverable:** Bộ giáo trình chuẩn hóa A1 và HSK 1 có thể đưa ngay vào giảng dạy thực tế.

---

### Tuần 3: Hoàn Thiện ChMany GameZone (Universal Game Engine & 3 Trò Chơi Đầu Tiên)
- **Mục tiêu:** Xây dựng hệ sinh thái GameZone tương tác cao, kết nối trực tiếp với tiến độ học tập và SRS.
- **Nhiệm vụ trọng tâm:**
  1. **Triển khai Universal Game Engine (`src/services/gamezone/`):**
     - `GameRegistry`, `GameSessionService`, `GameQuestionService`, `GameScoringService`, `GameRewardService`, `GameAnalyticsService`.
     - Migration cơ sở dữ liệu `005_gamezone_universal_engine.sql` (10 bảng thực thể).
  2. **Phát hành 3 trò chơi trọng điểm:**
     - **Game 01 – Word Master (`/gamezone/games/word-master`)**: Thử thách từ vựng đa giác quan (Nối từ, mạo từ der/die/das, nhận diện thanh điệu, nghe chọn từ).
     - **Game 02 – Sentence Builder (`/gamezone/games/sentence-builder`)**: Sắp xếp trật tự câu (Quy tắc động từ vị trí 2 trong tiếng Đức, câu chữ 把/被 trong tiếng Trung, hỗ trợ nhiều đáp án đúng hợp lệ).
     - **Game 03 – Listening Detective (`/gamezone/games/listening-detective`)**: Phá án qua thính giác (Nghe hội thoại bản xứ, tùy chỉnh tốc độ 0.75x–1.5x, khóa bản dịch khi làm bài).
  3. **Hệ thống Nhiệm vụ Hàng Ngày (`/gamezone/daily-challenges`) & Bảng Vinh Danh (`/gamezone/leaderboard`)**.
  4. **Admin GameZone CMS (`/admin/gamezone/*`)**: Quản trị viên tùy chỉnh độ khó, kích hoạt game và tạo thử thách mới không cần viết code.
- **Deliverable:** GameZone hoạt động mượt mà trên cả Desktop và Mobile, lưu điểm và lịch sử chơi chuẩn xác.

---

### Tuần 4: Hoàn Thiện & Tối Ưu Hệ Thống AI (AI Tutor & Curriculum Intelligence)
- **Mục tiêu:** Hoàn thiện trải nghiệm cá nhân hóa, kiểm tra độ chính xác sư phạm và quản lý chi phí token.
- **Nhiệm vụ trọng tâm:**
  1. **AI Personal Tutor:** Hoàn thiện cơ chế RAG trích xuất ngữ liệu chính xác từ giáo trình ChMany; giải thích ngữ pháp tiếng Đức/Trung bằng tiếng Việt sư phạm dễ hiểu.
  2. **Writing & Speaking Evaluator:** Kết nối chấm điểm tự động theo tiêu chí CEFR (Task Achievement, Coherence, Lexical Resource, Grammar Accuracy).
  3. **AI Curriculum Intelligence:** Tự động phát hiện lỗ hổng bài học (Curriculum Gaps) và đề xuất kế hoạch biên soạn nội dung bổ sung.
  4. **Token Budget & Cost Guard:** Giới hạn số lượt gọi AI cho học viên miễn phí (Free Tier: 5 lượt/ngày; Pro Tier: không giới hạn kèm rate limiting).
- **Deliverable:** Bộ 4 dịch vụ AI hoạt động ổn định, độ trễ thấp, không phụ thuộc cứng vào bất kỳ nhà cung cấp AI nào.

---

### Tuần 5: Sản Xuất & Pháp Lý (Production Setup, Payment & Legal Compliance)
- **Mục tiêu:** Sẵn sàng môi trường hạ tầng, thanh toán trực tuyến và tuân thủ pháp luật Việt Nam.
- **Nhiệm vụ trọng tâm:**
  1. **Tích hợp Cổng thanh toán Việt Nam (PayOS / VietQR / MoMo):**
     - Luồng tạo đơn hàng, tạo mã VietQR tự động theo chuẩn Napas 247.
     - Webhook xác thực chữ ký HMAC SHA256 chống giả mạo giao dịch.
     - Kích hoạt gói VIP Pro tức thì trên máy chủ (Server-authoritative entitlement).
  2. **Tuân thủ Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân:**
     - Ban hành *Thông Báo Xử Lý Dữ Liệu Cá Nhân*, *Điều Khoản Dịch Vụ*, và *Chính Sách Hoàn Tiền*.
     - Tính năng người dùng tự xuất dữ liệu cá nhân (Data Export) và xóa dữ liệu bản thu âm (Voice Recording Deletion).
     - Quy trình xóa tài khoản vĩnh viễn (Account Deletion Request).
  3. **Hạ tầng Production & Sao lưu:**
     - Cấu hình domain chính thức, SSL certificate, Next.js standalone container.
     - Cấu hình sao lưu định kỳ cơ sở dữ liệu Supabase PostgreSQL (Daily Snapshot).
     - Thiết lập hệ thống giám sát lỗi (Error Tracking & Sentry).
- **Deliverable:** Cổng thanh toán thật hoạt động mượt mà, website đáp ứng đầy đủ hành lang pháp lý tại Việt Nam.

---

### Tuần 6: Thử Nghiệm Kín (Closed Beta 30–50 Học Viên)
- **Mục tiêu:** Mời nhóm học viên đầu tiên (người học tiếng Đức A1 và tiếng Trung HSK 1) trải nghiệm thực tế.
- **Nhiệm vụ trọng tâm:**
  1. Cấp tài khoản thử nghiệm cho 30–50 học viên mục tiêu (sinh viên chuẩn bị du học nghề Đức, người ôn thi HSK).
  2. Thu thập phản hồi qua widget *Báo lỗi câu hỏi* và khảo sát trải nghiệm UX.
  3. Đo lường các chỉ số quan trọng: Tỷ lệ hoàn thành bài học, độ chính xác của đề thi thử, mức độ hứng thú với GameZone.
  4. Ghi nhận và phân loại lỗi vào hệ thống Ticket hỗ trợ (`/admin/support`).
- **Deliverable:** Báo cáo Closed Beta chi tiết với danh sách các điểm nghẽn trải nghiệm người dùng cần khắc phục.

---

### Tuần 7: Hoàn Thiện Sản Phẩm (Optimization, Polish & Performance)
- **Mục tiêu:** Khắc phục triệt để các tồn đọng phát sinh từ Closed Beta; tối ưu hiệu năng và giao diện mobile.
- **Nhiệm vụ trọng tâm:**
  1. Xử lý 100% các lỗi nghiêm trọng (Critical / High) phát hiện trong đợt Beta.
  2. Tối ưu Core Web Vitals (LCP < 2.5s, CLS < 0.1, FID/INP mượt mà).
  3. Hoàn thiện giao diện di động (Mobile PWA & Touch interactions trên GameZone).
  4. Diễn tập quy trình khôi phục dữ liệu từ bản sao lưu (Disaster Recovery Simulation).
- **Deliverable:** Sản phẩm đạt độ hoàn thiện cao, không còn lỗi giao diện hoặc lỗi câu hỏi sư phạm.

---

### Tuần 8: Ra Mắt Chính Thức (Public Launch)
- **Mục tiêu:** Khởi động chiến dịch ra mắt công chúng tại thị trường Việt Nam.
- **Nhiệm vụ trọng tâm:**
  1. Mở cổng đăng ký tự do cho người dùng đại trà.
  2. Triển khai chiến dịch truyền thông: *"ChMany – Learn Smarter. Play Better. Speak Further."*
  3. Kích hoạt chương trình ưu đãi Early Bird cho Gói Pro VIP (Giảm 38% gói năm).
  4. Trực ban kỹ thuật 24/7 theo dõi lưu lượng truy cập, bảo vệ chống tấn công DDoS và xử lý yêu cầu hỗ trợ thanh toán.
- **Deliverable:** ChMany chính thức phục vụ học viên thương mại tại Việt Nam.

---

## 3. Thứ Tự Triển Khai Ưu Tiên Cao Nhất (Highest-Priority Implementation Sequence)

Dựa trên kết quả audit kỹ thuật, để hiện thực hóa sản phẩm thương mại một cách vững chắc nhất, nhóm phát triển cần thực hiện tuần tự theo 5 bước ưu tiên sau:

```mermaid
flowchart TD
    P1["ƯU TIÊN 1 (Ngay lập tức)<br/>Dọn dẹp thương hiệu & Vá bảo mật Middleware"] --> P2["ƯU TIÊN 2<br/>Xây dựng Universal Game Engine & 3 Game MVP"]
    P2 --> P3["ƯU TIÊN 3<br/>Tích hợp Cổng thanh toán Việt Nam (PayOS/VietQR)"]
    P3 --> P4["ƯU TIÊN 4<br/>Pháp lý Nghị định 13 & Hệ thống Hỗ trợ Học viên"]
    P4 --> P5["ƯU TIÊN 5<br/>Đưa Migration lên Production Supabase & Chạy Beta"]
```

1. **Ưu tiên 1 – Dọn dẹp thương hiệu & Vá bảo mật Middleware (Foundation Cleanup):**
   - Thay thế toàn bộ tiền tố cũ `LinguaLab` thành `ChMany` đồng nhất.
   - Thắt chặt `src/middleware.ts` bằng cơ chế kiểm tra token nghiêm ngặt, triệt tiêu nguy cơ giả mạo quyền Admin.
2. **Ưu tiên 2 – Xây dựng Universal Game Engine & 3 Game Trọng Điểm (GameZone MVP):**
   - Tạo migration `005_gamezone_universal_engine.sql` và bộ service engine.
   - Hoàn thiện Word Master, Sentence Builder, Listening Detective và tích hợp vào thanh điều hướng học viên (`/gamezone`).
3. **Ưu tiên 3 – Tích hợp Cổng thanh toán Việt Nam (Payment Gateway):**
   - Triển khai giải pháp PayOS / VietQR Napas với Webhook xác thực bảo mật server-side, xóa bỏ hoàn toàn cơ chế nâng cấp giả lập trên client.
4. **Ưu tiên 4 – Pháp lý Nghị định 13/2023 & Hệ thống Hỗ trợ Khách hàng:**
   - Hoàn thiện Điều khoản dịch vụ, Chính sách xử lý dữ liệu cá nhân, tính năng xóa bản thu âm và widget báo lỗi câu hỏi.
5. **Ưu tiên 5 – Triển khai Production Supabase & Mời Closed Beta:**
   - Kết nối cơ sở dữ liệu PostgreSQL thực tế, kích hoạt Row-Level Security (RLS) và bắt đầu thử nghiệm với 30–50 người học.

---

## 4. Quản Trị Rủi Ro & Kế Hoạch Ứng Phó (Risk Management)

| Rủi ro tiềm ẩn | Mức độ | Kế hoạch dự phòng & Ứng phó |
| :--- | :--- | :--- |
| **Nhà cung cấp AI gián đoạn API** | Trung bình | Kiến trúc cách ly AI cho phép chuyển đổi tức thì giữa Google Gemini, OpenAI hoặc chế độ chấm điểm bằng Rubric cục bộ không gián đoạn dịch vụ. |
| **Lỗi Webhook thanh toán ngân hàng** | Cao | Thiết lập bảng đối soát giao dịch định kỳ (`payment_reconciliation`), tự động kiểm tra lại trạng thái đơn hàng mỗi 15 phút qua cron job. |
| **Phát hiện sai sót trong câu hỏi ngữ liệu** | Trung bình | Widget *Báo lỗi câu hỏi* cho phép học viên gửi phản hồi ngay tại chỗ; Admin sửa trực tiếp trên CMS mà không cần deploy lại code. |
| **Học viên cố tình gian lận điểm GameZone** | Thấp | Server-authoritative engine tự tính toán điểm số dựa trên thời gian và đáp án gửi lên máy chủ; client không được gửi trực tiếp điểm XP. |

