# LUNA6 TO CHMANY: CONTENT INGESTION & PIPELINE CONTRACT GUIDE

Tài liệu này là hướng dẫn chính thức dành cho đội ngũ phát triển nội dung và kỹ sư pipeline của **Luna6** khi xuất bản, đóng gói và tích hợp học liệu vào nền tảng **ChMany**.

---

## 1. TỔNG QUAN KIẾN TRÚC PIPELINE

```
+-------------------------------------------------------------+
|                      LUNA6 PIPELINE                         |
|  - Content Authoring & Pedagogical Design                   |
|  - Syllabus Alignment (CEFR / HSK 3.0 / TOCFL)              |
|  - Audio Generation & Media Asset Staging                   |
|  - Quality Pre-checks (Spellcheck, IPA, Translations)       |
+-------------------------------------------------------------+
                              |
                              v (Exports Content Bundle JSON)
+-------------------------------------------------------------+
|              LUNA6 CONTENT CONTRACT SCHEMAS                 |
|  docs/luna6-content-contract/                               |
|    - MASTER_SCHEMA.json                                     |
|    - COURSE_SCHEMA.json         - MODULE_SCHEMA.json        |
|    - LESSON_SCHEMA.json         - VOCABULARY_SCHEMA.json    |
|    - GRAMMAR_SCHEMA.json        - READING_SCHEMA.json       |
|    - DIALOGUE_SCHEMA.json       - EXERCISE_SCHEMA.json      |
|    - SOURCE_LICENSE_SCHEMA.json                             |
+-------------------------------------------------------------+
                              |
                              v (Validated against Schemas)
+-------------------------------------------------------------+
|              CHMANY CONTENT IMPORT ENGINE                   |
|  src/services/content/content-import-engine.ts              |
|  - Technical Schema Validation                              |
|  - Quality Checks (Articles, Pinyin tones, Distractors)     |
|  - Relational Integrity Checks (Broken foreign keys)        |
|  - Duplicate Detection & Idempotent Upsert                  |
|  - Dry-run Report Generation (new/updated/unchanged/reject) |
+-------------------------------------------------------------+
                              |
                              v (Review & Approval Gate)
+-------------------------------------------------------------+
|                  CHMANY ADMIN CMS                           |
|  - Human Review / Editorial Sign-off                        |
|  - Staging Preview in Lesson Player / Flashcard / SRS       |
|  - Publication to Live Platform                             |
+-------------------------------------------------------------+
```

---

## 2. NGUYÊN TẮC CỐT LÕI (MANDATORY RULES)

### 2.1. Không Tự Động Publish (Zero Auto-Publish)
- Mọi bản ghi nhập từ pipeline Luna6 phải có `editorialStatus: "pending_review"` và `isPublished: false`.
- Hệ thống từ chối mọi tệp nhập cố ý gắn `isPublished: true` hoặc `editorialStatus: "published"` ngay từ đầu.
- Quyền xuất bản chỉ thuộc về người dùng có vai trò `admin` hoặc `content_editor` thông qua bảng điều khiển quản trị hoặc API có chữ ký xác thực.

### 2.2. Tính Bất Biến và Idempotency
- Chạy lại cùng một bundle nhiều lần **không được sinh ra bản ghi trùng lặp** (`duplicate`).
- Khóa định danh chống trùng lặp (Dedup Key):
  - **Course**: `languageCode + program + levelCode`
  - **Module**: `courseId + orderIndex`
  - **Lesson**: `moduleId + orderIndex`
  - **Vocabulary**: `languageCode + levelCode + word.toLowerCase()`
  - **Grammar**: `languageCode + levelCode + id`
  - **Question**: `languageCode + levelCode + promptVi.trim()`

### 2.3. Quy Tắc Không Ghi Đè Nội Dung Đã Biên Tập (No Unconfirmed Overwrite)
- Nếu một bản ghi trong hệ thống đã được biên tập viên con người duyệt (`approved` hoặc `published`), việc nhập bản ghi có cùng ID hoặc cùng từ khóa sẽ **bị từ chối** nếu không bật cờ `allowOverwrite: true`.
- Khi `allowOverwrite: false`, engine sẽ trả về trạng thái `unchanged` hoặc `rejected` kèm lý do: `Bản ghi đã tồn tại; cần xác nhận ghi đè trước khi cập nhật`.

