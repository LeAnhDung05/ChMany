# CHMANY — BÁO CÁO KIỂM THỬ DỮ LIỆU HỌC TẬP (TEST A–E & REGRESSION)

> **Ngày kiểm thử:** 12/11/2026  
> **Phạm vi:** Kiểm tra toàn bộ đường ống TypeScript, Lint, Production Build, 37 file test Vitest (303 ca kiểm thử), và kiểm thử trình duyệt thực tế bằng Chromium trên bản `next start`.

---

## 1. TỔNG HỢP KẾT QUẢ LỆNH KIỂM ĐỊNH SAU CHỈNH SỬA CUỐI

| Hạng mục kiểm tra | Lệnh thực thi | Kết quả thực tế |
| :--- | :--- | :--- |
| **TypeScript Strict** | `npm run typecheck` | **PASS** — `0` lỗi (`strict: true`). |
| **ESLint** | `npm run lint` | **PASS** — `0` errors; `0` warnings trong toàn bộ tệp mới tạo ở Phase 01A. |
| **Production Build** | `npm run build` | **PASS** — biên dịch toàn bộ 110 static routes, dynamic SSR pages & API route handlers thành công, `Middleware` = `87.4 kB`, không lỗi `next/headers` ở Client Components. |
| **Vitest Full Suite (có Live Server `next start`)** | `npx vitest run` | **PASS — 37/37 files, 303/303 tests passed, 0 failed, 0 skipped.** Bao gồm 12 test mới trong `tests/integration/persistent-learning-data.test.ts` (TEST A–E) và 7 test HTTP `routes-e2e.test.ts`. |
| **Browser Smoke Test (Chromium headless)** | `/opt/homebrew/bin/node .../browser_smoke_01a.mjs` trên `http://127.0.0.1:3000` | **PASS — 12/12 routes HTTP 200**, `pageErrors: []`, `server5xx: []`, `allUnauth401: true` (10/10 API), kiểm tra hồi quy bộ lọc Từ điển Đức (0 watermark `studocu`) & Trung HSK 3.0 đạt chuẩn. |

---

## 2. CHI TIẾT KỊCH BẢN TEST A–E ĐÃ KIỂM CHỨNG

| Bộ test | Kịch bản xác minh | Kết quả | Ghi chú phạm vi |
| :--- | :--- | :---: | :--- |
| **Architecture Guard** | `shouldUseInMemoryRepository()` buộc trả `false` khi `NODE_ENV=production` ngay cả khi bật env override; `createAdminClient()` ném lỗi khi thiếu secret key hoặc gọi từ browser; xác nhận cấu trúc SQL migrations `013` & `014`. | **PASS (3/3)** | Thực thi thực tế trên Node runtime. |
| **TEST A — Lesson Progress** | Hoàn thành `lesson_de_hello` qua slug -> ánh xạ UUIDv5 `toCatalogUuid`, lưu `notes_text` & `completion_percent = 100`, cấp `+30 XP`, đọc lại nguyên vẹn từ adapter phiên thứ 2. Slug không tồn tại (`lesson_does_not_exist_999`) ném `EntityNotFoundError`, 0 XP. Mất phiên / lỗi DB ném `SessionExpiredError` / `PersistenceUnavailableError`, không fake saved. | **PASS (3/3)** | Đã test trên `SupabaseLearningAdapter` + Stateful RLS Simulator; API `/api/progress/lessons` xác nhận `401` khi chưa đăng nhập trên `next start`. |
| **TEST B — SRS & History** | Lấy hàng đợi SM-2, ghi nhận đánh giá `good` (`repetitionCount: 1`, `intervalDays: 1`, `+5 XP`), retry cùng `idempotencyKey` không nhân đôi khoảng lặp hay XP; lưu `vocabulary_review_history` và `user_vocabulary_bookmarks`; đọc lại nguyên vẹn từ phiên mới. | **PASS (1/1)** | Đã test đầy đủ SM-2 + lịch sử + bookmark. |
| **TEST C — Exam Lifecycle** | Khởi tạo bài thi `exam_goethe_a1_mock`, lưu nháp câu trả lời & cờ (`isFlagged`), giả lập tiến đồng hồ +30s & tải lại phiên mới (`isResumed: true`, thời gian còn lại server tính đúng `duration*60 - 30`), nộp bài chấm server-side, chặn nộp lần 2 trả idempotent kết quả không cộng trùng XP; quá hạn + 60s grace window ném `ConflictError`. | **PASS (2/2)** | Đã test đồng bộ đồng hồ với fake timers. |
| **TEST D — XP & Streak Idempotency** | Người dùng mới khởi tạo đúng `0 XP` và `0 streak` (đã loại bỏ `120 XP` giả cũ). Hoàn thành bài học lần 2 không cấp lại `30 XP`. Tiến đúng 1 ngày lịch tăng streak `1 -> 2`; bỏ cách 3 ngày reset hiệu lực hiện tại về `0` khi đọc và về `1` khi học lại, giữ nguyên `longest_streak = 2`. | **PASS (1/1)** | Đã test chuyển ngày theo múi giờ `Asia/Ho_Chi_Minh`. |
| **TEST E — Cross-User RLS & Security** | Cô lập dữ liệu hoàn toàn giữa User A và User B qua RLS Simulator; chặn User B sửa/nộp bài của User A; chặn giả mạo `user_id` khi insert PostgREST (`42501`); kiểm tra `401` cho tất cả endpoints chưa đăng nhập trên Next.js server thật. | **PASS (2/2 + 10 HTTP 401)** | Đã verify cả Simulator + live `next start` + live Cloud anon `401`. |

---

## 3. HẠNG MỤC CẦN TEST TRỰC TIẾP SAU KHI NẠP SQL LÊN SUPABASE CLOUD

Do môi trường hiện tại chưa có quyền chạy SQL migration `013` và `014` trực tiếp vào Postgres Cloud và chưa cấp tài khoản email test đã xác nhận trên GoTrue, các bước E2E đăng nhập người dùng thật trên Cloud còn lại cần thực hiện ngay sau khi chạy migration `013`/`014`:
1. Đăng nhập tài khoản Học viên 1 trên trình duyệt thật -> hoàn thành `lesson_de_hello` -> tải lại trang (`Cmd+R`) & mở tab ẩn danh đăng nhập lại -> xác nhận tiến độ, ghi chú, `30 XP`, `streak = 1` vẫn còn nguyên.
2. Làm thử `exam_goethe_a1_mock` -> chọn đáp án câu 1 -> chờ autosave xác nhận máy chủ -> tải lại trang -> kiểm tra câu 1 & đồng hồ server giữ nguyên -> nộp bài -> xem `/exam-attempts/[id]` và `/progress`.
3. Dùng tài khoản Học viên 2 thử gọi `GET /api/exams/attempts/<attempt_cua_A>` -> xác nhận nhận `403`.

