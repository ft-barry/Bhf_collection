"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { submitContact, type ContactFormState } from "./actions";

const initialState: ContactFormState = {
  status: "idle",
  message: "",
};

export default function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    submitContact,
    initialState
  );

  return (
    <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
      <h2 className="font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-tight text-[#382418]">
        Send an enquiry.
      </h2>

      <p className="mt-2.5 text-[14px] leading-relaxed text-[#6f584a]">
        Ask about shade matching, product availability, existing orders or salon
        and reseller wholesale pricing.
      </p>

      <form
        key={state.resetKey ?? 0}
        action={formAction}
        className="mt-7 space-y-5"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Full name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              defaultValue={state.values?.name ?? ""}
              placeholder="Your full name"
              aria-invalid={Boolean(state.errors?.name)}
              aria-describedby={
                state.errors?.name ? "contact-name-error" : undefined
              }
              className="field-bhf"
            />
            {state.errors?.name && (
              <p
                id="contact-name-error"
                className="mt-2 text-[12px] text-[#8e2a2a]"
              >
                {state.errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Email address
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoCapitalize="none"
              autoCorrect="off"
              required
              maxLength={254}
              autoComplete="email"
              defaultValue={state.values?.email ?? ""}
              placeholder="you@example.com"
              aria-invalid={Boolean(state.errors?.email)}
              aria-describedby={
                state.errors?.email ? "contact-email-error" : undefined
              }
              className="field-bhf"
            />
            {state.errors?.email && (
              <p
                id="contact-email-error"
                className="mt-2 text-[12px] text-[#8e2a2a]"
              >
                {state.errors.email}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-subject"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Subject <span className="text-[#6f584a]">(optional)</span>
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              maxLength={120}
              defaultValue={state.values?.subject ?? ""}
              placeholder="Retail, shade advice or wholesale"
              aria-invalid={Boolean(state.errors?.subject)}
              aria-describedby={
                state.errors?.subject ? "contact-subject-error" : undefined
              }
              className="field-bhf"
            />
            {state.errors?.subject && (
              <p
                id="contact-subject-error"
                className="mt-2 text-[12px] text-[#8e2a2a]"
              >
                {state.errors.subject}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-order-reference"
              className="mb-1.5 block text-[13px] font-medium text-[#382418]"
            >
              Order reference <span className="text-[#6f584a]">(optional)</span>
            </label>
            <input
              id="contact-order-reference"
              name="order_reference"
              type="text"
              autoCapitalize="characters"
              autoCorrect="off"
              maxLength={50}
              defaultValue={state.values?.order_reference ?? ""}
              placeholder="e.g. BHF-100001"
              aria-invalid={Boolean(state.errors?.order_reference)}
              aria-describedby={
                state.errors?.order_reference
                  ? "contact-order-reference-error"
                  : undefined
              }
              className="field-bhf"
            />
            {state.errors?.order_reference && (
              <p
                id="contact-order-reference-error"
                className="mt-2 text-[12px] text-[#8e2a2a]"
              >
                {state.errors.order_reference}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-[13px] font-medium text-[#382418]"
          >
            Your message
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={5}
            defaultValue={state.values?.message ?? ""}
            placeholder="Tell us how we can help..."
            aria-invalid={Boolean(state.errors?.message)}
            aria-describedby={
              state.errors?.message ? "contact-message-error" : undefined
            }
            className="field-bhf resize-y"
          />
          {state.errors?.message && (
            <p
              id="contact-message-error"
              className="mt-2 text-[12px] text-[#8e2a2a]"
            >
              {state.errors.message}
            </p>
          )}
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
          {isPending ? "Sending..." : "Send Enquiry"}
          {!isPending && <ArrowRight size={15} />}
        </button>

        <p className="text-[12px] leading-relaxed text-[#6f584a]">
          Your details are used solely to respond to your BHF Collection
          enquiry.
        </p>
      </form>
    </div>
  );
}
