import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EDITORIAL_ASSETS } from "@/lib/product-image";
import { ScrollReveal } from "@/components/ui/MotionPrimitives";

const specs = [
  "2-in-1 Lace Wig Grid & Knot Concealer formulated for seamless melts.",
  "Bleach-free precision tint that conceals grids and knots cleanly.",
  "Available for individual installs and salon backbar restocking in KES.",
];

export default function LaceSpotlightBanner() {
  return (
    <section
      aria-label="Perfect Line Swiss lace care feature"
      className="border-t border-[#382418]/12 bg-ground py-12 sm:py-16"
    >
      <div className="container-bhf">
        <ScrollReveal>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Portrait Frame */}
            <div className="min-w-0 lg:col-span-6">
              <div className="group relative aspect-4/5 w-full overflow-hidden rounded-2xl border border-[#382418]/12 bg-[#faf6ee]">
                <Image
                  src={EDITORIAL_ASSETS.laceWigCraft}
                  alt="Perfect Line Swiss lace wig grid and knot concealer editorial feature"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="media-zoom h-full w-full object-cover object-top"
                />
              </div>
            </div>

            {/* Right Story Column */}
            <div className="min-w-0 lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
                Signature Lace Care
              </p>

              <h2 className="mt-3 font-serif text-3xl leading-[1.08] font-medium text-[#382418] sm:text-4xl lg:text-[46px]">
                Invisible Lace.{" "}
                <span className="italic">Zero Bleach.</span>
              </h2>

              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#6f584a]">
                Meet the Perfect Line Swiss 2-in-1 Lace Wig Grid &amp; Knot
                Concealer — designed for hairstylists and everyday wig wearers
                who want a natural scalp finish without chemical bleaching.
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#382418]/12 pt-5 text-[14px] text-[#382418]">
                {specs.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#382418]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Link
                  href="/shop?category=hair-wig-care"
                  className="btn-cta group"
                >
                  <span>Shop Lace &amp; Wigs</span>
                  <ArrowRight
                    size={15}
                    strokeWidth={1.8}
                    className="arrow-nudge"
                  />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
