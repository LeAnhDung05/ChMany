# CHMANY — BÁO CÁO NGHIỆM THU QA CUỐI CÙNG (FINAL QA REPORT)

> **Hệ thống kiểm thử:** ChMany (`https://chmany.vercel.app`) & Local Production Build (`http://127.0.0.1:3000`)  
> **Ngày nghiệm thu:** 12/11/2026  
> **Deployment Production đang live khi kiểm thử trình duyệt:** `dpl_2NuDT87nupRc9aG1ti1cn9byGZ4K` (Commit `655de12`)  
> **Trạng thái mã nguồn local sau khi vá các lỗi QA nghiêm trọng:** Commit `655de12` + bản vá cục bộ chưa deploy (13 files modified trong working tree)

---

## TÓM TẮT QUYẾT ĐỊNH NGHIỆM THU (GO / NO-GO VERDICT)

| Cột mốc mục tiêu của Chủ dự án | Đánh giá thực tế | Trạng thái |
| :--- | :--- | :---: |
| **Mốc 1:** Hệ thống ổn định, đăng nhập và lưu tiến độ thật | Hạ tầng Next.js + Supabase Auth chạy ổn định (`/login`, `/register`, `/api/auth/status` = `ready`), **nhưng** tiến độ bài học, SRS, XP, lịch sử thi vẫn đọc/ghi ở in-memory Maps (`src/lib/db/repository.ts`) và chưa đọc ngược từ PostgreSQL; `SUPABASE_SECRET_KEY` chưa được cấu hình trên Vercel. | **PARTIAL / NO-GO** *(Đạt ổn định & Auth; Chưa đạt lưu tiến độ thật bền vững)* |
| **Mốc 2:** Ngân hàng từ vựng Đức – Trung chất lượng, quản lý & nhập liệu quy mô lớn | Đã bóc tách 10.493 bản ghi (1.378 Đức A1 đủ 70 chủ đề + 9.115 Trung CTI HSK 1–9), tách staging/publish, xử lý xong lỗi lọc `hsk_3` vs `hsk_3_0`, làm sạch 22 Pinyin lỗi/thiếu & lọc bỏ watermark PDF trong workspace local. Cần 1 lần deploy để đẩy bản vá sau QA lên live. | **PASS (CẦN RE-DEPLOY BẢN VÁ)** |
| **Mốc 3:** Học bài, luyện tập, ôn tập và theo dõi kết quả trong cùng hệ thống | Học viên học bài, nghe phát âm trình duyệt, luyện từ điển, flashcards 4 chế độ, 4 kỹ năng, thi thử chấm điểm xác định mượt mà trong phiên; **nhưng** dữ liệu tiến độ/kết quả không bền vững qua reload server (`progress/page.tsx` hiển thị cảnh báo tạm), `GameZone` trả `503` trên production. | **PARTIAL / NO-GO** *(Đạt trải nghiệm trong phiên; Chưa đạt theo dõi kết quả liên phiên bền vững)* |
| **KẾT LUẬN TỔNG THỂ** | **KHÔNG TUYÊN BỐ READY FOR FULL PRODUCTION LAUNCH.** Hệ thống phù hợp chạy **Bản xem trước / Demo kỹ thuật**, chưa đạt điều kiện phát hành thương mại đầy đủ cho tới khi nối đọc/ghi tiến độ thật vào Supabase PostgreSQL và hoàn thiện pháp lý. | **CONDITIONAL (CHƯA ĐẠT FULL RELEASE)** |

---

## 1. KẾT QUẢ REGRESSION TEST TOÀN HỆ THỐNG

Kiểm thử thực tế trên `https://chmany.vercel.app` (99 lượt kiểm tra qua Playwright trên 29 routes) và kiểm chứng lại các ca sửa lỗi trên `http://127.0.0.1:3000` (`next start`):

