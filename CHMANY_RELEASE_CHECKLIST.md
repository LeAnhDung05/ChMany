# CHMANY — DANH MỤC KIỂM TRA PHÁT HÀNH (RELEASE CHECKLIST)

> **Hệ thống:** ChMany (`https://chmany.vercel.app`)  
> **Ngày rà soát:** 12/11/2026  
> **Quyết định Release Gate hiện tại:** **NO-GO CHO PHÁT HÀNH THƯƠNG MẠI ĐẦY ĐỦ / CHỈ ĐẠT BẢN XEM TRƯỚC KỸ THUẬT**

---

## 1. CỔNG NGHIỆM THU 3 CỘT MỐC CỐT LÕI

### Mốc 1: Hệ thống ổn định, đăng nhập và lưu tiến độ thật
- [x] Toàn bộ 29 trang kiểm thử trả HTTP 200, 0 lỗi JS runtime, 0 tràn ngang trên 6 kích thước màn hình (`1440px` đến `360px`).
- [x] Supabase GoTrue Auth phản hồi `healthy` (`/api/auth/status`), trang `/login` và `/register` kết nối thật và validate dữ liệu bằng Zod.
- [x] Migration `009` (phân quyền schema `public`) và `012` (central vocabulary tables) đã áp dụng trên Supabase Cloud (`migration_status: "ready"`).
- [ ] **CHƯA ĐẠT — Lưu tiến độ học tập bền vững (PostgreSQL Read/Write):** `saveLessonProgress`, `recordSrsReview`, `createExamAttempt`, `submitExamAttempt`, `awardXp` trong [repository.ts](file:///Users/admin/Documents/CHmany/src/lib/db/repository.ts) mới đọc từ bộ nhớ tạm (`Map`/`Array`) và gọi `syncToSupabase` bất đồng bộ với client anon; chưa đọc/ghi thật có session JWT từ PostgreSQL, dẫn đến mất tiến độ khi tải lại máy chủ hoặc đổi thiết bị.
- [ ] **CHƯA ĐẠT — Schema FK của tiến độ bài học:** Bảng `lesson_progress` yêu cầu `lesson_id UUID REFERENCES lessons(id)` trong khi dữ liệu ứng dụng dùng cả slug (`lesson_de_hello`) và bảng `lessons` trên Cloud chưa được seed.
- [ ] **CHƯA ĐẠT — Cấu hình `SUPABASE_SECRET_KEY` trên Vercel Production:** Thiếu key server-side để thực thi tác vụ quản trị & đồng bộ dữ liệu đáng tin cậy phía server.
- [ ] **CHƯA ĐẠT — Kiểm thử đăng ký/xác minh email thật E2E:** Chưa kiểm thử end-to-end luồng nhận email xác nhận qua hộp thư thật và tự động tạo hồ sơ `profiles`/`user_roles`/`user_language_enrollments` trên Cloud.

### Mốc 2: Ngân hàng từ vựng Đức – Trung chất lượng, có thể quản lý và nhập liệu quy mô lớn
- [x] Thiết kế & áp dụng migration `012_central_vocabulary_engine.sql` (`vocabulary_source_documents`, `vocabulary_import_batches`, `vocabulary_staging_items`).
- [x] Bóc tách bằng Apple Vision OCR: **1.378** từ Đức A1 (đủ 70/70 chủ đề từ PDF 61 trang) và **9.115** từ Trung CTI HSK 1–9 (từ 288 trang duy nhất, loại 3 trang trùng).
- [x] Tách biệt hoàn toàn dữ liệu Đức (CEFR) và Trung (HSK 3.0, HSK Legacy, TOCFL).
- [x] Kiểm duyệt xuất bản ban đầu sạch: **433 từ Đức A1** + **188 từ Trung HSK 1–2** (đã sửa lỗi `hsk_3` vs `hsk_3_0`, vá 22 Pinyin lỗi/thiếu, loại bỏ 100% dòng watermark/email Studocu khỏi xuất bản và che PII khỏi staging trong bản sửa local).
- [x] Admin CMS (`/admin/vocabulary`) hiển thị 4 chỉ số tổng quan, phân trang khu vực Staging (`10.493` từ qua `/api/admin/vocabulary/staging`), modal soát OCR thô, phát hiện trùng, nhập/xuất CSV & JSON.
- [ ] **CẦN RE-DEPLOY BẢN VÁ LOCAL:** Đẩy bản sửa local (`hsk_3_0`, làm sạch watermark, Pinyin chuẩn) lên Vercel để bản live `https://chmany.vercel.app` hiển thị đủ **209 từ Trung HSK 3.0** và **513 từ Đức A1** thay vì trạng thái cũ của `dpl_2NuDT87nupRc9aG1ti1cn9byGZ4K`.
- [ ] **HOẠT ĐỘNG BIÊN TẬP TIẾP THEO (PHI KỸ THUẬT):** 8.884 từ Trung HSK 3–9 và 934 từ Đức A1 mở rộng đang ở kho Staging chờ biên tập viên rà soát nghĩa tiếng Việt trước khi xuất bản; tài liệu A2–B1 tiếng Đức cần nguồn PDF tập 2 (PDF nguồn hiện tại dừng ở trang 61 / Chủ đề 70).

### Mốc 3: Người học có thể học bài, luyện tập, ôn tập và theo dõi kết quả trong cùng một hệ thống
- [x] Luồng học tại phiên (`/courses` -> `/courses/[id]` -> `/lessons/[id]` -> `/vocabulary` từ điển & flashcards 4 chế độ -> `/grammar`, `/listening`, `/reading`, `/writing`, `/speaking` -> `/exams`) hoạt động đầy đủ trên giao diện.
- [x] Sửa lỗi treo màn hình vô hạn tại `/exams/[examId]` khi chưa đăng nhập (ở workspace local).
- [ ] **CHƯA ĐẠT — Theo dõi kết quả & Tiến độ dài hạn:** Trang [progress/page.tsx](file:///Users/admin/Documents/CHmany/src/app/(student)/progress/page.tsx) vẫn khóa với thông báo dữ liệu nằm ở bộ nhớ tạm; [vocabulary/page.tsx](file:///Users/admin/Documents/CHmany/src/app/(student)/vocabulary/page.tsx) lưu `bookmarkedIds` và `masteredIds` trong React state (mất khi F5); `/exams/[examId]` chạy qua in-memory `repository` phía client thay vì API server `/api/exams/[examId]/start` & `submit`.
- [ ] **CHƯA ĐẠT — GameZone Production:** `POST /api/gamezone/session/create` trả `503` khi `NODE_ENV === "production"` (`gameZoneReadiness.status = "not_available"`).

---

## 2. CHECKLIST KỸ THUẬT, BẢO MẬT, SEO & VẬN HÀNH

| Nhóm kiểm tra | Hạng mục | Trạng thái | Ghi chú |
| :--- | :--- | :---: | :--- |
| **Build & Tests** | `npm run typecheck` (0 lỗi) | **PASS** | Đã xác nhận sau lần sửa cuối. |
| **Build & Tests** | `npm run lint` (0 errors) | **PASS** | Chỉ còn warning `no-unused-vars` / `no-img-element` sẵn có. |
| **Build & Tests** | `npm test` (291/291 passed, 0 failed, 0 skipped khi chạy kèm `next start`) | **PASS** | 36/36 files pass hoàn toàn. |
| **Build & Tests** | `npm run build` (61 routes) | **PASS** | Build thành công cục bộ. |
| **Responsive** | 0 tràn ngang tại `1440, 1280, 1024, 768, 390, 360px` | **PASS** | Đã xác minh 99 lượt Playwright. |
| **A11y** | Sửa nút không nhãn ở `/speaking`, thêm `<h1>` ở `/exams/[examId]` unauth | **PASS (Local)** | Cần đồng bộ deploy; còn nested `<main>` trên 6 trang public và touch target nhỏ ở mobile. |
| **SEO** | `sitemap.xml`, `robots.txt`, `canonical`, title riêng từng trang | **FAIL** | Hiện tại `/sitemap.xml` & `/robots.txt` trả 404; chưa có canonical; 28/29 route dùng title chung. |
| **Bảo mật** | Middleware bảo vệ `/api/admin/*` & `/api/curriculum/*`, ẩn secret keys | **PASS** | Trả `401` khi chưa đăng nhập; không lộ secret key. |
| **Bảo mật** | Rate limiting trên `/api/auth/*`, `/api/ai/*` | **FAIL** | Chưa có rate limiter chống brute-force hoặc spam OTP/email. |
| **Pháp lý & Thanh toán** | Thông tin pháp nhân, hotline/email liên hệ, Bộ Công Thương, cổng thanh toán | **PENDING** | `/contact`, `/privacy`, `/terms`, `/pricing` đang ở trạng thái tạm thời không thu phí / chưa có pháp nhân. |
| **Git & CI/CD** | Gắn remote `git remote origin` để đồng bộ commit | **PENDING** | Repo local chưa có `origin`; bản vá local chưa đẩy lên Vercel. |

