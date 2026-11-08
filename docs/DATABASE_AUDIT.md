# Database audit

**Target:** Supabase staging project `chmany-staging` (`irdetobgivbrjjxpbejn`). Không ghi credential hoặc key vào tài liệu.

## Kết quả

| Hạng mục | Kết quả | Trạng thái |
|---|---|---|
| Migration history | Migrations 001–008 đã được áp dụng theo audit staging trước; migration auth provisioning là 008 | Passed trong staging audit trước |
| RLS | Chính sách đã được áp dụng và kiểm tra trong audit trước; lần này không chạy lại với tài khoản thực | Đã kiểm tra trước; cần re-run trong release QA |
| Nội dung chương trình | Bảng nội dung khóa học và lesson không có record trong audit trước | Trống; local UI dùng seed arrays |
| Dữ liệu người học | User progress, exam, SRS và GameZone tables không có record trong audit trước | Trống; không có tài khoản kiểm thử |
| Runtime repository | `src/lib/db/repository.ts` dùng seed data và Map cho tiến độ/attempt/result | Không kết nối durable Supabase repository |
| Supabase client | Schema/client hiện có; Preview có public URL và anon key trong Vercel | Chưa xác minh từ deployed Preview |
| Auth mail delivery | Email verification yêu cầu email provider; custom SMTP chưa cấu hình | Blocked |
| Production DB | Không có credential/connection và production auth readiness false | Not tested; không được suy ra bảng trống |

## Bằng chứng/giới hạn

- Staging schema tồn tại nhưng data tables trống; seed arrays trong source không phải DB rows.
- API công khai production là bằng chứng về readiness/runtime response, không phải bằng chứng record hoặc policy.
- Không đọc service-role secret, không thực hiện ghi DB, không thay đổi production.
- Vercel Preview deploy bị chặn bởi CLI token không hợp lệ; biến Preview mã hóa không chứng minh app đang chạy với chúng.

## Còn phải làm

1. Kết nối content/student repositories đến Supabase bằng server-side client và Zod-validated APIs.
2. Import nội dung đã duyệt có language/framework/version/level keys rõ ràng.
3. Tạo test users staging và kiểm tra self-access, cross-user deny, teacher scope, editor/admin scope.
4. Thử write/read after refresh and restart cho progress, SRS, attempts/results, games/XP/analytics.
5. Kiểm tra migration rollback và backup trước khi thay đổi schema có dữ liệu.
