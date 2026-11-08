export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key || url.includes("placeholder") || key.includes("placeholder")) return false;

  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === "https:" && parsedUrl.hostname.length > 0;
  } catch {
    return false;
  }
}

export const authUnavailableMessage =
  "Đăng nhập và đăng ký hiện chưa khả dụng vì dịch vụ xác thực chưa được cấu hình.";
