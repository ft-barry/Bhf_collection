import Image from "next/image";
import Link from "next/link";
import type { ShopProduct } from "@/lib/shop/types";
import {
  formatKes,
  getProductImageUrl,
  interleaveProductsByImage,
  resolveProductPrices,
} from "@/lib/product-image";

export default function EditStrip({
  products,
  totalProductCount,
}: {
  products: ShopProduct[];
  totalProductCount: number;
}) {
  const featuredThree = interleaveProductsByImage(products, 3);
  const mobileTwo = featuredThree.slice(0, 2);

  return (
    <section
      aria-label="The edit, authentic and ready"
      className="bg-ground py-8 sm:py-12"
    >
      <div className="container-bhf">
        {/* Desktop Layout: 3-col heading + 3 product cards + right stat */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="pt-1 lg:col-span-3">
            <h2 className="font-serif text-[30px] leading-[1.12] font-medium text-[#382418]">
              The edit,
              <span className="block">authentic &amp; ready.</span>
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-[#6f584a]">
              Handpicked formulas and premium hair essentials. In stock and
              dispatched across Kenya.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 lg:col-span-7">
            {featuredThree.map((product, index) => {
              const imageUrl = getProductImageUrl(product);
              const { retail } = resolveProductPrices(
                product,
                product.variants[0]?.id ?? null
              );

              return (
                <Link
                  key={product.id}
                  href={`/shop/${encodeURIComponent(product.slug)}`}
                  className="group flex min-w-0 flex-col rounded-2xl border border-[#382418]/10 bg-[#faf6ee] p-3.5 transition-colors hover:border-[#382418]/28"
                >
                  <div className="relative aspect-4/5 w-full overflow-hidden rounded-xl bg-[#f2ebda]/60">
                    <Image
                      src={imageUrl}
                      alt={product.name}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 1280px) 22vw, 240px"
                      className="media-zoom h-full w-full object-cover object-center"
                    />
                    {index === 0 && (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-[#8cc9ff] px-2.5 py-0.5 text-[10px] font-semibold text-[#382418]">
                        Bestseller
                      </span>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-2 text-[13px] leading-snug font-medium text-[#382418]">
                    {product.name}
                  </p>
                  <p className="tabular-nums mt-1 text-[13px] text-[#6f584a]">
                    {retail ? formatKes(retail.amount) : "Price on enquiry"}
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="self-center border-l border-[#382418]/12 pl-6 text-left lg:col-span-2">
            <p className="tabular-nums font-serif text-4xl font-medium text-[#382418]">
              {totalProductCount}+
            </p>
            <p className="mt-1 text-xs text-[#6f584a]">Active essentials</p>
          </div>
        </div>

        {/* Mobile & Tablet Layout: Heading + Clean 2-Column Product Grid */}
        <div className="lg:hidden">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-[26px] leading-tight font-medium text-[#382418] sm:text-3xl">
              The edit, authentic &amp; ready.
            </h2>
            <span className="tabular-nums shrink-0 text-xs font-medium text-[#6f584a]">
              {totalProductCount}+ essentials
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {(mobileTwo.length ? featuredThree : []).map((product, index) => {
              const imageUrl = getProductImageUrl(product);
              const { retail } = resolveProductPrices(
                product,
                product.variants[0]?.id ?? null
              );

              return (
                <Link
                  key={product.id}
                  href={`/shop/${encodeURIComponent(product.slug)}`}
                  className={`group block min-w-0 ${
                    index === 2 ? "hidden sm:block" : ""
                  }`}
                >
                  <div className="relative aspect-4/5 w-full overflow-hidden rounded-2xl border border-[#382418]/10 bg-[#faf6ee]">
                    <Image
                      src={imageUrl}
                      alt={product.name}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 640px) 50vw, 33vw"
                      className="media-zoom h-full w-full object-cover object-center"
                    />
                    {index === 0 && (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-[#8cc9ff] px-2.5 py-0.5 text-[10px] font-semibold text-[#382418]">
                        Bestseller
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-[13px] leading-snug font-medium text-[#382418]">
                    {product.name}
                  </p>
                  <p className="tabular-nums mt-0.5 text-[13px] text-[#6f584a]">
                    {retail ? formatKes(retail.amount) : "Price on enquiry"}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
