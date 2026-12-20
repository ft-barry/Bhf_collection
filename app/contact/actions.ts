"use server";

import { createClient } from "../../lib/supabase/server";
import {
  enforceRateLimit,
  getRequestClientIp,
} from "@/lib/security/rate-limit";
import { sendContactEnquiryNotification } from "@/lib/email/resend";

export type ContactFormValues = {
  name: string;
  email: string;
  subject: string;
  order_reference: string;
  message: string;
};

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
  resetKey?: number;
  values?: ContactFormValues;
  errors?: {
    name?: string;
    email?: string;
    subject?: string;
    order_reference?: string;
    message?: string;
  };
};

export async function submitContact(
  _previousState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const name = formData.get("name");
  const email = formData.get("email");
  const subject = formData.get("subject");
  const orderReference = formData.get("order_reference");
  const message = formData.get("message");

  const values: ContactFormValues = {
    name: typeof name === "string" ? name.trim() : "",
    email: typeof email === "string" ? email.trim().toLowerCase() : "",
    subject: typeof subject === "string" ? subject.trim() : "",
    order_reference:
      typeof orderReference === "string" ? orderReference.trim() : "",
    message: typeof message === "string" ? message.trim() : "",
  };

  const errors: NonNullable<ContactFormState["errors"]> = {};

  if (values.name.length < 2 || values.name.length > 100) {
    errors.name = "Enter a name between 2 and 100 characters.";
  }

  if (
    values.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
  ) {
    errors.email = "Enter a valid email address.";
  }

  if (values.subject.length > 120) {
    errors.subject = "The subject must be 120 characters or fewer.";
  }

  if (values.order_reference.length > 50) {
    errors.order_reference =
      "The order reference must be 50 characters or fewer.";
  }

  if (values.message.length < 10 || values.message.length > 5000) {
    errors.message =
      "Your message must contain between 10 and 5,000 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      values,
      errors,
    };
  }

  const clientIp = await getRequestClientIp();
  const ipLimit = await enforceRateLimit({
    bucket: "contact:ip",
    identifier: clientIp,
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });

  if (!ipLimit.allowed) {
    return {
      status: "error",
      message: "Too many enquiries sent recently. Please wait a few minutes.",
      values,
    };
  }

  try {
    const supabase = await createClient();

    const { error } = await supabase.from("contact_submissions").insert({
      name: values.name,
      email: values.email,
      subject: values.subject || null,
      order_reference: values.order_reference || null,
      message: values.message,
    });

    if (error) {
      console.error("Contact submission failed:", error.message);

      return {
        status: "error",
        message: "We couldn't send your enquiry. Please try again.",
        values,
      };
    }

    await sendContactEnquiryNotification({
      name: values.name,
      email: values.email,
      subject: values.subject || null,
      orderReference: values.order_reference || null,
      message: values.message,
    });

    return {
      status: "success",
      message: "Thank you! Your enquiry has been sent to BHF Collection.",
      resetKey: Date.now(),
    };
  } catch (error) {
    console.error("Contact submission error:", error);

    return {
      status: "error",
      message: "Something went wrong. Please try again later.",
      values,
    };
  }
}