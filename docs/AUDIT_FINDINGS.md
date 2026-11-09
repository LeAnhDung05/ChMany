# Audit findings

Ngày 2026-11-09: các phát hiện ban đầu được ghi trước khi deploy; sau đó candidate đã lên Preview và production. Bảng dưới cập nhật trạng thái hiện tại dựa trên smoke test production giới hạn. “Route passed” chỉ xác nhận render/hydration, không xác nhận DB hoặc workflow người học.

| Vấn đề | Bằng chứng | Route | Nguyên nhân gốc | Mức độ | Khuyến nghị / kịch bản kiểm thử | Trạng thái |
|---|---|---|---|---|---|---|
| Deep link TOCFL mở HSK | Trước deploy, live page sau hydration quay về HSK; sau deploy TOCFL giữ nguyên và hiển thị Band A/4 bài | `/learn/chinese?track=tocfl` | Client framework state defaults independently of query and overrides server/URL state during hydration | P1 | Open URL directly, wait through hydration, refresh, back/forward, switch HSK/TOCFL | Đã sửa; smoke-test production trực tiếp đã qua |
| Bộ lọc đề thi bỏ qua level/framework | Local HSK 1 query lọc đúng; post-deploy route cho tiêu đề HSK 1, start bị khóa vì thiếu persistence | `/exams?lang=zh&track=hsk_legacy&level=HSK 1` | Query filter/alias framework không áp chính xác | P1 | Thử HSK1, HSK2, TOCFL1, giá trị rỗng/không hợp lệ | HSK 1 route smoke-test production; toàn bộ filter matrix chưa test lại |
| Course loading/not-found | ID chính xác HSK1 trả title và 4 lesson trên production; ID giả đã có kết quả not-found ở local | `/courses/[courseId]` | ID seed phải khớp; UI cần terminal error state | P1 | Thử ID đúng, ID không tồn tại, unpublished và lỗi request | Course HSK 1 đã smoke-test production; lỗi/unpublished chỉ test local |
| Dữ liệu không lấy từ Supabase | Mã dùng seed arrays và Map repository; staging content/user tables trống | Học tập, SRS, thi, GameZone | Service layer hiện không truy vấn/lưu các bản ghi học tập vào DB | P0 | So sánh API, DB record, refresh và khởi động lại | Chưa sửa; production/staging bị chặn |
| Progress/thi/GameZone không thể lưu | API/controls trả unavailable hoặc 503; không tạo attempt/session | `/courses`, `/exams`, `/gamezone` | Repository bền vững chưa được kết nối | P0 | Tạo phiên, ghi, refresh/login lại, xác minh DB và RLS | Chưa sửa |
| Auth và email verification không hoạt động ở production | Production `/api/auth/status` là `available:false`; Preview readiness `available:true` nhưng chưa thử đăng ký/email | `/login`, `/register` | Production thiếu Supabase env; staging SMTP chưa cấu hình | P0 | Đăng ký → email → login → refresh → logout → protected route | Production vẫn bị khóa; workflow staging chưa kiểm thử |
| Phân tích có số liệu cứng | Bản local cũ hiển thị 85/90/78/80% và lỗi mẫu | `/analytics` | UI dùng nội dung hardcoded thay vì section scores | P1 | Empty state không có result; kết quả lấy từ section; pending review bị loại | Đã thay local, 3 unit tests pass; DB chưa xác minh |
| Pro/thi thử quảng bá sai | Pricing sau deploy nói Pro/thanh toán chưa khả dụng và tách trạng thái feature | `/pricing`, navbar, `/courses`, `/exams`, `/profile` | Copy/UI không phản ánh entitlement và readiness | P1 | So sánh mọi bề mặt; không tạo order; xem CTA disabled | Pricing production đã spot-check; toàn bộ CTA chưa rà soát lại; không tạo order |
| TOCFL/HSK 1 content còn hạn chế | Course Band A/HSK1 mỗi khóa 4 lesson; không có biên bản duyệt | Lộ trình/course | Seed demo không đủ cho một chương trình hoàn chỉnh | P1 | Rà soát từng mục tiêu, lời giải, audio và alignment | LIMITED; cần educator review |
| Protected dashboard render khi anonymous | Production dashboard vẫn render generic | `/dashboard` | Student route chưa chặn ở middleware/server | P1 | Truy cập trực tiếp không session và qua account khác | Đã xác nhận production; chưa sửa/kiểm tra staging |

## Phạm vi

Không ghi dữ liệu, tạo tài khoản hoặc thanh toán trong production. Smoke test production chỉ xác minh trang/route và readiness API; không chứng minh RLS hoặc dữ liệu DB. Xem [latest production test](LATEST_PRODUCTION_TEST.md), [security audit](SECURITY_AUDIT.md) và [release readiness](CHMANY_RELEASE_READINESS.md).
