"use client";

import { useActionState } from "react";
import {
  updateProfileAction,
  type ProfileActionState,
} from "@/app/auth/actions";

const initialState: ProfileActionState = {
  status: "idle",
  message: "",
};

export default function ProfileForm({
  email,
  initialFullName,
  initialPhone,
}: {
  email: string;
  initialFullName: string;
  initialPhone: string;
}) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div>
        <label
          htmlFor="profile-email"
          className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#6f584a]"
        >
          Email address
        </label>
        <input
          id="profile-email"
          type="email"
          value={email}
          disabled
          className="field-bhf"
        />
      </div>

      <div>
        <label
          htmlFor="profile-name"
          className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
        >
          Full name
        </label>
        <input
          id="profile-name"
          name="full_name"
          type="text"
          required
          minLength={2}
          maxLength={150}
          defaultValue={initialFullName}
          placeholder="Your full name"
          className="field-bhf"
        />
      </div>

      <div>
        <label
          htmlFor="profile-phone"
          className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-[#382418]"
        >
          Phone{" "}
          <span className="normal-case tracking-normal text-[#6f584a]">
            (M-Pesa / delivery)
          </span>
        </label>
        <input
          id="profile-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          maxLength={30}
          defaultValue={initialPhone}
          placeholder="e.g. 0712 345 678"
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
        className="btn-secondary w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isPending ? "Saving..." : "Save Details"}
      </button>
    </form>
  );
}
