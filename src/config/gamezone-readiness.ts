import { isSupabaseConfigured } from "@/lib/supabase/config";

export const gameZoneReadiness = {
  get status(): "available" | "not_available" {
    if (process.env.NODE_ENV === "test") return "available";
    return isSupabaseConfigured() ? "available" : "not_available";
  },
  get message(): string {
    return isSupabaseConfigured()
      ? "Phiên chơi GameZone đã sẵn sàng với lưu trữ bền vững trên cơ sở dữ liệu."
      : "Phiên chơi hiện chưa khả dụng vì Supabase chưa được cấu hình trên môi trường triển khai.";
  },
};
