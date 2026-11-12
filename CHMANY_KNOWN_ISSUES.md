# CHMANY — DANH SÁCH VẤN ĐỀ TỒN ĐỌNG (KNOWN ISSUES & TECHNICAL GAPS)

> **Cập nhật:** 12/11/2026  
> **Phạm vi:** So sánh giữa bản đang live (`https://chmany.vercel.app`, deploy `dpl_2NuDT87nupRc9aG1ti1cn9byGZ4K` từ commit `655de12`) và mã nguồn local sau bản vá QA.

---

## PHẦN A — CÁC VẤN ĐỀ NGHIÊM TRỌNG CÒN TỒN TẠI (CHƯA GIẢI QUYẾT)

### [KI-001] Lưu tiến độ học, SRS, XP và Kết quả thi chưa bền vững trên PostgreSQL *(Blocker — Mốc 1 & Mốc 3)*
- **Vị trí:** [repository.ts](file:///Users/admin/Documents/CHmany/src/lib/db/repository.ts), [db-client.ts](file:///Users/admin/Documents/CHmany/src/lib/supabase/db-client.ts), [progress/page.tsx](file:///Users/admin/Documents/CHmany/src/app/(student)/progress/page.tsx), [exams/[examId]/page.tsx](file:///Users/admin/Documents/CHmany/src/app/(student)/exams/[examId]/page.tsx).
- **Mô tả:**
  - `getLessonProgress`, `getUserLessonProgress`, `getSrsQueue`, `getExamAttemptsByUserId`, `getExamResultsByUserId`, `getUserTotalXp`, `getUserStreak` chỉ đọc từ in-memory `Map`/`Array` trong Node/Client chứ không truy vấn `SELECT` từ Supabase PostgreSQL.
  - Hàm `syncToSupabase` dùng `createSupabaseClient(url, anonKey)` không có session JWT của người dùng (`persistSession: false`) trong khi Vercel chưa có `SUPABASE_SECRET_KEY`, nên ghi dữ liệu bị RLS chặn âm thầm trong `catch {}`.
  - Bảng `lesson_progress.lesson_id` kiểu `UUID REFERENCES lessons(id)` không tương thích trực tiếp với các lesson slug như `lesson_de_hello` khi bảng `lessons` trên Cloud chưa được seed.
  - Trên `/vocabulary`, `bookmarkedIds` và `masteredIds` mới lưu trong React state (`useState`), mất khi tải lại trang.
- **Tác động:** Mất tiến độ học và kết quả thi khi đổi thiết bị, xóa phiên hoặc Vercel serverless cold start.

### [KI-002] Chưa cấu hình `SUPABASE_SECRET_KEY` và `GEMINI_API_KEY` trên Vercel Production *(High — Mốc 1 & AI Features)*
- **Vị trí:** Vercel Project Environment Variables (`vercel env ls`), [config.ts](file:///Users/admin/Documents/CHmany/src/lib/supabase/config.ts).
- **Mô tả:** Hiện trên Vercel Production chỉ có `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` và `NEXT_PUBLIC_SITE_URL`. Do thiếu `SUPABASE_SECRET_KEY`, các thao tác server đặc quyền không chạy được; thiếu `GEMINI_API_KEY` nên `/api/ai/evaluate-writing` trả `503`.

### [KI-003] Database Supabase Cloud chưa đồng bộ đầy đủ Migration `010`, `011`, `seed.sql` & chính sách `SELECT` bảng danh mục *(High — Hạ tầng DB)*
- **Vị trí:** `supabase/migrations/010_wave1_curriculum_catalog.sql`, `011_canonical_content_management.sql`, `supabase/seed/seed.sql`.
- **Mô tả:** Kiểm tra REST thực tế cho thấy `content_standard_versions` trả **HTTP 404** (`PGRST205`), còn `languages`, `learning_frameworks`, `proficiency_levels`, `courses` trả **HTTP 200 `[]`** qua `anon` key (mặc dù `'de'` và `'zh'` đã tồn tại trong `languages`, cho thấy RLS đang bật mà chưa có policy `SELECT` công khai cho bảng danh mục).

### [KI-004] GameZone và Thanh toán bị khóa chủ động trên Production *(High — Mốc 3 / Thương mại)*
- **Vị trí:** [session/create/route.ts](file:///Users/admin/Documents/CHmany/src/app/api/gamezone/session/create/route.ts), [gamezone-readiness.ts](file:///Users/admin/Documents/CHmany/src/config/gamezone-readiness.ts), [payment-readiness.ts](file:///Users/admin/Documents/CHmany/src/config/payment-readiness.ts).
- **Mô tả:** `POST /api/gamezone/session/create` trả `503` khi `NODE_ENV === "production"` do phiên GameZone chưa lưu DB; các API `/api/user/export-data`, `/api/user/request-deletion`, `/api/support/report-error`, `/api/upload`, `/api/ai/evaluate-speaking` cũng trả `503` có chủ đích.

### [KI-005] Thiếu Rate Limiting trên các Endpoint Auth & AI *(High — Security)*
- **Vị trí:** `/api/auth/login`, `/api/auth/register`, `/api/auth/resend-verification`, `/api/auth/recover`, `/api/ai/tutor`.
- **Mô tả:** Chưa có middleware/bộ đếm giới hạn tốc độ theo IP hoặc email (tối đa requests/phút), tiềm ẩn nguy cơ brute-force hoặc gửi lặp email xác nhận.

### [KI-006] Thiếu cấu hình SEO kỹ thuật (`sitemap.xml`, `robots.txt`, Canonical, Metadata riêng từng trang) *(Medium — SEO)*
- **Vị trí:** `src/app/` (chỉ [layout.tsx](file:///Users/admin/Documents/CHmany/src/app/layout.tsx) và [features/page.tsx](file:///Users/admin/Documents/CHmany/src/app/features/page.tsx) có `metadata`).
- **Mô tả:** `GET /sitemap.xml` và `GET /robots.txt` trả `404`; `alternates.canonical` chưa xuất hiện trên 29 routes kiểm thử; 28/29 routes dùng chung title mặc định.

### [KI-007] Hiệu năng CLS cao và kích thước Bundle Client lớn ở một số trang học tập *(Medium — Performance)*
- **Vị trí:** `/vocabulary` (CLS **0.7918** ở `1280px`, First Load JS **367 kB**), `/login` (CLS **0.4427** ở `768px`), `/lessons/[lessonId]` (CLS **0.2787** ở `1280px`, **348 kB**), `/dashboard` (CLS **0.1381**).
- **Mô tả:** Các trang `"use client"` nạp dữ liệu bất đồng bộ hoặc khởi tạo state từ `useEffect` mà chưa giữ chiều cao khung tối thiểu (skeleton height matching), đồng thời nạp cả mảng `CENTRAL_PUBLISHED_VOCABULARY` (621 mục từ) vào bundle JS client thay vì phân trang qua API/Server Component. `staging/route.ts` đọc/parse file JSON `7.2 MB` mỗi request.

### [KI-008] Lỗi Accessibility nhỏ (Nested `<main>`, `unlabeledInputs` heuristic trên checkbox, Mobile touch targets nhỏ) *(Medium — A11y)*
- **Vị trí:** [about/page.tsx](file:///Users/admin/Documents/CHmany/src/app/about/page.tsx), [features/page.tsx](file:///Users/admin/Documents/CHmany/src/app/features/page.tsx), [pricing/page.tsx](file:///Users/admin/Documents/CHmany/src/app/pricing/page.tsx), [contact/page.tsx](file:///Users/admin/Documents/CHmany/src/app/contact/page.tsx), [privacy/page.tsx](file:///Users/admin/Documents/CHmany/src/app/privacy/page.tsx), [terms/page.tsx](file:///Users/admin/Documents/CHmany/src/app/terms/page.tsx), [audio-pronounce-button.tsx](file:///Users/admin/Documents/CHmany/src/components/ui/audio-pronounce-button.tsx).
- **Mô tả:** 6 trang public dùng thẻ `<main>` bên trong `<main>` của `RootLayout` (`mainCount = 2`); các nút `AudioPronounceButton` (`20x20px`, `22x22px`), nút tốc độ `1.0x` (`35x21px`) và nút eye toggle (`16x16px`) trên mobile `390px/360px` nhỏ hơn chuẩn `44x44px`.

### [KI-009] Dữ liệu PDF Tiếng Đức chỉ có cấp A1 và kho Staging Tiếng Trung cần biên tập nghĩa *(Low / Content Scope)*
- **Mô tả:** File PDF `[studocu.com] - TU' LUYÊN 5555+...` chỉ có 61 trang kết thúc ở Chủ đề 70 (A1), không chứa bảng từ A2–B1. Ngoài ra 8.884 từ Trung HSK 3–9 và 934 từ Đức mở rộng đang nằm trong Staging chờ biên tập viên rà soát nghĩa tiếng Việt trước khi xuất bản.

### [KI-010] Chưa hoàn thiện thông tin Pháp nhân & Kênh liên hệ chính thức *(Blocker cho Thương mại hóa)*
- **Vị trí:** `/contact`, `/privacy`, `/terms`.
- **Mô tả:** Chưa có tên công ty, MST, địa chỉ, hotline, email hỗ trợ và đăng ký Bộ Công Thương (`online.gov.vn`). Chưa có email E2E test luồng xác nhận tài khoản bằng hộp thư thật.

---

## PHẦN B — CÁC LỖI NGHIÊM TRỌNG ĐÃ PHÁT HIỆN TRÊN LIVE VÀ ĐÃ SỬA Ở WORKSPACE LOCAL (CHỜ RE-DEPLOY)

*Lưu ý minh bạch: Các lỗi dưới đây hiện **vẫn còn tồn tại trên bản live `dpl_2NuDT87nupRc9aG1ti1cn9byGZ4K`** và đã được sửa + kiểm chứng pass 291/291 tests ở workspace local:*

1. **Lỗi sai `frameworkId` (`"hsk_3"` vs `"hsk_3_0"`):** Bản live trên `/vocabulary` chỉ hiển thị 21 từ Trung HSK 3.0 thay vì 209 từ. Đã sửa trong [enrich_and_stage_vocabulary.ts](file:///Users/admin/Documents/CHmany/scripts/data-engine/enrich_and_stage_vocabulary.ts), [central-vocabulary-data.ts](file:///Users/admin/Documents/CHmany/src/lib/db/central-vocabulary-data.ts) và chuẩn hóa alias trong [repository.ts](file:///Users/admin/Documents/CHmany/src/lib/db/repository.ts#L681-L699).
2. **Nhiễu watermark Studocu & rò rỉ email bên thứ ba trong dữ liệu OCR Đức:** Bản live còn 6 dòng watermark (`studéersnel`, `Nard May (lamhuyen...)`) trong 444 từ Đức xuất bản. Bản local đã lọc sạch toàn bộ watermark, che PII khỏi staging và thu được **433 từ Đức A1 sạch** (tổng hiển thị với seed cũ là **513 từ**).
3. **22 từ Trung HSK 1–2 bị thiếu hoặc lỗi Pinyin do OCR (`2U6`, `2d`, `gu6`, `•tianqi`):** Đã chuẩn hóa 100% Pinyin có thanh điệu trong [enrich_and_stage_vocabulary.ts](file:///Users/admin/Documents/CHmany/scripts/data-engine/enrich_and_stage_vocabulary.ts) và loại bỏ trùng lặp homograph (`231 -> 188` từ CTI HSK duy nhất).
4. **Lỗi tải vô hạn ở `/exams/[examId]` khi chưa đăng nhập:** Bản live bị kẹt ở `"Đang khởi tạo phòng thi trực tuyến..."` khi `user === null`. Bản local tại [exams/[examId]/page.tsx](file:///Users/admin/Documents/CHmany/src/app/(student)/exams/[examId]/page.tsx#L206-L246) đã sửa hiển thị màn hình yêu cầu đăng nhập và nút quay lại `/exams`.
5. **Nút thu/mở thiếu `aria-label` ở `/speaking`:** Đã bổ sung `aria-label` tại [speaking/page.tsx](file:///Users/admin/Documents/CHmany/src/app/(student)/speaking/page.tsx#L367-L373) (`unlabeledSpeakingBtns: 1 -> 0`).

