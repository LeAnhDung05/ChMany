# CURRICULUM PUBLICATION AUDIT REPORT
## RÀ SOÁT TÌNH TRẠNG XUẤT BẢN GIÁO TRÌNH & MINH BẠCH NỘI DUNG (PRIORITY P1)

**Dự án:** ChMany / LinguaLab (`https://chmany.vercel.app`)  
**Tài liệu tham chiếu:** `content/wave-1/curriculum.json`, `src/lib/db/seed-data.ts`, `src/lib/curriculum/wave1-curriculum.ts`, và các trang `/courses`, `/learn`, `/learn/german`, `/learn/chinese`.

---

## 1. PHÂN BIỆT RẠCH RÒI 5 TRẠNG THÁI NỘI DUNG HỌC TẬP

Một trong những hạn chế lớn nhất trước đây là việc đánh đồng giữa các khái niệm: có trong đề cương, có bài học thật và đã xuất bản cho học viên. Để bảo đảm tính sư phạm và minh bạch tuyệt đối, ChMany thiết lập tiêu chuẩn phân tách rõ ràng 5 trạng thái nội dung:

```mermaid
flowchart LR
    A["1. Bản đồ lộ trình\n(Curriculum Roadmap)"] --> B["2. Khóa học xem trước\n(Preview Catalog)"]
    B --> C["3. Bài học đã soạn\n(Authored Lessons)"]
    C --> D["4. Đã kiểm duyệt\n(Approved / Editorial Sign-off)"]
    D --> E["5. Đã phát hành\n(Published to Students)"]
```

1. **Bản đồ lộ trình (Curriculum Roadmap):** Cấu trúc phân cấp khung năng lực (CEFR A1–C2, HSK 1–9, TOCFL Band A/B/C). Có trong danh mục mục tiêu nhưng chưa có bài học.
2. **Khóa học xem trước (Preview Catalog):** Khung khóa học đã được cấu trúc thành các module và danh mục mục tiêu bài học trong file JSON (`content/wave-1/curriculum.json`).
3. **Bài học đã biên soạn (Authored Lessons):** Nội dung bài học hoàn chỉnh có đầy đủ từ vựng, ngữ pháp, bài đọc/hội thoại và câu hỏi bài tập (như đợt Wave 1 và Wave 1B vừa tạo).
4. **Đã kiểm duyệt (Approved):** Bản ghi đã được chuyên gia ngôn ngữ hoặc hội đồng biên tập thẩm định tính chuẩn xác về hình thái, âm vị và bản quyền.
5. **Đã phát hành (Published to Students):** Khóa học mang trạng thái `isPublished: true`, hiển thị chính thức trên danh mục học viên và được tích hợp vào tiến trình học tập của người dùng.

> [!IMPORTANT]
> **Quy tắc vàng:** Tuyệt đối không lấy tổng số bản ghi trong file JSON (ví dụ: 144 từ vựng mới, 290 bản ghi Wave 1B) để quảng cáo rằng "đã có hàng trăm bài học phát hành cho học viên". Chỉ những bài học có `isPublished: true` mới được tính vào giáo trình chính thức.

---

## 2. KIỂM TOÁN TÌNH TRẠNG THỰC TẾ TỪNG KHÓA HỌC TRONG CODEBASE

### 2.1. Nhóm khóa học ĐÃ PHÁT HÀNH CHÍNH THỨC (`isPublished: true`)
Nằm trong `src/lib/db/seed-data.ts`, hiện đang mở trực tiếp cho người học:

| Mã khóa học (`id`) | Tên khóa học | Hệ chuẩn | Trình độ | Số bài học | Trạng thái |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `course_de_a1_intro` | Tiếng Đức A1.1: Bắt Đầu Chinh Phục Ngôn Ngữ Đức | CEFR | A1 | 4 bài | **Đã phát hành** |
| `course_de_a1_life` | Tiếng Đức A1.2: Đời Sống Hàng Ngày & Mua Sắm | CEFR | A1 | 4 bài | **Đã phát hành** |
| `course_de_a2_daily` | Tiếng Đức A2.1: Nhà Ở, Giới Từ 2 Cách & Sức Khỏe | CEFR | A2 | 4 bài | **Đã phát hành** |
| `course_de_a2_career` | Tiếng Đức A2.2: Công Việc, Thì Quá Khứ & Kỷ Niệm | CEFR | A2 | 4 bài | **Đã phát hành** |
| `course_zh_hsk1_basics` | Hán Ngữ HSK 1: Nhập Môn Phát Âm, Pinyin & 150 Từ Vựng | HSK 2.0 (Truyền thống) | Cấp 1 | 4 bài | **Đã phát hành** |
| `course_zh_hsk2_elementary` | Hán Ngữ HSK 2: Giao Tiếp Đời Sống, Thời Tiết & Đi Lại | HSK 2.0 (Truyền thống) | Cấp 2 | 4 bài | **Đã phát hành** |
| `course_zh_tocfl_band_a` | TOCFL Band A (Level 1): Tiếng Hoa Đời Sống Đài Loan | TOCFL Band A | Level 1 | 4 bài | **Đã phát hành** |

