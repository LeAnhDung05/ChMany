# CHMANY — HƯỚNG DẪN TRIỂN KHAI & KHÔI PHỤC PRODUCTION (DEPLOYMENT & ROLLBACK GUIDE)

> **Hệ thống:** ChMany (`https://chmany.vercel.app`)  
> **Cập nhật:** 12/11/2026  
> **Lưu ý:** Hiện trạng bản vá QA trong workspace local chưa được tự động đẩy lên Production theo quy tắc an toàn phát hành (`CHMANY_FINAL_QA.md`). Tài liệu này hướng dẫn đội ngũ vận hành hoàn tất các điều kiện hạ tầng, triển khai bản vá và khôi phục khi cần thiết.

---

## 1. YÊU CẦU BIẾN MÔI TRƯỜNG (ENVIRONMENT VARIABLES)

### Trên Vercel Project (`wearefarmers/chmany`)
Kiểm tra bằng `vercel env ls --non-interactive`:

| Biến môi trường | Phạm vi | Trạng thái hiện tại trên Vercel | Mục đích |
| :--- | :--- | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | **Đã cấu hình** | Endpoint project Supabase Cloud |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | **Đã cấu hình** | Key công khai tuân thủ RLS |
| `NEXT_PUBLIC_SITE_URL` | Client & Server | **Đã cấu hình** | URL gốc (`https://chmany.vercel.app`) cho email callback/reset password |
| `SUPABASE_SERVICE_ROLE_KEY` *(hoặc `SUPABASE_SECRET_KEY`)* | **Server-only (Bắt buộc bảo mật)** | **CHƯA CẤU HÌNH** | Dùng trong `getDbClient()` server-side để thực thi tác vụ đồng bộ & quản trị an toàn; **tuyệt đối không gắn tiền tố `NEXT_PUBLIC_`** |
| `GEMINI_API_KEY` | **Server-only (Tùy chọn AI)** | **CHƯA CẤU HÌNH** | Kích hoạt chấm bài viết `/api/ai/evaluate-writing` và gia sư AI live |

Thêm biến thiếu qua Vercel Dashboard (*Project Settings -> Environment Variables*) hoặc CLI:
```bash
npx vercel env add SUPABASE_SERVICE_ROLE_KEY production --non-interactive
npx vercel env add GEMINI_API_KEY production --non-interactive
```

---

## 2. TRÌNH TỰ CƠ SỞ DỮ LIỆU SUPABASE PRODUCTION

Mở **Supabase Dashboard -> SQL Editor** và chạy lần lượt các tệp theo đúng thứ tự (các migration đã viết dạng idempotent `IF NOT EXISTS` / `ON CONFLICT`):

1. `supabase/migrations/009_grant_public_schema_permissions.sql` — Đã chạy (`migration_status: "ready"`).
2. `supabase/migrations/010_wave1_curriculum_catalog.sql` — Mở rộng cột chuẩn hóa cho `courses`, `lessons`, `vocabulary_items`, `grammar_topics` và seed 6 khóa Wave 1.
3. `supabase/migrations/011_canonical_content_management.sql` — Tạo bảng `content_standard_versions` và `content_review_records` *(hiện trên Cloud đang báo 404 vì chưa chạy tệp này)*.
4. `supabase/migrations/012_central_vocabulary_engine.sql` — Đã chạy; có thể chạy lại nếu cần cập nhật giá trị `'hsk_3_0'` trong `vocabulary_source_documents`.
5. `supabase/seed/seed.sql` và `supabase/seed/wave1_seed.sql` — Nạp dữ liệu danh mục khóa học, bài học và câu hỏi nền tảng vào PostgreSQL.
6. **Kiểm tra policy đọc công khai cho bảng danh mục:** Nếu RLS đang bật trên `languages`, `learning_frameworks`, `proficiency_levels`, `courses`, `vocabulary_items` khiến truy vấn `anon` trả về `[]`, tạo policy `FOR SELECT TO anon, authenticated USING (true)` cho các bảng danh mục công khai (không áp dụng cho bảng dữ liệu cá nhân học viên).

### Lưu ý Cấu hình Auth trên Supabase Dashboard
- **Authentication -> URL Configuration -> Site URL:** `https://chmany.vercel.app`
- **Redirect URLs:** Thêm `https://chmany.vercel.app/auth/callback` và `https://chmany.vercel.app/reset-password`
- **SMTP / Email Verification:** Kiểm tra tỷ lệ gửi mail xác nhận thành công trước khi mở chiến dịch đăng ký diện rộng.

---

## 3. QUY TRÌNH KIỂM TRA TRƯỚC KHI DEPLOY (PRE-DEPLOY GATE)

