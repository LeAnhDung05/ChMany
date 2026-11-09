# NGUỒN NỘI DUNG CHUẨN DUY NHẤT (CANONICAL SOURCE OF TRUTH)
**Dự án:** ChMany Platform (`https://chmany.vercel.app`)  
**Ngày phát hành:** 31/03/2026  
**Chuyên môn:** Senior Full-stack Engineer, Database Architect & Content Systems Lead  

---

## 1. MỤC TIÊU VÀ NGUYÊN TẮC QUẢN TRỊ NỘI DUNG

Khi tiếp nhận khối lượng lớn học liệu từ đối tác **Luna6**, việc xuất hiện nhiều bản sao dữ liệu (JSON, TypeScript files, SQL seed, InMemory singleton) tiềm ẩn nguy cơ **phân nhánh dữ liệu (data divergence)**: một bên cập nhật nghĩa từ vựng trong file code nhưng SQL seed không đổi, hoặc sửa trong database nhưng mất khi build lại.

Tài liệu này xác lập **nguyên tắc "Single Source of Truth"** (Một nguồn sự thật duy nhất), phân cấp rõ ràng trách nhiệm của từng tệp trong hệ thống ChMany.

---

## 2. KIẾN TRÚC PHÂN CẤP NGUỒN DỮ LIỆU (SOURCE HIERARCHY)

```
+-------------------------------------------------------------+
|               NGUỒN NỘI DUNG GỐC (AUTHORING SSOT)           |
|                content/wave-1/curriculum.json               |
|  - Chứa dữ liệu có cấu trúc của 6 khóa học Wave 1           |
|  - Là nguồn dữ liệu duy nhất được biên tập và version qua Git|
+-------------------------------------------------------------+
               |                                |
               | (npm run build:wave1-seed)     | (TypeScript Import)
               v                                v
+------------------------------+  +-------------------------------+
|  ARTIFACT SINH TỰ ĐỘNG       |  |  LOADER / TYPE PROJECTION     |
|  supabase/seed/wave1_seed.sql|  |  src/lib/curriculum/          |
|                              |  |    wave1-curriculum.ts        |
|  [TUYỆT ĐỐI KHÔNG SỬA TAY]   |  |                               |
|  - Sinh ra từ script Node.js |  |  - Nạp JSON vào bộ nhớ        |
|  - Phục vụ seed Staging/Local|  |  - Chuẩn hóa kiểu TypeScript  |
+------------------------------+  +-------------------------------+
                                                |
                                                v
+-------------------------------------------------------------+
|             RUNTIME DATA REPOSITORY (MEDIATOR)              |
|                 src/lib/db/repository.ts                    |
|  - Singleton quản lý trạng thái in-memory trong phiên chạy   |
|  - Ghép nối dữ liệu từ SEED_* và WAVE1_CATALOG              |
|  - Phục vụ API, Lesson Player, SRS, Flashcards, GameZone    |
+-------------------------------------------------------------+
                                ^
                                | (Tuân thủ giao ước kiểu)
+-------------------------------------------------------------+
|              CANONICAL DATA CONTRACT (TYPES)                |
|              src/types/content-canonical.ts                 |
|  - Định nghĩa interface chuẩn: Course, Module, Lesson,      |
|    Vocabulary, Grammar, Question, ReviewRecord              |
+-------------------------------------------------------------+
```

---

## 3. BẢNG PHÂN LOẠI TỪNG THÀNH PHẦN

