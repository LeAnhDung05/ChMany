# ChMany Dashboard 2.0 — Source Audit & Upgrade Plan

> **Branch:** `feat/chmany-2.0-uiux-foundation`
> **Audited revision:** `4e43a46` (after ChMany 2.0 StudentAppShell & StudentSidebarNav foundation)
> **Scope:** `/dashboard` (`src/app/(student)/dashboard/page.tsx`) and supporting student dashboard components/hooks.

---

## 1. Dashboard hiện tại có gì

Trang `src/app/(student)/dashboard/page.tsx` hiện là một Client Component đơn khối dài **1.056 dòng**, render bên trong `StudentAuthGate` → `StudentAppShell` (`max-w-[1440px]`, sidebar thu gọn 248px/76px, header có language switcher + profile, `MobileBottomNav` trên mobile).

Các khối UI hiện có theo thứ tự từ trên xuống:

1. `PersistenceStatusBanner` — thanh báo trạng thái đồng bộ/lỗi persistence.
2. `TodayLearningPanel` (`src/components/learning-loop/TodayLearningPanel.tsx`) — panel Guided Learning 5 bước đặt **trên cùng**, trước cả lời chào.
3. Welcome Header + 6 ô thống kê nhanh (Chuỗi ngày, Tổng XP, Bài đã học, Từ đã học, Cần ôn SRS, Điểm thi TB) + language switcher trùng lặp cho `< lg`.
4. Banner "Mới bắt đầu học từ con số 0" (hiện khi `completedLessons < 3`, điều hướng `/beginner?lang=...`).
5. Bố cục 2 cột (`lg:grid-cols-12`: trái 8 cột, phải 4 cột):
   - **Cột trái:** Continue Learning card, Từ vựng hôm nay (4 từ/ngày có phát âm TTS + bookmark), Đề xuất rèn luyện 6 kỹ năng, Lịch học 7 ngày gần nhất.
   - **Cột phải:** Mục tiêu học mỗi ngày (10/15/20/30p), Nhiệm vụ hôm nay (Daily Challenges + nhận XP), 2 link Công cụ học & Bảng xếp hạng.
6. `<details>` thu gọn chứa `LearnerAnalyticsPanel` (`compact`).

---

## 2. Kiểm kê nguồn dữ liệu thực tế (Data Audit)

