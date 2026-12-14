"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section
      aria-label="Hero"
      className="bg-white pb-16 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-28"
    >
      <div className="container-premium grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial stage */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="text-center lg:col-span-6 lg:text-left"
        >
          <p className="eyebrow">BHF COLLECTION · BEAUTY &amp; CROWN</p>

          <h1 className="mt-4 font-serif text-[clamp(2.85rem,6.5vw,5.15rem)] font-medium leading-[1.01] tracking-[-0.025em] text-[#1d1d1f]">
            Crowned in
            <span className="block italic text-[#ec087a]">
              your own beauty.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-[490px] text-[15px] leading-relaxed text-[#6e6e73] sm:text-[17px] lg:mx-0">
            Luxury makeup and lace wigs curated for modern
            royalty—crafted for effortless confidence, colour and presence.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <Link href="/shop" className="btn-primary">
              Shop the Collection
              <ArrowRight size={16} />
            </Link>

            <Link href="/studio" className="btn-secondary">
              Explore The Studio
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-[#e8e8ed] pt-6 text-[12px] font-medium text-[#6e6e73] lg:justify-start">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ec087a]" />
              Makeup
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b8965c]" />
              Lace Wigs
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1d1d1f]" />
              Retail &amp; Wholesale
            </span>
          </div>
        </motion.div>

        {/* Right regal campaign portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="group relative mx-auto max-w-[560px] overflow-hidden rounded-3xl bg-[#121011] shadow-[0_24px_60px_rgba(18,14,18,0.12)]">
            <div className="relative aspect-[4/5] w-full">
              <Image
                src="/images/bhf/hero-royal.webp"
                alt="Regal Black beauty model with metallic gold eyeshadow, bronze-gold lip and sculpted braided bun"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/50 to-transparent"
              />
            </div>

            <div className="glass-pill absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl px-4 py-3 sm:bottom-5 sm:left-5 sm:right-5">
              <div className="flex items-center gap-2.5">
                <Sparkles size={15} className="text-[#b8965c]" />
                <span className="text-[12px] font-medium text-[#1d1d1f]">
                  Retail &amp; Wholesale Available
                </span>
              </div>
              <Link
                href="/shop"
                className="text-[12px] font-semibold text-[#c40665] transition-colors hover:text-[#ec087a]"
              >
                Browse →
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
