# TÀI LIỆU CHUYỂN GIAO QUY TRÌNH HỌC LIỆU LUNA6 (LUNA6 CONTENT HANDOFF SPECIFICATION)
**Dự án:** ChMany Platform (`https://chmany.vercel.app`)  
**Phiên bản chuyển giao:** v2.0-STABLE  
**Đối tượng:** Đội ngũ Kỹ sư Pipeline, Tác giả Nội dung & Quản lý Chất lượng Luna6  
**Đơn vị tiếp nhận:** ChMany Core Engineering & Editorial Board  

---

## 1. MỤC ĐÍCH & Ý NGHĨA CHUYỂN GIAO

Tài liệu này là thỏa ước kỹ thuật (Technical SLA & Content Contract) giữa **Luna6** (đơn vị sản xuất và cung ứng học liệu giáo dục) và **ChMany** (nền tảng học tập trực tuyến).

Mục tiêu là thiết lập một quy trình chuyển giao dữ liệu hoàn toàn tự động, chuẩn hóa, không phụ thuộc vào trao đổi thủ công, đảm bảo mọi gói học liệu được nạp vào ChMany đều đạt chuẩn chất lượng quốc tế (CEFR 2020 cho tiếng Đức, HSK 3.0 và TOCFL 2024 cho tiếng Trung), có bản quyền rõ ràng và không làm gián đoạn trải nghiệm của người học.

---

## 2. BỘ KHUNG SCHEMA TIÊU CHUẨN (CONTRACT SCHEMAS)

Toàn bộ hợp đồng dữ liệu được lưu trữ trực tiếp trong workspace tại:
```
docs/luna6-content-contract/
├── MASTER_SCHEMA.json             # Schema gốc cho toàn bộ Bundle
├── COURSE_SCHEMA.json             # Cấu trúc khóa học
├── MODULE_SCHEMA.json             # Cấu trúc chương / học phần
├── LESSON_SCHEMA.json             # Cấu trúc bài học chi tiết
├── VOCABULARY_SCHEMA.json         # Cấu trúc từ vựng đa ngữ
├── GRAMMAR_SCHEMA.json            # Cấu trúc chủ điểm ngữ pháp
├── READING_SCHEMA.json            # Cấu trúc bài đọc hiểu
├── DIALOGUE_SCHEMA.json           # Cấu trúc hội thoại tình huống
├── EXERCISE_SCHEMA.json           # Cấu trúc câu hỏi & bài tập
├── SOURCE_LICENSE_SCHEMA.json     # Cấu trúc bản quyền & nguồn trích dẫn
├── IMPORT_GUIDE.md                # Hướng dẫn thao tác dòng lệnh
└── EXAMPLE_CONTENT_BUNDLE.json    # Tệp mẫu hoàn chỉnh chuẩn hóa
```

---

## 3. QUY TRÌNH 4 BƯỚC CHUẨN BỊ VÀ CHUYỂN GIAO DỮ LIỆU

```
+-------------------------------------------------------------+
| BƯỚC 1: ĐÓNG GÓI NỘI DUNG (CONTENT PACKAGING)              |
| - Xuất file theo định dạng JSON UTF-8 không có BOM          |
| - Quy ước tên file: bundle_<language>_<level>_<release>.json|
|   (Ví dụ: bundle_de_a1_wave2.json)                          |
+-------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------+
| BƯỚC 2: VALIDATE NỘI BỘ TẠI LUNA6 (PRE-FLIGHT VALIDATION)   |
| - Kiểm tra JSON Schema qua AJV hoặc JSON Schema Validator   |
| - Kiểm tra ngữ âm Pinyin và mạo từ tiếng Đức                |
| - Đảm bảo mọi bản ghi có 'sourceOrigin' và 'pending_review' |
+-------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------+
| BƯỚC 3: DRY-RUN TRÊN CHMANY STAGING (PREVIEW & DRY RUN)     |
| - Gửi payload với tùy chọn dryRun: true                     |
| - Kiểm tra báo cáo: rejectedCount = 0, canSafelyApply = true|
| - Nếu có lỗi liên kết gãy, sửa tại file nguồn và chạy lại   |
+-------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------+
| BƯỚC 4: KÝ DUYỆT BIÊN TẬP & XUẤT BẢN (EDITORIAL & PUBLISH)  |
| - Nạp chính thức vào kho lưu trữ (trạng thái pending_review)|
| - Biên tập viên ChMany kiểm tra hiển thị trên Lesson Player |
| - Admin phê duyệt và xuất bản cho học viên                  |
+-------------------------------------------------------------+
```

