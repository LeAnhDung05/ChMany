# ChMany — Nền Tảng Học & Luyện Tập Tiếng Đức & Tiếng Trung

> **ONE PLATFORM – TWO LANGUAGES**  
> Nền tảng EdTech dành cho người học Việt Nam chinh phục **Tiếng Đức (CEFR A1–B2)** và **Tiếng Trung (HSK 1–4 & TOCFL Band A–B)** trên cùng một tài khoản với dữ liệu, từ vựng và tiến độ tách biệt hoàn toàn.

---

## 1. Phạm vi nội dung đã xuất bản & lộ trình mở rộng

ChMany tách biệt rõ ràng giữa **nội dung đã xuất bản chính thức** và **nội dung đang kiểm duyệt/phát triển**:

- **Tiếng Đức (CEFR)**:
  - **Đã xuất bản:** Lộ trình **CEFR A1 – B2** (khóa học tương tác, từ vựng kèm quán từ `der/die/das`, số nhiều, IPA, ngữ pháp trọng điểm và đề thi thử định dạng Goethe / telc).
  - **Đang phát triển:** Cấp độ nâng cao **C1 – C2** (chưa mở rộng hoàn chỉnh).
- **Tiếng Trung (HSK & TOCFL)**:
  - **Đã xuất bản:** Chương trình **HSK 2.0 (HSK 1 – HSK 4)**, kho từ vựng chuẩn thanh điệu **HSK 3.0 (Cấp 1–4)** và **TOCFL Đài Loan (Band A – Band B)** hỗ trợ chuyển đổi Giản thể / Phồn thể, Pinyin và Zhuyin.
  - **Đang kiểm duyệt tại Staging:** Các cấp cao hơn (**HSK 3.0 cấp 5–9**, **TOCFL Band C**) được giữ cách ly trong `vocabulary_staging_items` và **không tự động xuất bản** khi chưa qua biên tập viên thẩm định (`verified` + `human_reviewed`).

> **Lưu ý độc lập:** ChMany là nền tảng tự học độc lập và không đại diện cho Goethe-Institut, telc, TestDaF, HSK/CLEC hay SC-TOP/TOCFL. Điểm ước lượng từ AI mang tính tham khảo học tập.

### Phân hệ chính:
- **Guided Learning Loop (5 bước · 20 phút/ngày):** Learn → Listen → Understand → Practice → Recall, luân phiên ngôn ngữ, lưu tiến độ bền vững và cộng XP an toàn (idempotent RPC).
- **Từ vựng & SM-2 Spaced Repetition:** Flashcard thông minh, chấm nghĩa 3 mức, liên kết ngữ cảnh và đồng bộ lịch sử ôn tập trên PostgreSQL.
- **Giáo trình & Xưởng luyện 4 kỹ năng:** Nghe, Đọc, Viết, Nói (thu âm cục bộ qua MediaRecorder), Ngữ pháp, Shadowing, Speed Quiz và Từ điển song ngữ.
- **Phòng thi thử mô phỏng (Mock Exams):** Đồng hồ đếm ngược server-authoritative, tự động lưu bài làm, chấm điểm xác định (deterministic) phía máy chủ và ẩn đáp án trước khi nộp bài.
- **Cổng quản trị CMS (`/admin`):** Phân quyền RBAC (`student`, `teacher`, `content_editor`, `admin`, `super_admin`), quản lý khóa học, kiểm duyệt Staging từ vựng 2 bước, quản lý người dùng và xử lý yêu cầu quyền riêng tư (Luật 91/2025/QH15 & Nghị định 356/2025/NĐ-CP).

---

## 2. Công nghệ sử dụng

- **Frontend & BFF:** Next.js 14 App Router, React 18, TypeScript (`strict: true`), Tailwind CSS, Zustand, Zod.
- **Database & Auth:** Supabase (PostgreSQL 17, Supabase Auth với cookie HttpOnly, Row Level Security, Storage).
- **AI Service Layer:** Độc lập nhà cung cấp (Google Gemini / OpenAI / Local Deterministic Fallback).
- **Testing & CI:** Vitest (Unit & Integration), Playwright (E2E critical journeys, Guided Learning Loop, Onboarding 2.0).

---

## 3. Xác thực & Phân quyền (Không dùng tài khoản demo mặc định trên Production)

- **Học viên:** Tự đăng ký trực tiếp tại `/register` qua **Supabase Auth** (yêu cầu xác nhận đồng ý Điều khoản sử dụng & Chính sách bảo mật được ghi nhận phía máy chủ).
- **Quản trị viên / Giảng viên / Biên tập viên:** Không hỗ trợ tự đăng ký công khai và **không có tài khoản demo hay mật khẩu mặc định trên môi trường Production**. Quyền quản trị chỉ được cấp qua biến môi trường `ADMIN_EMAILS` hoặc bảng `public.user_roles` bởi `super_admin`.

---

## 4. Cài đặt & Chạy dự án cục bộ

### Yêu cầu:
- Node.js 20+
- `pnpm` 9+

```bash
# 1. Cài đặt thư viện
pnpm install

# 2. Tạo file biến môi trường từ mẫu và điền khóa Supabase của riêng bạn
cp .env.example .env.local

# 3. Chạy môi trường phát triển
pnpm dev
```

Mở trình duyệt tại `http://localhost:3000`.

---

## 5. Kiểm thử & Đóng gói

```bash
# Kiểm tra TypeScript
pnpm typecheck

# Kiểm tra ESLint
pnpm lint

# Chạy toàn bộ Unit & Integration Tests (Vitest)
pnpm test

# Đóng gói Production Build
pnpm build

# Chạy Playwright E2E (đối chiếu CI trong .github/workflows/ci.yml)
pnpm test:e2e
```

---

## 6. Cơ sở dữ liệu & Đối soát Migrations (`001` → `033`)

Toàn bộ schema, RLS, atomic RPCs và seed idempotent nằm trong `supabase/migrations/` (`001_initial_schema.sql` đến `033_commercial_integrity_and_compliance.sql`).

Xem bảng đối soát đầy đủ từng migration giữa GitHub và Supabase Production tại:
- **[CHMANY_DATABASE_MIGRATION.md](docs/CHMANY_DATABASE_MIGRATION.md)**
- **[CHMANY_PRODUCTION_ENV_CHECKLIST.md](docs/CHMANY_PRODUCTION_ENV_CHECKLIST.md)**

---

## 7. Tài liệu kỹ thuật

- **[PRD.md](docs/PRD.md)** — Đặc tả sản phẩm & khung tham chiếu CEFR / HSK / TOCFL
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** — Kiến trúc Modular Monolith & luồng nghiệp vụ
- **[DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)** — Lược đồ cơ sở dữ liệu & chính sách RLS
- **[CHMANY_CONTENT_PROVENANCE_AND_LICENSING.md](docs/CHMANY_CONTENT_PROVENANCE_AND_LICENSING.md)** — Chính sách bản quyền & kiểm duyệt từ vựng mở
- **[AGENTS.md](AGENTS.md)** — Tiêu chuẩn kỹ thuật & quy tắc phát triển dự án
