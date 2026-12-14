"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Briefcase, ShoppingBag } from "lucide-react";

const modes = {
  retail: {
    eyebrow: "01 · PERSONAL SHOPPING",
    title: "Curated for your own vanity.",
    description:
      "Browse individual makeup and lace wigs directly through the BHF online store with a clean, seamless checkout experience.",
    points: [
      "Direct online product browsing",
      "Individual retail quantities",
      "Website shopping bag & checkout",
    ],
    ctaLabel: "Shop Retail",
    href: "/shop#how-to-shop",
  },
  wholesale: {
    eyebrow: "02 · SALON & BUSINESS PARTNERS",
    title: "Tailored for your beauty business.",
    description:
      "Stocking for your salon, studio or boutique? Product-specific minimum quantities and wholesale pricing are displayed alongside eligible catalogue items.",
    points: [
      "Dedicated wholesale product tiers",
      "Makeup & lace wig collections",
      "Direct business enquiries",
    ],
    ctaLabel: "Wholesale Enquiries",
    href: "/contact",
  },
};

export default function Discovery() {
  const [mode, setMode] = useState<"retail" | "wholesale">("retail");
  const current = modes[mode];

  return (
    <section
      aria-label="Retail and wholesale shopping"
      className="border-t border-[#e8e8ed] bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="container-premium">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">RETAIL &amp; WHOLESALE</p>
          <h2 className="mt-3 font-serif text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.08] text-[#1d1d1f]">
            Two ways to experience{" "}
            <span className="italic text-[#ec087a]">BHF.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#6e6e73]">
            Select your shopping experience below. All purchases are completed
            directly through the BHF website.
          </p>

          {/* Interactive toggle */}
          <div className="mx-auto mt-8 inline-grid grid-cols-2 rounded-full border border-[#e8e8ed] bg-[#f5f5f7] p-1.5">
            {(["retail", "wholesale"] as const).map((key) => {
              const active = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMode(key)}
                  aria-pressed={active}
                  className={`relative flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 text-[13px] font-medium capitalize transition-colors ${
                    active ? "text-white" : "text-[#6e6e73] hover:text-[#1d1d1f]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="home-shopping-mode"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#1d1d1f]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    {key === "retail" ? (
                      <ShoppingBag size={14} />
                    ) : (
                      <Briefcase size={14} />
                    )}
                    {key}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="rounded-3xl border border-[#e8e8ed] bg-[#f5f5f7]/60 p-8 sm:p-10"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c40665]">
                {current.eyebrow}
              </p>

              <h3 className="mt-3 font-serif text-[28px] font-medium text-[#1d1d1f] sm:text-[34px]">
                {current.title}
              </h3>

              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#6e6e73]">
                {current.description}
              </p>

              <ul className="mt-6 grid gap-3 border-t border-[#e8e8ed] pt-6 sm:grid-cols-3">
                {current.points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2 text-[13px] font-medium text-[#1d1d1f]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ec087a]"
                    />
                    {pt}
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Link href={current.href} className="btn-primary">
                  {current.ctaLabel}
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
