import { LicenseType, ReusePermission } from "@/types/research";

export interface LicenseAnalysisResult {
  licenseType: LicenseType;
  reusePermission: ReusePermission;
  isPermittedForReuse: boolean;
  attributionRequired: boolean;
  attributionText: string;
  restrictionsVi: string[];
}

export class LicenseManager {
  detectLicense(url: string, contentText?: string): LicenseAnalysisResult {
    const text = (contentText || "").toLowerCase();
    const urlLower = url.toLowerCase();

    // 0. Prohibited copying / strict rights check
    if (
      text.includes("reproduction prohibited") ||
      text.includes("unauthorized copying prohibited") ||
      text.includes("do not copy") ||
      text.includes("strictly prohibited")
    ) {
      return {
        licenseType: "all_rights_reserved",
        reusePermission: "prohibited",
        isPermittedForReuse: false,
        attributionRequired: true,
        attributionText: `Bản quyền được bảo hộ nghiêm ngặt. Nghiêm cấm sao chép hoặc phân phối lại. Nguồn: ${url}`,
        restrictionsVi: ["Nghiêm cấm sao chép hoặc phân phối lại dưới mọi hình thức."],
      };
    }

    // 1. Creative Commons detection
    if (text.includes("creativecommons.org/publicdomain/zero") || text.includes("cc0")) {
      return {
        licenseType: "cc0",
        reusePermission: "full_reproduce",
        isPermittedForReuse: true,
        attributionRequired: false,
        attributionText: "Tài sản công cộng (CC0 Public Domain).",
        restrictionsVi: ["Không giới hạn tái sử dụng."],
      };
    }

    if (text.includes("cc-by-sa") || text.includes("cc by-sa") || text.includes("sharealike")) {
      return {
        licenseType: "cc_by_sa",
        reusePermission: "attribution_required",
        isPermittedForReuse: true,
        attributionRequired: true,
        attributionText: `Ghi nhận tác giả và chia sẻ tương tự (CC BY-SA). Nguồn gốc từ: ${url}`,
        restrictionsVi: ["Phải ghi rõ tác giả gốc.", "Phát hành bản phái sinh cùng giấy phép tương đương."],
      };
    }

    if (text.includes("cc-by-nc") || text.includes("cc by-nc") || text.includes("noncommercial")) {
      return {
        licenseType: "cc_by_nc",
        reusePermission: "attribution_required",
        isPermittedForReuse: true,
        attributionRequired: true,
        attributionText: `Ghi nhận tác giả phi thương mại (CC BY-NC). Trích xuất từ: ${url}`,
        restrictionsVi: ["Chỉ sử dụng cho mục đích giáo dục phi thương mại.", "Phải ghi rõ nguồn trích dẫn."],
      };
    }

    if (text.includes("cc-by") || text.includes("cc by") || text.includes("creative commons attribution")) {
      return {
        licenseType: "cc_by",
        reusePermission: "attribution_required",
        isPermittedForReuse: true,
        attributionRequired: true,
        attributionText: `Tài liệu mở (CC BY). Tham chiếu từ: ${url}`,
        restrictionsVi: ["Bắt buộc ghi rõ tên tác giả và tổ chức sở hữu."],
      };
    }

    if (
      text.includes("all rights reserved") ||
      text.includes("alle rechte vorbehalten") ||
      text.includes("bản quyền thuộc về") ||
      text.includes("copyright")
    ) {
      return {
        licenseType: "all_rights_reserved",
        reusePermission: "synthesis_only",
        isPermittedForReuse: true,
        attributionRequired: true,
        attributionText: `Tham chiếu học thuật từ: ${url}. Mọi bài học và câu hỏi được biên soạn độc lập bởi ChMany.`,
        restrictionsVi: [
          "Không sao chép nguyên văn.",
          "Chỉ tổng hợp và diễn giải độc lập dựa trên chuẩn kiến thức công bố.",
        ],
      };
    }

    // 2. Official authorities default to All Rights Reserved / Link Only
    if (
      urlLower.includes("goethe.de") ||
      urlLower.includes("chinesetest.cn") ||
      urlLower.includes("tocfl.edu.tw") ||
      urlLower.includes("duden.de")
    ) {
      return {
        licenseType: "all_rights_reserved",
        reusePermission: "summary_only",
        isPermittedForReuse: true, // permitted for original derivative synthesis (not raw copying)
        attributionRequired: true,
        attributionText: `Khung kiến thức chuẩn hóa tham chiếu từ tổ chức khảo thí: ${url}. Bản quyền bài tập và diễn giải thuộc về ChMany.`,
        restrictionsVi: [
          "Nghiêm cấm sao chép nguyên văn giáo trình hoặc ngân hàng đề thi mật.",
          "Chỉ được phép tóm tắt và tự sáng tạo bài giảng độc quyền dựa trên chuẩn kiến thức công bố.",
          "Phải lưu trữ đường dẫn nguồn để đối chiếu tính xác thực.",
        ],
      };
    }

    // 3. Open educational websites
    if (urlLower.includes("dw.com") || urlLower.includes("vhs-lernportal.de") || urlLower.includes("coerll.utexas.edu")) {
      return {
        licenseType: "cc_by_nc_sa",
        reusePermission: "attribution_required",
        isPermittedForReuse: true,
        attributionRequired: true,
        attributionText: `Tài nguyên giáo dục mở (OER). Nguồn: ${url}`,
        restrictionsVi: ["Ghi nhận nguồn gốc tác giả.", "Sử dụng phục vụ học tập phi thương mại."],
      };
    }

    // 4. Default Unknown / Link Only
    return {
      licenseType: "unknown",
      reusePermission: "summary_only",
      isPermittedForReuse: false,
      attributionRequired: true,
      attributionText: `Nguồn tham chiếu độc lập: ${url}`,
      restrictionsVi: [
        "Chưa xác định rõ giấy phép bản quyền.",
        "Chỉ lưu trữ dưới dạng liên kết tham khảo hoặc tổng hợp khái niệm độc lập.",
      ],
    };
  }
}

export const licenseManager = new LicenseManager();