| Dữ liệu | Nguồn dữ liệu | API / Service | Kiểu dữ liệu | Loading / Empty / Error hiện tại | Lưu Supabase |
|---|---|---|---|---|---|
| **User profile** | `useAuthStore().user` | `GET /api/auth/me` | `Profile` (`src/types/index.ts`) | `StudentAuthGate` chặn trước khi render; fallback tên học viên từ `siteConfig.name` | Có (`profiles`) |
| **Current language** | `useRouteLanguage()` (`?lang=` + Zustand `activeLanguage`) | URL query + `useAuthStore` (`localStorage`) | `LanguageCode` (`"de" \| "zh"`) | Mặc định `"de"` nếu chưa có query/storage; riêng Guided Loop dùng server rotation (`P1-01`) | Enrollments lưu `user_language_enrollments`; tab hiện tại lưu client |
| **Current course** | `browserCatalogClient.getCourses(activeLanguage)` + `getCourseById()` | `GET /api/catalog/courses`, `/api/catalog/courses/[courseId]` | `Course`, `CourseDetail` | **Thiếu skeleton**; chỉ lấy `loadedCourses[0]`, bỏ qua khóa học thứ 2+ nếu học viên đang học dở ở đó | Có (published catalog + repository) |
| **Current lesson** | `summary.lessonProgressDetails` + `CourseDetail.units[].lessons` | `GET /api/progress/summary`, `GET /api/catalog/courses/[courseId]`, `GET /api/catalog/lessons/[lessonId]` | `LessonProgressDetail`, `Lesson` | **Lỗi UX nghiêm trọng:** khởi tạo mặc định `lesson_de_hello` giả khi đang tải hoặc chưa có tiến độ | Có (`lesson_progress`) |
| **Learning progress** | `browserLearningClient.getLearningSummary()` | `GET /api/progress/summary` | `LearningSummaryResponse` | **Thiếu skeleton**; hiển thị toàn bộ `0` khi đang fetch; lỗi chỉ hiện banner chung | Có (`lesson_progress`, `xp_transactions`, `user_streaks`, `exam_results`) |
| **SRS** | `browserLearningClient.getSrsQueue(activeLanguage)` + `summary.srsReviews` + `summary.srsHistory` | `GET /api/srs/queue`, `GET /api/progress/summary`; thuật toán `src/services/srs/sm2.ts` & `smart-flashcard-engine.ts` | `VocabularyReview[]`, `SrsHistoryEntry[]` | Không có thẻ Review Center riêng, chỉ hiện 1 ô nhỏ đếm số từ đến hạn | Có (`vocabulary_reviews`, `srs_review_history`) |
| **Daily goal** | `fetch("/api/study-plan?language=...")` + `POST /api/study-plan` | `/api/study-plan` | `StudyPlanRecord` + `settings.dailyGoalMinutes` | Optimistic update, revert khi lỗi; có trạng thái `savingGoal` | Có (`study_plans`, `user_settings`, `user_language_enrollments`) |
| **Study streak** | `summary.streak` | `GET /api/progress/summary` | `UserStreak` (`currentStreak`, `longestStreak`, `lastActiveDate`) | Không phân biệt đang tải vs streak = 0 | Có (`user_streaks`) |
| **Weekly activity** | `summary.recentXpTransactions` + `summary.srsHistory` | `GET /api/progress/summary` | `XpTransaction[]`, `SrsHistoryEntry[]` | Hiển thị 7 ô `0 XP` không có empty state giải thích; `/api/progress/summary` giới hạn 20 `recentXpTransactions` và 30 `srsHistory` gần nhất | Có (`xp_transactions`, `srs_review_history`) |
| **Learning skills** | `summary.examResults` + `GET /api/skills/practice-log?lang=...` | `buildLearnerAnalyticsReport()` (`src/lib/analytics/learner-analytics-engine.ts`) | `SkillPracticeLogRecord[]`, `SkillReadinessMetric[]` | Trước đây chỉ tải bên trong `LearnerAnalyticsPanel` bị ẩn trong `<details>`, chưa hiển thị trên thẻ 4 kỹ năng | Có (`exam_results`, `user_skill_practice_logs`) |
| **Daily challenge** | `GET /api/gamezone/daily-challenge` + claim qua `awardPracticeXp()` | `/api/gamezone/daily-challenge`, `/api/progress/xp` | `DailyChallengeItem[]` | **Thiếu loading/empty/error**: nếu lỗi hoặc mảng rỗng thì render khung trắng trống | Có (tính từ tiến độ hôm nay, thưởng lưu idempotent ở `xp_transactions`) |
| **Guided session** | `useTodayLearningPlan()` | `GET /api/learning-loop/today` | `TodayLearningPlanResponse` (`GuidedLearningSession \| null`) | Có trạng thái `loading` và `persistenceStatus`, hiển thị 5 bước (`learn`, `listen`, `understand`, `practice`, `recall`) | Có (`guided_learning_sessions`) |

### Lưu ý quan trọng về khoảng trống dữ liệu backend (không tạo số liệu giả)

- **Study time tổng (phút):** Hệ thống hiện chưa có endpoint tổng hợp tổng số phút học lịch sử theo ngày/tuần trên toàn nền tảng (chỉ có `guided_learning_sessions.elapsed_seconds` cho phiên hôm nay và `user_skill_practice_logs.duration_seconds` cho các phiên 4 kỹ năng). Do đó **Learning Overview** và **Weekly Activity** chỉ hiển thị các chỉ số thực sự tồn tại (`completedLessons`, `studiedWords`/`masteredWords`, `dueWords`, `streakDays`, `totalXp`, `avgExamScore`, `xp` & `activities`/`srsReviews` theo ngày), tuyệt đối không bịa số phút học.
- **Daily Challenges theo ngôn ngữ:** `/api/gamezone/daily-challenge` hiện tổng hợp hoạt động chung của tài khoản trong ngày (chưa tách riêng DE/ZH). Dashboard giữ nguyên API này, không tạo hệ thống challenge trùng lặp.
- **Cửa sổ 7 ngày của `recentXpTransactions`:** `/api/progress/summary` giới hạn 20 giao dịch XP gần nhất; đủ cho đa số học viên nhưng cần chú thích rõ ở phase backend sau nếu muốn thống kê tuần chính xác 100% với user có mật độ XP rất cao.

---

## 3. Component & Service hiện có cần tái sử dụng

### Bảo toàn và tái sử dụng trực tiếp

