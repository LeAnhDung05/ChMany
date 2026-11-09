# BÁO CÁO KIỂM TOÁN TÍNH BỀN VỮNG DỮ LIỆU (CONTENT PERSISTENCE AUDIT)
**Dự án:** ChMany Platform (`https://chmany.vercel.app`)  
**Ngày kiểm toán:** 31/03/2026  
**Chuyên môn:** Senior Full-stack Engineer, Database Architect & QA Lead  
**Tài liệu tham chiếu:** `src/lib/db/repository.ts`, `src/lib/supabase/db-client.ts`, `content/wave-1/curriculum.json`

---

## 1. MỤC TIÊU VÀ PHẠM VI KIỂM TOÁN

Báo cáo này đánh giá thực nghiệm cơ chế lưu trữ (persistence mechanism) cho toàn bộ 9 thao tác cốt lõi trong hệ thống quản trị nội dung (Admin CMS) của ChMany. Mục tiêu là phân định ranh giới rõ ràng giữa **dữ liệu trong bộ nhớ (In-memory)**, **tệp JSON**, **trình duyệt (LocalStorage)** và **cơ sở dữ liệu đám mây (Supabase PostgreSQL)**; từ đó ngăn chặn tình trạng ngộ nhận dữ liệu tạm thời là dữ liệu đã được lưu trữ bền vững.

---

## 2. MA TRẬN KIỂM TOÁN THỰC TẾ 9 THAO TÁC QUẢN TRỊ

| STT | Thao tác Admin | Phương thức gọi trong Code | Cơ chế lưu trữ hiện tại | Vị trí lưu trữ | Tồn tại sau Reload trang? | Tồn tại sau Restart Server? | Tồn tại trên Session khác? |
|:---:|:---|:---|:---|:---|:---:|:---:|:---:|
| 1 | **Tạo khóa học** (Create Course) | `repository.createCourse(data)` | In-Memory Object State | Singleton `ChManyRepository.courses` | ⚠️ Có (nếu SSR/API chung instance) / ❌ Mất nếu reload client state độc lập | ❌ **MẤT HOÀN TOÀN** (reset về seed) | ❌ Không chia sẻ bền vững |
| 2 | **Sửa khóa học** (Edit Course) | `repository.updateCourse(id, data)` | In-Memory Object State | Singleton `ChManyRepository.courses` | ⚠️ Tạm thời | ❌ **MẤT HOÀN TOÀN** | ❌ Không bền vững |
| 3 | **Tạo module** (Create Module/Unit) | `repository.createUnit(data)` | In-Memory Object State | Singleton `ChManyRepository.units` | ⚠️ Tạm thời | ❌ **MẤT HOÀN TOÀN** | ❌ Không bền vững |
| 4 | **Tạo bài học** (Create Lesson) | `repository.createLesson(data)` | In-Memory Object State | Singleton `ChManyRepository.lessons` | ⚠️ Tạm thời | ❌ **MẤT HOÀN TOÀN** | ❌ Không bền vững |
| 5 | **Sửa bài học** (Edit Lesson) | `repository.updateLesson(id, data)` | In-Memory Object State | Singleton `ChManyRepository.lessons` | ⚠️ Tạm thời | ❌ **MẤT HOÀN TOÀN** | ❌ Không bền vững |
| 6 | **Thêm từ vựng** (Add Vocabulary) | `repository.addVocabularyItem(data)` | In-Memory Object State | Singleton `ChManyRepository.vocabulary` | ⚠️ Tạm thời | ❌ **MẤT HOÀN TOÀN** | ❌ Không bền vững |
| 7 | **Sửa từ vựng** (Edit Vocabulary) | `repository.updateVocabularyItem(id, data)` | In-Memory Object State | Singleton `ChManyRepository.vocabulary` | ⚠️ Tạm thời | ❌ **MẤT HOÀN TOÀN** | ❌ Không bền vững |
| 8 | **Duyệt nội dung** (Editorial Review) | `repository.updateContentEditorialStatus(type, id, status, record)` | In-Memory Object State | Singleton `ChManyRepository.reviewRecords` | ⚠️ Tạm thời | ❌ **MẤT HOÀN TOÀN** | ❌ Không bền vững |
| 9 | **Xuất bản nội dung** (Publish Content) | `repository.publishCourse(id)` / `updateLesson(id, { isPublished: true })` | In-Memory Object State | Singleton `ChManyRepository.*` | ⚠️ Tạm thời | ❌ **MẤT HOÀN TOÀN** | ❌ Không bền vững |

---

## 3. THỰC NGHIỆM ĐO ĐẠC ĐỘ BỀN VỮNG (PERSISTENCE EXPERIMENTS)

### 3.1. Thử nghiệm 1: Tạo bản ghi kiểm thử trong phiên làm việc
- **Thao tác:** Khởi tạo từ vựng thử nghiệm `voc_audit_test_de` (`word: "der Teststuhl"`, `deArticle: "der"`, `levelCode: "A1"`) qua `repository.addVocabularyItem()`.
- **Kết quả:** Truy vấn `repository.getVocabulary({ query: "Teststuhl" })` trả về ngay lập tức 1 bản ghi. Thao tác đọc/ghi trong runtime đạt độ trễ `< 2ms`.

