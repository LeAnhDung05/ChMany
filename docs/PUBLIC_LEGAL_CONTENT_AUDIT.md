# PUBLIC LEGAL & REGULATORY CONTENT AUDIT REPORT
## RÀ SOÁT TÍNH TRUNG THỰC & ĐỒNG BỘ PHÁP LÝ (PRIORITY P0)

**Dự án:** ChMany / LinguaLab (`https://chmany.vercel.app`)  
**Tài liệu rà soát:** Chính sách bảo mật (`/privacy`), Điều khoản sử dụng (`/terms`), Liên hệ & Trợ giúp (`/contact`), Bảng giá (`/pricing`).

---

## 1. BỐI CẢNH VÀ NGUYÊN TẮC RÀ SOÁT

Trong các phiên bản tiền thân của dự án, đã xuất hiện sự thiếu đồng bộ nghiêm trọng giữa các văn bản pháp lý công khai:
- **Trang Privacy:** Từng mô tả ChMany thu thập và xử lý hàng loạt dữ liệu nhạy cảm bao gồm: hồ sơ học tập toàn diện, bài tập viết, bản ghi âm giọng nói, thông tin giao dịch tài chính; đồng thời cam kết hệ thống sử dụng cơ chế Supabase Row Level Security (RLS) để mã hóa và bảo vệ dữ liệu.
- **Trang Terms:** Từng công bố các thông tin giả định chưa được kiểm chứng:
  - Đơn vị chủ quản: *"ChMany EdTech Vietnam"*
  - Email hỗ trợ: `hotro@chmany.edu.vn`
  - Hotline kỹ thuật: `(+84) 039 888 9999`
  - Thanh toán: Quét mã VietQR Napas tự động đối soát và kích hoạt gói Pro trong vòng 10–30 giây.
  - Chính sách hoàn tiền: Cam kết hoàn 100% trong 07 ngày nếu sự cố kéo dài quá 48 giờ.
- **Trang Contact:** Lại công bố thực tế ngược lại: *"Chưa có email, số điện thoại hoặc địa chỉ của đơn vị vận hành được xác nhận trong cấu hình... Kênh nhận yêu cầu hỗ trợ: chưa khả dụng."*

**Nguyên tắc xử lý bắt buộc:**
1. **Tuyệt đối không sử dụng thông tin giả định:** Không tự bịa đặt tên pháp nhân, mã số thuế, địa chỉ trụ sở, hotline hay email khi chưa có giấy tờ pháp lý chính thức.
2. **Không cam kết cơ chế chưa hoạt động:** Loại bỏ hoàn toàn tuyên bố về thanh toán VietQR tự động, chính sách hoàn tiền, hay lưu trữ bản ghi âm giọng nói trên máy chủ.
3. **Phân định rạch ròi Đã triển khai vs Chưa triển khai:** Giữ nội dung pháp lý trung thực, minh bạch và có thể kiểm chứng.
4. **Thiết lập danh mục bàn giao cho Chủ dự án:** Đưa các thông tin cần xác nhận thành một danh mục riêng biệt.

---

## 2. BẢNG ĐỐI CHIẾU & KẾT QUẢ KHẮC PHỤC TỪNG TUYÊN BỐ PHÁP LÝ

| Hạng mục rà soát | Nội dung cũ (Chưa kiểm chứng) | Hiện trạng kỹ thuật thực tế | Hành động khắc phục trong workspace |
| :--- | :--- | :--- | :--- |
| **Đơn vị chủ quản** | "ChMany EdTech Vietnam" | Chưa thành lập pháp nhân doanh nghiệp hoặc chưa đăng ký tên thương mại chính thức. | **ĐÃ XÓA BỎ.** Thay bằng tuyên bố rõ ràng: Danh tính đơn vị vận hành và địa chỉ pháp lý đang chờ chủ dự án xác nhận chính thức. |
| **Email hỗ trợ học viên** | `hotro@chmany.edu.vn` | Tên miền `.edu.vn` chưa được cấp phép cho ChMany; hộp thư chưa được định tuyến và không nhận được email. | **ĐÃ XÓA BỎ.** Khẳng định minh bạch trên `/contact` và `/terms`: Kênh tiếp nhận hỗ trợ chính thức chưa được cấu hình. |
| **Hotline hỗ trợ** | `(+84) 039 888 9999` | Số điện thoại giả lập, không có tổng đài viên hay bộ phận CSKH trực tuyến. | **ĐÃ XÓA BỎ HOÀN TOÀN.** Không hiển thị số điện thoại chưa được xác minh. |
| **Cơ chế thanh toán** | Quét mã VietQR Napas, tự động kích hoạt tài khoản Pro trong 10–30 giây qua Webhook ngân hàng. | Endpoint thanh toán `api/payment` chỉ là mô phỏng (mock/simulation); chưa tích hợp cổng thanh toán trung gian hay tài khoản định danh ngân hàng thật. | **ĐÃ XÓA BỎ.** Trang `/pricing` và `/terms` khẳng định dứt khoát: Nền tảng chưa mở bán bất kỳ gói dịch vụ có thu phí nào. Cảnh báo người học không chuyển tiền theo bất kỳ thông tin tài khoản nào bên ngoài. |
| **Chính sách hoàn tiền (Refund)** | Hoàn tiền 100% trong 07 ngày nếu nền tảng gặp sự cố kỹ thuật quá 48 giờ. | Chưa có quy trình kế toán, luồng đối soát ngược (chargeback/refund) hay tài khoản thanh toán merchant. | **ĐÃ LOẠI BỎ.** Quy định điều khoản hoàn tiền chỉ được công bố sau khi đã ký hợp đồng với cổng thanh toán và công bố quy chế thương mại điện tử chính thức. |
| **Xử lý dữ liệu giọng nói (Voice Data)** | Thu thập, lưu trữ lịch sử bản ghi âm giọng nói của người học trên máy chủ có bảo mật RLS. | Micro chỉ thu âm và phát lại cục bộ trên trình duyệt (`MediaRecorder` qua RAM trình duyệt); file âm thanh mất ngay khi đóng tab và **không gửi lên máy chủ**. | **ĐÃ SỬA ĐỔI TRÊN `/privacy`:** Nêu rõ file ghi âm chỉ xử lý tạm thời tại thiết bị người học để nghe lại, tuyệt đối không tải lên máy chủ và không lưu trữ lịch sử âm thanh. |
| **Bảo vệ dữ liệu & RLS** | Cam kết cơ sở dữ liệu Supabase Production đã kích hoạt toàn diện mã hóa và Row Level Security (RLS). | Trạng thái chẩn đoán `api/auth/status` trên production cho thấy `migration_status: "permissions_pending"`; quyền bảng chưa được cấp hoàn chỉnh trên DB Production. | **ĐÃ MINH BẠCH HÓA:** Nêu rõ các quy trình bảo mật cơ sở dữ liệu đang trong giai đoạn cấu hình hoàn thiện; tạm dừng tự đăng ký để bảo vệ quyền riêng tư người học. |

