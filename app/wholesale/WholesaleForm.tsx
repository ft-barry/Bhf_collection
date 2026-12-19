"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import {
  submitWholesaleApplicationAction,
  type WholesaleActionState,
} from "./actions";

const initialState: WholesaleActionState = {
  status: "idle",
  message: "",
};

export default function WholesaleForm({
  defaultEmail,
  defaultPhone,
}: {
  defaultEmail: string;
  defaultPhone: string;
}) {
  const [state, formAction, isPending] = useActionState(
    submitWholesaleApplicationAction,
    initialState
  );

  return (
    <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
      <h2 className="font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-tight text-[#382418]">
        Wholesale partner application.
      </h2>

      <p className="mt-2.5 text-[14px] leading-relaxed text-[#6f584a]">
        Complete the details below. Once approved by our team, tiered wholesale
        KES prices unlock automatically across the BHF store when you sign in.
      </p>

      <form action={formAction} className="mt-7 space-y-5">
        <div>
          <label
            htmlFor="wholesale-business-name"
            className="mb-1.5 block text-[13px] font-medium text-[#382418]"
          >
            Business, salon, or MUA brand name
          </label>
          <input
            id="wholesale-business-name"
            name="business_name"
            type="text"
            required
            minLength={2}
            maxLength={200}
            defaultValue={state.values?.business_name ?? ""}
            placeholder="e.g. Studio Glow Nairobi"
            aria-invalid={Boolean(state.errors?.business_name)}
            aria-describedby={
              state.errors?.business_name
                ? "wholesale-business-name-error"
                : undefined
            }
            className="field-bhf"
          />
          {state.errors?.business_name && (
            <p
              id="wholesale-business-name-error"
              className="mt-2 text-[12px] text-[#8e2a2a]"
            >
              {state.errors.business_name}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="wholesale-email"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Business email
            </label>
            <input
              id="wholesale-email"
              name="business_email"
              type="email"
              autoCapitalize="none"
              autoCorrect="off"
              required
              maxLength={254}
              defaultValue={state.values?.business_email ?? defaultEmail}
              placeholder="orders@yoursalon.co.ke"
              aria-invalid={Boolean(state.errors?.business_email)}
              aria-describedby={
                state.errors?.business_email
                  ? "wholesale-email-error"
                  : undefined
              }
              className="field-bhf"
            />
            {state.errors?.business_email && (
              <p
                id="wholesale-email-error"
                className="mt-2 text-[12px] text-[#8e2a2a]"
              >
                {state.errors.business_email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="wholesale-phone"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Business phone (WhatsApp / M-Pesa)
            </label>
            <input
              id="wholesale-phone"
              name="business_phone"
              type="tel"
              inputMode="tel"
              required
              minLength={5}
              maxLength={30}
              defaultValue={state.values?.business_phone ?? defaultPhone}
              placeholder="e.g. 0712 345 678"
              aria-invalid={Boolean(state.errors?.business_phone)}
              aria-describedby={
                state.errors?.business_phone
                  ? "wholesale-phone-error"
                  : undefined
              }
              className="field-bhf"
            />
            {state.errors?.business_phone && (
              <p
                id="wholesale-phone-error"
                className="mt-2 text-[12px] text-[#8e2a2a]"
              >
                {state.errors.business_phone}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="wholesale-country"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Country
            </label>
            <select
              id="wholesale-country"
              name="country_code"
              defaultValue={state.values?.country_code ?? "KE"}
              className="field-bhf"
            >
              <option value="KE">Kenya (KE)</option>
              <option value="UG">Uganda (UG)</option>
              <option value="TZ">Tanzania (TZ)</option>
              <option value="RW">Rwanda (RW)</option>
              <option value="US">United States (US)</option>
              <option value="CA">Canada (CA)</option>
              <option value="GB">United Kingdom (GB)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="wholesale-monthly"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Est. monthly order (KES){" "}
              <span className="text-[#6f584a]">(optional)</span>
            </label>
            <input
              id="wholesale-monthly"
              name="estimated_monthly_order_value"
              type="number"
              inputMode="numeric"
              min={0}
              step="100"
              defaultValue={state.values?.estimated_monthly_order_value ?? ""}
              placeholder="e.g. 50000"
              aria-invalid={Boolean(state.errors?.estimated_monthly_order_value)}
              aria-describedby={
                state.errors?.estimated_monthly_order_value
                  ? "wholesale-monthly-error"
                  : undefined
              }
              className="field-bhf"
            />
            {state.errors?.estimated_monthly_order_value && (
              <p
                id="wholesale-monthly-error"
                className="mt-2 text-[12px] text-[#8e2a2a]"
              >
                {state.errors.estimated_monthly_order_value}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="wholesale-website"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Instagram or website{" "}
              <span className="text-[#6f584a]">(optional)</span>
            </label>
            <input
              id="wholesale-website"
              name="business_website"
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              maxLength={200}
              defaultValue={state.values?.business_website ?? ""}
              placeholder="@yoursalon or https://..."
              className="field-bhf"
            />
          </div>

          <div>
            <label
              htmlFor="wholesale-reg"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Business reg. / KRA PIN{" "}
              <span className="text-[#6f584a]">(optional)</span>
            </label>
            <input
              id="wholesale-reg"
              name="registration_number"
              type="text"
              autoCapitalize="characters"
              maxLength={100}
              defaultValue={state.values?.registration_number ?? ""}
              placeholder="Optional business identifier"
              className="field-bhf"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="wholesale-message"
            className="mb-1.5 block text-[13px] font-medium text-[#382418]"
          >
            Categories or brands you stock{" "}
            <span className="text-[#6f584a]">(optional)</span>
          </label>
          <textarea
            id="wholesale-message"
            name="message"
            rows={4}
            maxLength={2000}
            defaultValue={state.values?.message ?? ""}
            placeholder="Tell us about your salon, beauty shop, or MUA kit needs..."
            className="field-bhf resize-y"
          />
        </div>

        {state.message && (
          <div
            role={state.status === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`rounded-xl border px-4 py-3 text-[13px] ${
              state.status === "success"
                ? "border-[#24563e]/30 bg-[#24563e]/6 text-[#24563e]"
                : "border-[#8e2a2a]/30 bg-[#8e2a2a]/6 text-[#8e2a2a]"
            }`}
          >
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="btn-cta w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isPending ? "Submitting..." : "Submit Wholesale Application"}
          {!isPending && <ArrowRight size={15} />}
        </button>
      </form>
    </div>
  );
}
