"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-[#F4F1EA] text-[#1F1D1A] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full rounded-3xl border border-[#E6E0D6] bg-[#FCFBF8] p-8 text-center shadow-sm space-y-4">
          <h1 className="text-xl font-extrabold text-[#1F1D1A]">Hệ thống gặp sự cố ngoài dự kiến</h1>
          <p className="text-sm text-[#6F6A61] leading-relaxed">
            Vui lòng bấm tải lại trang. Nếu lỗi tiếp diễn, hãy thử đăng nhập lại sau ít phút.
          </p>
          {error?.digest && (
            <p className="text-xs font-mono text-[#6F6A61]">Digest: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-xl bg-[#2F665D] px-5 py-2.5 text-sm font-bold text-[#FCFBF8] hover:opacity-95"
          >
            Tải lại ứng dụng
          </button>
        </div>
      </body>
    </html>
  );
}