### 2.4. Tách Biệt Thực Thể Từ Vựng (Lexical Entity) và Syllabus Mapping
- **Tiếng Đức (CEFR)**: Phân định rành mạch A1, A2, B1, B2, C1, C2.
- **Tiếng Trung (HSK 3.0 vs TOCFL)**:
  - HSK 3.0 sử dụng chữ Giản thể làm gốc, chuẩn bính âm đại lục và thang cấp 1–9.
  - TOCFL sử dụng chữ Phồn thể làm gốc, chuẩn chú âm/bính âm Đài Loan và thang Band A/B/C (Cấp 1–6).
  - Đối với từ dùng chung giữa cả hai chương trình (ví dụ: `你好`), cung cấp một thực thể lexical duy nhất và khai báo mảng `programMappings`:
    ```json
    "programMappings": [
      { "program": "hsk_3_0", "levelCode": "1", "isCore": true },
      { "program": "tocfl", "levelCode": "1", "isCore": true }
    ]
    ```

---

## 3. QUY CHUẨN DỮ LIỆU CHI TIẾT THEO NGÔN NGỮ

### 3.1. Tiếng Đức (German - `de`)
1. **Danh từ (Nouns)**:
   - Bắt buộc phải có `deArticle` thuộc một trong ba giá trị: `"der"`, `"die"`, `"das"`.
   - Bắt buộc phải có dạng số nhiều `dePlural` (trừ danh từ không đếm được).
   - Từ vựng danh từ phải viết hoa chữ cái đầu theo chuẩn ngữ pháp tiếng Đức (`Haus`, `Name`, `Stadt`).
2. **Động từ (Verbs)**:
   - Từ cấp độ A2 trở lên, khuyến nghị cung cấp `deVerbPast` (Präteritum) và `deVerbPerfect` (Partizip II).
3. **Bản dịch tiếng Việt**:
   - Trường `translationVi` không được để trống, không được dùng placeholder như "tbd", "update later".
   - Ví dụ câu `exampleSentence` bắt buộc phải kèm `exampleTranslationVi`.

### 3.2. Tiếng Trung (Chinese - `zh`)
1. **Chữ Hán**:
   - Bắt buộc có `simplified` cho giáo trình HSK.
   - Bắt buộc có `traditional` cho giáo trình TOCFL.
2. **Phiên âm Pinyin**:
   - Bắt buộc có dấu thanh chuẩn Unicode (`ā, á, ǎ, à, ē, é, ě, è, ī, í, ǐ, ì, ō, ó, ǒ, ò, ū, ú, ǔ, ù, ǖ, ǘ, ǚ, ǜ`).
   - Số lượng âm tiết trong `pinyin` phải khớp với số ký tự chữ Hán (ví dụ: `你好` có 2 chữ Hán thì Pinyin phải là `nǐ hǎo`, 2 âm tiết).
3. **Từ loại**:
   - Đối với danh từ, khuyến khích cung cấp lượng từ `zhClassifier` (ví dụ: `个`, `本`, `条`).

---

## 4. QUY TRÌNH KIỂM THỬ VÀ NHẬP DỮ LIỆU (DRY RUN & IMPORT)

### Bước 1: Kiểm tra tính hợp lệ bằng JSON Schema
Trước khi gửi tới API, chạy xác thực schema cục bộ:
```bash
npx ajv-cli validate -s docs/luna6-content-contract/MASTER_SCHEMA.json -d your-bundle.json
```

### Bước 2: Chạy Thử Nghiệm (Dry-Run Preview)
Gọi API endpoint `POST /api/admin/content/import` với `dryRun: true`:
```json
{
  "dryRun": true,
  "allowOverwrite": false,
  "bundle": { ... }
}
```
Phản hồi nhận được sẽ chi tiết từng bản ghi:
```json
{
  "isDryRun": true,
  "totalProcessed": 120,
  "newCount": 115,
  "updatedCount": 0,
  "unchangedCount": 5,
  "rejectedCount": 0,
  "canSafelyApply": true,
  "records": [ ... ]
}
```

### Bước 3: Xác Nhận Nhập Chính Thức (Execute Import)
Khi `canSafelyApply: true` và biên tập viên xác nhận, gửi payload với `dryRun: false`. Toàn bộ nội dung sẽ được nạp vào kho lưu trữ với trạng thái `pending_review`.

---

## 5. BẢO MẬT & BẢN QUYỀN (COPYRIGHT & ATTRIBUTION)

- Tất cả dữ liệu đưa vào hệ thống phải khai báo `sourceOrigin`:
  - `"official_standard_metadata"`: Khung chuẩn quốc tế, tiêu chuẩn bộ GD.
  - `"original_chmany"`: Học liệu do ChMany tự biên soạn độc quyền.
  - `"open_licensed_external"`: Học liệu giấy phép mở (CC-BY, CC0).
  - `"official_syllabus_mapping"`: Chỉ đối chiếu khung từ vựng/ngữ pháp chuẩn, không sao chép tác phẩm có bản quyền.
- Tuyệt đối không sao chép nguyên văn sách giáo khoa thương mại hoặc đề thi chính thức có bản quyền mà không có thỏa thuận pháp lý (`permission_agreed`).

