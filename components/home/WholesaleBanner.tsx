import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EDITORIAL_ASSETS } from "@/lib/product-image";
import { ScrollReveal } from "@/components/ui/MotionPrimitives";

export default function WholesaleBanner() {
  return (
    <section
      aria-label="Salon and MUA wholesale hub"
      className="bg-ground py-12 sm:py-16"
    >
      <div className="container-bhf">
        <ScrollReveal>
          <div className="overflow-hidden rounded-3xl bg-[#382418] text-[#f2ebda]">
            <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
              {/* Left Copy Column */}
              <div className="min-w-0 lg:col-span-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#f2ebda]/70">
                  Trade &amp; Salon Restocking
                </p>

                <h2 className="mt-3 font-serif text-3xl leading-[1.08] font-medium text-[#f2ebda] sm:text-4xl lg:text-[46px]">
                  Salon &amp; MUA{" "}
                  <span className="italic">Wholesale Hub</span>
                </h2>

                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#f2ebda]/82">
                  Stock your makeup kit, wig studio, or beauty retail shelf with
                  verified trade packs in KES. Apply once for approved wholesale
                  pricing and priority Nairobi &amp; nationwide dispatch.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <Link href="/wholesale" className="btn-cta group">
                    <span>Apply for Wholesale</span>
                    <ArrowRight
                      size={15}
                      strokeWidth={1.8}
                      className="arrow-nudge"
                    />
                  </Link>

                  <Link
                    href="/shop?category=wholesale-hub"
                    className="inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-[#f2ebda] underline decoration-[#f2ebda]/40 underline-offset-4 transition-opacity hover:opacity-80"
                  >
                    Browse trade packs
                  </Link>
                </div>
              </div>

              {/* Right Image Frame — Existing Two Afro Girls Photo */}
              <div className="min-w-0 lg:col-span-6">
                <div className="group relative mx-auto aspect-4/3 w-full max-w-md overflow-hidden rounded-2xl bg-[#2a1a11] lg:ml-auto lg:max-w-lg">
                  <Image
                    src={EDITORIAL_ASSETS.wholesaleBackbar}
                    alt="Two women with natural afros showcasing BHF Collection beauty and salon artistry"
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="media-zoom h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
