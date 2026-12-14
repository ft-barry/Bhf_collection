import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

export default function ContactPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-white pt-28 text-[#1d1d1f] sm:pt-32 lg:pt-24">
        <section className="py-12 sm:py-16 lg:py-20">
          <div className="container-premium max-w-3xl">
            <p className="eyebrow">CONTACT BHF</p>

            <h1 className="mt-4 font-serif text-[clamp(2.5rem,5.2vw,4rem)] font-medium leading-[1.06] text-[#1d1d1f]">
              We&apos;re here
              <span className="block italic text-[#ec087a]">to help.</span>
            </h1>

            <p className="mt-5 text-[15px] leading-relaxed text-[#6e6e73] sm:text-[16px]">
              Whether you have questions about retail products, wholesale
              enquiries, or upcoming makeup and lace wig
              arrivals, connect with BHF below.
            </p>
          </div>
        </section>

        <section className="border-t border-[#e8e8ed] py-14 sm:py-20">
          <div className="container-premium grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#e8e8ed] bg-[#f5f5f7]/60 p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c40665]">
                RETAIL &amp; WHOLESALE STORE
              </p>
              <h2 className="mt-3 font-serif text-[26px] font-medium text-[#1d1d1f]">
                Website Ordering
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#6e6e73]">
                Product browsing, cart selection, and checkout are handled
                directly through the BHF website. Wholesale minimum quantities
                and pricing will appear alongside eligible items in the store.
              </p>
              <Link href="/shop" className="btn-primary mt-6">
                Go to Shop
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#e8e8ed] bg-[#f5f5f7]/60 p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c40665]">
                COMMUNITY &amp; UPDATES
              </p>
              <h2 className="mt-3 font-serif text-[26px] font-medium text-[#1d1d1f]">
                Instagram (@bhf_collection)
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#6e6e73]">
                Follow BHF on Instagram for beauty inspiration, product
                showcases, and community messages. Orders are placed exclusively
                on the BHF website.
              </p>
              <a
                href="https://www.instagram.com/bhf_collection/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary mt-6"
              >
                Open Instagram
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