---

## 4. QUY ƯỚC ĐẶT TÊN & ĐỊNH DANH BỀN VỮNG (IDENTIFIERS)

Để đảm bảo tính liên kết và chống trùng lặp, Luna6 phải tuân theo quy ước tiền tố ID chuẩn:

| Thực thể | Quy ước ID | Ví dụ thực tế |
|:---|:---|:---|
| **Course** | UUID v4 hoặc `course_<lang>_<level>` | `22000000-0000-4000-8000-000000000001` |
| **Module** | `mod_<lang>_<level>_u<index>` | `mod_de_a1_u1` |
| **Lesson** | `les_<lang>_<level>_u<mod>_l<index>` | `les_de_a1_u1_l1` |
| **Vocabulary**| `voc_<lang>_<normalized_word>` | `voc_de_haus`, `voc_zh_nihao` |
| **Grammar** | `grm_<lang>_<level>_<topic_slug>` | `grm_de_a1_verb_pos2` |
| **Reading** | `read_<lessonId>` | `read_de_a1_u1_l1` |
| **Dialogue** | `dia_<lessonId>` | `dia_de_a1_u1_l1` |
| **Question** | `que_<lang>_<level>_<slug>_<index>` | `que_de_a1_u1_01` |
| **Source** | `src_<authority>_<version>` | `src_cefr_companion_2020` |

---

## 5. DANH SÁCH TRƯỜNG BẮT BUỘC THEO TỪNG THỰC THỂ

### 5.1. Khóa học (Course)
- `id`, `languageCode` (`de` | `zh`), `program` (`cefr` | `hsk_3_0` | `tocfl`), `levelCode` (`A1`, `1`, ...).
- `titleVi`, `descriptionVi`, `learningObjectivesVi` (tối thiểu 2 mục tiêu).
- `sourceOrigin`, `editorialStatus` (`pending_review`), `isPublished` (`false`).

### 5.2. Bài học (Lesson)
- `id`, `moduleId`, `courseId`, `languageCode`, `program`, `levelCode`.
- `titleVi`, `estimatedMinutes` (>= 5), `objectives` (>= 1).
- `introVi`, `summaryVi`, `orderIndex`.
- `sourceOrigin`, `editorialStatus` (`pending_review`), `isPublished` (`false`).

### 5.3. Từ vựng (Vocabulary)
- `id`, `languageCode`, `program`, `levelCode`, `word`, `translationVi`.
- **Tiếng Đức:** Nếu là danh từ, bắt buộc có `deArticle` (`der` | `die` | `das`) và `dePlural`.
- **Tiếng Trung:** Bắt buộc có `pinyin` (đầy đủ dấu thanh Unicode) và `simplified` (cho HSK) hoặc `traditional` (cho TOCFL).
- `exampleSentence` và `exampleTranslationVi` (nếu có ví dụ, bắt buộc có dịch tiếng Việt).
- `sourceOrigin`, `editorialStatus` (`pending_review`), `isPublished` (`false`).

### 5.4. Ngữ pháp (Grammar Topic)
- `id`, `languageCode`, `program`, `levelCode`, `titleVi`, `summaryVi`, `ruleExplanationVi`.
- `examples`: Mảng tối thiểu 1 ví dụ, mỗi ví dụ phải có `source` và `translationVi`.
- `sourceOrigin`, `editorialStatus` (`pending_review`), `isPublished` (`false`).

### 5.5. Câu hỏi & Bài tập (Exercises)
- `id`, `languageCode`, `program`, `levelCode`, `skill`, `questionType`, `promptVi`.
- `options` (tối thiểu 2 lựa chọn cho câu trắc nghiệm), `correctAnswer` (phải nằm trong mảng options).
- `explanationVi` (giải thích chi tiết cho học viên).
- `defaultPoints`, `sourceOrigin`, `editorialStatus` (`pending_review`), `isPublished` (`false`).

