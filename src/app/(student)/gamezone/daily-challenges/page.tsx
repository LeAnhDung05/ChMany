import Link from "next/link";
import { ArrowLeft, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DailyChallengesPage() {
  return (
    <main className="container max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/gamezone" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Quay lại GameZone
      </Link>
      <Card className="mt-6 border-amber-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Clock3 aria-hidden="true" className="h-5 w-5 text-amber-700" />
            Thử thách hàng ngày chưa khả dụng
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed text-slate-600">
          <p>
            Tiến độ nhiệm vụ và phần thưởng XP chưa được lưu trữ bền vững. Mục này sẽ
            được mở sau khi quá trình lưu phiên chơi và kiểm tra phần thưởng hoàn tất.
          </p>
          <Link href="/gamezone"><Button variant="outline">Xem trò chơi hiện có</Button></Link>
        </CardContent>
      </Card>
    </main>
  );
}
