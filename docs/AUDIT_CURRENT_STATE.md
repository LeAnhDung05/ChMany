# Audit hiện trạng ChMany

**Ngày:** 2026-11-09 · **Production:** [chmany.vercel.app](https://chmany.vercel.app) · **Nhánh:** `codex/chmany-8-quality-upgrade`

## Kết quả xác minh

- Ứng dụng hiện có là Next.js 14 App Router, TypeScript, Tailwind, Supabase client/schema và repository service layer. Nội dung trang học vẫn đến từ các mảng seed trong `src/lib/db/seed-data.ts`; các bản ghi học viên, SRS, bài thi và GameZone vẫn dùng Map trong `src/lib/db/repository.ts`.
- Production đang chạy deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna` (READY); alias `chmany.vercel.app` đã trỏ tới bản này. Deployment trước `dpl_JCVH5PLM1TfgHRKqbpLPCFxdxkqW` vẫn READY để khôi phục thủ công. Production auth readiness báo `available:false`; không có biến môi trường Production.
- Git checkpoint trước thay đổi: branch `checkpoint/chmany-before-8.0-2026-11-09`, tag `chmany-checkpoint-2026-11-09`, commit `943f32d`. Nhánh công việc có ba commit sửa lỗi và phần thay đổi gần nhất còn trong working tree; không có remote Git được cấu hình.
- Dự án Supabase staging ChMany tồn tại (`irdetobgivbrjjxpbejn`). Migrations 001–008 và bảng nội dung/người học rỗng là kết quả lần audit trước, chưa được xác minh lại. Preview deployment Ready và readiness báo `available:true`, nhưng chưa xác nhận project identity, email, ghi DB hoặc RLS. SMTP chưa cấu hình.
- Trình duyệt production xác nhận homepage, deep link TOCFL, đề HSK 1, chi tiết khóa HSK 1 và thông tin bảng giá. Đây là xác minh render/route; không chứng minh ghi dữ liệu. Auth production vẫn không khả dụng.

## Tình trạng theo luồng

| Khu vực | Trạng thái hiện tại |
|---|---|
| Tách ngôn ngữ/framework | Deep link TOCFL được sửa và smoke-test trên production; chưa kiểm tra toàn bộ ma trận đổi ngôn ngữ. |
| Nội dung | Seed có học liệu mẫu; mức ưu tiên Đức A1–A2, HSK 1–2, TOCFL Band A vẫn LIMITED, chưa qua duyệt giáo dục. |
| Course loading | ID đúng tải; ID sai kết thúc bằng trạng thái not-found. Bản local đã kiểm tra bằng trình duyệt. |
| Auth và email | Production Auth tắt; Preview nhận cấu hình nhưng đăng ký, xác minh email và session chưa kiểm thử; SMTP chưa sẵn sàng. |
| Tiến độ/SRS/thi/GameZone | Lưu trữ ứng dụng chưa bền vững; thao tác ghi được khóa hoặc báo unavailable. |
| Thương mại | Gói Pro, thanh toán và đánh giá viết/nói chưa khả dụng; bản local đã bỏ một số CTA và số liệu sai. |
| Phát hành | Preview và production code đã deploy; smoke test giới hạn đã qua. Full student workflows, DB/RLS và payment vẫn chưa đạt; không coi nền tảng đã sẵn sàng. |

## Bằng chứng chi tiết

- [Latest production test](LATEST_PRODUCTION_TEST.md)
- [Database audit](DATABASE_AUDIT.md)
- [Content audit](CONTENT_AUDIT.md)
- [Critical bugs](CRITICAL_BUGS.md)
- [Release blockers](CHMANY_RELEASE_BLOCKERS.md)
