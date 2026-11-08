# LinguaLab - Nền Tảng Học & Luyện Thi Tiếng Đức & Tiếng Trung Chuẩn Quốc Tế

> **ONE PLATFORM – TWO LANGUAGES**  
> Nền tảng EdTech toàn diện dành cho người Việt Nam chinh phục **Tiếng Đức (CEFR A1–C2)** và **Tiếng Trung (HSK 1–9 & TOCFL 1–6)**.

---

## 1. Giới thiệu tổng quan

**LinguaLab** là hệ sinh thái học tập và luyện thi trực tuyến được xây dựng theo kiến trúc Modular Monolith hiện đại. Người dùng có thể học song song cả Tiếng Đức và Tiếng Trung trên cùng một tài khoản mà không bị trộn lẫn lộ trình, kho từ vựng hay kết quả thi.

### Tính năng cốt lõi:
- **Lộ trình học chuẩn quốc tế**:
  - **Tiếng Đức**: CEFR A1, A2, B1, B2, C1, C2. Chuẩn bị cho các kỳ thi Goethe-Zertifikat, telc Deutsch, ÖSD, TestDaF và du học nghề (Ausbildung).
  - **Tiếng Trung**: Khung HSK 3.0 (HSK 1 đến HSK 9) và TOCFL Đài Loan (Band A, B, C). Hỗ trợ chuyển đổi tức thì giữa chữ Giản thể (简体) và Phồn thể (繁體), phiên âm Pinyin có dấu thanh điệu chuẩn.
- **Thuật toán ghi nhớ siêu tốc (SM-2 Spaced Repetition)**: Lên lịch ôn tập khoa học dựa trên mức độ phản hồi (Again, Hard, Good, Easy) với thẻ Flashcard 3D.
- **Phòng thi thử mô phỏng (Mock Exams)**: Đồng hồ đếm ngược server-authoritative, tự động lưu câu trả lời mỗi 15 giây, khôi phục khi mất mạng và hệ thống chấm điểm xác định (deterministic scoring) trên máy chủ.
- **Xưởng luyện 4 kỹ năng toàn diện**:
  - **Luyện Nghe (Hören / 听力)**: Trình phát âm thanh nhiều tốc độ (0.75x, 1.0x, 1.25x, 1.5x), kiểm soát số lượt nghe và transcript.
  - **Luyện Đọc (Lesen / 阅读)**: Giao diện chia đôi văn bản và câu hỏi, phóng to cỡ chữ, đánh dấu bài đọc.
  - **Luyện Viết (Schreiben / 书写)**: Bộ đếm ký tự, đếm từ, tự động lưu bản nháp và hệ thống chấm điểm theo tiêu chí Rubric.
  - **Luyện Nói (Sprechen / 口语)**: Thu âm trực tiếp qua MediaRecorder API của trình duyệt, nghe lại bản ghi và nhận phản hồi chi tiết.
- **Hệ thống Quản trị CMS chuyên nghiệp (`/admin`)**: Quản lý khóa học, kho từ vựng (hỗ trợ nhập/xuất CSV), chuyên đề ngữ pháp, ngân hàng câu hỏi 15 dạng, thiết kế đề thi và phân quyền RBAC.
- **Gamification & Phân tích**: Chuỗi ngày học liên tục (Streak 🔥), điểm kinh nghiệm (XP ⭐), bộ sưu tập huy hiệu thành tích và chẩn đoán điểm yếu cá nhân hóa.

---

## 2. Công nghệ sử dụng

- **Frontend**: Next.js 14 App Router, React 18, TypeScript (Strict Mode), Tailwind CSS, shadcn/ui primitives, Lucide Icons, Canvas Confetti.
- **State Management**: Zustand (Client interaction state, active language, auth session).
- **Backend & Database**: Supabase (PostgreSQL 15+, Supabase Auth, Storage, Row Level Security).
- **Hệ thống đánh giá**: Lớp dịch vụ AI độc lập (Provider-independent: Gemini, OpenAI hoặc Local Deterministic Rubric Evaluator).
- **Testing**: Vitest, React Testing Library, JSDOM.

---

## 3. Tài khoản Demo trải nghiệm nhanh

Hệ thống tích hợp sẵn các tài khoản thử nghiệm trên giao diện để thuận tiện kiểm tra chức năng:

