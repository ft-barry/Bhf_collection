import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { SITE_CONTACT } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Terms of Service & Product Disclaimer | ${SITE_CONTACT.businessName}`,
  description:
    "Terms of Service for BHF Collection covering authentic third-party curation, KES pricing, cosmetic & allergy advisory, 3+ wholesale pricing, Kenya delivery, and governing law.",
};

const policyNav = [
  { label: "Returns & Refunds", href: "/policies/returns", active: false },
  { label: "Terms of Service", href: "/policies/terms", active: true },
  { label: "Privacy & Cookies", href: "/policies/privacy", active: false },
  { label: "FAQ", href: "/faq", active: false },
];

export default function TermsPolicyPage() {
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
              Terms of Service &amp;{" "}
              <span className="italic">Product Disclaimer.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#6f584a]">
              The terms governing retail orders, automatic 3+ wholesale pricing,
              approved trade accounts, and delivery across{" "}
              {SITE_CONTACT.country}.
            </p>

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

        {/* Main Terms Content */}
        <section className="container-bhf py-8 pb-16 sm:py-10 sm:pb-24">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-6 lg:col-span-8">
              {/* 1. Authentic Curation */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  01 · Brand Curation &amp; Resale
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Authentic Third-Party Beauty Curation
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f584a]">
                  {SITE_CONTACT.businessName} operates as an independent curated
                  beauty retailer and wholesale distributor in{" "}
                  {SITE_CONTACT.country}. We source authentic third-party makeup
                  from trusted USA/Canada brands, melanin-rich African
                  complexion houses, skincare staples, and Perfect Line Swiss
                  lace wig-care products. All brand names, trademarks, and
                  formulations remain the intellectual property of their
                  respective manufacturers.
                </p>
              </article>

              {/* 2. Pricing, Orders & Stock */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  02 · Pricing &amp; Availability
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  KES Pricing, Order Confirmation &amp; Stock
                </h2>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      All storefront prices and order totals are stated and
                      settled in{" "}
                      <strong>Kenyan Shillings (KES)</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Final unit prices and totals are calculated authoritatively
                      on our server at checkout based on active catalogue
                      pricing and live inventory availability.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Placing an order reserves stock against your order number.
                      Unpaid orders that expire before payment confirmation may
                      be cancelled automatically and their stock released. In
                      the rare event of a stock discrepancy or catalogue error,
                      we will contact you promptly to arrange an alternative or
                      a full KES refund.
                    </span>
                  </li>
                </ul>
              </article>

              {/* 3. Cosmetic & Allergy Advisory */}
              <article className="rounded-2xl border border-[#382418]/20 bg-[#e8dfcc]/75 p-6 sm:p-8">
                <div className="flex items-center gap-2 text-[#382418]">
                  <AlertTriangle size={17} strokeWidth={1.8} />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                    03 · Cosmetic &amp; Allergy Advisory
                  </p>
                </div>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Not Medical or Dermatological Advice
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#382418]/85">
                  {SITE_CONTACT.businessName} is a beauty retailer—not a
                  medical, clinical, or dermatological provider. Product
                  descriptions, shade notes, and routine suggestions are
                  provided for general cosmetic guidance only and do not
                  diagnose, treat, or prevent any skin or scalp condition.
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-[#382418]">
                  Customers are responsible for reviewing manufacturer
                  ingredient lists on product packaging before use and
                  performing a{" "}
                  <strong>small patch test</strong> prior to full application,
                  especially on sensitive, reactive, or allergy-prone skin.
                  Discontinue use immediately and consult a qualified healthcare
                  professional if irritation occurs.
                </p>
              </article>

              {/* 4. Wholesale Pricing & Trade Accounts */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  04 · Wholesale Tiers &amp; Trade Accounts
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  3+ Mix-and-Match Pricing &amp; Salon Wholesale Hub
                </h2>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Automatic 3+ Mix-and-Match Rate:</strong> Any
                      retail shopper who adds 3 or more units of the same
                      eligible product (mixing any available shades or variants
                      of that product) automatically unlocks that product&apos;s
                      published KES wholesale unit price at checkout.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Approved Wholesale Hub Accounts:</strong>{" "}
                      Makeup artists, hairstylists, salons, and resellers may
                      apply via our{" "}
                      <Link
                        href="/wholesale"
                        className="font-medium underline underline-offset-4 hover:opacity-75"
                      >
                        Wholesale Hub
                      </Link>
                      . Trade account approval is granted at{" "}
                      {SITE_CONTACT.businessName}&apos;s discretion, applies
                      strictly to the approved account holder, and may be
                      reviewed or revoked in cases of misuse or unpaid bulk
                      reservations.
                    </span>
                  </li>
                </ul>
              </article>

              {/* 5. Delivery Handoff */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  05 · Delivery &amp; Handoff
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Nairobi &amp; Nationwide Kenya Delivery
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f584a]">
                  Customers must provide an accurate delivery address, landmark,
                  and reachable Kenyan phone number at checkout. Please ensure
                  the recipient (or an authorized person) is available to
                  receive the rider or courier parcel. Redelivery attempts
                  caused by unreachable phone numbers or inaccurate addresses
                  may incur additional courier coordination or redelivery
                  charges.
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-[#6f584a]">
                  All returns, exchanges, and damaged-parcel claims are governed
                  by our{" "}
                  <Link
                    href="/policies/returns"
                    className="font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    {SITE_CONTACT.returnWindowDays}-Day Returns &amp; Refunds
                    Policy
                  </Link>
                  .
                </p>
              </article>

              {/* 6. Governing Law */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  06 · Governing Law
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Republic of Kenya Jurisdiction
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f584a]">
                  These Terms of Service and any dispute arising out of your use
                  of {SITE_CONTACT.businessName} or purchases made through our
                  storefront are governed by and construed in accordance with
                  the laws of the{" "}
                  <strong className="font-semibold text-[#382418]">
                    Republic of Kenya
                  </strong>
                  . Questions regarding these terms may be sent to{" "}
                  <a
                    href={`mailto:${SITE_CONTACT.email}`}
                    className="font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    {SITE_CONTACT.email}
                  </a>
                  .
                </p>
              </article>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Quick Summary
                </p>
                <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#6f584a]">
                  <li>
                    <strong className="text-[#382418]">Currency:</strong> All
                    prices and orders are settled in KES.
                  </li>
                  <li>
                    <strong className="text-[#382418]">Returns:</strong>{" "}
                    {SITE_CONTACT.returnWindowDays}-day window for unopened,
                    factory-sealed items only.
                  </li>
                  <li>
                    <strong className="text-[#382418]">Wholesale:</strong>{" "}
                    Automatic on 3+ mixed shades of the same product, or via an
                    approved trade account.
                  </li>
                  <li>
                    <strong className="text-[#382418]">Jurisdiction:</strong>{" "}
                    Laws of the Republic of Kenya.
                  </li>
                </ul>

                <div className="mt-6 border-t border-[#382418]/12 pt-5">
                  <Link href="/shop" className="btn-cta w-full text-[13px]">
                    Continue Shopping
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Related Policies
                </p>
                <ul className="mt-4 space-y-3 text-[14px]">
                  <li>
                    <Link
                      href="/policies/returns"
                      className="inline-flex items-center gap-1.5 font-medium text-[#382418] hover:opacity-70"
                    >
                      {SITE_CONTACT.returnWindowDays}-Day Returns &amp; Refunds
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