Chạy đầy đủ chuỗi lệnh tại thư mục gốc `/Users/admin/Documents/CHmany` (sử dụng Node >= 20 cho Playwright/scripts):

```bash
# 1. Kiểm tra kiểu dữ liệu, lint và production build
npm run typecheck
npm run lint
npm run build

# 2. Chạy toàn bộ 36 bộ test (bao gồm 7 test HTTP E2E với next start)
npx next start -p 3000 >/tmp/chmany_srv.log 2>&1 &
SRV_PID=$!
for i in {1..30}; do curl -s -o /dev/null http://127.0.0.1:3000/ && break; sleep 0.5; done
npm test
kill $SRV_PID
```

Điều kiện vượt qua:
- `typecheck`: Exit 0 (0 errors)
- `lint`: Exit 0 (0 errors)
- `vitest run`: **36/36 test files passed, 291/291 tests passed, 0 failed, 0 skipped**
- `next build`: Exit 0

---

## 4. QUY TRÌNH ĐÓNG GÓI GIT & DEPLOY LÊN VERCEL

### Bước 1: Commit bản vá QA (và gắn Git remote nếu chưa cấu hình)
```bash
git status -s
git add .
git commit -m "fix(qa): resolve hsk_3_0 vocab filter, sanitize PDF watermarks, fix exam auth loading and speaking a11y"

# Nếu kết nối GitHub/GitLab để chạy CI/CD:
# git remote add origin <your-git-repository-url>
# git push origin main
```

### Bước 2: Deploy Production qua Vercel CLI
```bash
NO_UPDATE_NOTIFIER=1 npx --yes vercel deploy --prod --yes --non-interactive
```

### Bước 3: Kiểm tra sau khi Deploy (Post-Deploy Smoke Test)
1. Kiểm tra `/api/auth/status`: xác nhận `overall_available: true`, `migration_status: "ready"`.
2. Truy cập `https://chmany.vercel.app/vocabulary`:
   - Tab Tiếng Đức: kiểm tra số lượng hiển thị **513 từ** (không chứa watermark `studéersnel` hay email).
   - Tab Tiếng Trung -> Khung `HSK 3.0`: kiểm tra số lượng hiển thị **209 từ** với Pinyin thanh điệu chuẩn.
3. Truy cập `https://chmany.vercel.app/exams/exam_goethe_a1_mock` ở chế độ ẩn danh: xác nhận hiện thông báo yêu cầu đăng nhập thay vì màn hình tải vô hạn.
4. Truy cập `https://chmany.vercel.app/admin/vocabulary` bằng tài khoản quyền `admin`: kiểm tra 4 thẻ thống kê, tab Staging phân trang hoạt động (`HTTP 200` khi đã đăng nhập Admin, `401` khi chưa đăng nhập).

---

## 5. KẾ HOẠCH KHÔI PHỤC SỰ CỐ (ROLLBACK PLAN)

### 1. Rollback Ứng dụng Vercel (Mất ~10–30 giây)
Nếu bản deploy mới phát sinh lỗi runtime trên `https://chmany.vercel.app`:
```bash
# Liệt kê các deployment gần nhất
NO_UPDATE_NOTIFIER=1 npx --yes vercel ls --non-interactive

# Khôi phục alias chmany.vercel.app về deployment ổn định trước đó
NO_UPDATE_NOTIFIER=1 npx --yes vercel rollback <deployment-url-or-id> --yes --non-interactive
```
Hoặc thao tác trực tiếp trên **Vercel Dashboard -> Deployments -> Chọn bản ổn định -> Instant Rollback**.

### 2. Rollback Git Local
```bash
# Quay lại commit trước bản vá nếu cần hủy thay đổi code chưa push
git reset --soft HEAD~1
```

### 3. Rollback Database Migration `012` trên Supabase (Nếu cần gỡ schema từ vựng mới)
```sql
BEGIN;
DROP TABLE IF EXISTS public.vocabulary_staging_items CASCADE;
DROP TABLE IF EXISTS public.vocabulary_import_batches CASCADE;
DROP TABLE IF EXISTS public.vocabulary_source_documents CASCADE;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS source_doc_id;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS source_page;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS source_batch_id;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS lemma;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS additional_meanings;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS topic_id;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS zh_hsk_order;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS zh_level_tag;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS zh_stage;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS ocr_confidence;
ALTER TABLE public.vocabulary_items DROP COLUMN IF EXISTS verification_status;
COMMIT;
```
*(Khuyến cáo: Tạo bản sao lưu DB snapshot trên Supabase Dashboard -> Database -> Backups trước khi chạy bất kỳ lệnh `DROP` nào trên dữ liệu production).*