---

## 6. XỬ LÝ SỰ CỐ KHI IMPORT BÁO LỖI (TROUBLESHOOTING RUNBOOK)

| Mã lỗi Validator | Nguyên nhân thường gặp | Hướng dẫn khắc phục cho Luna6 |
|:---|:---|:---|
| `BROKEN_COURSE_RELATION` | Module khai báo `courseId` không khớp khóa học nào | Kiểm tra lại trường `courseId` trong mảng `modules`, đảm bảo khóa học được định nghĩa trong cùng bundle hoặc đã có sẵn trên hệ thống. |
| `BROKEN_MODULE_RELATION` | Bài học khai báo `moduleId` sai | Sửa lại `moduleId` trong `lessons` trỏ đúng vào ID của module tương ứng. |
| `GERMAN_NOUN_MISSING_ARTICLE`| Danh từ tiếng Đức thiếu `deArticle` | Bổ sung mạo từ `der`, `die` hoặc `das`. Nếu từ không phải danh từ, chỉ định rõ `partOfSpeech: "phrase"` hoặc `"interjection"`. |
| `CHINESE_PINYIN_NO_TONE` | Bính âm tiếng Trung thiếu dấu thanh | Thay thế Pinyin không dấu bằng Pinyin có thanh điệu chuẩn Unicode (ví dụ: `pengyou` -> `péngyou`). |
| `ANSWER_NOT_IN_OPTIONS` | Đáp án đúng không trùng với bất kỳ lựa chọn nào | Kiểm tra lỗi chính tả hoặc khoảng trắng thừa giữa `correctAnswer` và các phần tử trong mảng `options`. |
| `RECORD_OVERWRITE_BLOCKED` | Dữ liệu đã có trên ChMany và đang ở trạng thái đã biên tập | Nếu thực sự muốn cập nhật phiên bản mới, gửi yêu cầu kèm cờ `allowOverwrite: true` sau khi đã trao đổi với Lead Editor. |

---

## 7. PHÂN CÔNG TRÁCH NHIỆM (RACI MATRIX)

| Nhiệm vụ | Đội Luna6 Content | Kỹ sư Pipeline Luna6 | ChMany QA Lead | ChMany Editorial Board |
|:---|:---:|:---:|:---:|:---:|
| Biên soạn nội dung, câu ví dụ, hội thoại | **R** (Responsible) | C (Consulted) | A (Accountable) | I (Informed) |
| Kiểm tra bản quyền & nguồn trích dẫn | **R** | I | A | C |
| Đóng gói JSON & chạy schema validator nội bộ | I | **R** | A | I |
| Thực hiện Dry-run trên ChMany Staging | I | **R** | **R** | I |
| Rà soát chất lượng ngôn ngữ & ngữ cảnh | C | I | C | **R** / **A** |
| Phê duyệt xuất bản (Publish) trên Production | I | I | C | **A** |

---

## 8. TỆP MẪU CHUẨN HÓA (TEMPLATE REFERENCE)

Đội ngũ Luna6 tham chiếu tệp mẫu chuẩn tuyệt đối tại:
`docs/luna6-content-contract/EXAMPLE_CONTENT_BUNDLE.json`

Tệp mẫu này bao gồm:
- 1 Khóa học German A1 + 1 Khóa học HSK 3.0 L1 + 1 Khóa học TOCFL Band A L1.
- 3 Modules và 1 Bài học hoàn chỉnh.
- 8 Mục từ vựng đa ngữ (Đức - Hán giản thể - Hán phồn thể).
- 2 Chủ điểm ngữ pháp tiếng Đức có công thức và lỗi thường gặp.
- 1 Bài đọc hiểu + 1 Bài hội thoại 4 lượt thoại.
- 5 Câu hỏi trắc nghiệm, điền khuyết, đúng/sai có giải thích chi tiết.
- 3 Hồ sơ bản quyền nguồn (CEFR Companion Volume, MOE China HSK 3.0, SC-TOP TOCFL).

