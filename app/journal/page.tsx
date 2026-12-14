import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

const editorials = [
  {
    tag: "SOVEREIGN CROWN",
    title: "Gilded warmth & curls.",
    summary:
      "Radiant gold eye shimmer paired with defined curls that command every room.",
    image: "/images/bhf/editorial-crown.webp",
    alt: "Regal Black beauty model wearing a gold sunburst crown",
  },
  {
    tag: "LUMINOUS POISE",
    title: "Quiet studio elegance.",
    summary:
      "Clean complexion finishes and balanced contours that let natural radiance lead.",
    image: "/images/bhf/editorial-poise.webp",
    alt: "High-fashion African model with glowing skin",
  },
  {
    tag: "GILDED EDITORIAL",
    title: "Artistic gold expression.",
    summary:
      "High-impact metallic pigments crafted for moments that call for artistry.",
    image: "/images/bhf/editorial-gold.webp",
    alt: "High-fashion artistic portrait of an African model with gilded gold-leaf makeup",
  },
];

export default function JournalPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-white pt-28 text-[#1d1d1f] sm:pt-32 lg:pt-24">
        <section className="py-12 sm:py-16">
          <div className="container-premium max-w-3xl">
            <p className="eyebrow">THE BHF JOURNAL</p>
            <h1 className="mt-4 font-serif text-[clamp(2.5rem,5.2vw,4rem)] font-medium leading-[1.06] text-[#1d1d1f]">
              Beauty inspiration,
              <span className="block italic text-[#ec087a]">editorial notes.</span>
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-[#6e6e73] sm:text-[16px]">
              Lookbook studies and colour perspectives across makeup
              and lace wigs from the BHF world.
            </p>
          </div>
        </section>

        <section className="border-t border-[#e8e8ed] py-14 sm:py-20">
          <div className="container-premium grid gap-8 md:grid-cols-3">
            {editorials.map((entry) => (
              <article key={entry.title} className="group">
                <div className="overflow-hidden rounded-2xl bg-[#f5f5f7]">
                  <div className="relative aspect-[4/5] w-full">
                    <Image
                      src={entry.image}
                      alt={entry.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                      className="object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c40665]">
                  {entry.tag}
                </p>
                <h2 className="mt-2 font-serif text-[24px] font-medium text-[#1d1d1f]">
                  {entry.title}
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6e6e73]">
                  {entry.summary}
                </p>
              </article>
            ))}
          </div>

          <div className="container-premium mt-14">
            <Link href="/shop" className="btn-primary">
              Explore the Collection
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
