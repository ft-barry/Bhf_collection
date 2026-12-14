"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export default function Instagram() {
  return (
    <section
      aria-label="Community on Instagram"
      className="border-t border-[#e8e8ed] bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="container-premium grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5"
        >
          <p className="eyebrow">COMMUNITY · @BHF_COLLECTION</p>

          <h2 className="mt-3 font-serif text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.08] text-[#1d1d1f]">
            A little more
            <span className="block italic text-[#ec087a]">BHF.</span>
          </h2>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#6e6e73]">
            Join our community on Instagram for beauty looks, behind-the-scenes
            inspiration, and collection updates. All orders and checkout take
            place directly on the BHF website.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="https://www.instagram.com/bhf_collection/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Follow @bhf_collection
              <ArrowUpRight size={15} />
            </a>

            <Link href="/shop" className="btn-secondary">
              Visit Shop
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="overflow-hidden rounded-3xl bg-[#f5f5f7] shadow-[0_20px_50px_rgba(18,14,18,0.08)] lg:col-span-7"
        >
          <div className="relative aspect-[16/11] w-full">
            <Image
              src="/images/bhf/community-duo.webp"
              alt="Two Black beauty models with statement afro hair, gold jewelry and bold red lipsticks"
              fill
              sizes="(max-width: 1024px) 100vw, 720px"
              className="object-cover object-[50%_20%]"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