- `src/components/learning-loop/TodayLearningPanel.tsx` & `DailyLanguagePicker.tsx` — giữ nguyên hợp đồng `P1-01`/`P1-02` (rotation từ server, khóa ngôn ngữ khi đã bắt đầu phiên hôm nay, điều hướng `/learning-loop`).
- `src/components/learning-loop/FiveStepProgress.tsx`, `GuidedSessionHeader.tsx`, `SessionSummary.tsx`, `steps/*` — không chỉnh sửa phá vỡ luồng `/learning-loop`.
- `src/hooks/use-today-learning-plan.ts` — bắt buộc gọi `useTodayLearningPlan()` trực tiếp trong `src/app/(student)/dashboard/page.tsx` (có test tĩnh kiểm tra tại `tests/integration/pr2-guided-learning-sessions.test.ts`).
- `src/hooks/use-route-language.ts` & `src/stores/auth-store.ts`.
- `src/lib/db/browser-learning-client.ts` & `src/lib/db/browser-catalog-client.ts`.
- `src/lib/analytics/learner-analytics-engine.ts` & `src/components/analytics/LearnerAnalyticsPanel.tsx`.
- `src/services/srs/sm2.ts` & `src/services/srs/smart-flashcard-engine.ts` (bảo toàn thuật toán SM-2 & lịch ôn).
- `src/components/shared/PersistenceStatusBanner.tsx`, `UserAvatar.tsx`, `AudioPronounceButton.tsx`, `Skeleton`, `Card`, `Badge`, `Button`, `Progress`.
- `src/config/site.ts` (không hardcode tên thương hiệu).

---

## 4. Các vấn đề UX hiện tại cần khắc phục

1. **Đảo ngược thứ bậc thông tin:** `TodayLearningPanel` đứng trước cả Welcome Header; Welcome Header lại gánh thêm 6 ô KPI và bộ chuyển ngôn ngữ mobile bị trùng với `StudentAppShell`.
2. **Continue Learning dùng dữ liệu mặc định giả:** Khởi tạo sẵn `lesson_de_hello` khiến học viên tiếng Trung hoặc học viên mới bị nhấp nháy nội dung tiếng Đức giả trước khi API trả về; đồng thời không tìm bài đang học dở ở các khóa học ngoài `courses[0]`.
3. **Thiếu Review Center / SRS chuyên biệt:** Ôn tập SRS là động lực quay lại mỗi ngày nhưng hiện chỉ là một ô số nhỏ trong dải thống kê.
4. **Khu vực 4 kỹ năng thiếu tín hiệu tiến độ thực:** Card 6 kỹ năng cũ không hiển thị điểm/tiến độ thực từ `user_skill_practice_logs` & `exam_results`, còn `Reading` lại dẫn về `/stories` thay vì `/reading`.
5. **Thiếu hoàn toàn Loading Skeleton, Empty State và Error State theo từng khối:** Mọi section hiện đều hiển thị số 0 hoặc khung trắng trống khi đang tải hoặc khi chưa có dữ liệu.
6. **File trang quá lớn và fetch phân mảnh:** `dashboard/page.tsx` dài >1.000 dòng; `LearnerAnalyticsPanel` tự gọi thêm `/api/skills/practice-log` tách biệt.
7. **Heading hierarchy:** `StudentAppShell` đã có `<h1>` trên topbar, trang Dashboard lại đặt thêm một `<h1>` nữa.

---

## 5. Kế hoạch cải tiến Dashboard 2.0

### Kiến trúc & bố cục mới