| Đường dẫn tệp | Vai trò kiến trúc | Được phép sửa thủ công? | Cách thức cập nhật chuẩn |
|:---|:---|:---:|:---|
| `content/wave-1/curriculum.json` | **Authoring Source of Truth (SSOT)** | ✅ **ĐƯỢC PHÉP** (qua Git PR) | Biên tập viên / Luna6 pipeline xuất bản nội dung mới vào đây |
| `scripts/build-wave1-seed.mjs` | **Generator Script** | ✅ **ĐƯỢC PHÉP** (Kỹ sư hệ thống) | Chỉnh sửa logic chuyển đổi từ JSON sang SQL schema |
| `supabase/seed/wave1_seed.sql` | **Generated SQL Seed Artifact** | ❌ **TUYỆT ĐỐI KHÔNG** | Tự động sinh qua lệnh `node scripts/build-wave1-seed.mjs` |
| `src/lib/curriculum/wave1-curriculum.ts` | **Loader & TypeScript Projection** | ⚠️ Hạn chế | Chỉ sửa logic adapter nạp dữ liệu, không hardcode nội dung giáo trình |
| `src/types/content-canonical.ts` | **Canonical Schema Contract** | ✅ **ĐƯỢC PHÉP** (Kỹ sư kiến trúc) | Mở rộng kiểu dữ liệu có kiểm soát khi có tiêu chuẩn chương trình mới |
| `src/lib/db/repository.ts` | **Runtime In-Memory Repository** | ⚠️ Hạn chế | Nơi thực thi logic nghiệp vụ CRUD, search, filter, liên kết SRS/Game |
| `supabase/migrations/*.sql` | **Database Schema & DDL** | ✅ **ĐƯỢC PHÉP** (Database Architect) | Chỉ thêm migration tăng tiến (additive migration), không xóa bảng cũ |

---

## 4. CHI TIẾT TỪNG VÙNG DỮ LIỆU

### 4.1. `content/wave-1/curriculum.json` (Nguồn dữ liệu gốc)
- **Nội dung:** Chứa toàn bộ khóa học tiếng Đức (CEFR A1, A2) và tiếng Trung (HSK 3.0 L1, L2, TOCFL Band A L1, L2).
- **Quy tắc:** Mọi thay đổi về câu chữ, mạo từ, phiên âm Pinyin, bài tập hay nội dung bài học bắt buộc phải sửa tại tệp này hoặc các tệp wave tương ứng (`content/wave-2/...`).

### 4.2. `supabase/seed/wave1_seed.sql` (File sinh tự động)
- **Nguồn gốc:** Được sinh ra hoàn toàn tự động bởi `scripts/build-wave1-seed.mjs`.
- **Mục đích:** Khởi tạo dữ liệu mẫu cho môi trường **Local Supabase** (`supabase start` / `supabase db reset`) và **Staging Database**.
- **Cảnh báo:** Nếu sửa tay vào file này, lần chạy build seed tiếp theo sẽ ghi đè và làm mất toàn bộ thay đổi thủ công.

### 4.3. `src/lib/db/repository.ts` (Runtime Mediator)
- **Nhiệm vụ:** Là cầu nối trung gian duy nhất giữa hệ thống lưu trữ và toàn bộ các tính năng của nền tảng:
  - Khóa học (`/courses`, `/courses/[id]`)
  - Trình phát bài học (`/lessons/[id]`)
  - Từ vựng & Flashcards (`/vocabulary`)
  - Lặp lại ngắt quãng SRS (`/srs`)
  - Đấu trường GameZone (`/games`)
  - Quản trị CMS (`/admin/...`)
- **Quy tắc:** Không được tạo thêm repository thứ hai trong bất kỳ service nào để tránh tạo ra các "ốc đảo dữ liệu" độc lập.

---

## 5. KẾT LUẬN & HƯỚNG DẪN DÀNH CHO LUNA6 PIPELINE

Khi Luna6 chuyển giao các gói học liệu mới (Wave 2, Wave 3):
1. **Không tạo database thứ hai.**
2. **Không ghi trực tiếp dữ liệu vào mã nguồn TypeScript.**
3. Xuất gói nội dung theo chuẩn `docs/luna6-content-contract/MASTER_SCHEMA.json` vào thư mục `content/wave-2/`.
4. Chạy script sinh seed tương ứng để nạp vào cơ sở dữ liệu Staging.
5. Kiểm duyệt qua Admin CMS trước khi đưa ra cho học viên.

