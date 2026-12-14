"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const looks = [
  {
    id: "sovereign",
    number: "01",
    title: "Sovereign Crown",
    subtitle: "Gilded warmth, natural curls & luminous poise.",
    note: "Pair radiant gold eye shimmer with sculpted curls that command every room effortlessly.",
    image: "/images/bhf/editorial-crown.webp",
    alt: "Regal Black beauty model wearing a gold sunburst crown and shimmer makeup",
    objectPosition: "object-[50%_18%]",
  },
  {
    id: "poise",
    number: "02",
    title: "Luminous Poise",
    subtitle: "Clean complexion & quiet studio elegance.",
    note: "Balanced skin finishes and timeless contours designed to let natural radiance lead.",
    image: "/images/bhf/editorial-poise.webp",
    alt: "High-fashion African model with glowing skin and sequin neckline",
    objectPosition: "object-[50%_15%]",
  },
  {
    id: "gilded",
    number: "03",
    title: "Gilded Editorial",
    subtitle: "Artistic gold pigment & bold expression.",
    note: "High-impact metallic accents for moments that call for unapologetic artistry.",
    image: "/images/bhf/editorial-gold.webp",
    alt: "High-fashion artistic portrait of an African model with gilded gold-leaf makeup",
    objectPosition: "object-[50%_20%]",
  },
];

export default function Editorial() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = looks[activeIndex];

  return (
    <section
      aria-label="Interactive beauty editorial"
      className="border-t border-[#e8e8ed] bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="container-premium grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left interactive look selector */}
        <div className="lg:col-span-5">
          <p className="eyebrow">ROYAL BEAUTY EDITORIAL</p>

          <h2 className="mt-3 font-serif text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.08] text-[#1d1d1f]">
            Select your
            <span className="block italic text-[#ec087a]">signature mood.</span>
          </h2>

          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#6e6e73]">
            Explore three curated expressions from the BHF editorial world. Tap
            any chapter to preview the look.
          </p>

          <div className="mt-7 space-y-2.5" role="tablist" aria-label="Editorial looks">
            {looks.map((look, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={look.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIndex(index)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all duration-200 ${
                    active
                      ? "border-[#ec087a]/50 bg-[#faf7f9] shadow-sm"
                      : "border-[#e8e8ed] bg-white hover:border-[#d2d2d7]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-[#c40665]">
                      {look.number}
                    </span>
                    <span className="font-serif text-[20px] font-medium text-[#1d1d1f]">
                      {look.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`ml-auto h-2 w-2 rounded-full transition-colors ${
                        active ? "bg-[#ec087a]" : "bg-[#e8e8ed]"
                      }`}
                    />
                  </div>
                  {active && (
                    <p className="mt-2 text-[13px] leading-relaxed text-[#6e6e73]">
                      {look.note}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-7">
            <Link
              href="/journal"
              className="inline-flex min-h-[44px] items-center gap-2 border-b border-[#d2d2d7] pb-1.5 text-[13px] font-medium text-[#1d1d1f] transition-colors hover:border-[#ec087a] hover:text-[#ec087a]"
            >
              Read the Journal
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* Right interactive showcase + thumbnail strip */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl bg-[#121011] shadow-[0_24px_60px_rgba(18,14,18,0.1)]">
            <div className="relative aspect-[4/5] w-full sm:aspect-[5/4]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={current.image}
                    alt={current.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 720px"
                    className={`object-cover ${current.objectPosition}`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f59dc5]">
                    LOOK {current.number}
                  </p>
                  <p className="mt-1 font-serif text-[26px] font-medium leading-tight">
                    {current.title}
                  </p>
                  <p className="mt-0.5 text-[13px] text-white/80">
                    {current.subtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Clickable 3-look thumbnail bar */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            {looks.map((look, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Preview ${look.title}`}
                  className={`group relative overflow-hidden rounded-xl border-2 transition-all ${
                    active
                      ? "border-[#ec087a]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full bg-[#f5f5f7]">
                    <Image
                      src={look.image}
                      alt={look.title}
                      fill
                      sizes="220px"
                      className={`object-cover ${look.objectPosition}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