| Phân hệ / Route | Kết quả Live (`chmany.vercel.app`) | Kết quả Local Build (`next start`) | Ghi chú xác minh |
| :--- | :---: | :---: | :--- |
| **Homepage (`/`)** | **PASS** (200) | **PASS** (200) | Hero, điều hướng Đức/Trung, liên kết hợp lệ, 0 JS errors. |
| **Authentication (`/login`, `/register`)** | **PASS** (200) | **PASS** (200) | `/api/auth/status` = `healthy`, `migration_status: "ready"`; `/register` mở biểu mẫu với 2 ô mật khẩu; `/login` kiểm tra lỗi Zod (400). Chưa test đăng ký/đăng nhập email thật E2E do thiếu hộp thư SMTP kiểm chứng trực tiếp. |
| **Course (`/courses`, `/courses/course_de_a1_intro`)** | **PASS** (200) | **PASS** (200) | Lọc ngôn ngữ Đức/Trung, lọc trạng thái Đã phát hành / Bản xem trước hoạt động; điều hướng vào chi tiết khóa học & danh sách bài học OK. |
| **Lesson (`/lessons/lesson_de_hello`)** | **PASS** (200) | **PASS** (200) | Đầy đủ khối mục tiêu, từ vựng spotlight, ngữ pháp, hội thoại, bài tập. Lưu tiến độ hoàn thành ghi vào bộ nhớ tạm phiên (`repository.ts`), chưa đọc lại từ Postgres sau reload server. |
| **Vocabulary (`/vocabulary`)** | **DEFECT TRÊN LIVE -> FIXED LOCAL** | **PASS** (200) | **Live (`655de12`):** Lọc Trung `hsk_3_0` chỉ hiện 21 từ do bản trích xuất gắn `frameworkId: "hsk_3"`; còn 6 dòng nhiễu watermark Studocu trong 444 từ Đức & 22 dòng Pinyin lỗi OCR. **Local (sau vá):** Đức hiện **513** từ (0 watermark/email PII), Trung HSK 3.0 hiện **209** từ (0 Pinyin lỗi), mở modal chi tiết và 72 tùy chọn chủ đề hoạt động tốt. `bookmarkedIds`/`masteredIds` mới lưu trong React state. |
| **Grammar (`/grammar`)** | **PASS** (200) | **PASS** (200) | Tải đầy đủ (2.459 ký tự nội dung), mở rộng chủ điểm và bài tập nhanh hoạt động. |
| **Flashcard & SRS (`/vocabulary`, `/api/srs/*`)** | **PASS UI / LIMITATION DB** | **PASS UI / LIMITATION DB** | Lật thẻ 3D và 4 chế độ chạy tốt trên UI. API `/api/srs/queue` & `/api/srs/review` chặn `401` khi chưa đăng nhập; thuật toán SM-2 pass 4/4 unit tests, nhưng đọc/ghi hàng đợi vẫn lấy từ bộ nhớ tạm `Map` trong `repository.ts`. |
| **Listening (`/listening`)** | **PASS** (200) | **PASS** (200) | Tải nội dung 2.437 ký tự, phát Web Speech API trình duyệt. |
| **Reading (`/reading`)** | **PASS** (200) | **PASS** (200) | Tải bài đọc 2.386 ký tự, có phần dịch và câu hỏi kiểm tra. |
| **Writing (`/writing`)** | **PASS UI / AI 503** | **PASS UI / AI 503** | Tải 3.148 ký tự, bộ đếm từ và dàn ý hoạt động. Chấm bài AI trả `503` do thiếu `GEMINI_API_KEY` trên Vercel. |
| **Speaking (`/speaking`)** | **A11Y FIXED LOCAL** | **PASS** (200) | Tải 2.685 ký tự, thu âm cục bộ trên trình duyệt. Đã bổ sung `aria-label` cho nút thu/mở gợi ý (sửa lỗi `unlabeledSpeakingBtns: 1 -> 0`). Chấm nói máy chủ chủ động trả `503`. |
| **Mock Exam (`/exams`, `/exams/exam_goethe_a1_mock`)** | **DEFECT TRÊN LIVE -> FIXED LOCAL** | **PASS** (200) | **Live (`655de12`):** Khách chưa đăng nhập vào `/exams/exam_goethe_a1_mock` bị kẹt vĩnh viễn ở dòng `"Đang khởi tạo phòng thi trực tuyến..."`. **Local (sau vá):** Hiển thị màn hình `"Yêu Cầu Đăng Nhập Để Tham Gia Thi Thử"` có nút `/login` và `/exams`. Trang `/exams/[examId]` hiện gọi `repository` phía client thay vì API `/api/exams/...`. |
| **Dashboard (`/dashboard`, `/progress`, `/analytics`)** | **PASS** (200) | **PASS** (200) | `/dashboard` và `/analytics` không bị treo khi chưa đăng nhập; `/progress` hiển thị minh bạch thẻ cảnh báo tiến độ đang lưu trong bộ nhớ tạm. |
| **Admin (`/admin/dashboard`, `/admin/vocabulary`)** | **PASS** (200) | **PASS** (200) | Unauthenticated bị chặn ở [layout.tsx](file:///Users/admin/Documents/CHmany/src/app/admin/layout.tsx) với thẻ `"Yêu Cầu Quyền Quản Trị Viên"`. API `/api/admin/vocabulary/staging` trả `401` khi chưa có session Admin. Bản live `/admin/vocabulary` còn hiển thị text cứng `444`/`231` trước bản vá local; local đã sửa lấy động từ `auditSummary` (`433`/`188`). |
| **Contact / Privacy / Terms (`/contact`, `/privacy`, `/terms`)** | **PASS** (200) | **PASS** (200) | Hiển thị minh bạch trạng thái pháp lý tạm thời, không chứa hotline/địa chỉ/MST giả. Cảnh báo A11y nhẹ: các trang này có thẻ `<main>` lồng bên trong `<main>` của [layout.tsx](file:///Users/admin/Documents/CHmany/src/app/layout.tsx) (`mainCount = 2`). |

---

## 2. KIỂM THỬ RESPONSIVE TRÊN 6 KÍCH THƯỚC MÀN HÌNH

Đã kiểm thử tự động bằng Playwright trên Chromium (Headless Google Chrome) tại **6 viewport**: `1440px`, `1280px`, `1024px`, `768px`, `390px`, `360px` (tổng cộng **99 lượt kiểm tra** trên `https://chmany.vercel.app`):

| Viewport | Số route test | HTTP 200 | Horizontal Overflow (`scrollWidth > innerWidth`) | Broken Images (`naturalWidth = 0`) | Dead Links (`href="#"`) | Mobile Nav / Modal / Inputs |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **1440x900** | 14 | 14/14 | **0** | **0** | **0** | Layout rộng thoáng, font `Be Vietnam Pro` + `Inter` tải chuẩn. |
| **1280x800** | 29 | 29/29 | **0** | **0** | **0** | Sidebar + content không chồng chéo; modal chi tiết từ vựng cuộn tốt. |
| **1024x768** | 14 | 14/14 | **0** | **0** | **0** | Bố cục chuyển responsive tốt tại breakpoint `lg`. |
| **768x1024** | 14 | 14/14 | **0** | **0** | **0** | Grid co về 2 cột gọn gàng, không vỡ card. |
| **390x844** | 14 | 14/14 | **0** | **0** | **0** | Menu hamburger mở/đóng không gây tràn ngang (`mobileMenuWorks: true`). |
| **360x780** | 14 | 14/14 | **0** | **0** | **0** | Không tràn ngang ngay cả ở bề rộng 360px nhỏ nhất. |

**Ghi nhận nhỏ về Touch Target trên Mobile (`390px` / `360px`):**
- Các nút kích thước icon nhỏ (`< 28px`): nút phát âm `AudioPronounceButton` (`20x20px`, `22x22px`), nút tốc độ đọc `"1.0x"` (`35x21px`) trên `/lessons/lesson_de_hello`, `/vocabulary`, `/grammar`, và nút ẩn/hiện mật khẩu (`16x16px`) / checkbox `16x16px` trên `/login`, `/register` có vùng bấm nhỏ hơn chuẩn khuyến nghị `44x44px` của WCAG 2.5.5 / Mobile UX.

---

## 3. ĐÁNH GIÁ HIỆU NĂNG (PERFORMANCE)

Số liệu đo trực tiếp trên `https://chmany.vercel.app` (99 lượt đo bằng Navigation Timing & PerformanceObserver) và `next build` (Vercel Edge & Local):

### Chỉ số Web Vitals & API thực đo
- **TTFB (Time to First Byte):** Trung bình **65 ms**, tối đa **145 ms** (Vercel CDN / Edge).
- **LCP (Largest Contentful Paint):** Trung bình **428 ms**, tối đa **2.068 ms** (tại `/` viewport 1440px) — đạt ngưỡng tốt (`< 2.500 ms`).
- **INP (Interaction to Next Paint):** Chưa đo được chỉ số trường (field telemetry / Real User Monitoring chưa gắn); phản hồi click chuyển tab/search/modal cục bộ bằng client-side React state hoàn tất dưới vài trăm ms.
- **CLS (Cumulative Layout Shift):** Tối đa **0.7918** (`/vocabulary` tại `1280px`), ngoài ra ghi nhận > 0.1 ở `/lessons/lesson_de_hello` (`0.2787`), `/login` (`0.4427` tại `768px`, `0.2965` tại `360px`), `/dashboard` (`0.1381`) do trang `"use client"` render nội dung động sau khi hydrate / tải async `useEffect` mà chưa cố định chiều cao khung chờ (`min-height` / skeleton).
- **API Latency:** Các endpoint `/api/auth/status` (`437 ms`), `/api/auth/me` (`410 ms`), `/api/admin/vocabulary/staging` (`122 ms`), `/api/srs/queue` (`555 ms`), `/api/curriculum/coverage` (`118 ms`).
- **Database Query & Pagination:** Kho từ vựng học viên phân trang slice theo `visibleLimit` (36 từ/lần); khu vực Staging Admin phân trang qua API `/api/admin/vocabulary/staging` (25 bản ghi/trang trên 10.493 bản ghi). Tuy nhiên, `staging/route.ts` đọc/parse file JSON `7.2 MB` từ đĩa trên mỗi request thay vì truy vấn SQL `LIMIT/OFFSET` trên Supabase PostgreSQL.
- **Image Optimization:** Toàn bộ site chỉ dùng 2 ảnh tĩnh ([logo.png](file:///Users/admin/Documents/CHmany/public/images/logo.png) `123 KB`, [logo-icon.png](file:///Users/admin/Documents/CHmany/public/images/logo-icon.png) `55 KB`) với thẻ `<img>` thuần (Next ESLint cảnh báo `@next/next/no-img-element` trên `/register`, `Navbar`, v.v.).

### Kích thước Bundle (`next build` sau bản vá cuối)
- **Shared First Load JS:** **87.4 kB** (`chunks/1588-...` 31.7 kB, `chunks/7d771d05-...` 53.6 kB, khác 1.97 kB).
- **Middleware:** **87.4 kB**.
- **Public pages nhẹ:** `/` (`109 kB`), `/about`, `/features`, `/contact`, `/privacy`, `/terms` (`94.4 kB` hoặc `87.5 kB`).
- **Trang nặng dữ liệu từ vựng client:** `/vocabulary` (`367 kB` First Load JS), `/lessons/[lessonId]` (`348 kB`), `/admin/lessons/[lessonId]` (`346 kB`), `/speed-quiz` (`340 kB`), `/dashboard` (`338 kB`), `/admin/vocabulary` (`337 kB`) — nguyên nhân do nạp tập dữ liệu `central-vocabulary-data.ts` + `seed-data.ts` trực tiếp vào bundle `repository.ts` phía client.

---

## 4. KIỂM TRA SEO & ACCESSIBILITY (A11Y)

### SEO Audit
- `<html lang="vi">` đã khai báo chuẩn ở [layout.tsx](file:///Users/admin/Documents/CHmany/src/app/layout.tsx#L37).
- `metadataBase` và title template đã cấu hình ở [layout.tsx](file:///Users/admin/Documents/CHmany/src/app/layout.tsx#L22-L29), nhưng **28/29 routes dùng lại title mặc định** `"ChMany - Học tiếng Đức và tiếng Trung"` (chỉ `/features` có `export const metadata` riêng).
- **Thiếu Canonical tags:** `hasCanonical = false` trên toàn bộ 29 routes.
- **Thiếu Sitemap & Robots:** `GET /sitemap.xml` và `GET /robots.txt` đều trả **HTTP 404**.

### Accessibility Audit
- **Semantic HTML:** 100% ảnh có thuộc tính `alt`. Tuy nhiên, 6 trang public (`/about`, `/features`, `/pricing`, `/contact`, `/privacy`, `/terms`) khai báo thẻ `<main>` riêng bên trong `<main>` của [layout.tsx](file:///Users/admin/Documents/CHmany/src/app/layout.tsx#L43) dẫn đến **2 thẻ `<main>` lồng nhau (`mainCount = 2`)**. Trang `/admin/*` khi chưa đăng nhập và `/exams/[examId]` trên bản live thiếu thẻ `<h1>` (`h1Count = 0`; đã thêm `<h1>` ở trạng thái chưa đăng nhập trên `/exams/[examId]` ở bản local).
- **Keyboard Navigation & Focus States:** Kiểm tra phím `Tab` từ `/` dịch chuyển focus hợp lệ (`A:Khóa học`).
- **Screen Reader Labels:**
  - `/speaking` có 1 nút icon thiếu `aria-label` trên bản live — **đã sửa ở bản local** (`unlabeledSpeakingBtns: 0`).
  - `/register` (`agreeTerms` checkbox) và `/writing` (`sharedWithAi` checkbox) bọc `<input type="checkbox">` trong `<label>` nhưng không có `id`/`htmlFor` hay `aria-label` riêng (bị heuristic kiểm tra gắn cờ `unlabeledInputs = 1`).
- **Contrast:** Đã kiểm tra bằng đọc CSS/UI (dùng bảng màu chữ `text-slate-900`/`text-slate-700` trên nền sáng `#FFFFFF`/`#F7F8FC`, riêng một số dòng ghi chú `text-slate-400` cỡ `10px–11px` có độ tương phản thấp dưới ngưỡng 4.5:1 và chưa chạy bộ đo contrast tự động `axe-core` cho toàn bộ DOM).

---

## 5. KIỂM TRA BẢO MẬT (SECURITY AUDIT)

| Hạng mục | Trạng thái xác minh | Chi tiết thực tế quan sát được |
| :--- | :---: | :--- |
| **RLS trên Supabase** | **PARTIAL** | Các bảng riêng tư (`profiles`, `user_roles`, `lesson_progress`, `vocabulary_reviews`, `examination_*`, `vocabulary_staging_items`) có RLS bật trong migration 001/002/009/012. **Lưu ý:** qua kiểm tra REST thực tế với `anon` key, `public.languages` trả `200 []` dù đã có `'de'`/`'zh'` (cho thấy RLS đang bật mà thiếu policy `SELECT`), và `content_standard_versions` trả `404` (migration 011 chưa chạy lên Cloud). |
| **Authentication & Session** | **PASS** | GoTrue Supabase Auth hoạt động; `useAuthStore` chỉ persist `activeLanguage` vào `localStorage` (`user` luôn xác thực lại qua `/api/auth/me`); cookie session HTTP-only quản lý bởi `@supabase/ssr`. |
| **Admin Permissions** | **PASS** | [middleware.ts](file:///Users/admin/Documents/CHmany/src/middleware.ts) kiểm tra `supabase.auth.getUser()` và truy vấn bảng `user_roles` cho mọi route `/api/admin/*` và `/api/curriculum/*`; probe thực tế `/api/admin/vocabulary/staging` & `/api/curriculum/coverage` khi chưa đăng nhập trả `401`. Client `/admin/layout.tsx` ẩn giao diện khi không có role `admin`/`super_admin`. |
| **Secrets Exposure** | **PASS** | Không có `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY` trong client bundle hoặc `.env.example`/mã nguồn. Tuy nhiên trên Vercel Production hiện `SUPABASE_SECRET_KEY` và `GEMINI_API_KEY` chưa được thiết lập. |
| **API Authorization & IDOR** | **PASS** | `/api/srs/queue` & `/api/srs/review` trả `401` khi chưa login và chặn IDOR đọc dữ liệu người khác (`403`). Tuy nhiên trang `/exams/[examId]` phía client hiện gọi thẳng `repository` thay vì đi qua các endpoint `/api/exams/...`. |
| **Input Validation** | **PASS** | `/api/auth/login`, `/api/auth/register`, `/api/auth/resend-verification`, `/api/ai/tutor`, `/api/ai/evaluate-writing` đều validate bằng **Zod** và trả `400` khi input sai định dạng. Đã lọc bỏ hoàn toàn chuỗi chứa email bên thứ ba (`lamhuyen...`) khỏi dữ liệu từ vựng ở bản sửa local. |
| **Rate Limiting** | **MISSING (GAP)** | Kiểm tra mã nguồn cho thấy **chưa triển khai cơ chế rate limiting** tại bất kỳ API route nào (`/api/auth/login`, `/api/auth/register`, `/api/auth/resend-verification`, `/api/ai/*`); probe API cũng không có header `X-RateLimit-*` hay `Retry-After`. |

---

## 6. KẾT QUẢ FINAL TESTS (CHẠY SAU LẦN CHỈNH SỬA CUỐI CÙNG)

Chạy đầy đủ 4 lệnh sau lần chỉnh sửa mã nguồn cuối cùng tại `/Users/admin/Documents/CHmany`:

| Bộ kiểm thử | Lệnh chạy | Điều kiện chạy | Passed | Failed | Skipped | Kết quả |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **Typecheck** | `npm run typecheck` (`tsc --noEmit`) | Local workspace | 100% | 0 | 0 | **PASS** |
| **Lint** | `npm run lint` (`next lint`) | Local workspace | 0 errors *(có cảnh báo `no-unused-vars` & `no-img-element` có sẵn)* | 0 | 0 | **PASS** |
| **Unit + Integration (không có server E2E)** | `npm test` (`vitest run`) | Local workspace (không chạy `next start`) | **284** (36 files) | **0** | **7** *(7 test HTTP trong `routes-e2e.test.ts` tự skip khi port 3000 tắt)* | **PASS** |
| **Full Suite gồm E2E Routes (`next start` bật tại `:3000`)** | `npm test` (`vitest run`) | Local production server `127.0.0.1:3000` | **291** (36 files) | **0** | **0** | **PASS (100%)** |
| **Production Build** | `npm run build` (`next build`) | Local workspace | 103 static/dynamic outputs (61 routes) | 0 | 0 | **PASS** |

*Ghi chú về 2 ca lỗi từng xuất hiện trong quá trình QA:* Trong lần chạy test đầu tiên ngay sau khi đồng bộ `frameworkId: "hsk_3_0"`, 2 test trong `tests/unit/gamezone-wave1-framework.test.ts` đã thất bại do từ vựng CTI HSK mới chen vào danh sách bốc thăm ngẫu nhiên của Wave 1 `Word Master`. Lỗi đã được xử lý triệt để tại [game-question-service.ts](file:///Users/admin/Documents/CHmany/src/services/gamezone/game-question-service.ts#L173-L179) bằng cách ưu tiên pool câu hỏi gắn bài học Wave 1 (`55000000-...`) trước khi mở rộng sang ngân hàng từ vựng chung; lần chạy lại sau chỉnh sửa đạt **291/291 passed (0 failed, 0 skipped)**.

---

## 7. ĐÁNH GIÁ MÔI TRƯỜNG PRODUCTION (VERCEL & SUPABASE)

- **Vercel Deployment:** Bản đang chạy công khai tại `https://chmany.vercel.app` là `dpl_2NuDT87nupRc9aG1ti1cn9byGZ4K` (commit `655de12`, `readyState: READY`, build `1m 6s`, post-build `25s`, memory `8192 MiB`). Chưa tự ý redeploy bản vá sau QA vì điều kiện phát hành Mốc 1 & Mốc 3 chưa đạt.
- **Environment Variables trên Vercel Production (`vercel env ls`):**
  - Đã có: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
  - Thiếu: `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`.
- **Supabase Production:**
  - Auth service hoạt động (`200`), `migration_status: "ready"`, bảng `vocabulary_source_documents`, `vocabulary_import_batches`, `vocabulary_staging_items` đã có và truy vấn `200`.
  - `content_standard_versions` chưa tồn tại (`404` -> chưa chạy migration 011), bảng dữ liệu khóa học/bài học/tiến độ trên Postgres hiện chưa được đồng bộ đọc/ghi hai chiều với `repository.ts`.
- **Runtime Logs:** Không kiểm tra luồng runtime logs lịch sử liên tục trên dashboard Vercel trong phiên này (chỉ kiểm tra build output và phản hồi HTTP trực tiếp).

