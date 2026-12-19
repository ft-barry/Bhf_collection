import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const pillars = [
  {
    title: "Curated Authenticity",
    description:
      "Every complexion formula, skincare staple and lace wig essential in the BHF catalogue is verified for finish, wear and effortless poise.",
  },
  {
    title: "Melanin-Rich & Lace Craft",
    description:
      "Pairing global colour houses and African complexion pioneers with Perfect Line Swiss bleach-free lace installation essentials.",
  },
  {
    title: "Retail & Salon Trade",
    description:
      "Built for individual routines alongside working makeup artists, hairstylists, salons and beauty stockists across Kenya.",
  },
];

export default function StudioPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
        <section className="border-b border-[#382418]/14 bg-ground py-12 sm:py-16 lg:py-20">
          <div className="container-bhf grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
                The BHF House
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl lg:text-6xl">
                Curated beauty,
                <span className="block italic">built on poise.</span>
              </h1>

              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#6f584a]">
                BHF COLLECTION is a modern Kenyan beauty house dedicated to
                authentic makeup, skincare and hair essentials. Transparent KES
                pricing, dependable stock and confident self-expression.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-7">
                <Link href="/shop" className="btn-cta">
                  Shop Collection
                  <ArrowRight size={15} />
                </Link>
                <Link href="/wholesale" className="link-underline">
                  Wholesale Enquiries
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="group overflow-hidden rounded-2xl border border-[#382418]/12 bg-[#faf6ee] lg:col-span-6">
              <div className="relative aspect-16/10 min-h-65 w-full sm:min-h-90">
                <Image
                  src="/images/bhf/studio-royal.webp"
                  alt="Black beauty model holding a gold and ruby crown"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 620px"
                  className="media-zoom object-cover object-[50%_20%]"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-ground py-14 md:py-20">
          <div className="container-bhf grid gap-5 md:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7 sm:p-8"
              >
                <h2 className="font-serif text-[24px] font-medium text-[#382418]">
                  {pillar.title}
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-[#6f584a]">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
