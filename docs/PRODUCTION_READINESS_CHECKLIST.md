# PRODUCTION READINESS CHECKLIST
## TIÊU CHUẨN ĐÁNH GIÁ MỨC ĐỘ SẴN SÀNG CHO PHÁT HÀNH CÔNG KHAI

**Nền tảng:** ChMany / LinguaLab (`https://chmany.vercel.app`)  
**Ngày lập:** 09/11/2026  
**Mục tiêu:** Bảng kiểm tra điều kiện phát hành công khai chính thức (Go / No-Go Decision Gate).

---

## 1. BẢNG KIỂM TRA ĐIỀU KIỆN SẴN SÀNG (READINESS CHECKLIST)

### Trụ cột 1: Hạ tầng Kỹ thuật & Bảo mật Cơ sở dữ liệu (Technical & Database)
- [x] **1.1. Health Check & Diagnostics:** Endpoint `/api/auth/status` hoạt động ổn định, bảo mật không làm lộ Secret Keys.
- [x] **1.2. Typescript & Lint Safety:** `tsc --noEmit` hoàn thành với 0 lỗi cú pháp và 0 cảnh báo kiểu dữ liệu.
- [x] **1.3. Test Suite Integrity:** 35/35 test suites vượt qua (276 tests passed, 7 skipped).
- [ ] **1.4. Supabase DB Migration 009:** Chạy file `supabase/migrations/009_grant_public_schema_permissions.sql` trên cơ sở dữ liệu Supabase Production để chuyển `migration_status` từ `"permissions_pending"` sang `"ready"`. *(Pending Owner Execution on DB)*
- [ ] **1.5. Supabase Canonical Migration 011:** Chạy file `supabase/migrations/011_canonical_content_management.sql` để đưa kho 290 bản ghi Wave 1B vào database bền vững. *(Pending Owner Execution on DB)*

### Trụ cột 2: Pháp lý, Bản quyền & Bảo vệ Dữ liệu Cá nhân (Legal & Privacy)
- [x] **2.1. Loại bỏ thông tin giả định:** Đã xóa bỏ hoàn toàn tên công ty giả, số điện thoại hotline giả và email không hoạt động trên `/terms`, `/privacy`, `/contact`.
- [x] **2.2. Minh bạch Voice Data:** Chính sách bảo mật khẳng định file thu âm luyện nói chỉ xử lý tạm thời trên trình duyệt, không lưu trữ trên máy chủ.
- [x] **2.3. Tuyên bố độc lập:** Đã gắn đầy đủ thông báo miễn trừ trách nhiệm pháp lý độc lập đối với Viện Goethe, telc, HSK/CLEC và TOCFL.
- [ ] **2.4. Xác nhận thông tin Pháp nhân:** Chủ dự án cung cấp Tên doanh nghiệp, Mã số thuế, Địa chỉ trụ sở chính và Hotline chính thức. *(Pending Owner Confirmation)*
- [ ] **2.5. Đăng ký Bộ Công Thương:** Nộp hồ sơ thông báo website thương mại điện tử bán hàng tại `online.gov.vn`. *(Pending Owner Action)*
- [ ] **2.6. Tuân thủ Luật Bảo vệ dữ liệu cá nhân:** Rà soát quy chế theo Luật số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP (hiệu lực từ 01/01/2026). *(Pending Legal Counsel)*

### Trụ cột 3: Truyền thông & Tính trung thực Marketing (Marketing Transparency)
- [x] **3.1. Phân loại 3 nhóm tính năng trên `/features`:** Minh bạch hoàn toàn giữa `Đang hoạt động & Đã kiểm thử`, `Đang phát triển` và `Chưa khả dụng`.
- [x] **3.2. Đính chính 9 tuyên bố tính năng cốt lõi:**
  - Bãi bỏ quảng cáo "SRS 9 chế độ" -> Nêu rõ thực tế 4 chế độ flashcards.
  - Phân loại "Autosave 15s" và "Khôi phục phiên thi" -> Lưu LocalStorage trình duyệt; chưa đồng bộ Cloud.
  - Phân loại "AI chấm nói" và "Lưu lịch sử ghi âm" -> Chưa khả dụng trên máy chủ.
  - Phân loại "Giáo viên nhận xét" -> Chưa khả dụng.
  - Phân loại "Chấm điểm trắc nghiệm server-side" -> Đang hoạt động chuẩn xác.
- [x] **3.3. Đồng bộ Trang Bảng giá (`/pricing`):** Khẳng định dứt khoát hệ thống chưa mở bán gói Pro/VIP hay thu phí người học.

### Trụ cột 4: Trải nghiệm Người dùng & An toàn Xác thực (UX & Auth Safety)
- [x] **4.1. Khắc phục trang Đăng ký (`/register`):** Khi hạ tầng DB chưa ở mức `"ready"`, form đăng ký và 100% ô nhập mật khẩu được ẩn hoàn toàn; thay bằng thẻ thông báo tạm dừng bảo vệ thông tin cá nhân.
- [x] **4.2. Không tạo kỳ vọng ảo:** Người học có thể trực tiếp trải nghiệm các bài học công khai mà không bị chặn bởi form lỗi.
- [x] **4.3. Đăng nhập nội bộ:** Giữ nguyên cổng đăng nhập `/login` cho các tài khoản quản trị và học viên thử nghiệm.