- **Khu vực A – Welcome Header (`DashboardHeader.tsx`):** Gọn gàng, chào theo khung giờ trong ngày ("Chào buổi sáng/chiều/tối" + thông điệp đồng hành), avatar + tên từ profile thật, ngôn ngữ đang học (Amber cho Đức, Red cho Trung), lộ trình cấp độ hiện tại → mục tiêu, ngày hiện tại, và badge Study Streak (chỉ hiện giá trị thật).
- **Bố cục Desktop 2 cột tối ưu (~70–74% Main / ~26–30% Right Rail) trong `max-w-[1440px]`:**
  - **Main column (ưu tiên hành động học trước):**
    1. **Khu vực B – Today's Learning Mission (`TodaysLearningMission.tsx`):** Phân tách rõ nhãn **Phiên có hướng dẫn (Guided · 5-Step Learning Loop)**, tái sử dụng `TodayLearningPanel` / `DailyLanguagePicker`, bổ sung thanh tiến độ tổng thể 5 bước, làm rõ bước đã xong / bước hiện tại / bước tiếp theo và nút CTA rõ ràng đến `/learning-loop`, giữ nguyên 100% tương thích E2E `guided-learning-loop.mjs`.
    2. **Khu vực C – Continue Learning (`ContinueLearningCard.tsx`):** Phân tách rõ nhãn **Tự học theo khóa (Self-paced)**, tra cứu đúng bài học đang dang dở nhất (ưu tiên theo `lastAccessedAt`/`updatedAt` và đúng ngôn ngữ DE/ZH trên toàn bộ danh sách khóa học đã tải, không mặc định lesson ID giả), có tiến độ bài + tiến độ khóa học thật, loading skeleton và empty state rõ ràng dẫn tới `/courses?lang=...`. Kèm banner "Nhập môn từ số 0" gọn gàng khi người học có `< 3` bài hoàn thành.
    3. **Khu vực D – Learning Overview (`LearningOverview.tsx`):** 4–6 chỉ số gọn, sạch, chỉ lấy dữ liệu thật (Từ vựng đã học & vững, Bài đã hoàn thành, Tiến độ khóa hiện tại, Tổng XP, Chuỗi ngày học, Điểm thi thử TB) với skeleton và empty state.
    4. **Khu vực F – Skill Training (`SkillTrainingGrid.tsx`):** 4 thẻ đồng nhất cho 4 kỹ năng chuẩn (**Nghe `/listening`**, **Nói `/speaking`**, **Đọc `/reading`**, **Viết `/writing`**) gắn trực tiếp tiến độ/điểm trung bình thật từ `buildLearnerAnalyticsReport()`, làm nổi bật kỹ năng cần ưu tiên (nếu có dữ liệu thật) và CTA rõ ràng.
    5. **Khu vực G – Weekly Activity (`WeeklyActivityChart.tsx`):** Biểu đồ cột 7 ngày trực quan + thẻ ngày từ dữ liệu thật (`xp`, số hoạt động, số thẻ SRS ôn), hiển thị rõ empty state tích cực khi tuần chưa có hoạt động.
    6. **Daily Vocabulary Spotlight (`DailyVocabularyCard.tsx`) & Phân tích năng lực 4 kỹ năng thu gọn (`LearnerAnalyticsPanel`):** Bảo toàn toàn bộ tính năng hiện có (phát âm TTS, lưu bookmark từ vựng, xem phân tích sâu 4 kỹ năng) mà không làm nhiễu cột chính.
  - **Right Rail (ưu tiên ôn tập & động lực hàng ngày):**
    1. **Khu vực E – Review Center / SRS (`ReviewCenterCard.tsx`):** Hiển thị số từ đến hạn ôn (`srsQueue.length`), số thẻ đã ôn hôm nay (từ `srsHistory` lọc theo ngôn ngữ), tổng từ đang theo dõi & đã vững (`mastered`), trạng thái ôn tập rõ ràng (đến hạn / hoàn tất hôm nay / chưa có thẻ SRS) và CTA "Bắt đầu ôn tập" → `/vocabulary?lang=...`.
    2. **Khu vực H – Daily Challenges (`DailyChallengesCard.tsx`):** Kết nối `/api/gamezone/daily-challenge` + nhận XP idempotent, có loading skeleton, error retry và empty state.
    3. **Study Goal (`StudyGoalCard.tsx`):** Chọn mục tiêu 10/15/20/30 phút/ngày lưu thẳng xuống `/api/study-plan`, hiển thị kế hoạch tương ứng và link `/study-plan`.
    4. **Khu vực I – Quick Navigation (`QuickNavigationCard.tsx`):** Lối tắt gọn, rõ tới các route thực tế: Khóa học (`/courses`), Từ vựng (`/vocabulary`), Ngữ pháp (`/grammar`), Nghe (`/listening`), Đọc (`/reading`), Nói (`/speaking`), Viết (`/writing`), Thi thử (`/exams`), Kế hoạch học (`/study-plan`), Công cụ (`/tools`), Truyện song ngữ (`/stories`), Bảng xếp hạng (`/leaderboard`).

- **Tách logic dữ liệu sạch (`src/lib/dashboard/dashboard-selectors.ts` + `src/hooks/use-dashboard-data.ts`):**
  - Toàn bộ hàm tính toán thuần (chọn bài học Continue Learning, thống kê Overview theo ngôn ngữ, thống kê SRS, lịch hoạt động 7 ngày, lời chào theo thời gian) tách thành pure functions dễ viết unit test.
  - Hook `useDashboardData` gom việc tải dữ liệu, hỗ trợ retry độc lập cho từng nguồn (catalog, learning summary/SRS, daily challenges, skill logs), loại bỏ gọi API trùng lặp giữa Dashboard và `LearnerAnalyticsPanel`.

---

## 6. Những phần tuyệt đối không thay đổi

- Không thay đổi Supabase schema, migrations, hay RLS policies.
- Không thay đổi Auth flow (`StudentAuthGate`, `/api/auth/*`).
- Không thay đổi thuật toán SM-2 (`src/services/srs/sm2.ts`) hay `smart-flashcard-engine.ts`.
- Không thay đổi logic chấm điểm thi, `/exams`, `/learning-loop`, `/lessons/[lessonId]`, `/courses`, `/vocabulary`, hay Admin CMS.
- Không sửa `StudentAppShell`, `StudentSidebarNav`, `SiteChrome`, `MobileBottomNav`.
- Không phá vỡ các kiểm thử hiện có (`tests/integration/pr2-guided-learning-sessions.test.ts`, `tests/unit/p0-phase1-security-hardening.test.ts`, `tests/e2e/guided-learning-loop.mjs`).
