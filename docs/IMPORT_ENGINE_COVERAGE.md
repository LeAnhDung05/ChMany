# BÁO CÁO NĂNG LỰC NHẬP HỌC LIỆU (IMPORT ENGINE COVERAGE MATRIX)
**Dự án:** ChMany Platform (`https://chmany.vercel.app`)  
**Ngày phát hành:** 31/03/2026  
**Module chịu trách nhiệm:** `src/services/content/content-import-engine.ts`  
**Validator liên kết:** `src/services/content/content-quality-validator.ts`  

---

## 1. TỔNG QUAN NĂNG LỰC

Hệ thống nhập học liệu (Content Import Engine) của ChMany đã được mở rộng toàn diện, không chỉ xử lý danh sách từ vựng CSV/JSON đơn lẻ mà hỗ trợ đầy đủ toàn bộ 11 thực thể học liệu trong cấu trúc giáo trình đa ngữ của Đức và Trung.

Hệ thống tuân thủ 5 nguyên tắc cốt lõi:
1. **Schema Validation:** Xác thực cấu trúc chặt chẽ bằng TypeScript & JSON Schema Draft-07.
2. **Quality Validation:** Kiểm tra lỗi hình thái học tiếng Đức (mạo từ, số nhiều) và ngữ âm tiếng Trung (thanh điệu Pinyin, số âm tiết, giản/phồn thể).
3. **Broken Relational Integrity:** Phát hiện liên kết gãy giữa Module -> Course, Lesson -> Module, Exercise -> Lesson.
4. **Idempotency & Duplicate Detection:** Chống trùng lặp tuyệt đối, chạy lại không nhân đôi bản ghi.
5. **No Unconfirmed Overwrite & Safe Dry-Run:** Mặc định không ghi đè nội dung đã duyệt, xuất báo cáo chi tiết trước khi áp dụng.

---

## 2. MA TRẬN ĐỘ PHỦ THEO THỰC THỂ DỮ LIỆU (COVERAGE MATRIX)

| STT | Thực thể học liệu | JSON Schema | Validator chuyên biệt | Duplicate Detection Key | Idempotent Import | Hỗ trợ Dry-Run | Báo cáo chi tiết (Import Report) | Khóa ghi đè (Overwrite Protection) |
|:---:|:---|:---:|:---:|:---|:---:|:---:|:---:|:---:|
| 1 | **Courses** (Khóa học) | `COURSE_SCHEMA.json` | `validateCourse` | `lang + program + levelCode` | ✅ Có | ✅ Có | ✅ Có | ✅ Có (`allowOverwrite: false`) |
| 2 | **Modules** (Chương/Đơn vị) | `MODULE_SCHEMA.json` | `validateModule` | `courseId + orderIndex` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 3 | **Lessons** (Bài học) | `LESSON_SCHEMA.json` | `validateLesson` | `moduleId + orderIndex` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 4 | **Vocabulary** (Từ vựng) | `VOCABULARY_SCHEMA.json` | `validateVocabulary` | `lang + level + word.toLowerCase()` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 5 | **Grammar** (Ngữ pháp) | `GRAMMAR_SCHEMA.json` | `validateGrammarTopic` | `lang + level + id/title` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 6 | **Reading** (Bài đọc) | `READING_SCHEMA.json` | `validateReadingPassage`| `lessonId + id` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 7 | **Listening** (Bài nghe) | `LESSON_SCHEMA.json` | `validateLesson` | `lessonId + audioUrl` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 8 | **Dialogues** (Hội thoại) | `DIALOGUE_SCHEMA.json` | `validateDialogue` | `lessonId + titleVi` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 9 | **Exercises** (Bài tập) | `EXERCISE_SCHEMA.json` | `validateQuestion` | `lang + level + promptVi` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 10 | **Questions** (Câu hỏi) | `EXERCISE_SCHEMA.json` | `validateQuestion` | `id / promptVi` | ✅ Có | ✅ Có | ✅ Có | ✅ Có |
| 11 | **Answers** (Lựa chọn & Đáp án)| `EXERCISE_SCHEMA.json` | `validateQuestion` | Check đáp án nằm trong options | ✅ Có | ✅ Có | ✅ Có | ✅ Có |

---

## 3. CƠ CHẾ BẢO VỆ CHẤT LƯỢNG NỘI DUNG (QUALITY GATES)

