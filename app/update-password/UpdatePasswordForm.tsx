"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  updatePasswordAction,
  type ProfileActionState,
} from "@/app/auth/actions";

const initialState: ProfileActionState = {
  status: "idle",
  message: "",
};

export default function UpdatePasswordForm({ email }: { email: string }) {
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    initialState
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (password.length < 8) {
      event.preventDefault();
      setClientError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      event.preventDefault();
      setClientError("Passwords do not match. Please re-enter both fields.");
      return;
    }
    setClientError(null);
  };

  const displayError =
    clientError ?? (state.status === "error" ? state.message : null);

  return (
    <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
      <p className="mb-5 rounded-xl bg-[#e8dfcc]/70 px-4 py-3 text-[13px] text-[#382418]">
        Updating password for{" "}
        <span className="break-all font-semibold">{email}</span>
      </p>

      <form action={formAction} onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="new-password"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
          >
            New password
          </label>
          <input
            id="new-password"
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (clientError) setClientError(null);
            }}
            placeholder="Minimum 8 characters"
            className="field-bhf"
          />
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="mb-2 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
          >
            Confirm new password
          </label>
          <input
            id="confirm-password"
            name="confirm_password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (clientError) setClientError(null);
            }}
            placeholder="Re-enter your new password"
            className="field-bhf"
          />
        </div>

        {displayError && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-[#8e2a2a]/25 bg-[#8e2a2a]/5 px-4 py-3 text-[13px] text-[#8e2a2a]"
          >
            {displayError}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="btn-cta w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Updating password..." : "Update Password"}
          {!isPending && <ArrowRight size={15} />}
        </button>
      </form>

      <div className="mt-6 border-t border-[#382418]/12 pt-5 text-[13px] text-[#6f584a]">
        Need a new link?{" "}
        <Link href="/forgot-password" className="link-underline ml-1">
          Request password reset
        </Link>
      </div>
    </div>
  );
}