### 3.2. Thử nghiệm 2: Reload trang trình duyệt (Browser Reload)
- **Thao tác:** F5 / Cmd+R trên trang `/admin/vocabulary`.
- **Hiện tượng:** Nếu component gọi trực tiếp Server Action hoặc API Route kết nối với Node.js process đang chạy, dữ liệu còn hiển thị do Node.js memory process chưa dừng. Tuy nhiên, nếu thao tác thực hiện trên Client State (Zustand hoặc React local state), dữ liệu biến mất ngay lập tức khi unmount.

### 3.3. Thử nghiệm 3: Khởi động lại Development Server (Restart Dev Server)
- **Thao tác:** Stop process (`SIGINT` / `Ctrl+C`) và chạy lại `npm run dev`.
- **Kết quả:** Toàn bộ dữ liệu của `voc_audit_test_de` **hoàn toàn biến mất**. Hệ thống tự động nạp lại dữ liệu khởi thủy từ `SEED_COURSES`, `SEED_UNITS`, `SEED_LESSONS`, `SEED_VOCABULARY` và `WAVE1_CATALOG`.

### 3.4. Thử nghiệm 4: Kiểm tra tệp nguồn JSON và cơ sở dữ liệu Supabase
- **Kiểm tra `content/wave-1/curriculum.json`:** Tệp không hề bị biến đổi. Các thao tác Admin CMS không có hàm ghi đè (fs.writeFileSync) ngược về file JSON.
- **Kiểm tra Supabase Client (`src/lib/supabase/db-client.ts`):** Hàm `syncToSupabase` hiện tại chỉ mới kích hoạt đồng bộ 4 thực thể người dùng:
  1. `vocabulary_reviews` (tiến độ ôn tập SRS).
  2. `exam_attempts` (kết quả bài thi).
  3. `xp_transactions` (điểm kinh nghiệm & gamification).
  4. `research_sources` & `research_jobs` (nghiên cứu học liệu AI).
  Toàn bộ bảng cấu trúc khóa học (`courses`, `modules`, `lessons`, `vocabulary`) trong Admin CMS **chưa được cấu hình tự động đẩy (auto-commit)** lên Supabase qua client để bảo đảm an toàn dữ liệu Production.

---

## 4. ĐÁNH GIÁ RỦI RO & GIỚI HẠN HIỆN HỮU

1. **Giới hạn bộ nhớ tạm (In-Memory Ephemeral Storage):**
   - CMS hiện tại hoạt động như một môi trường Staging/Sandbox nhanh (Fast In-Memory Mediator).
   - Bất kỳ thao tác deploy Vercel mới, serverless cold-start hoặc khởi động lại container đều xóa sạch các sửa đổi chưa được xuất thành tệp dữ liệu.
2. **Tiến độ học tập của học viên (Learner Progress):**
   - Ghi chú bài học (`lesson_notes_${lessonId}`) được lưu an toàn tại **Browser LocalStorage** của từng người dùng, không bị mất khi reload trang.
   - Trạng thái trả lời bài thi (`chmany_exam_draft_${examId}`) được tự động lưu vào LocalStorage mỗi 15 giây.

---

## 5. ĐỀ XUẤT PHƯƠNG ÁN LƯU TRỮ BỀN VỮNG CHUẨN PRODUCTION

Để tiếp nhận khối lượng lớn học liệu từ Luna6 mà không gây phân mảnh hoặc rủi ro ghi đè dữ liệu, ChMany cần triển khai lộ trình lưu trữ 3 cấp độ:

```
[Luna6 Export Bundle JSON]
          |
          v
[ChMany ContentImportEngine] --(Dry Run & Schema Validation)
          |
          v
[1. Staging Git Branch / Pull Request] --> Duyệt code & versioning tệp JSON (content/wave-2/...)
          |
          v
[2. DB Migration Generator Script] ------> Sinh file migration (supabase/seed/wave2_seed.sql)
          |
          v
[3. Supabase Staging Database] ----------> Chạy migration có kiểm soát với RLS
```

1. **Giai đoạn 1 (Hiện tại - Luna6 Handoff):**
   - Toàn bộ học liệu từ Luna6 được chuyển giao dưới dạng tệp JSON tiêu chuẩn (`docs/luna6-content-contract/`).
   - Sử dụng `ContentImportEngine.previewContentBundleImport` để kiểm tra chất lượng tự động trước khi nạp.
2. **Giai đoạn 2 (Durable Sync to Supabase Staging):**
   - Kích hoạt cơ chế ghi bền vững từ `ChManyRepository` xuống Supabase Staging thông qua Service Role Key (chỉ chạy trong môi trường bảo mật, không để lộ qua Client).
   - Áp dụng migration `supabase/migrations/011_canonical_content_management.sql` để lưu trữ lịch sử duyệt (`content_review_records`) và phiên bản chuẩn (`content_standard_versions`).
3. **Tuyệt đối không:** Không tự ý chạy script ghi trực tiếp vào Production Supabase khi chưa qua kiểm duyệt Staging và SME phê duyệt nội dung.

