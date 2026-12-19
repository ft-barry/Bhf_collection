import { NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { sanitizeInternalRedirect } from "@/lib/security/validation";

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

function resolveRedirectOrigin(request: NextRequest): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_APP_URL;

  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Fallback to request origin below
    }
  }

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  if (forwardedHost && (forwardedProto === "https" || forwardedProto === "http")) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  return request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const typeParam = searchParams.get("type");
  const nextPath = sanitizeInternalRedirect(
    searchParams.get("next"),
    "/account"
  );

  const origin = resolveRedirectOrigin(request);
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

  if (nextPath.startsWith("/update-password")) {
    return NextResponse.redirect(`${origin}/forgot-password?error=expired_link`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
