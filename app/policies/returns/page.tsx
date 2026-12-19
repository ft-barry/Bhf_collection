import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { SITE_CONTACT } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `7-Day Returns & Refunds Policy | ${SITE_CONTACT.businessName}`,
  description:
    "Review BHF Collection's 7-day unopened return window, hygiene exclusions for cosmetics and lace wigs, 48-hour damaged item reporting, and KES refund processing.",
};

const policyNav = [
  { label: "Returns & Refunds", href: "/policies/returns", active: true },
  { label: "Terms of Service", href: "/policies/terms", active: false },
  { label: "Privacy & Cookies", href: "/policies/privacy", active: false },
  { label: "FAQ", href: "/faq", active: false },
];

export default function ReturnsPolicyPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main>
        {/* Editorial Header */}
        <section className="container-bhf pt-8 pb-4 sm:pt-12">
          <div className="border-b border-[#382418]/14 pb-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
              Store Policies · {SITE_CONTACT.businessName}
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
              {SITE_CONTACT.returnWindowDays}-Day Returns &amp;{" "}
              <span className="italic">Refunds Policy.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#6f584a]">
              Clear, fair guidelines for returning unopened beauty essentials or
              resolving damaged and incorrect deliveries across{" "}
              {SITE_CONTACT.country}.
            </p>

            {/* Policy Switcher */}
            <nav
              aria-label="Policy navigation"
              className="mt-6 flex flex-wrap gap-2"
            >
              {policyNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={
                    item.active
                      ? "inline-flex min-h-9 items-center rounded-full bg-[#382418] px-4 py-1.5 text-[12px] font-medium text-[#f2ebda]"
                      : "inline-flex min-h-9 items-center rounded-full border border-[#382418]/18 bg-[#faf6ee] px-4 py-1.5 text-[12px] font-medium text-[#382418] transition-colors hover:bg-[#e8dfcc]"
                  }
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </section>

        {/* Key Highlights Strip */}
        <section className="container-bhf pt-6 pb-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5">
              <div className="flex items-center gap-2 text-[#382418]">
                <CheckCircle2 size={16} strokeWidth={1.7} />
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Return Window
                </p>
              </div>
              <p className="mt-2 font-serif text-[22px] font-medium text-[#382418]">
                {SITE_CONTACT.returnWindowDays} Days Unopened
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6f584a]">
                Unused, factory-sealed products in original packaging.
              </p>
            </div>

            <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5">
              <div className="flex items-center gap-2 text-[#382418]">
                <Camera size={16} strokeWidth={1.7} />
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Damaged or Wrong Item
                </p>
              </div>
              <p className="mt-2 font-serif text-[22px] font-medium text-[#382418]">
                Report Within 48 Hours
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6f584a]">
                Share clear photo proof for prompt replacement or KES refund.
              </p>
            </div>

            <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5">
              <div className="flex items-center gap-2 text-[#382418]">
                <ShieldCheck size={16} strokeWidth={1.7} />
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Refund Method
                </p>
              </div>
              <p className="mt-2 font-serif text-[22px] font-medium text-[#382418]">
                M-Pesa or Original Card
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6f584a]">
                Issued in KES promptly after returned item inspection.
              </p>
            </div>
          </div>
        </section>

        {/* Main Policy Body */}
        <section className="container-bhf py-8 pb-16 sm:py-10 sm:pb-24">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-6 lg:col-span-8">
              {/* Section 1 */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  01 · Eligibility
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  {SITE_CONTACT.returnWindowDays}-Day Return &amp; Exchange
                  Window
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f584a]">
                  You may request a return or exchange within{" "}
                  <strong className="font-semibold text-[#382418]">
                    {SITE_CONTACT.returnWindowDays} calendar days
                  </strong>{" "}
                  of delivery, provided the item meets all of the following
                  conditions:
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      The product is completely{" "}
                      <strong>unopened, unused, and factory-sealed</strong> with
                      all original safety seals, boxes, labels, and sleeves
                      intact.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Original packaging is clean and undamaged in resalable
                      condition.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      You provide your{" "}
                      <strong>{SITE_CONTACT.businessName} order number</strong>{" "}
                      or proof of purchase when submitting the request.
                    </span>
                  </li>
                </ul>
              </article>

              {/* Section 2 — Hygiene Exclusion Callout */}
              <article className="rounded-2xl border border-[#382418]/20 bg-[#e8dfcc]/75 p-6 sm:p-8">
                <div className="flex items-center gap-2 text-[#382418]">
                  <AlertCircle size={17} strokeWidth={1.8} />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                    02 · Hygiene &amp; Safety Exclusion
                  </p>
                </div>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Items That Cannot Be Returned or Refunded
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#382418]/85">
                  To protect the health and hygiene of every customer, we cannot
                  accept returns, exchanges, or refunds on any of the following
                  once opened or altered:
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Opened, swatched, or unsealed cosmetics:</strong>{" "}
                      foundations, concealers, powders, blushes, eyeshadows,
                      mascaras, liners, skincare serums, and all lip products
                      (lipsticks, lip glosses, lip oils, and balms).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Altered or worn lace wigs &amp; hair care:</strong>{" "}
                      any lace wig or hairpiece whose lace has been cut,
                      plucked, bleached, tinted, glued, installed, styled, or
                      worn, as well as opened knot concealers and wig care
                      formulations.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Items returned without prior approval or after the{" "}
                      {SITE_CONTACT.returnWindowDays}-day delivery window has
                      elapsed.
                    </span>
                  </li>
                </ul>
              </article>

              {/* Section 3 */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  03 · Damaged, Leaked, or Wrong Items
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  48-Hour Delivery Issue Protection
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f584a]">
                  Every order is carefully checked and padded before dispatch.
                  If your parcel arrives damaged, leaked, or with an incorrect
                  product or shade, please contact us within{" "}
                  <strong className="font-semibold text-[#382418]">
                    48 hours of delivery
                  </strong>{" "}
                  with:
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>Your BHF order number.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Clear photos of the affected product, shade label, and
                      outer delivery packaging.
                    </span>
                  </li>
                </ul>
                <p className="mt-4 text-[14px] leading-relaxed text-[#6f584a]">
                  Send your report via email at{" "}
                  <a
                    href={`mailto:${SITE_CONTACT.email}`}
                    className="font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    {SITE_CONTACT.email}
                  </a>
                  , WhatsApp at{" "}
                  <a
                    href={SITE_CONTACT.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    {SITE_CONTACT.phone}
                  </a>
                  , or our{" "}
                  <Link
                    href="/contact"
                    className="font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    Contact page
                  </Link>
                  . Once verified, we will arrange a prompt replacement or a
                  full refund in KES.
                </p>
              </article>

              {/* Section 4 */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  04 · Inspection &amp; Refunds
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  How KES Refunds Are Processed
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f584a]">
                  Once your returned item arrives at our Nairobi fulfillment
                  desk, our team inspects the seal and packaging to confirm
                  eligibility. Upon approval:
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>M-Pesa Refunds:</strong> Sent in KES directly to
                      the verified M-Pesa number used for the order or confirmed
                      by the account holder after inspection.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Card Refunds (Visa / Mastercard):</strong>{" "}
                      Returned in KES to the original payment card; posting
                      times depend on your issuing bank.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Exchanges:</strong> Where preferred and subject to
                      live stock availability, we can exchange an unopened item
                      for another shade or product of equal value (or adjust any
                      KES price difference).
                    </span>
                  </li>
                </ul>
              </article>
            </div>

            {/* Right Support Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-2xl border border-[#382418]/14 bg-[#382418] p-7 text-[#f2ebda]">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#f2ebda]/70">
                  Start a Return or Claim
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium">
                  Need help with an order?
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-[#f2ebda]/80">
                  Have your order number ready and reach our Nairobi support
                  desk directly.
                </p>

                <div className="mt-6 space-y-3">
                  <a
                    href={SITE_CONTACT.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-cta w-full text-[13px]"
                  >
                    <MessageCircle size={15} />
                    WhatsApp {SITE_CONTACT.phone}
                  </a>

                  <a
                    href={`mailto:${SITE_CONTACT.email}?subject=BHF%20Return%20or%20Order%20Support`}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#f2ebda]/30 px-5 py-2.5 text-[13px] font-medium text-[#f2ebda] transition-colors hover:bg-[#f2ebda]/10"
                  >
                    <Mail size={15} />
                    Email Support
                  </a>
                </div>

                <p className="mt-4 break-all text-[12px] text-[#f2ebda]/70">
                  {SITE_CONTACT.email}
                </p>
              </div>

              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Related Pages
                </p>
                <ul className="mt-4 space-y-3 text-[14px]">
                  <li>
                    <Link
                      href="/policies/terms"
                      className="inline-flex items-center gap-1.5 font-medium text-[#382418] hover:opacity-70"
                    >
                      Terms of Service &amp; Disclaimer
                      <ArrowRight size={13} />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/policies/privacy"
                      className="inline-flex items-center gap-1.5 font-medium text-[#382418] hover:opacity-70"
                    >
                      Privacy &amp; Cookies Policy
                      <ArrowRight size={13} />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/faq"
                      className="inline-flex items-center gap-1.5 font-medium text-[#382418] hover:opacity-70"
                    >
                      Frequently Asked Questions
                      <ArrowRight size={13} />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1.5 font-medium text-[#382418] hover:opacity-70"
                    >
                      Submit a Contact Enquiry
                      <ArrowRight size={13} />
                    </Link>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
