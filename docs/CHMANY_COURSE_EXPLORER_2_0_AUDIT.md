# ChMany Course Explorer 2.0 — Source Audit & Upgrade Plan

> **Branch:** `feat/chmany-2.0-uiux-foundation`
> **Scope:** `/courses` (`src/app/(student)/courses/page.tsx`) and `/courses/[courseId]` (`src/app/(student)/courses/[courseId]/page.tsx`)

---

## 1. Hiện trạng mã nguồn đã kiểm toán

### 1.1. Danh mục khóa học (`/courses`)
- File đơn khối 523 dòng gọi `browserCatalogClient.getCoursesWithStructure(undefined, true)` để lấy danh sách `courses`, `units`, `lessons`.
- Là route mở cho cả khách (`isPublicGuestLearningPath("/courses") === true`) và học viên đã đăng nhập.
- **Các hạn chế UX / dữ liệu:**
  1. Không tải tiến độ thực tế của học viên đã đăng nhập (`lesson_progress`), nên không biết khóa nào đang học, đã học bao nhiêu %, hay nút tiếp tục nhanh.
  2. Hỗ trợ query `?level=` nhưng không có bộ lọc Level trên giao diện; nút "Đặt lại tất cả bộ lọc" không reset `selectedLevel`.
  3. Bộ đếm `Tất cả / Đã phát hành / Xem trước` tính trên toàn bộ 2 ngôn ngữ ngay cả khi đang lọc riêng Tiếng Đức hoặc Tiếng Trung.
  4. Thẻ khóa học có `isPro = true` vẫn hiển thị dòng `"Mở học miễn phí"` ở footer, mâu thuẫn với paywall thật trên `/api/catalog/lessons/[lessonId]`.
  5. Thiếu skeleton loading (chỉ hiển thị một dòng text).
  6. Không hiển thị số chương và tổng thời lượng học ước tính từ `lesson.estimatedMinutes` dù dữ liệu đã có sẵn trong payload.

### 1.2. Chi tiết khóa học (`/courses/[courseId]`)
- File 263 dòng gọi `browserCatalogClient.getCourseById(courseId)` và `browserLearningClient.getUserLessonProgress()`.
- **Các hạn chế UX / dữ liệu:**
  1. Chỉ đọc boolean `completedLessonIds`, bỏ qua `completionPercent` / `status === "in_progress"` dù `/api/progress/lessons` đã trả đầy đủ `details`.
  2. Thiếu nút CTA chính trên Hero Header để vào ngay bài đang học dở hoặc bài tiếp theo.
  3. Thiếu skeleton loading; link quay lại `/courses` mất ngữ cảnh `?lang=...`.
  4. Thứ bậc heading nhảy `h1 → h2 → h4`, và bọc `<Link><Button>` (lồng 2 phần tử tương tác).
  5. Chưa tận dụng không gian desktop `max-w-[1440px]` của `StudentAppShell` (bố cục 1 cột kéo dài, mục tiêu học tập chiếm diện tích hero thay vì đặt trong right rail gọn gàng).

---

## 2. Nguồn dữ liệu thực tế tái sử dụng (không tạo API / migration mới)

| Dữ liệu | API / Client hiện có | Guest | Authenticated |
|---|---|---|---|
| Danh mục khóa học + chương + bài | `browserCatalogClient.getCoursesWithStructure(undefined, true)` (`GET /api/catalog/courses?withStructure=true&includeUnpublished=true`) | Có (API tự lọc chỉ trả bản đã xuất bản & cắt `blocks`) | Có (nhân sự CMS mới thấy bản chưa xuất bản) |
| Chi tiết 1 khóa học + chương + bài | `browserCatalogClient.getCourseById(courseId)` (`GET /api/catalog/courses/[courseId]`) | Có | Có |
| Tiến độ chi tiết từng bài học | `browserLearningClient.getUserLessonProgressDetails()` (`GET /api/progress/lessons`) | Không gọi (tránh lỗi 401) | Có (`isCompleted`, `status`, `completionPercent`, `lastAccessedAt`) |
| Quyền Pro của học viên | `useAuthStore().isPro()` | `false` | Đọc từ `Profile` thật |

---

## 3. Kế hoạch nâng cấp Course Explorer 2.0

1. **Tách domain logic thuần (`src/lib/courses/course-explorer-selectors.ts`):**
   - Ghép khóa học + chương + bài + tiến độ cá nhân thực tế (tính `completedCount`, `inProgressCount`, `progressPercent`, `estimatedTotalMinutes`, `resumeLessonId`, `resumeLessonTitle`, `courseProgressState`: `not_started | in_progress | completed`).
   - Trích xuất danh sách cấp độ động (`levelCode`) thực có theo ngôn ngữ + chương trình.
   - Đếm chính xác số khóa Đã phát hành / Xem trước theo phạm vi ngôn ngữ đang chọn.
   - Lọc đa trục: Ngôn ngữ (`all | de | zh`), Chương trình (`cefr | hsk_legacy | hsk_3_0 | tocfl`), Cấp độ (`level`), Trạng thái xuất bản (`all | published | preview`), Tiến độ cá nhân (`all | in_progress | not_started | completed`), và Từ khóa tìm kiếm.
2. **Nâng cấp `/courses`:**
   - Welcome/Explorer header gọn gàng + ô tìm kiếm có nút xóa nhanh.
   - Banner **"Tiếp tục khóa học gần nhất"** (chỉ hiện với học viên đã đăng nhập và thực sự có bài đang dang dở trong ngôn ngữ đang xem).
   - Bộ lọc rõ ràng theo Ngôn ngữ → Chương trình → Cấp độ (chips) → Trạng thái & Tiến độ, giữ nguyên toàn bộ `data-testid` hiện có.
   - Thẻ khóa học mới trung thực trạng thái Pro/Miễn phí/Xem trước, hiển thị số chương, số bài, tổng thời lượng ước tính, thanh tiến độ cá nhân (khi đã đăng nhập) và nút CTA thông minh.
   - Đầy đủ skeleton loading, empty state và error retry (không dùng `window.location.reload()`).
3. **Nâng cấp `/courses/[courseId]`:**
   - Bố cục 2 cột desktop (`xl:grid-cols-[minmax(0,1fr)_328px]`): cột chính là giáo trình các chương (có thể thu gọn/mở rộng, hiển thị tiến độ từng chương & từng bài học gồm trạng thái Hoàn thành / Đang học XX% / Bài tiếp theo), cột phải hiển thị Mục tiêu học tập, tổng hợp tiến độ và lối tắt sang Từ vựng SRS / Ngữ pháp / Luyện tập cho đúng ngôn ngữ.
   - Hero Header có nút CTA trực tiếp tới đúng bài học cần học tiếp theo.
   - Sửa hoàn toàn lỗi lồng `<Link><Button>` và thứ bậc heading.

---

## 4. Phần bảo toàn tuyệt đối

- Không sửa `/api/catalog/courses`, `/api/catalog/courses/[courseId]`, `/api/progress/lessons`, RLS, Auth, hay paywall Pro.
- Không hiển thị khóa học `draft` / `rejected` cho học viên.
- Không làm hỏng truy cập khách (guest browsing) ở `/courses` và `/courses/[courseId]`.
- Bảo toàn 100% `data-testid` và các kịch bản kiểm thử hiện có (`critical-journeys.mjs`, `phase2-curriculum-practice-tools.mjs`, `phase2-ux-catalog-honesty.test.ts`).
