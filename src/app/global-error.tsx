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
      <body className="min-h-screen bg-[#F7F8FC] text-[#172033] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
          <h1 className="text-xl font-black text-slate-900">Hệ thống gặp sự cố ngoài dự kiến</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Vui lòng bấm tải lại trang. Nếu lỗi tiếp diễn, hãy thử đăng nhập lại sau ít phút.
          </p>
          {error?.digest && (
            <p className="text-xs font-mono text-slate-400">Digest: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-lg bg-[#3446C8] px-5 py-2.5 text-sm font-bold text-white hover:opacity-95"
          >
            Tải lại ứng dụng
          </button>
        </div>
      </body>
    </html>
  );
}
