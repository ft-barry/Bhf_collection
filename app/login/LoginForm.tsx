"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { signInAction, type AuthActionState } from "@/app/auth/actions";

const initialState: AuthActionState = {
  status: "idle",
  message: "",
};

export default function LoginForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialState
  );

  const signupHref =
    nextPath && nextPath !== "/account"
      ? `/signup?next=${encodeURIComponent(nextPath)}`
      : "/signup";

  return (
    <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
      <form action={formAction} className="space-y-5">
        <input type="hidden" name="next" value={nextPath} />

        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
          >
            Email address
          </label>
          <input
            id="login-email"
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
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="login-password"
              className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-[12px] font-medium text-[#6f584a] underline underline-offset-4 transition-colors hover:text-[#382418]"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="current-password"
            placeholder="Enter your password"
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
          {isPending ? "Signing in..." : "Sign In"}
          {!isPending && <ArrowRight size={15} />}
        </button>
      </form>

      <div className="mt-6 border-t border-[#382418]/12 pt-5 text-[13px] text-[#6f584a]">
        New to BHF Collection?{" "}
        <Link href={signupHref} className="link-underline ml-1">
          Create an account
        </Link>
      </div>
    </div>
  );
}
