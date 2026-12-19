import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { SITE_CONTACT } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Privacy & Cookies Policy | ${SITE_CONTACT.businessName}`,
  description:
    "How BHF Collection collects, uses, and protects your personal information in alignment with Kenya's Data Protection Act, 2019.",
};

const policyNav = [
  { label: "Returns & Refunds", href: "/policies/returns", active: false },
  { label: "Terms of Service", href: "/policies/terms", active: false },
  { label: "Privacy & Cookies", href: "/policies/privacy", active: true },
  { label: "FAQ", href: "/faq", active: false },
];

export default function PrivacyPolicyPage() {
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
              Privacy &amp;{" "}
              <span className="italic">Cookies Policy.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#6f584a]">
              Prepared in alignment with Kenya&apos;s{" "}
              <strong className="font-semibold text-[#382418]">
                Data Protection Act, 2019
              </strong>
              . We collect only what is necessary to fulfill your orders and
              support your account—and we never sell your personal data.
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

        {/* Main Content */}
        <section className="container-bhf py-8 pb-16 sm:py-10 sm:pb-24">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-6 lg:col-span-8">
              {/* 1. Data Collected */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  01 · Data We Collect
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Information Provided When You Shop or Apply
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f584a]">
                  Depending on how you interact with {SITE_CONTACT.businessName}
                  , we may collect the following personal information:
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Identity &amp; Contact Details:</strong> Full
                      name, email address, and Kenyan phone number (used for
                      order updates, M-Pesa confirmation, and delivery
                      coordination).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Delivery &amp; Order Information:</strong> Street,
                      estate or building address, town/county, delivery notes,
                      purchased items, and order history.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      <strong>Wholesale Applications &amp; Enquiries:</strong>{" "}
                      Business, salon, or MUA trade details submitted through{" "}
                      <Link
                        href="/wholesale"
                        className="font-medium underline underline-offset-4 hover:opacity-75"
                      >
                        /wholesale
                      </Link>{" "}
                      and support messages submitted via{" "}
                      <Link
                        href="/contact"
                        className="font-medium underline underline-offset-4 hover:opacity-75"
                      >
                        /contact
                      </Link>
                      .
                    </span>
                  </li>
                </ul>
              </article>

              {/* 2. Purpose */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  02 · How We Use Your Data
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Fulfillment, Delivery &amp; Support Only
                </h2>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Processing and confirming your retail or wholesale orders
                      and reserving inventory accurately.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Coordinating Nairobi riders and nationwide Kenya courier
                      deliveries.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Verifying M-Pesa or card payments, handling{" "}
                      {SITE_CONTACT.returnWindowDays}-day return requests, and
                      preventing fraudulent orders.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Reviewing salon/MUA wholesale applications and responding
                      to customer support enquiries.
                    </span>
                  </li>
                </ul>
              </article>

              {/* 3. No Data Selling & Essential Cookies */}
              <article className="rounded-2xl border border-[#382418]/20 bg-[#e8dfcc]/75 p-6 sm:p-8">
                <div className="flex items-center gap-2 text-[#382418]">
                  <Lock size={16} strokeWidth={1.8} />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                    03 · Zero Data Selling &amp; Essential Cookies
                  </p>
                </div>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  We Never Sell Your Personal Data
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#382418]/85">
                  {SITE_CONTACT.businessName}{" "}
                  <strong>does not sell, rent, or trade</strong> your personal
                  information to third parties or data brokers. We share only
                  the minimum details needed with delivery riders/couriers to
                  complete handoff and with secure cloud and payment
                  infrastructure providers required to operate the store.
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-[#382418]">
                  <strong>Essential Cookies &amp; Storage:</strong> Our website
                  uses essential session cookies and browser storage strictly to
                  keep you securely signed in to your account and preserve your
                  shopping bag items while you browse. We do not deploy
                  third-party cross-site advertising trackers.
                </p>
              </article>

              {/* 4. Data Protection Rights */}
              <article className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  04 · Your Rights (Kenya Data Protection Act, 2019)
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Access, Correction &amp; Deletion Requests
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6f584a]">
                  Under Kenya&apos;s Data Protection Act, 2019, you have the
                  right to:
                </p>
                <ul className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#382418]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Request access to the personal information we hold about
                      you.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Request correction of inaccurate or outdated contact or
                      delivery details.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]" />
                    <span>
                      Request deletion of your account and personal data,
                      subject to order and accounting records we are legally
                      required to retain under Kenyan law.
                    </span>
                  </li>
                </ul>
                <p className="mt-4 text-[14px] leading-relaxed text-[#6f584a]">
                  To exercise any of these rights, email{" "}
                  <a
                    href={`mailto:${SITE_CONTACT.email}?subject=Privacy%20Data%20Request`}
                    className="font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    {SITE_CONTACT.email}
                  </a>{" "}
                  or submit a request via our{" "}
                  <Link
                    href="/contact"
                    className="font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    Contact page
                  </Link>
                  .
                </p>
              </article>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-2xl border border-[#382418]/14 bg-[#382418] p-7 text-[#f2ebda]">
                <div className="flex items-center gap-2 text-[#8cc9ff]">
                  <ShieldCheck size={17} strokeWidth={1.7} />
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em]">
                    Privacy Desk
                  </p>
                </div>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium">
                  Data Access or Deletion
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-[#f2ebda]/80">
                  Contact us anytime to review, update, or request removal of
                  your stored account details.
                </p>

                <div className="mt-6 space-y-3">
                  <a
                    href={`mailto:${SITE_CONTACT.email}?subject=Privacy%20Request%20-%20BHF%20Collection`}
                    className="btn-cta w-full text-[13px]"
                  >
                    <Mail size={15} />
                    Email Privacy Desk
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#f2ebda]/30 px-5 py-2.5 text-[13px] font-medium text-[#f2ebda] transition-colors hover:bg-[#f2ebda]/10"
                  >
                    Open Contact Form
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <p className="mt-4 break-all text-[12px] text-[#f2ebda]/70">
                  {SITE_CONTACT.email}
                </p>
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
                      href="/policies/terms"
                      className="inline-flex items-center gap-1.5 font-medium text-[#382418] hover:opacity-70"
                    >
                      Terms of Service &amp; Disclaimer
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
