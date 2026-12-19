import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const editorials = [
  {
    tag: "Sovereign Crown",
    title: "Gilded warmth & curls.",
    summary:
      "Radiant metallic eye palettes and sculpted liner crafted to hold cleanly from studio light to evening.",
    image: "/images/bhf/editorial-crown.webp",
    alt: "Regal Black beauty model wearing a gold sunburst crown",
    href: "/shop?category=eyes",
    ctaLabel: "Shop Eyes",
  },
  {
    tag: "Luminous Poise",
    title: "Quiet studio elegance.",
    summary:
      "Second-skin foundations, balanced contours and soft-focus powders that let natural radiance lead.",
    image: "/images/bhf/editorial-poise.webp",
    alt: "High-fashion African model with glowing skin",
    href: "/shop?category=face",
    ctaLabel: "Shop Face",
  },
  {
    tag: "Gilded Editorial",
    title: "Artistic lip & finish.",
    summary:
      "Velvet matte pigments, diamond glosses and statement shades edited for evening artistry.",
    image: "/images/bhf/editorial-gold.webp",
    alt: "High-fashion artistic portrait of an African model with gilded gold-leaf makeup",
    href: "/shop?category=lips",
    ctaLabel: "Shop Lips",
  },
];

export default function JournalPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
        <section className="border-b border-[#382418]/14 bg-ground py-10 sm:py-14">
          <div className="container-bhf max-w-3xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
              Editorial Archive
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
              Beauty inspiration,
              <span className="block italic">editorial notes.</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#6f584a]">
              Lookbook studies and colour perspectives across complexion, eye,
              lip and hair care from the BHF archive.
            </p>
          </div>
        </section>

        <section className="bg-ground py-14 md:py-20">
          <div className="container-bhf grid gap-6 md:grid-cols-3">
            {editorials.map((entry) => (
              <Link
                key={entry.title}
                href={entry.href}
                className="group flex flex-col rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-4"
              >
                <div className="overflow-hidden rounded-xl bg-[#e8dfcc]">
                  <div className="relative aspect-4/5 min-h-70 w-full">
                    <Image
                      src={entry.image}
                      alt={entry.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="media-zoom object-cover object-[50%_18%]"
                    />
                  </div>
                </div>

                <div className="px-1 pt-5 pb-1">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6f584a]">
                    {entry.tag}
                  </p>

                  <div className="mt-1.5 flex items-start justify-between gap-2">
                    <h2 className="font-serif text-[25px] leading-snug font-medium text-[#382418] transition-opacity duration-200 group-hover:opacity-75">
                      {entry.title}
                    </h2>
                    <ArrowUpRight
                      size={16}
                      className="mt-1.5 shrink-0 text-[#382418] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>

                  <p className="mt-2 text-[14px] leading-relaxed text-[#6f584a]">
                    {entry.summary}
                  </p>

                  <span className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-[#382418] underline decoration-[#382418]/30 underline-offset-4">
                    {entry.ctaLabel}
                    <ArrowRight size={14} className="arrow-nudge" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="container-bhf mt-14 border-t border-[#382418]/14 pt-10">
            <Link href="/shop" className="btn-cta">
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
