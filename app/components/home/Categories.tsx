"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type FilterKey = "All" | "Makeup" | "Lace Wigs";

const categories = [
  {
    name: "Makeup" as const,
    eyebrow: "THE BEAUTY COLLECTION",
    description:
      "Velvet pigments, luminous finishes and sculpted lip colour crafted for radiant skin.",
    image: "/images/bhf/cat-makeup.webp",
    alt: "Sculpted gold lip-motif luxury lipsticks in rose-magenta and berry shades on white marble",
    href: "/shop#makeup",
    action: "Explore Makeup",
    objectPosition: "object-center",
  },
  {
    name: "Lace Wigs" as const,
    eyebrow: "THE CROWN COLLECTION",
    description:
      "Sleek silhouettes, natural hairlines and effortless movement designed to frame your poise.",
    image: "/images/bhf/cat-lace-wigs.webp",
    alt: "Black beauty model in emerald suit showcasing sleek straight lace-front hair",
    href: "/shop#lace-wigs",
    action: "Explore Lace Wigs",
    objectPosition: "object-[50%_15%]",
  },
];

const filters: FilterKey[] = ["All", "Makeup", "Lace Wigs"];

export default function Categories() {
  const [selected, setSelected] = useState<FilterKey>("All");

  return (
    <section
      aria-label="Signature collections"
      className="border-t border-[#e8e8ed] bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="container-premium">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">THE SIGNATURES</p>
            <h2 className="mt-3 font-serif text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.08] text-[#1d1d1f]">
              Two signatures.{" "}
              <span className="italic text-[#ec087a]">One royal standard.</span>
            </h2>
          </div>

          {/* Interactive category focus pills */}
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((item) => {
              const active = selected === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSelected(item)}
                  aria-pressed={active}
                  className={`relative min-h-[40px] rounded-full px-4 py-2 text-[12px] font-medium transition-colors ${
                    active
                      ? "text-white"
                      : "border border-[#e8e8ed] bg-white text-[#6e6e73] hover:border-[#ec087a]/50 hover:text-[#1d1d1f]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="category-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full bg-[#1d1d1f]"
                    />
                  )}
                  <span className="relative z-10">{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
          {categories.map((category, index) => {
            const isDimmed = selected !== "All" && selected !== category.name;
            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                animate={{
                  opacity: isDimmed ? 0.42 : 1,
                  scale: isDimmed ? 0.985 : 1,
                }}
                className="min-w-0"
              >
                <Link
                  href={category.href}
                  aria-label={`${category.action} — ${category.name}`}
                  className="group block"
                >
                  <div className="relative overflow-hidden rounded-2xl bg-[#f5f5f7] shadow-[0_10px_30px_rgba(18,14,18,0.06)]">
                    <div className="relative aspect-[4/5] w-full sm:aspect-[5/4]">
                      <Image
                        src={category.image}
                        alt={category.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 620px"
                        className={`object-cover ${category.objectPosition} transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c40665]">
                      {category.eyebrow}
                    </p>
                    <h3 className="mt-1.5 font-serif text-[26px] font-medium text-[#1d1d1f] sm:text-[28px]">
                      {category.name}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#6e6e73]">
                      {category.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1d1d1f] transition-colors group-hover:text-[#ec087a]">
                      {category.action}
                      <ArrowUpRight
                        size={15}
                        className="text-[#ec087a] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-end">
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium text-[#1d1d1f] transition-colors hover:text-[#ec087a]"
          >
            View the full store
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