---

## 3. DANH MỤC CẦN CHỦ DỰ ÁN XÁC NHẬN CHÍNH THỨC (OWNER ACTION CHECKLIST)

Để ChMany có thể tiến hành thương mại hóa, mở đăng ký chính thức và thu phí người học theo đúng quy định của pháp luật Việt Nam, Chủ dự án cần cung cấp và xác nhận đầy đủ 10 hạng mục pháp lý sau:

- [ ] **1. Thông tin Pháp nhân:** Tên đầy đủ của doanh nghiệp / tổ chức vận hành nền tảng (theo Giấy chứng nhận đăng ký doanh nghiệp).
- [ ] **2. Mã số doanh nghiệp / Mã số thuế (MST):** Do Sở Kế hoạch & Đầu tư cấp.
- [ ] **3. Địa chỉ trụ sở chính:** Địa chỉ pháp lý ghi trên đăng ký kinh doanh và văn phòng giao dịch phục vụ tiếp nhận công văn/yêu cầu.
- [ ] **4. Người đại diện theo pháp luật:** Họ tên, chức danh và thông tin liên hệ của người chịu trách nhiệm pháp lý cao nhất.
- [ ] **5. Kênh hỗ trợ chính thức:**
  - Hộp thư điện tử chính thức (Domain email, ví dụ: `support@chmany.com` hoặc tên miền đã đăng ký).
  - Số điện thoại Hotline chăm sóc khách hàng và tiếp nhận xử lý khiếu nại.
- [ ] **6. Tài khoản ngân hàng thương mại:** Tài khoản đứng tên doanh nghiệp/pháp nhân tại ngân hàng thương mại Việt Nam để nhận thanh toán hợp lệ.
- [ ] **7. Cổng thanh toán trực tuyến:** Ký kết hợp đồng cung cấp dịch vụ trung gian thanh toán (ví dụ: VNPAY, MoMo, Napas, ZaloPay, PayOS hoặc Stripe) để nhận Webhook thanh toán tự động an toàn.
- [ ] **8. Đăng ký Website Thương mại Điện tử:** Nộp hồ sơ thông báo website cung cấp dịch vụ thương mại điện tử với Bộ Công Thương tại cổng thông tin `online.gov.vn`.
- [ ] **9. Hồ sơ tuân thủ Bảo vệ Dữ liệu Cá nhân:**
  - Xây dựng bản Quy chế Bảo vệ Dữ liệu Cá nhân theo đúng quy định của **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15** và **Nghị định 356/2025/NĐ-CP** (chính thức có hiệu lực từ ngày 01/01/2026).
  - Thiết lập đầu mối tiếp nhận và quy trình xử lý yêu cầu quyền của chủ thể dữ liệu (truy cập, chỉnh sửa, xóa bỏ, rút lại sự đồng ý).
- [ ] **10. Tuyên bố Sở hữu Trí tuệ:** Rà soát và đăng ký nhãn hiệu ChMany/LinguaLab tại Cục Sở hữu Trí tuệ; ban hành chính sách bảo vệ tác quyền đối với giáo trình Wave 1 và Wave 1B.

---

## 4. KẾT LUẬN

Hiện tại, toàn bộ các trang pháp lý trên website (`/privacy`, `/terms`, `/contact`, `/pricing`) đã được đồng bộ hóa hoàn toàn. Hệ thống đã loại bỏ 100% thông tin giả mạo, tuyên bố rõ ràng trạng thái thử nghiệm và bảo vệ người dùng trước mọi rủi ro thanh toán hay hiểu lầm về dịch vụ.

