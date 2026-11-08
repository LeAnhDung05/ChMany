import Link from "next/link";
import { ArrowLeft, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LeaderboardPage() {
  return (
    <main className="container max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/gamezone" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Quay lại GameZone
      </Link>
      <Card className="mt-6 border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Clock3 aria-hidden="true" className="h-5 w-5 text-slate-500" />
            Bảng xếp hạng chưa khả dụng
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed text-slate-600">
          <p>
            Dữ liệu XP và lịch sử trò chơi chưa có kho lưu trữ bền vững, vì vậy hiện
            chưa thể tính hoặc hiển thị thứ hạng chính xác.
          </p>
          <Link href="/gamezone"><Button variant="outline">Xem trò chơi hiện có</Button></Link>
        </CardContent>
      </Card>
    </main>
  );
}
