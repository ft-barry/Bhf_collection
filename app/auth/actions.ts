"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  enforceRateLimit,
  getRequestClientIp,
} from "@/lib/security/rate-limit";
import { sanitizeInternalRedirect } from "@/lib/security/validation";

async function resolveAppUrl(): Promise<string> {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_APP_URL;

  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Fall back to request headers below
    }
  }

  const headerStore = await headers();
  const host = (
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host") ??
    ""
  )
    .split(",")[0]
    ?.trim();

  if (host) {
    const protoHeader = headerStore
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim();
    const isLocal =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("192.168.") ||
      host.startsWith("10.");
    const proto =
      protoHeader === "https" || protoHeader === "http"
        ? protoHeader
        : isLocal
          ? "http"
          : "https";
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

export type AuthActionState = {
  status: "idle" | "success" | "error";
  message: string;
  values?: {
    full_name?: string;
    email?: string;
  };
};

export type ProfileActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const nextPath = sanitizeInternalRedirect(formData.get("next"), "/account");

  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const password = typeof rawPassword === "string" ? rawPassword : "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      status: "error",
      message: "Please enter a valid email address.",
      values: { email },
    };
  }

  if (password.length < 6) {
    return {
      status: "error",
      message: "Please enter your password.",
      values: { email },
    };
  }

  const clientIp = await getRequestClientIp();
  const [ipLimit, accountLimit] = await Promise.all([
    enforceRateLimit({
      bucket: "auth:signin:ip",
      identifier: clientIp,
      limit: 15,
      windowMs: 15 * 60 * 1000,
    }),
    enforceRateLimit({
      bucket: "auth:signin:email",
      identifier: email,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    }),
  ]);

  if (!ipLimit.allowed || !accountLimit.allowed) {
    return {
      status: "error",
      message: "Too many sign-in attempts. Please wait a few minutes and try again.",
      values: { email },
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      status: "error",
      message: "Invalid email or password. Please try again.",
      values: { email },
    };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawName = formData.get("full_name");
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const nextPath = sanitizeInternalRedirect(formData.get("next"), "/account");

  const fullName = typeof rawName === "string" ? rawName.trim() : "";
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const password = typeof rawPassword === "string" ? rawPassword : "";

  if (fullName.length < 2 || fullName.length > 150) {
    return {
      status: "error",
      message: "Enter your full name (2 to 150 characters).",
      values: { full_name: fullName, email },
    };
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      status: "error",
      message: "Enter a valid email address.",
      values: { full_name: fullName, email },
    };
  }

  if (password.length < 8 || password.length > 128) {
    return {
      status: "error",
      message: "Choose a password with 8 to 128 characters.",
      values: { full_name: fullName, email },
    };
  }

  const clientIp = await getRequestClientIp();
  const ipLimit = await enforceRateLimit({
    bucket: "auth:signup:ip",
    identifier: clientIp,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });

  if (!ipLimit.allowed) {
    return {
      status: "error",
      message: "Too many sign-up attempts. Please wait a few minutes and try again.",
      values: { full_name: fullName, email },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    console.error("Sign-up error:", error.message);
    return {
      status: "error",
      message:
        "We couldn't complete sign-up right now. If you already have an account, please sign in.",
      values: { full_name: fullName, email },
    };
  }

  if (data.session) {
    revalidatePath("/", "layout");
    redirect(nextPath);
  }

  return {
    status: "success",
    message:
      "Account created. Please check your email inbox to confirm your address before signing in.",
  };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const rawName = formData.get("full_name");
  const rawPhone = formData.get("phone");

  const fullName = typeof rawName === "string" ? rawName.trim() : "";
  const phone = typeof rawPhone === "string" ? rawPhone.trim() : "";

  if (fullName.length < 2 || fullName.length > 150) {
    return {
      status: "error",
      message: "Full name must be between 2 and 150 characters.",
    };
  }

  if (phone.length > 0 && (phone.length < 5 || phone.length > 30)) {
    return {
      status: "error",
      message: "Phone number must be between 5 and 30 characters.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/account");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      phone: phone || null,
    })
    .eq("id", user.id);

  if (error) {
    return {
      status: "error",
      message: "We couldn't update your profile. Please try again.",
    };
  }

  revalidatePath("/account");
  revalidatePath("/checkout");

  return {
    status: "success",
    message: "Your profile details have been saved.",
  };
}

export async function requestPasswordResetAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawEmail = formData.get("email");
  const email =
    typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return {
      status: "error",
      message: "Please enter a valid email address.",
      values: { email },
    };
  }

  const clientIp = await getRequestClientIp();
  const [ipLimit, emailLimit] = await Promise.all([
    enforceRateLimit({
      bucket: "auth:reset:ip",
      identifier: clientIp,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    }),
    enforceRateLimit({
      bucket: "auth:reset:email",
      identifier: email,
      limit: 3,
      windowMs: 15 * 60 * 1000,
    }),
  ]);

  if (!ipLimit.allowed || !emailLimit.allowed) {
    return {
      status: "error",
      message:
        "Too many password reset requests. Please wait a few minutes and try again.",
      values: { email },
    };
  }

  try {
    const appUrl = await resolveAppUrl();
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${appUrl}/auth/callback?next=/update-password`,
    });

    if (error) {
      console.error("Password reset email error:", error.message);
    }
  } catch (err) {
    console.error("Password reset unexpected error:", err);
  }

  // Always return a generic non-enumerating confirmation message
  return {
    status: "success",
    message:
      "If an account exists for that email, we've sent a password reset link.",
  };
}

export async function updatePasswordAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const rawPassword = formData.get("password");
  const rawConfirm = formData.get("confirm_password");

  const password = typeof rawPassword === "string" ? rawPassword : "";
  const confirmPassword = typeof rawConfirm === "string" ? rawConfirm : "";

  if (password.length < 8 || password.length > 128) {
    return {
      status: "error",
      message: "Choose a password with 8 to 128 characters.",
    };
  }

  if (password !== confirmPassword) {
    return {
      status: "error",
      message: "Passwords do not match. Please re-enter both fields.",
    };
  }

  const clientIp = await getRequestClientIp();
  const ipLimit = await enforceRateLimit({
    bucket: "auth:update-password:ip",
    identifier: clientIp,
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });

  if (!ipLimit.allowed) {
    return {
      status: "error",
      message: "Too many attempts. Please wait a few minutes and try again.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      status: "error",
      message:
        "Your reset session has expired. Please request a fresh password reset link.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    console.error("Password update failed:", error.message);
    return {
      status: "error",
      message:
        "We couldn't update your password. Choose a different password or request a fresh reset link.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/account?passwordUpdated=1");
}