### 2.2. Nhóm 6 khóa học BẢN XEM TRƯỚC & ĐANG THẨM ĐỊNH NỘI BỘ (`isPublished: false`)
Nằm trong `content/wave-1/curriculum.json` và `src/lib/curriculum/wave1-curriculum.ts`:

| Mã khóa học (`id`) | Tên khóa học | Chuẩn quy chiếu | Trình độ | Số bài học Wave 1 | Trạng thái biên tập |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `de-a1` | Tiếng Đức A1: Giao Tiếp Cơ Bản & Nhập Môn | CEFR | A1 | 2 bài | **Bản xem trước · Cần biên tập** |
| `de-a2` | Tiếng Đức A2: Đời Sống, Công Việc & Xã Hội | CEFR | A2 | 2 bài | **Bản xem trước · Cần biên tập** |
| `zh-hsk-1` | HSK 3.0 Level 1: Tiếng Trung Sơ Cấp Chuẩn Mới | HSK 3.0 (2025) | Cấp 1 | 2 bài | **Bản xem trước · Cần biên tập** |
| `zh-hsk-2` | HSK 3.0 Level 2: Giao Tiếp Xã Hội Chuẩn Mới | HSK 3.0 (2025) | Cấp 2 | 2 bài | **Bản xem trước · Cần biên tập** |
| `zh-tocfl-1` | TOCFL Level 1: Tiếng Hoa Phồn Thể Đài Loan (Band A) | TOCFL Band A | Level 1 | 2 bài | **Bản xem trước · Cần biên tập** |
| `zh-tocfl-2` | TOCFL Level 2: Giao Tiếp Đời Sống & Du Học Đài Loan | TOCFL Band A | Level 2 | 2 bài | **Bản xem trước · Cần biên tập** |

### 2.3. Nhóm 12 bài học mới bổ sung thuộc Wave 1B (Batch 001)
Nằm cô lập tại thư mục `content/incoming/luna6/` (4 bài German A1, 4 bài HSK 3.0 L1, 4 bài TOCFL L1):
- **Trạng thái:** `editorialStatus: "pending_review"`
- **Xuất bản:** `isPublished: false`
- **Quyền:** `sourceOrigin: "original_chmany"`
- **Quy trình:** Chờ biên tập viên duyệt và nạp chính thức qua hệ thống quản trị CMS.

---

## 3. PHÂN BIỆT RẠCH RÒI CÁC KHUNG CHUẨN TIẾNG TRUNG

Hệ thống đã loại bỏ hoàn toàn việc nhầm lẫn hoặc gộp chung các chuẩn sau:

1. **HSK Legacy (Truyền thống 2.0) vs HSK 3.0 (Mới 2025):**
   - HSK 2.0 gồm 6 cấp độ (HSK 1–6), vốn từ vựng cấp 1 là 150 từ, cấp 2 là 300 từ.
   - HSK 3.0 gồm 9 cấp độ (3 bậc 9 cấp), vốn từ vựng cấp 1 là 500 từ, cấp 2 là 1.272 từ.
   - Trang `/learn/chinese` cung cấp 2 tab tách biệt hoàn toàn; không quảng bá HSK 3.0 như thể đã có bài học chính thức khi mới ở giai đoạn xem trước.
2. **TOCFL Level 1 vs TOCFL Level 2:**
   - Tuyệt đối không gộp chung Level 1 và Level 2 thành "TOCFL Band A".
   - Level 1 tập trung vào trà sữa, tàu điện ngầm MRT, cửa hàng tiện lợi và giao tiếp cơ bản.
   - Level 2 nâng cao vốn từ vựng lên trên 1.000 từ ngữ đời sống và du học.

---

## 4. CÁC NÂNG CẤP ĐÃ TRIỂN KHAI TRÊN GIAO DIỆN HỌC VIÊN

1. **Trang Danh mục Khóa học (`/courses`):**
   - Đã bổ sung bộ lọc trạng thái xuất bản gồm 3 tab:
     - `Tất cả khóa học (13)`
     - `Đã phát hành (7)`
     - `Bản xem trước · Thẩm định (6)`
   - Mỗi thẻ khóa học xem trước đều có huy hiệu cảnh báo màu hổ phách: `Bản xem trước · cần biên tập` và trạng thái `Có thể xem bản thử nghiệm`.
2. **Trang chủ (`/`):**
   - Cập nhật thẻ Tiếng Đức và Tiếng Trung để nêu rõ: Khóa học đã phát hành là Đức A1–A2, HSK 1–2 (khung truyền thống), TOCFL Band A (Level 1).
   - Đưa HSK 3.0 Cấp 1–2 và TOCFL Level 2 vào mục `Bản xem trước nội bộ (đang thẩm định)`.
   - Các cấp độ cao hơn (B1–C2, HSK 3–9, TOCFL Band B/C) được gán nhãn chính xác: `Lộ trình nghiên cứu (Chưa phát hành)`.
3. **Trang Lộ trình (`/learn`, `/learn/german`, `/learn/chinese`):**
   - Đồng bộ hóa toàn diện nhãn khả dụng (`Đã thẩm định` vs `Nội dung giới hạn` vs `Sắp có`).

