"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
  };

  return (
    <div className="container max-w-4xl px-4 py-16 sm:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Liên Hệ & Hỗ Trợ Học Viên
        </h1>
        <p className="mt-3 text-slate-600 text-sm max-w-xl mx-auto">
          Đội ngũ chuyên viên sư phạm tiếng Đức và tiếng Trung của {siteConfig.name} luôn sẵn sàng giải đáp mọi thắc mắc.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-bold text-slate-900 mb-4">Thông tin liên lạc</h3>
          <div className="space-y-4 text-xs text-slate-600">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Email hỗ trợ</p>
                <p>support@chmany.edu.vn</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Hotline tư vấn lộ trình</p>
                <p>(+84) 0988 123 456 (8:00 - 21:00 hàng ngày)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Trung tâm học thuật</p>
                <p>Tòa nhà Công Nghệ Giáo Dục, Quận 1, TP. Hồ Chí Minh & Cầu Giấy, Hà Nội</p>
              </div>
            </div>
          </div>
        </div>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Gửi lời nhắn cho chúng tôi</CardTitle>
            <CardDescription className="text-xs">
              Chúng tôi sẽ phản hồi trong vòng 24 giờ làm việc.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="rounded-xl bg-emerald-50 p-6 text-center text-emerald-800">
                <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto mb-2" />
                <h4 className="font-bold text-sm">Gửi tin nhắn thành công!</h4>
                <p className="text-xs text-emerald-700 mt-1">
                  Cảm ơn bạn đã liên hệ. Chuyên viên {siteConfig.name} sẽ gửi phản hồi đến email của bạn sớm nhất.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Họ và tên
                  </label>
                  <Input
                    placeholder="Nguyễn Văn A"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Địa chỉ Email
                  </label>
                  <Input
                    type="email"
                    placeholder="ban@example.com"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Nội dung cần hỗ trợ
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    placeholder="Tôi cần tư vấn lộ trình học tiếng Đức thi B1 du học nghề..."
                  />
                </div>
                <Button type="submit" className="w-full gap-2 text-xs font-semibold">
                  <Send className="h-3.5 w-3.5" />
                  <span>Gửi tin nhắn</span>
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

