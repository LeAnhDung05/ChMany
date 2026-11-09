import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, getSiteUrl } from "@/lib/supabase/config";
import { ensureStudentProfile } from "@/lib/auth/server-auth";

const OtpTypeSchema = z.enum(["signup", "email", "recovery", "invite", "magiclink", "email_change"]);

function loginRedirect(request: NextRequest, error: string) {
  const origin = request.nextUrl.origin || getSiteUrl();
  const url = new URL("/login", origin);
  url.searchParams.set("error", error);
  return NextResponse.redirect(url);
}

function sanitizeDestination(rawNext: string | null, defaultDestination: string): string {
  if (!rawNext) return defaultDestination;

  // Prevent open redirect: destination must be an internal relative path
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/")) return defaultDestination;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return defaultDestination;
  if (trimmed.includes(":") && trimmed.indexOf(":") < trimmed.indexOf("/")) return defaultDestination;

  return trimmed;
}

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return loginRedirect(request, "auth_unavailable");
  }

  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const rawType = request.nextUrl.searchParams.get("type");
  const nextParam = request.nextUrl.searchParams.get("next");
  const origin = request.nextUrl.origin || getSiteUrl();

  const supabase = createClient();

  // Flow A: PKCE Authorization Code Exchange (Standard Supabase SSR & Email Links)
  if (code) {
    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error || !data.user) {
        return loginRedirect(request, "verification_failed");
      }

      // Ensure profile and default student role exist
      await ensureStudentProfile(supabase, data.user).catch(() => null);

      // Determine redirect destination
      if (rawType === "recovery" || nextParam === "/reset-password") {
        return NextResponse.redirect(new URL("/reset-password", origin));
      }

      const destination = sanitizeDestination(nextParam, "/onboarding?verified=1");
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

      const destination = sanitizeDestination(nextParam, "/onboarding?verified=1");
      return NextResponse.redirect(new URL(destination, origin));
    } catch {
      return loginRedirect(request, "verification_failed");
    }
  }

  return loginRedirect(request, "verification_invalid");
}
