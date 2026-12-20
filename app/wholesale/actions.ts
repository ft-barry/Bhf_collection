"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  enforceRateLimit,
  getRequestClientIp,
} from "@/lib/security/rate-limit";
import { sendWholesaleApplicationNotification } from "@/lib/email/resend";

export type WholesaleFormValues = {
  business_name: string;
  business_email: string;
  business_phone: string;
  country_code: string;
  business_website: string;
  registration_number: string;
  estimated_monthly_order_value: string;
  message: string;
};

export type WholesaleActionState = {
  status: "idle" | "success" | "error";
  message: string;
  values?: WholesaleFormValues;
  errors?: Partial<Record<keyof WholesaleFormValues, string>>;
};

const ALLOWED_COUNTRIES = ["KE", "UG", "TZ", "RW", "US", "CA", "GB"] as const;

export async function submitWholesaleApplicationAction(
  _prevState: WholesaleActionState,
  formData: FormData
): Promise<WholesaleActionState> {
  const getStr = (key: string) => {
    const val = formData.get(key);
    return typeof val === "string" ? val.trim() : "";
  };

  const values: WholesaleFormValues = {
    business_name: getStr("business_name"),
    business_email: getStr("business_email").toLowerCase(),
    business_phone: getStr("business_phone"),
    country_code: (getStr("country_code") || "KE").toUpperCase(),
    business_website: getStr("business_website"),
    registration_number: getStr("registration_number"),
    estimated_monthly_order_value: getStr("estimated_monthly_order_value"),
    message: getStr("message"),
  };

  const errors: NonNullable<WholesaleActionState["errors"]> = {};

  if (values.business_name.length < 2 || values.business_name.length > 200) {
    errors.business_name =
      "Enter a business, salon, or MUA name between 2 and 200 characters.";
  }

  if (
    values.business_email.length < 3 ||
    values.business_email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.business_email)
  ) {
    errors.business_email = "Enter a valid business email address.";
  }

  if (values.business_phone.length < 5 || values.business_phone.length > 30) {
    errors.business_phone =
      "Enter a valid phone number (5 to 30 characters).";
  }

  if (
    !ALLOWED_COUNTRIES.includes(
      values.country_code as (typeof ALLOWED_COUNTRIES)[number]
    )
  ) {
    errors.country_code = "Select a valid country.";
  }

  let parsedMonthlyValue: number | null = null;
  if (values.estimated_monthly_order_value.length > 0) {
    const cleaned = values.estimated_monthly_order_value.replace(/,/g, "");
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num < 0 || num > 100_000_000) {
      errors.estimated_monthly_order_value =
        "Enter a valid monthly order estimate in KES.";
    } else {
      parsedMonthlyValue = Math.round(num * 100) / 100;
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      values,
      errors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/wholesale");
  }

  const clientIp = await getRequestClientIp();
  const [ipLimit, userLimit] = await Promise.all([
    enforceRateLimit({
      bucket: "wholesale:ip",
      identifier: clientIp,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    }),
    enforceRateLimit({
      bucket: "wholesale:user",
      identifier: user.id,
      limit: 3,
      windowMs: 15 * 60 * 1000,
    }),
  ]);

  if (!ipLimit.allowed || !userLimit.allowed) {
    return {
      status: "error",
      message:
        "Too many application attempts. Please wait a few minutes and try again.",
      values,
    };
  }

  // Prevent duplicate pending or already-approved submissions gracefully.
  const { data: existing } = await supabase
    .from("wholesale_applications")
    .select("id, status")
    .eq("user_id", user.id)
    .in("status", ["pending", "approved"])
    .limit(1)
    .maybeSingle();

  if (existing?.status === "approved") {
    return {
      status: "success",
      message: "Your account is already an approved BHF Wholesale partner.",
    };
  }

  if (existing?.status === "pending") {
    return {
      status: "error",
      message:
        "You already have a wholesale application under review. Our team will update you soon.",
      values,
    };
  }

  const { error } = await supabase.from("wholesale_applications").insert({
    user_id: user.id,
    business_name: values.business_name,
    business_email: values.business_email,
    business_phone: values.business_phone,
    country_code: values.country_code,
    business_website: values.business_website || null,
    registration_number: values.registration_number || null,
    estimated_monthly_order_value: parsedMonthlyValue,
    estimated_monthly_order_currency_code:
      parsedMonthlyValue !== null ? "KES" : null,
    message: values.message || null,
    status: "pending",
  });

  if (error) {
    console.error("Wholesale application insert failed:", error.message);
    return {
      status: "error",
      message:
        "We couldn't submit your wholesale application. Please review your details and try again.",
      values,
    };
  }

  await sendWholesaleApplicationNotification({
    businessName: values.business_name,
    businessEmail: values.business_email,
    businessPhone: values.business_phone,
    countryCode: values.country_code,
    estimatedMonthlyKes: parsedMonthlyValue,
    message: values.message || null,
  });

  revalidatePath("/wholesale");
  revalidatePath("/account");

  return {
    status: "success",
    message:
      "Thank you! Your BHF Wholesale application has been received and is now under review.",
  };
}
