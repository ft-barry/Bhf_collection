"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const studioHighlights = [
  { label: "Standard", value: "Curated Luxury Quality" },
  { label: "Signatures", value: "Makeup & Lace Wigs" },
  { label: "Serving", value: "Retail & Wholesale" },
];

export default function Studio() {
  return (
    <section
      aria-label="The Studio"
      className="border-t border-[#e8e8ed] bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="container-premium grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="overflow-hidden rounded-3xl bg-[#161415] shadow-[0_20px_50px_rgba(18,14,18,0.08)] lg:col-span-6"
        >
          <div className="relative aspect-[4/3] w-full sm:aspect-[3/2]">
            <Image
              src="/images/bhf/studio-royal.webp"
              alt="Side-profile studio portrait of a Black beauty model holding a gold and ruby crown"
              fill
              sizes="(max-width: 1024px) 100vw, 620px"
              className="object-cover object-[50%_20%]"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="lg:col-span-6"
        >
          <p className="eyebrow">THE STUDIO</p>

          <h2 className="mt-3 font-serif text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.08] text-[#1d1d1f]">
            Crafted for poise.
            <span className="block italic text-[#ec087a]">
              Built around you.
            </span>
          </h2>

          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#6e6e73]">
            BHF COLLECTION is a modern beauty house dedicated to refined makeup
            and lace wigs—selected for clients who value
            effortless elegance, enduring quality and regal self-expression.
          </p>

          <dl className="mt-8 grid grid-cols-1 gap-4 border-y border-[#e8e8ed] py-6 sm:grid-cols-3">
            {studioHighlights.map((item) => (
              <div key={item.label}>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73]">
                  {item.label}
                </dt>
                <dd className="mt-1 text-[14px] font-medium text-[#1d1d1f]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8">
            <Link href="/studio" className="btn-secondary">
              Discover The Studio
              <ArrowRight size={15} />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
