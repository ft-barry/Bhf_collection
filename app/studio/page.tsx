import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

const pillars = [
  {
    title: "Curated Luxury Quality",
    description:
      "Every makeup item and lace wig in the BHF catalogue is selected with a focus on finish, durability and effortless poise.",
  },
  {
    title: "Two Core Signatures",
    description:
      "Our collection centres on expressive makeup for diverse skin tones and natural-looking lace wigs.",
  },
  {
    title: "Retail & Wholesale",
    description:
      "Designed for individuals building their personal routine as well as salons, stylists and beauty businesses ordering in volume.",
  },
];

export default function StudioPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-white pt-28 text-[#1d1d1f] sm:pt-32 lg:pt-24">
        <section className="py-12 sm:py-20 lg:py-24">
          <div className="container-premium grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <p className="eyebrow">THE STUDIO</p>

              <h1 className="mt-4 font-serif text-[clamp(2.5rem,5.2vw,4.25rem)] font-medium leading-[1.06] text-[#1d1d1f]">
                Curated beauty,
                <span className="block italic text-[#ec087a]">built on poise.</span>
              </h1>

              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#6e6e73] sm:text-[16px]">
                BHF COLLECTION is a modern beauty house dedicated to luxury
                makeup and lace wigs. Our focus is simple:
                clean curation, dependable quality and royal self-expression.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link href="/shop" className="btn-primary">
                  Visit the Store
                  <ArrowRight size={15} />
                </Link>
                <Link href="/contact" className="btn-secondary">
                  Wholesale Enquiries
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl bg-[#161415] shadow-[0_20px_50px_rgba(18,14,18,0.1)] lg:col-span-6">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/bhf/studio-royal.webp"
                  alt="Black beauty model holding a gold and ruby crown"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover object-[50%_20%]"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-[#e8e8ed] py-16 sm:py-24">
          <div className="container-premium grid gap-6 md:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#e8e8ed] bg-[#f5f5f7]/60 p-7"
              >
                <h2 className="font-serif text-[22px] font-medium text-[#1d1d1f]">
                  {pillar.title}
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-[#6e6e73]">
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
