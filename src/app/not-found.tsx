import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container max-w-2xl px-4 py-20 sm:py-28 text-center space-y-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-bold text-primary">
        <Compass className="h-3.5 w-3.5" />
        <span>Lỗi 404 · Không tìm thấy trang</span>
      </div>

      <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
        Trang bạn tìm không tồn tại trên {siteConfig.name}
      </h1>

      <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
        Đường dẫn có thể đã thay đổi hoặc nhập chưa chính xác. Bạn có thể quay về trang chủ hoặc
        khám phá trực tiếp các khóa học Tiếng Đức và Tiếng Trung hiện có.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link href="/">
          <Button className="gap-2 text-xs font-bold">
            <Home className="h-4 w-4" />
            <span>Về Trang chủ</span>
          </Button>
        </Link>
        <Link href="/courses">
          <Button variant="outline" className="gap-2 text-xs font-semibold">
            <BookOpen className="h-4 w-4" />
            <span>Xem danh mục khóa học</span>
          </Button>
        </Link>
        <Link href="/learn">
          <Button variant="ghost" className="gap-1.5 text-xs font-semibold">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Lộ trình học tập</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