| Vai trò | Email | Mật khẩu mặc định | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Học viên (Student)** | `student@lingualab.edu.vn` | `password123` | Bàn học, lộ trình, từ vựng SRS, làm đề thi, xem lịch sử thi |
| **Giáo viên (Teacher)** | `teacher@lingualab.edu.vn` | `password123` | Học viên + Chấm điểm và nhận xét bài viết, bài nói |
| **Quản trị viên (Admin)** | `admin@lingualab.edu.vn` | `password123` | Toàn quyền truy cập Cổng Quản Trị CMS (`/admin`), quản lý khóa học, từ vựng, đề thi, người dùng |

*Mẹo: Trên thanh điều hướng Navbar có nút bấm nhanh "Demo: Học viên | Giáo viên | Admin" để chuyển đổi vai trò ngay lập tức.*

---

## 4. Cài đặt và Chạy dự án

### Yêu cầu tiên quyết:
- Node.js version 18.18+ (hoặc Node 20+)
- Package manager: `pnpm` (khuyên dùng) hoặc `npm`

### Các bước cài đặt:
```bash
# 1. Cài đặt các gói phụ thuộc
pnpm install

# 2. Tạo file cấu hình môi trường từ mẫu
cp .env.example .env.local

# 3. Chạy môi trường phát triển (Development)
pnpm dev
```
Mở trình duyệt tại: `http://localhost:3000`

---

## 5. Kiểm thử & Đóng gói (Testing & Build)

```bash
# Chạy toàn bộ Unit Tests & Integration Tests (12 tests)
pnpm test

# Kiểm tra tính hợp lệ của TypeScript
pnpm typecheck

# Đóng gói sản phẩm (Production Build)
pnpm run build

# Khởi chạy bản production
pnpm start
```

---

## 6. Thiết lập Supabase Database & Migrations

1. Đăng ký dự án mới tại [supabase.com](https://supabase.com).
2. Mở mục **SQL Editor** trong bảng điều khiển Supabase.
3. Sao chép và chạy file migration tại:
   `supabase/migrations/001_initial_schema.sql`
4. Cập nhật URL và Anon Key vào `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
   ```

---

## 7. Cấu trúc thư mục dự án

```
src/
├── app/
│   ├── (marketing)/         # Trang công khai: /, /about, /features, /pricing, /contact, /terms, /privacy
│   ├── (auth)/              # Xác thực: /login, /register, /forgot-password, /reset-password
│   ├── (student)/           # Bàn học sinh: /dashboard, /onboarding, /learn, /courses, /lessons,
│   │                        # /vocabulary, /grammar, /listening, /reading, /writing, /speaking,
│   │                        # /exams, /exam-attempts, /exam-history, /analytics, /progress, /profile
│   ├── admin/               # Cổng CMS Quản trị: /admin/dashboard, /admin/courses, /admin/vocabulary,
│   │                        # /admin/grammar, /admin/exercises, /admin/exams, /admin/users, /admin/media
│   └── api/                 # Endpoints bảo mật: /api/exams, /api/srs, /api/ai
├── components/              # Thư viện UI primitives, layouts, và các module tương tác
├── config/                  # Cấu hình trung tâm (siteConfig, ngôn ngữ, metadata, điều hướng)
├── lib/                     # Database repository, Supabase client/server, tiện ích format
├── services/                # Logic nghiệp vụ thuần: SM-2 SRS, Scoring engine, AI eval
├── stores/                  # Zustand client stores (auth, active language)
└── types/                   # TypeScript schemas & định nghĩa kiểu dữ liệu toàn hệ thống
```

---

## 8. Tài liệu kỹ thuật chi tiết

- **[PRD.md](file:///Users/admin/Documents/CHmany/docs/PRD.md)**: Yêu cầu chi tiết tính năng sản phẩm & khung tiêu chuẩn CEFR / HSK / TOCFL.
- **[ARCHITECTURE.md](file:///Users/admin/Documents/CHmany/docs/ARCHITECTURE.md)**: Kiến trúc hệ thống, luồng dữ liệu và vòng đời bài thi.
- **[DATABASE_SCHEMA.md](file:///Users/admin/Documents/CHmany/docs/DATABASE_SCHEMA.md)**: Sơ đồ cơ sở dữ liệu quan hệ PostgreSQL và chính sách RLS.
- **[API_DOCUMENTATION.md](file:///Users/admin/Documents/CHmany/docs/API_DOCUMENTATION.md)**: Danh sách Route Handlers và định dạng dữ liệu API.
- **[TESTING.md](file:///Users/admin/Documents/CHmany/docs/TESTING.md)**: Chiến lược kiểm thử tự động.
- **[AGENTS.md](file:///Users/admin/Documents/CHmany/AGENTS.md)**: Quy tắc kỹ thuật và tiêu chuẩn phát triển dự án.

