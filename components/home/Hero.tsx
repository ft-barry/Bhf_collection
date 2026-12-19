import Image from "next/image";
import Link from "next/link";
import { EDITORIAL_ASSETS } from "@/lib/product-image";

function CategoryTileIcon({ slug }: { slug: string }) {
  switch (slug) {
    case "face":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect x="8" y="8" width="8" height="13" rx="2" />
          <path d="M10 8V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3" />
          <path d="M10 13h4" />
        </svg>
      );
    case "lips":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M9 11h6v10H9z" />
          <path d="M10 11V6l4-2v7" />
        </svg>
      );
    case "hair-wig-care":
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M6 19c0-3 1-5 1-8a5 5 0 0 1 10 0c0 3 1 5 1 8" />
          <path d="M9 11a3 3 0 0 1 6 0" />
        </svg>
      );
    default:
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M9 10h6v10a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V10Z" />
          <path d="M10 10V7h4v3" />
          <path d="M12 7V3" />
        </svg>
      );
  }
}

const IN_STOCK_TILES = [
  { slug: "face", label: "Face" },
  { slug: "lips", label: "Lips" },
  { slug: "hair-wig-care", label: "Lace & Wigs" },
  { slug: "skincare", label: "Skincare" },
] as const;

export default function Hero() {
  return (
    <section aria-label="BHF Collection Hero">
      {/* Desktop: Full-Bleed Espresso Band with Seamless Overhead Cosmetics Flatlay */}
      <div className="relative hidden overflow-hidden bg-[#382418] text-[#f2ebda] lg:block">
        {/* Full-bleed flatlay anchored to the right edge so zero orphan seam ever appears */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <Image
            src={EDITORIAL_ASSETS.heroCosmetics}
            alt="Curated BHF Collection foundations, serum dropper, loose powder and lip essentials on dark espresso"
            fill
            priority
            sizes="100vw"
            className="h-full w-full object-cover object-right"
          />
          <div className="absolute inset-y-0 left-0 w-3/5 bg-linear-to-r from-[#382418] via-[#382418]/75 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto grid min-h-112 max-w-7xl grid-cols-12 items-center px-8 py-14 xl:min-h-120">
          <div className="col-span-6 min-w-0 pr-6">
            <p className="hero-enter-sm text-[11px] font-medium uppercase tracking-[0.18em] text-[#f2ebda]/75">
              — Nairobi &amp; Nationwide Kenya
            </p>

            <h1
              className="hero-enter mt-4 font-serif text-[56px] leading-[1.03] font-medium text-[#f2ebda] xl:text-[64px]"
              style={{ ["--reveal-delay" as string]: "60ms" }}
            >
              Beauty worth
              <span className="block italic">
                <span className="relative inline-block pb-1">
                  collecting.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 14"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute right-0 -bottom-0.5 left-0 h-3 w-full"
                  >
                    <path
                      d="M3 10.5C64 4.2 152 3.5 217 8.5"
                      stroke="#8CC9FF"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p
              className="hero-enter mt-5 max-w-md text-[15px] leading-relaxed text-[#f2ebda]/85"
              style={{ ["--reveal-delay" as string]: "120ms" }}
            >
              Curated luxury essentials designed for Kenyan skin.
              High-performance, meticulously sourced, and delivered nationwide.
            </p>

            <div
              className="hero-enter mt-7 flex flex-wrap items-center gap-3.5"
              style={{ ["--reveal-delay" as string]: "180ms" }}
            >
              <Link href="/shop" className="btn-cta">
                Shop Collection
              </Link>

              <Link
                href="/wholesale"
                className="pressable inline-flex min-h-11.5 items-center justify-center rounded-full border border-[#f2ebda]/45 px-6 text-sm font-medium text-[#f2ebda] transition-colors hover:border-[#f2ebda] hover:bg-[#f2ebda]/10"
              >
                Wholesale Hub
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet: Compact Rounded-3xl Espresso Hero Card + In Stock Today */}
      <div className="px-4 pt-3 sm:px-6 sm:pt-5 lg:hidden">
        <div className="mx-auto max-w-3xl rounded-3xl bg-[#382418] px-5 pt-6 pb-5 text-[#f2ebda] sm:px-8 sm:py-8">
          <p className="hero-enter-sm text-[10px] font-medium uppercase tracking-[0.18em] text-[#f2ebda]/75 sm:text-[11px]">
            Nairobi &amp; Nationwide Kenya
          </p>

          <h1
            className="hero-enter mt-3 font-serif text-[34px] leading-[1.08] font-medium text-[#f2ebda] sm:text-[44px]"
            style={{ ["--reveal-delay" as string]: "50ms" }}
          >
            Beauty worth{" "}
            <span className="relative inline-block pb-1 italic">
              collecting.
              <svg
                aria-hidden="true"
                viewBox="0 0 220 14"
                fill="none"
                preserveAspectRatio="none"
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-2.5 w-full sm:h-3"
              >
                <path
                  d="M3 10.5C64 4.2 152 3.5 217 8.5"
                  stroke="#8CC9FF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p
            className="hero-enter mt-3 max-w-xl text-[13px] leading-relaxed text-[#f2ebda]/85 sm:text-[15px]"
            style={{ ["--reveal-delay" as string]: "100ms" }}
          >
            Curated luxury formulations, sourced with integrity and delivered
            straight to your door across Kenya.
          </p>

          <div
            className="hero-enter mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3"
            style={{ ["--reveal-delay" as string]: "140ms" }}
          >
            <Link
              href="/shop"
              className="btn-cta w-full py-3.5 text-sm sm:w-auto sm:px-8"
            >
              Shop Collection
            </Link>

            <Link
              href="/wholesale"
              className="pressable hidden min-h-11.5 items-center justify-center rounded-full border border-[#f2ebda]/45 px-6 text-sm font-medium text-[#f2ebda] transition-colors hover:border-[#f2ebda] hover:bg-[#f2ebda]/10 sm:inline-flex"
            >
              Wholesale Hub
            </Link>
          </div>

          {/* Embedded Alabaster Cream In Stock Today Card (Mobile & Tablet Only) */}
          <div className="mt-5 rounded-2xl bg-[#faf6ee] p-4 text-[#382418] sm:mt-6 sm:p-5">
            <p className="font-serif text-[18px] leading-tight font-medium text-[#382418] sm:text-[20px]">
              In Stock Today
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {IN_STOCK_TILES.map((tile) => (
                <Link
                  key={tile.slug}
                  href={`/shop?category=${encodeURIComponent(tile.slug)}`}
                  className="pressable flex min-h-11 items-center gap-2 rounded-xl border border-[#382418]/14 bg-[#f2ebda]/70 px-3 py-2 text-xs font-medium text-[#382418] transition-colors hover:border-[#382418]/40 hover:bg-[#f2ebda]"
                >
                  <CategoryTileIcon slug={tile.slug} />
                  <span className="truncate">{tile.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
