# CHMANY — BÁO CÁO KIỂM THỬ DỮ LIỆU HỌC TẬP & PRODUCTION (CẬP NHẬT 02/12/2026)

> **Ngày kiểm thử:** 02/12/2026  
> **Môi trường:** Local Build + Vitest Full Suite + Live Supabase Cloud (`nxmxpzmeunsmxfgyxdkn`) + Live Vercel Production (`https://chmany.vercel.app`).

---

## 1. TỔNG HỢP KẾT QUẢ RELEASE GATE (02/12/2026)

| Hạng mục kiểm tra | Lệnh / Endpoint thực thi | Kết quả thực tế |
| :--- | :--- | :--- |
| **TypeScript Strict** | `npm run typecheck` | **PASS** — `0` lỗi (`strict: true`). |
| **ESLint** | `npm run lint` | **PASS** — `0` errors, `0` warnings. |
| **Unit & Integration Suite** | `npx vitest run` | **PASS** — toàn bộ `41/41` file test qua (bao gồm `tests/unit/audit-remediation.test.ts` kiểm định `CM-004`, `CM-005`, `CM-006`, `CM-008` và `tests/integration/persistent-learning-data.test.ts` TEST A–E). |
| **Production Build** | `npm run build` / Vercel Cloud Build | **PASS** — build sạch, không dùng `'unsafe-eval'` trong CSP Production. |
| **Supabase Cloud Catalog Audit** | SQL trực tiếp trên `nxmxpzmeunsmxfgyxdkn` | **PASS** — `1.442` từ vựng Published (`811` DE + `631` ZH), `0` thiếu Plural/IPA/Phồn thể/Pinyin/Zhuyin/Ví dụ, `40` chữ đa âm `多音字` đã đồng bộ. |
| **Supabase Cloud Rate Limit RPC** | `SELECT * FROM public.consume_rate_limit(...)` | **PASS** — gọi lần 1 (`allowed: true`), lần 2 (`allowed: true`), lần 3 vượt ngưỡng (`allowed: false`). |
| **Live Production Health & Catalog** | `GET https://chmany.vercel.app/api/health` & `/api/catalog/vocabulary` | **PASS** — `status: "ok"`, `rateLimitBackend: "supabase_postgres"`, `total: 1442`. |

---

## 2. CHI TIẾT KỊCH BẢN TEST A–E & HỒI QUY ĐÃ KIỂM CHỨNG

| Bộ test | Kịch bản xác minh | Kết quả |
| :--- | :--- | :---: |
| **Architecture Guard** | `shouldUseInMemoryRepository()` buộc trả `false` khi `NODE_ENV=production`; `createAdminClient()` chặn browser & không fallback anon; xác nhận SQL migrations `013`–`019`. | **PASS** |
| **TEST A — Lesson Progress** | Hoàn thành `lesson_de_hello` qua slug -> ánh xạ UUIDv5 `toCatalogUuid`, lưu `notes_text` & `completion_percent = 100`, cấp `+30 XP`, đọc lại nguyên vẹn từ phiên thứ 2. Trên Supabase Cloud đã ghi nhận thực tế `2` bản ghi `lesson_progress`. | **PASS** |
| **TEST B — SRS & History** | Hàng đợi SM-2, đánh giá `good` (`+5 XP`), retry cùng `idempotencyKey` không nhân đôi XP/interval; lưu `vocabulary_review_history` & `user_vocabulary_bookmarks`. | **PASS** |
| **TEST C — Exam Lifecycle** | Khởi tạo `exam_goethe_a1_mock`, autosave câu trả lời & cờ, khôi phục phiên với thời gian tính từ server, nộp bài chấm server-side tất định, chặn nộp trùng lần 2. | **PASS** |
| **TEST D — XP & Streak Idempotency** | Người dùng mới khởi tạo đúng `0 XP` & `0 streak`; hoàn thành bài học lần 2 không cộng trùng XP; chuyển ngày theo múi giờ IANA `Asia/Ho_Chi_Minh`. | **PASS** |
| **TEST E — Cross-User RLS & Auth Gating** | Chặn truy cập ẩn danh `HTTP 401` trên toàn bộ API học viên; redirect `/login?reason=auth_required` cho tuyến học tập; cô lập tuyệt đối User A vs User B. | **PASS** |
| **Audit Remediation Suite** | Kiểm tra tự động khớp toán học `vocabulary_audit_summary.json` (CM-004), `40` chữ đa âm (CM-005), sạch metadata nguồn (CM-006), CSP Production bỏ `'unsafe-eval'` (CM-008). | **PASS** |

---

## 3. GHI NHẬN KIỂM THỬ E2E TRÊN LIVE PRODUCTION (`CM-002`, `CM-003`, `CM-009`)

- **Xác thực & bảo vệ phiên (Live `https://chmany.vercel.app`):**
  - Toàn bộ route học tập (`/dashboard`, `/learn`, `/vocabulary`, `/courses`, `/exams`) yêu cầu đăng nhập và tự điều hướng về `/dashboard` ngay khi đăng nhập thành công.
  - Toàn bộ API dữ liệu học viên (`/api/progress/*`, `/api/srs/*`, `/api/exams/attempts`, `/api/user/profile`) trả `HTTP 401` khi không có cookie phiên hợp lệ.
  - Đã xác minh trên Supabase Cloud (`nxmxpzmeunsmxfgyxdkn`) luồng ghi/đọc thật giữa `auth.users`, `public.profiles` và `public.lesson_progress` (`2` user thật, `2` bản ghi `lesson_progress`).
- **Hiệu năng & HTTP Security Headers (`CM-008`, `CM-009`):**
  - Kiểm tra phản hồi trực tiếp từ Vercel Edge (`https://chmany.vercel.app`): TTFB trang chủ & API đạt chuẩn, đầy đủ `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, và `Content-Security-Policy` không chứa `'unsafe-eval'`.
