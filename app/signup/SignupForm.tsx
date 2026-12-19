"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { signUpAction, type AuthActionState } from "@/app/auth/actions";

const initialState: AuthActionState = {
  status: "idle",
  message: "",
};

export default function SignupForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    initialState
  );

  const loginHref =
    nextPath && nextPath !== "/account"
      ? `/login?next=${encodeURIComponent(nextPath)}`
      : "/login";

  return (
    <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
      <form action={formAction} className="space-y-5">
        <input type="hidden" name="next" value={nextPath} />

        <div>
          <label
            htmlFor="signup-name"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
          >
            Full name
          </label>
          <input
            id="signup-name"
            name="full_name"
            type="text"
            required
            minLength={2}
            maxLength={150}
            autoComplete="name"
            defaultValue={state.values?.full_name ?? ""}
            placeholder="Your full name"
            className="field-bhf"
          />
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
          >
            Email address
          </label>
          <input
            id="signup-email"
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

        <div>
          <label
            htmlFor="signup-password"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
          >
            Password
          </label>
          <input
            id="signup-password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            className="field-bhf"
          />
        </div>

        {state.message && (
          <div
            role={state.status === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`rounded-xl border px-4 py-3 text-[13px] ${
              state.status === "success"
                ? "border-[#24563e]/25 bg-[#24563e]/6 text-[#24563e]"
                : "border-[#8e2a2a]/25 bg-[#8e2a2a]/5 text-[#8e2a2a]"
            }`}
          >
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="btn-cta w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Creating account..." : "Create Account"}
          {!isPending && <ArrowRight size={15} />}
        </button>
      </form>

      <div className="mt-6 border-t border-[#382418]/12 pt-5 text-[13px] text-[#6f584a]">
        Already have an account?{" "}
        <Link href={loginHref} className="link-underline ml-1">
          Sign in
        </Link>
      </div>
    </div>
  );
}
