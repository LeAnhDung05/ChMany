import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const OtpTypeSchema = z.enum(["signup", "email", "recovery", "invite", "magiclink", "email_change"]);

function loginRedirect(request: NextRequest, error: string) {
  const url = new URL("/login", request.nextUrl.origin);
  url.searchParams.set("error", error);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return loginRedirect(request, "auth_unavailable");

  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = OtpTypeSchema.safeParse(request.nextUrl.searchParams.get("type"));
  if (!tokenHash || !type.success) return loginRedirect(request, "verification_invalid");

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type.data,
    });
    if (error || !data.user?.email_confirmed_at) return loginRedirect(request, "verification_failed");

    const destination = type.data === "recovery" ? "/reset-password" : "/onboarding?verified=1";
    return NextResponse.redirect(new URL(destination, request.nextUrl.origin));
  } catch {
    return loginRedirect(request, "verification_failed");
  }
}
