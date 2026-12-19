"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  requestPasswordResetAction,
  type AuthActionState,
} from "@/app/auth/actions";

const initialState: AuthActionState = {
  status: "idle",
  message: "",
};

export default function ForgotPasswordForm({
  expiredLink = false,
}: {
  expiredLink?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    requestPasswordResetAction,
    initialState
  );

  return (
    <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
      {expiredLink && state.status === "idle" && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-[#8e2a2a]/25 bg-[#8e2a2a]/5 px-4 py-3 text-[13px] text-[#8e2a2a]"
        >
          Your password reset link has expired or was already used. Enter your
          email below to request a fresh link.
        </div>
      )}

      {state.status === "success" ? (
        <div className="space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#24563e]/10 text-[#24563e]">
            <CheckCircle2 size={20} strokeWidth={1.7} />
          </div>
          <h2 className="font-serif text-[26px] leading-tight font-medium text-[#382418]">
            Check your inbox.
          </h2>
          <p
            role="status"
            aria-live="polite"
            className="text-[14px] leading-relaxed text-[#6f584a]"
          >
            {state.message}
          </p>
          <p className="text-[13px] leading-relaxed text-[#6f584a]">
            Didn&apos;t see it? Check your spam or promotions folder, then open
            the reset link on this device to set your new password.
          </p>
          <div className="pt-2">
            <Link href="/login" className="link-underline text-[13px]">
              Return to Sign In
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      ) : (
        <form action={formAction} className="space-y-5">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
            >
              Email address
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoCapitalize="none"
              autoCorrect="off"
              required
              autoComplete="email"
              defaultValue={state.values?.email ?? ""}
              placeholder="you@example.com"
              className="field-bhf"
            />
          </div>

          {state.message && state.status === "error" && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-xl border border-[#8e2a2a]/25 bg-[#8e2a2a]/5 px-4 py-3 text-[13px] text-[#8e2a2a]"
            >
              {state.message}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="btn-cta w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Sending reset link..." : "Send Reset Link"}
            {!isPending && <ArrowRight size={15} />}
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-[#382418]/12 pt-5 text-[13px] text-[#6f584a]">
        Remembered your password?{" "}
        <Link href="/login" className="link-underline ml-1">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
