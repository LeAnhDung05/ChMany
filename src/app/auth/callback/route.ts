import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, getSiteUrl } from "@/lib/supabase/config";
import { ensureStudentProfile } from "@/lib/auth/server-auth";
import { sanitizeRedirectDestination } from "@/lib/security/redirect";

const OtpTypeSchema = z.enum(["signup", "email", "recovery", "invite", "magiclink", "email_change"]);

function getCanonicalOrigin(request: NextRequest): string {
  const configured = getSiteUrl();
  try {
    if (process.env.NODE_ENV === "production") {
      return new URL(configured).origin;
    }
    return request.nextUrl.origin || new URL(configured).origin;
  } catch {
    return "http://localhost:3000";
  }
}

function loginRedirect(request: NextRequest, error: string) {
  const origin = getCanonicalOrigin(request);
  const url = new URL("/login", origin);
  url.searchParams.set("error", error);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return loginRedirect(request, "auth_unavailable");
  }

  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const rawType = request.nextUrl.searchParams.get("type");
  const nextParam = request.nextUrl.searchParams.get("next");
  const origin = getCanonicalOrigin(request);

  const supabase = createClient();

  // Flow A: PKCE Authorization Code Exchange (Standard Supabase SSR & Email Links)
  if (code) {
    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error || !data.user) {
        return loginRedirect(request, "verification_failed");
      }

      await ensureStudentProfile(supabase, data.user).catch(() => null);

      if (rawType === "recovery" || nextParam === "/reset-password") {
        return NextResponse.redirect(new URL("/reset-password", origin));
      }

      const destination = sanitizeRedirectDestination(nextParam, "/onboarding?verified=1", origin);
      return NextResponse.redirect(new URL(destination, origin));
    } catch {
      return loginRedirect(request, "verification_failed");
    }
  }

  // Flow B: OTP Token Hash (verifyOtp link format)
  if (tokenHash) {
    const typeParsed = OtpTypeSchema.safeParse(rawType);
    if (!typeParsed.success) {
      return loginRedirect(request, "verification_invalid");
    }

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: typeParsed.data,
      });

      if (error || !data.user) {
        return loginRedirect(request, "verification_failed");
      }

      await ensureStudentProfile(supabase, data.user).catch(() => null);

      if (typeParsed.data === "recovery") {
        return NextResponse.redirect(new URL("/reset-password", origin));
      }

      const destination = sanitizeRedirectDestination(nextParam, "/onboarding?verified=1", origin);
      return NextResponse.redirect(new URL(destination, origin));
    } catch {
      return loginRedirect(request, "verification_failed");
    }
  }

  return loginRedirect(request, "verification_invalid");
}
