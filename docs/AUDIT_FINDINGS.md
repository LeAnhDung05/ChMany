# Audit findings

Mỗi trạng thái được tách theo môi trường. “Đã sửa local” không có nghĩa production đã sửa.

| Vấn đề | Bằng chứng | Route | Nguyên nhân gốc | Mức độ | Khuyến nghị / kịch bản kiểm thử | Trạng thái |
|---|---|---|---|---|---|---|
| Deep link TOCFL mở HSK | Live page briefly renders TOCFL then hydration reverts to HSK 3.0 while URL remains TOCFL; local candidate selects TOCFL | `/learn/chinese?track=tocfl` | Client framework state defaults independently of query and overrides server/URL state during hydration | P1 | Open URL directly, wait through hydration, refresh, back/forward, switch HSK/TOCFL | Fixed and checked locally; production still fails |
| Bộ lọc đề thi bỏ qua level/framework | Production query HSK 1 không lọc đúng; local query HSK 1 chỉ hiển thị một card khớp | `/exams?lang=zh&track=hsk_legacy&level=HSK 1` | Query filter/alias framework không áp chính xác | P1 | Thử HSK1, HSK2, TOCFL1, giá trị rỗng/không hợp lệ | Sửa và kiểm tra local; production chưa cập nhật |
| Course loading/not-found | ID chính xác HSK1 trả về title và 4 lesson; ID giả cho trang not-found | `/courses/[courseId]` | ID seed phải khớp; UI cần terminal error state | P1 | Thử ID đúng, ID không tồn tại, unpublished và lỗi request | Local ID đúng/not-found đã kiểm tra; staging chưa deploy |
| Dữ liệu không lấy từ Supabase | Mã dùng seed arrays và Map repository; staging content/user tables trống | Học tập, SRS, thi, GameZone | Service layer hiện không truy vấn/lưu các bản ghi học tập vào DB | P0 | So sánh API, DB record, refresh và khởi động lại | Chưa sửa; production/staging bị chặn |
| Progress/thi/GameZone không thể lưu | API/controls trả unavailable hoặc 503; không tạo attempt/session | `/courses`, `/exams`, `/gamezone` | Repository bền vững chưa được kết nối | P0 | Tạo phiên, ghi, refresh/login lại, xác minh DB và RLS | Chưa sửa |
| Auth và email verification không hoạt động ở production | `/api/auth/status` là `available:false`; form production bị disable | `/login`, `/register` | Production thiếu Supabase env; staging SMTP chưa cấu hình | P0 | Đăng ký → email → login → refresh → logout → protected route | Chưa kiểm thử; deployment/SMTP chặn |
| Phân tích có số liệu cứng | Bản local cũ hiển thị 85/90/78/80% và lỗi mẫu | `/analytics` | UI dùng nội dung hardcoded thay vì section scores | P1 | Empty state không có result; kết quả lấy từ section; pending review bị loại | Đã thay local, 3 unit tests pass; DB chưa xác minh |
| Pro/thi thử quảng bá sai | Pricing từng gom đề thi cùng bài tập; nhiều nút ghi mở khóa Pro khi chưa bán | `/pricing`, navbar, `/courses`, `/exams`, `/profile` | Copy/UI không phản ánh entitlement và readiness | P1 | So sánh mọi bề mặt; không tạo order; xem CTA disabled | Bản local đã cập nhật một phần và kiểm tra trang pricing; production chưa cập nhật |
| TOCFL/HSK 1 content còn hạn chế | Course Band A/HSK1 mỗi khóa 4 lesson; không có biên bản duyệt | Lộ trình/course | Seed demo không đủ cho một chương trình hoàn chỉnh | P1 | Rà soát từng mục tiêu, lời giải, audio và alignment | LIMITED; cần educator review |
| Protected dashboard render khi anonymous | Production dashboard vẫn render generic | `/dashboard` | Student route chưa chặn ở middleware/server | P1 | Truy cập trực tiếp không session và qua account khác | Đã xác nhận production; chưa sửa/kiểm tra staging |

## Phạm vi

Không có mutation production. Các bài thử đọc production và thao tác local không chứng minh RLS hoặc dữ liệu DB. Xem [security audit](SECURITY_AUDIT.md) và [release readiness](CHMANY_RELEASE_READINESS.md).
