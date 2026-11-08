# Audit hiện trạng ChMany

**Ngày:** 2026-11-09 · **Production:** [chmany.vercel.app](https://chmany.vercel.app) · **Nhánh:** `codex/chmany-8-quality-upgrade`

## Kết quả xác minh

- Ứng dụng hiện có là Next.js 14 App Router, TypeScript, Tailwind, Supabase client/schema và repository service layer. Nội dung trang học vẫn đến từ các mảng seed trong `src/lib/db/seed-data.ts`; các bản ghi học viên, SRS, bài thi và GameZone vẫn dùng Map trong `src/lib/db/repository.ts`.
- Production đang chạy deployment `dpl_JCVH5PLM1TfgHRKqbpLPCFxdxkqW` (READY, tạo 2026-11-08 UTC). Production auth readiness báo `available:false`; chưa có biến Supabase cho môi trường production. Mã local không đồng nghĩa mã deployed.
- Git checkpoint trước thay đổi: branch `checkpoint/chmany-before-8.0-2026-11-09`, tag `chmany-checkpoint-2026-11-09`, commit `943f32d`. Nhánh công việc có ba commit sửa lỗi và phần thay đổi gần nhất còn trong working tree; không có remote Git được cấu hình.
- Dự án Supabase staging ChMany tồn tại (`irdetobgivbrjjxpbejn`). Migrations 001–008 đã chạy theo lần audit staging trước; bảng nội dung/người học không có bản ghi. Vercel Preview có URL/key public được lưu mã hóa, nhưng Preview chưa deploy vì CLI token không hợp lệ và dashboard chưa đăng nhập. SMTP gửi email chưa được cấu hình.
- Trình duyệt local xác nhận deep link TOCFL, chuyển ngôn ngữ từ lộ trình, lọc bài HSK 1, và trang khóa học HSK 1 đúng ID hoạt động. Đây là xác minh seed local, không phải production/staging.

## Tình trạng theo luồng

| Khu vực | Trạng thái hiện tại |
|---|---|
| Tách ngôn ngữ/framework | Bản local sửa và test pass; production chưa có bản sửa. |
| Nội dung | Seed có học liệu mẫu; mức ưu tiên Đức A1–A2, HSK 1–2, TOCFL Band A vẫn LIMITED, chưa qua duyệt giáo dục. |
| Course loading | ID đúng tải; ID sai kết thúc bằng trạng thái not-found. Bản local đã kiểm tra bằng trình duyệt. |
| Auth và email | Production Auth tắt; staging chưa deploy và SMTP chưa sẵn sàng. |
| Tiến độ/SRS/thi/GameZone | Lưu trữ ứng dụng chưa bền vững; thao tác ghi được khóa hoặc báo unavailable. |
| Thương mại | Gói Pro, thanh toán và đánh giá viết/nói chưa khả dụng; bản local đã bỏ một số CTA và số liệu sai. |
| Phát hành | Chưa có staging smoke test; không được coi bản này là phát hành production. |

## Bằng chứng chi tiết

- [Latest production test](LATEST_PRODUCTION_TEST.md)
- [Database audit](DATABASE_AUDIT.md)
- [Content audit](CONTENT_AUDIT.md)
- [Critical bugs](CRITICAL_BUGS.md)
- [Release blockers](CHMANY_RELEASE_BLOCKERS.md)
