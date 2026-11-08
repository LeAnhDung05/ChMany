# Hướng Dẫn Triển Khai Sản Xuất ChMany (Production Deployment Guide)

Tài liệu này hướng dẫn đầy đủ các bước chuẩn bị, cấu hình môi trường và triển khai hệ thống **ChMany** ("Learn Smarter. Speak Further.") lên môi trường thương mại thực tế (Production).

---

## 1. Kiến Trúc Hệ Thống (Production Architecture)

- **Frontend & API Gateway:** Next.js 14 App Router (React 18, TypeScript Strict, Tailwind CSS).
- **Cơ sở dữ liệu & Xác thực:** Supabase Managed PostgreSQL với Row Level Security (RLS) và Supabase Auth.
- **Cổng thanh toán tự động:** PayOS / VietQR Napas (chuẩn QR ngân hàng 24/7).
- **Trí tuệ nhân tạo (AI Engine):** Google Gemini 1.5 Pro / Flash (AI Personal Tutor, Curriculum Intelligence, Audio Evaluation).
- **Hạ tầng triển khai khuyến nghị:** Vercel (Edge/Serverless) hoặc Docker Container trên AWS / Railway / DigitalOcean.

---

## 2. Thứ Tự Chạy Database Migrations (Supabase SQL)

Trên trang quản trị Supabase SQL Editor hoặc CLI `supabase db push`, thực thi lần lượt các tập tin di chuyển dữ liệu trong thư mục `supabase/migrations/`:

| Thứ tự | Tệp Migration | Nội dung & Chức năng |
|---|---|---|
| 01 | `001_initial_schema.sql` | Cấu trúc cơ sở dữ liệu cốt lõi: profiles, courses, examinations, questions, srs. |
| 02 | `002_rls_policies.sql` | Thiết lập phân quyền dữ liệu mức hàng (Row Level Security) cho học viên và quản trị viên. |
| 03 | `003_ai_learning_research_engine.sql` | Nguồn học liệu, công việc nghiên cứu tự động, kho học liệu phát hiện và nhật ký kiểm duyệt. |
| 04 | `004_curriculum_intelligence_matrix.sql` | Ma trận chuẩn hóa CEFR/HSK, độ bao phủ kỹ năng, cảnh báo lỗ hổng giáo trình. |
| 05 | `005_gamezone_universal_engine.sql` | Bảng quản trị 5 game học tập, phiên bản chơi, lịch sử điểm số, bảng xếp hạng và 7 danh hiệu. |
| 06 | `006_commercial_subscription_payment.sql` | Đơn hàng thanh toán VietQR, giao dịch chuyển khoản ngân hàng, lưu vết HMAC Webhook. |
| 07 | `007_content_issue_reports.sql` | Hệ thống báo lỗi câu hỏi, phát âm và quy trình tiếp nhận xử lý của ban chuyên môn. |

---

## 3. Cấu Hình Biến Môi Trường Sản Xuất (`.env.production`)

```bash
# ------------------------------------------------------------------------------
# ChMany Production Environment Configuration
# ------------------------------------------------------------------------------
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://chmany.edu.vn
NEXT_PUBLIC_SITE_NAME="ChMany"

# Supabase Production Credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# AI Services (Google Gemini)
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=gemini-1.5-pro

# Commercial VietQR Napas & PayOS Payment Gateway
PAYMENT_BANK_ID=MB
PAYMENT_BANK_NAME="Ngân hàng TMCP Quân Đội (MBBank)"
PAYMENT_ACCOUNT_NO=0398889999
PAYMENT_ACCOUNT_NAME="CONG TY TNHH CONG NGHE GIAO DUC CHMANY"
PAYOS_CLIENT_ID=your-payos-client-id
PAYOS_API_KEY=your-payos-api-key
PAYOS_CHECKSUM_KEY=your-payos-checksum-hmac-sha256-key
PAYMENT_WEBHOOK_SECRET=your-secure-webhook-secret-token

# Admin & Internal Security Tokens
ADMIN_INTERNAL_SECRET=your-super-strong-admin-token-64-characters
```

---

## 4. Quy Trình Xác Thực Bản Quyền & Chống Gian Lận (Anti-Cheat & Anti-Fraud)

1. **Khởi tạo đơn hàng (`POST /api/payment/create-order`):**
   - Mã đơn hàng là số nguyên 6 chữ số ngẫu nhiên (ví dụ `701573`).
   - Cú pháp chuyển khoản bắt buộc: `CHMANY 701573`.
   - Sinh mã ảnh VietQR Napas chuẩn quốc gia tự động điền đúng số tiền và nội dung.
   - Đơn hàng hết hạn sau 30 phút nếu không nhận được thanh toán.

2. **Tiếp nhận Webhook Ngân Hàng (`POST /api/payment/webhook`):**
   - Kiểm tra chữ ký mật mã HMAC-SHA256 (`x-signature`).
   - Kiểm tra tính bất biến (Idempotency): đơn hàng đã kích hoạt sẽ không bị nâng cấp lặp lại.
   - So khớp số tiền thực nhận với `amountVnd` của gói để chặn gian lận chuyển thiếu tiền.
   - Tự động cộng hạn sử dụng Pro trên server (`30 ngày` cho gói Tháng, `365 ngày` cho gói Năm).

3. **Bảo mật GameZone:**
   - Server-Authoritative: Điểm số, độ chính xác, combo streak và XP được tính toán 100% trên server.
   - Chặn spam XP: Giới hạn tối đa 300 XP mỗi phiên chơi.

---

## 5. Quy Trình Vận Hành & Khắc Phục Sự Cố (Runbook)

- **Kiểm tra sức khỏe hệ thống (Health Check):**
  - Trang chủ: `GET https://chmany.edu.vn` (Phải trả về 200 OK).
  - GameZone: `GET https://chmany.edu.vn/gamezone` (Phải trả về 200 OK).
  - Báo lỗi & Hỗ trợ: `GET https://chmany.edu.vn/api/admin/support/reports` (Cần quyền admin).
- **Khởi động server Next.js:**
  ```bash
  npm run build
  npm run start
  ```
- **Kiểm thử tự động trước khi Deploy:**
  ```bash
  npm run typecheck   # Phải đạt 0 errors
  pnpm test           # Phải đạt 142/142 tests pass
  ```

