"use client";

import { Clock3 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reasonMessage?: string;
  suggestedLevel?: string;
}

export function UpgradeModal({ open, onOpenChange, reasonMessage }: UpgradeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Gói trả phí chưa khả dụng</DialogTitle>
          <DialogDescription>
            {reasonMessage || "Thanh toán trực tuyến và kích hoạt thuê bao đang được hoàn thiện."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <Clock3 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <p>Chưa thể mua hoặc kích hoạt gói Pro/VIP. Không gửi tiền chuyển khoản cho dịch vụ này.</p>
        </div>
        <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full">
          Đóng
        </Button>
      </DialogContent>
    </Dialog>
  );
}
