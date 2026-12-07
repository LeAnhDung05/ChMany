# ChMany Lesson Player 2.0 — Source Audit & Upgrade Plan

> **Branch:** `feat/chmany-2.0-uiux-foundation`
> **Scope:** `/lessons/[lessonId]` (`src/app/(student)/lessons/[lessonId]/page.tsx`)

---

## 1. Hiện trạng mã nguồn đã kiểm toán

Trang `src/app/(student)/lessons/[lessonId]/page.tsx` hiện là một file Client Component đơn khối dài **1.881 dòng**, gộp toàn bộ:
- Fetch catalog + tiến độ bài học + migrate ghi chú localStorage.
- 6 bộ render block (`rich_text`, `dialogue`, `vocabulary_spotlight`, `grammar_breakdown`, `exercise_embed`, `tip`).
- 4 chế độ học (`all` Lý thuyết, `focus` Từng bước tập trung hỗ trợ phím `←`/`→`, `roleplay` Hội thoại & Shadowing với phát âm Kore/Aoede + prefetch, `mastery` Flashcard + Checkpoint Quiz +15 XP).
- Sổ tay ghi chú cá nhân, `AIPersonalTutorDrawer`, `PersistenceStatusBanner`, thanh điều hướng bài trước/sau.

### Các vấn đề kiến trúc, dữ liệu & UX phát hiện

1. **Mất phân biệt lỗi truy cập `401` / `403 PRO_REQUIRED` / `404`:** `browserCatalogClient.getLessonById()` nuốt mọi lỗi HTTP và trả về `null`, khiến người dùng Free mở bài Pro (`403 PRO_REQUIRED`) hoặc khách mở bài cần đăng nhập (`401 UNAUTHORIZED`) đều bị hiện sai là `"Không tìm thấy bài học"`, trong khi biến `isLocked` trong page bị hardcode `false`.
2. **Không lưu tiến độ học dở (`in_progress`) lên máy chủ:** Thao tác đánh dấu hiểu từng khối kiến thức hoặc đi qua các bước trong chế độ Tập trung chỉ lưu trên state tạm, không gửi `completionPercent`/`lastBlockIndex` lên `/api/progress/lessons`, và khi mở lại bài học cũng không khôi phục vị trí học dở.
3. **Bố cục chưa tối ưu cho không gian Desktop & công cụ bổ trợ:** Nội dung đọc + ghi chú + mục tiêu xếp dọc 1 cột, thiếu Mục lục nhảy nhanh giữa các phần của bài học và thiếu danh sách các bài cùng khóa học.
4. **Chi tiết bảo mật & Accessibility:**
   - Banner bài xem trước hiển thị đường dẫn `/admin/lessons/[id]` cho mọi học viên thay vì giới hạn nhân sự CMS.
   - Nhiều chỗ lồng `<Link><Button>` (lỗi lồng 2 phần tử tương tác).
   - Thiếu skeleton loading (chỉ có 1 dòng text) và thiếu gắn `lang="de"|"zh"` / `font-chinese` nhất quán trên thoại & thẻ từ tiếng Trung.

---

## 2. Nguồn dữ liệu thực tế tái sử dụng (không sửa backend API / schema)

| Dữ liệu | API hiện có | Ghi chú |
|---|---|---|
| Nội dung bài học + khóa học cha + danh sách bài cùng khóa | `GET /api/catalog/lessons/[lessonId]` | Xử lý trung thực mã `200`, `401 UNAUTHORIZED`, `403 PRO_REQUIRED`, `404`, `5xx` |
| Tiến độ chi tiết & ghi chú | `GET/POST /api/progress/lessons` | Hỗ trợ `isCompleted`, `lastBlockIndex`, `completionPercent`, `notesText` |
| Di chuyển ghi chú cục bộ cũ | `POST /api/progress/migrate-local` | Bảo toàn luồng migrate cũ |
| Thưởng XP Tổng ôn | `POST /api/progress/xp` | Idempotent `lesson_mastery:{lessonId}:{date}` |
| Phát âm TTS & Gia sư AI | `playSpeech` / `prefetchSpeech` (`src/lib/speech.ts`) & `AIPersonalTutorDrawer` | Bảo toàn 100% giọng Kore/Aoede & AI Tutor |

---

## 3. Kế hoạch nâng cấp Lesson Player 2.0

1. **Tách domain selector thuần (`src/lib/lessons/lesson-player-selectors.ts`) & hook (`src/hooks/use-lesson-player.ts`):**
   - Xử lý chính xác các trạng thái truy cập (`ready | pro_required | unauthorized | not_found | error`).
   - Tự động lưu tiến độ học dở (`completionPercent`, `lastBlockIndex`, `isCompleted: false`) có debounce khi học viên đánh dấu hiểu block hoặc bước qua Focus Mode, và khôi phục trạng thái block đã xem khi quay lại.
2. **Bố cục Desktop 2 cột chuẩn EdTech (`max-w-[840px]` cột đọc chính + `xl:w-[320px]` Tool Sidebar dính trên Desktop, thu gọn gọn gàng trên Tablet/Mobile):**
   - **Cột đọc chính:** `LessonHeaderCard`, `LessonStudyModeTabs` (4 chế độ), `LessonBlockRenderer` / `LessonRoleplayMode` / `LessonMasteryMode`, `PersistenceStatusBanner`, `LessonFooterBar`.
   - **Tool Sidebar (`LessonToolSidebar.tsx`):** Tab **Mục lục & Lộ trình khóa** (nhảy nhanh tới từng block + danh sách bài học cùng khóa), Tab **Ghi chú cá nhân** (đồng bộ Supabase / tạm trên trình duyệt cho khách), và nút mở nhanh **Gia Sư AI**.
3. **Bảo toàn tuyệt đối:** Toàn bộ 6 loại block, 4 chế độ học, phím tắt `←`/`→`, phát âm hội thoại + prefetch, bài học thử công khai cho khách (`lesson_de_hello`, `lesson_zh_pinyin`), và toàn bộ test hiện có.