### Trụ cột 5: Phân cấp Giáo trình & Xuất bản Học liệu (Curriculum & Publication)
- [x] **5.1. Phân định rõ 5 trạng thái nội dung:** Bản đồ lộ trình -> Bản xem trước -> Đã biên soạn -> Đã kiểm duyệt -> Đã phát hành.
- [x] **5.2. Không gộp hoặc nhầm lẫn chuẩn học:** Tách bạch tuyệt đối giữa HSK 2.0 (truyền thống) và HSK 3.0 (mới 2025); không gộp TOCFL Level 1 và Level 2.
- [x] **5.3. Bộ lọc trạng thái trên `/courses`:** Thêm tab phân loại "Tất cả", "Đã phát hành (7 khóa)" và "Bản xem trước · Thẩm định (6 khóa)".
- [x] **5.4. Hoàn thiện 12 bài học mới Wave 1B:** Đầy đủ 144 từ vựng, 24 chủ điểm ngữ pháp, 96 câu hỏi bài tập sẵn sàng tại `content/incoming/luna6/` theo Luna6 Content Contract.

---

## 2. BẢNG TỔNG KẾT THAY ĐỔI ĐÃ THỰC HIỆN TRONG WORKSPACE

| Tệp đã chỉnh sửa trong workspace | Nội dung cải tiến & khắc phục | Trạng thái kỹ thuật |
| :--- | :--- | :---: |
| [`src/app/features/page.tsx`](file:///Users/admin/Documents/CHmany/src/app/features/page.tsx) | Viết lại toàn bộ: Phân loại 3 nhóm tính năng minh bạch + Bảng đối chiếu 9 tuyên bố kỹ thuật trọng tâm. | **DONE (HOÀN TẤT)** |
| [`src/app/(auth)/register/page.tsx`](file:///Users/admin/Documents/CHmany/src/app/(auth)/register/page.tsx) | Thắt chặt điều kiện kích hoạt; ẩn 100% trường mật khẩu và form đăng ký khi cơ sở dữ liệu chưa ở mức `ready`. | **DONE (HOÀN TẤT)** |
| [`src/app/page.tsx`](file:///Users/admin/Documents/CHmany/src/app/page.tsx) | Cập nhật hero cards và pathway previews: Phân định rõ khóa đã phát hành vs bản xem trước nội bộ vs lộ trình nghiên cứu. | **DONE (HOÀN TẤT)** |
| [`src/app/about/page.tsx`](file:///Users/admin/Documents/CHmany/src/app/about/page.tsx) | Cập nhật thông tin các khóa học đã phát hành (Đức A1–A2, HSK 1–2, TOCFL Level 1) và bản xem trước (HSK 3.0, TOCFL 2). | **DONE (HOÀN TẤT)** |
| [`src/app/(student)/courses/page.tsx`](file:///Users/admin/Documents/CHmany/src/app/(student)/courses/page.tsx) | Bổ sung bộ lọc trạng thái xuất bản (Tất cả, Đã phát hành, Bản xem trước); gắn huy hiệu minh bạch trên từng khóa. | **DONE (HOÀN TẤT)** |
| [`src/app/(student)/learn/page.tsx`](file:///Users/admin/Documents/CHmany/src/app/(student)/learn/page.tsx) | Đồng bộ lộ trình học tiếng Đức và tiếng Trung; nêu rõ cấp độ nào có bài học và cấp độ nào đang trong lộ trình. | **DONE (HOÀN TẤT)** |

---

## 3. CÁC HẠNG MỤC CHƯA ĐƯỢC ĐƯA LÊN PRODUCTION (PENDING DEPLOYMENT)

Theo nguyên tắc an toàn tuyệt đối của dự án:
> *"Không tự động deploy Production. Không thay đổi database Production. Không thay đổi RLS."*

Toàn bộ các cải tiến trên hiện nằm an toàn trong workspace local, đã vượt qua toàn bộ 35 bộ kiểm thử tự động (`vitest run`) và kiểm tra kiểu dữ liệu (`tsc --noEmit`).

### Các bước khuyến nghị để đưa lên Production:
1. **Bước 1:** Quản trị viên cơ sở dữ liệu thực thi migration `009_grant_public_schema_permissions.sql` trên bảng điều khiển Supabase Dashboard.
2. **Bước 2:** Commit và Push các thay đổi mã nguồn đã khắc phục lên nhánh chính (`main`) để Vercel kích hoạt quá trình Build & Deploy Production.
3. **Bước 3:** Chủ dự án cung cấp thông tin pháp lý chính thức để cập nhật vào `/terms` và `/contact`.

