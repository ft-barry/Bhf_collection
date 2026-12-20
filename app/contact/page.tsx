import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CustomerSupportPortal from "@/components/helpdesk/CustomerSupportPortal";
import ContactForm from "./ContactForm";

export default function ContactPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main>
        <section className="container-bhf pt-8 pb-4 sm:pt-12">
          <div className="border-b border-[#382418]/14 pb-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
              Concierge &amp; Support
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
              We&apos;re here <span className="italic">to help.</span>
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#6f584a]">
              Connect with our Nairobi team for shade advice, order support, or
              salon and reseller wholesale enquiries.
            </p>
          </div>
        </section>

        <section className="container-bhf py-8 pb-16 sm:py-10 sm:pb-24">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <ContactForm />
            </div>

            <aside className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6f584a]">
                  Retail &amp; Wholesale Store
                </p>
                <h2 className="mt-2 font-serif text-[24px] font-medium text-[#382418]">
                  Website Ordering
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#6f584a]">
                  Browse our live makeup, skincare and lace wig-care catalogue
                  directly on the BHF store, with instant stock reservation and
                  Kenya-wide delivery.
                </p>
                <Link href="/shop" className="link-underline mt-4">
                  Browse the Shop
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6f584a]">
                  Community &amp; Updates
                </p>
                <h2 className="mt-2 font-serif text-[24px] font-medium text-[#382418]">
                  Instagram (@bhf_collection)
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#6f584a]">
                  Follow BHF on Instagram for shade swatches, new arrivals and
                  beauty inspiration. Orders are placed directly through the BHF
                  website.
                </p>
                <a
                  href="https://www.instagram.com/bhf_collection/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline mt-4"
                >
                  Open Instagram
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </aside>
          </div>

          {/* Customer Support Ticket Portal */}
          <div
            id="support-tickets"
            className="mt-12 border-t border-[#382418]/14 pt-10"
          >
            <div className="mb-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
                Tracked Support Tickets
              </p>
              <h2 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#382418]">
                Submit a <span className="italic">Support Ticket.</span>
              </h2>
              <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-[#6f584a]">
                Open a tracked <strong className="text-[#382418]">BHF</strong>{" "}
                support ticket for order tracking, shade exchanges, or delivery
                assistance and view replies directly in your thread.
              </p>
            </div>

            <CustomerSupportPortal />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