### 3.1. Tiếng Đức (German Morphology Gate)
- **Mạo từ danh từ (Noun Articles):** Bắt buộc phải có `der`, `die`, `das` nếu là danh từ. Các từ loại khác (phrase, interjection, verb) được phân biệt rõ để không bị gắn cờ sai.
- **Số nhiều (Plural Form):** Cảnh báo nếu danh từ đếm được thiếu dạng số nhiều `dePlural`.
- **Dạng thức động từ:** Hỗ trợ lưu trữ Präteritum và Perfekt phục vụ các cấp độ A2–B2.
- **Bản dịch tiếng Việt:** Bắt buộc có cả ở mục từ (`translationVi`) và câu ví dụ (`exampleTranslationVi`).

### 3.2. Tiếng Trung (Chinese Phonology & Script Gate)
- **Kiểm tra dấu thanh Pinyin:** Bắt buộc phải chứa ký tự dấu thanh Unicode (`ā, á, ǎ, à, ...`) hoặc số thanh điệu (`1–5`).
- **Khớp số âm tiết Pinyin và số chữ Hán:** Cảnh báo khi số âm tiết Pinyin không trùng với số lượng chữ Hán trong từ (ví dụ: `中国` có 2 chữ nhưng Pinyin lại có 3 âm tiết `zhōng guó rén`).
- **Giản thể vs Phồn thể:**
  - Giáo trình HSK 3.0 bắt buộc có `simplified`.
  - Giáo trình TOCFL bắt buộc có `traditional`.
- **Tách Lexical Entity khỏi Program Mapping:**
  Một từ vựng dùng chung (như `你好`) được lưu trữ dưới dạng một thực thể từ vựng chuẩn duy nhất, liên kết qua mảng `programMappings` để phục vụ đồng thời cả HSK và TOCFL mà không sinh ra các bản ghi trùng lặp gây rác cơ sở dữ liệu.

### 3.3. Kiểm Tra Toàn Vẹn Liên Kết (Broken Relational Integrity Gate)
Khi nạp một gói Bundle:
- Nếu một **Module** tham chiếu đến `courseId` không có trong cơ sở dữ liệu hoặc không có trong bundle hiện tại -> Bản ghi bị **từ chối ngay lập tức** với mã `BROKEN_COURSE_RELATION`.
- Nếu một **Lesson** tham chiếu đến `moduleId` không tồn tại -> Bản ghi bị từ chối với mã `BROKEN_MODULE_RELATION`.
- Nếu một **Question** tham chiếu đến `lessonId` không tồn tại -> Bản ghi bị từ chối với mã `BROKEN_LESSON_RELATION`.

---

## 4. BÁO CÁO KẾT QUẢ IMPORT (IMPORT REPORT SPECIFICATION)

Mỗi lần kích hoạt nhập liệu (qua API hoặc Admin UI), engine trả về cấu trúc báo cáo chi tiết:
```typescript
interface ImportReport {
  timestamp: string;
  format: "json" | "csv";
  isDryRun: boolean;
  totalProcessed: number;
  newCount: number;         // Bản ghi mới hoàn toàn -> nạp với trạng thái pending_review
  updatedCount: number;     // Bản ghi cũ được cập nhật (khi allowOverwrite: true)
  unchangedCount: number;   // Bản ghi đã tồn tại y hệt -> giữ nguyên, không duplicate
  rejectedCount: number;    // Bản ghi vi phạm schema hoặc thiếu quan hệ -> từ chối
  duplicateCount: number;   // Bản ghi lặp lại ngay trong cùng payload nạp
  warningsCount: number;    // Cảnh báo chất lượng sư phạm (cần SME lưu ý)
  canSafelyApply: boolean;  // true nếu rejectedCount === 0
  records: RecordPreview[]; // Chi tiết từng bản ghi kèm danh sách issue
}
```

---

## 5. BẰNG CHỨNG KIỂM THỬ TỰ ĐỘNG (AUTOMATED TEST PROOF)

Được kiểm chứng qua bộ kiểm thử tự động tại `tests/unit/content-management-engine.test.ts`:
- **Test Suite 5:** Kiểm tra tính Idempotent của CSV/JSON, chặn ghi đè khi `allowOverwrite: false`, cho phép cập nhật có kiểm soát khi `allowOverwrite: true`.
- **Test Suite 9:** Kiểm tra toàn diện gói `EXAMPLE_CONTENT_BUNDLE.json` (15/15 bản ghi hợp lệ, `rejectedCount = 0`, `canSafelyApply = true`) và kiểm thử phát hiện liên kết mồ côi (`BROKEN_COURSE_RELATION`, `BROKEN_MODULE_RELATION`).

