import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FaqAccordion from "@/components/faq/FaqAccordion";
import { SITE_CONTACT } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Frequently Asked Questions | ${SITE_CONTACT.businessName}`,
  description:
    "Answers on authentic beauty sourcing, Nairobi & nationwide Kenya delivery, M-Pesa & card payments in KES, 3+ mix-and-match wholesale rates, and 7-day returns.",
};

const policyNav = [
  { label: "Returns & Refunds", href: "/policies/returns", active: false },
  { label: "Terms of Service", href: "/policies/terms", active: false },
  { label: "Privacy & Cookies", href: "/policies/privacy", active: false },
  { label: "FAQ", href: "/faq", active: true },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main>
        {/* Editorial Header */}
        <section className="container-bhf pt-8 pb-4 sm:pt-12">
          <div className="border-b border-[#382418]/14 pb-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
              Help &amp; Guidance · {SITE_CONTACT.businessName}
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
              Frequently Asked <span className="italic">Questions.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#6f584a]">
              Everything you need to know about authentic sourcing, delivery
              across {SITE_CONTACT.country}, KES payments, automatic 3+
              mix-and-match wholesale pricing, and returns.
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

        {/* FAQ Content + Concierge Card */}
        <section className="container-bhf py-8 pb-16 sm:py-10 sm:pb-24">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <FaqAccordion />
            </div>

            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-2xl border border-[#382418]/14 bg-[#382418] p-7 text-[#f2ebda]">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#f2ebda]/70">
                  Still Have a Question?
                </p>
                <h2 className="mt-2 font-serif text-[26px] leading-tight font-medium">
                  Talk to our Nairobi team.
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-[#f2ebda]/80">
                  Need shade guidance, help with a bulk salon quote, or support
                  with an active order? Reach us directly.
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

                  <Link
                    href="/contact"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#f2ebda]/30 px-5 py-2.5 text-[13px] font-medium text-[#f2ebda] transition-colors hover:bg-[#f2ebda]/10"
                  >
                    Send an Enquiry
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <a
                  href={`mailto:${SITE_CONTACT.email}`}
                  className="mt-4 inline-flex items-center gap-1.5 break-all text-[12px] text-[#f2ebda]/75 hover:text-[#f2ebda]"
                >
                  <Mail size={13} className="shrink-0" />
                  <span>{SITE_CONTACT.email}</span>
                </a>
              </div>

              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Store Policies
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
                      href="/policies/privacy"
                      className="inline-flex items-center gap-1.5 font-medium text-[#382418] hover:opacity-70"
                    >
                      Privacy &amp; Cookies Policy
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
