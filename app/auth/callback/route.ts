import { NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { sanitizeInternalRedirect } from "@/lib/security/validation";
import { resolveOriginFromHeaders } from "@/lib/security/app-url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_OTP_TYPES: ReadonlySet<EmailOtpType> = new Set([
  "recovery",
  "signup",
  "magiclink",
  "email",
  "email_change",
  "invite",
]);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const typeParam = searchParams.get("type");

  const defaultNext =
    typeParam === "recovery" ? "/update-password" : "/account";
  const nextCandidate =
    searchParams.get("next") ?? searchParams.get("redirect_to");
  const nextPath = sanitizeInternalRedirect(nextCandidate, defaultNext);

  const origin = resolveOriginFromHeaders(
    request.headers,
    request.nextUrl.origin
  );
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${nextPath}`);
    }
    console.error("Auth callback code exchange failed:", error.message);
  } else if (
    tokenHash &&
    typeParam &&
    ALLOWED_OTP_TYPES.has(typeParam as EmailOtpType)
  ) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: typeParam as EmailOtpType,
    });
    if (!error) {
      return NextResponse.redirect(`${origin}${nextPath}`);
    }
    console.error("Auth callback OTP verification failed:", error.message);
  }

  if (typeParam === "recovery" || nextPath.startsWith("/update-password")) {
    return NextResponse.redirect(
      `${origin}/forgot-password?error=expired_link`
    );
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
