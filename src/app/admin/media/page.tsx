import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Image as ImageIcon, Upload } from "lucide-react";

export default function AdminMediaPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Kho học liệu</h1>
        <p className="mt-1 text-sm text-slate-600">Quản lý tệp âm thanh và hình ảnh dùng trong bài học.</p>
      </div>
      <Card className="border-amber-200">
        <CardHeader>
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <AlertCircle className="h-5 w-5" />
          </div>
          <CardTitle>Lưu trữ tệp chưa khả dụng</CardTitle>
          <CardDescription>
            Supabase Storage chưa được cấu hình. Danh sách tệp và nút tải lên mẫu đã được gỡ; hiện không có tệp nào được lưu hoặc xác minh.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2 text-sm text-slate-500">
          <ImageIcon className="h-4 w-4" />
          <Upload className="h-4 w-4" />
          Cần cấu hình bucket, chính sách RLS và xác minh tải lên trước khi mở tính năng này.
        </CardContent>
      </Card>
    </div>
  );
}
