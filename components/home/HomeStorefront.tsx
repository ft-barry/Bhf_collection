"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { ShopCategory, ShopProduct } from "@/lib/shop/types";
import { interleaveProductsByImage } from "@/lib/product-image";
import ProductCard from "@/components/shop/ProductCard";
import ProductQuickView from "@/components/shop/ProductQuickView";
import LaceSpotlightBanner from "@/components/home/LaceSpotlightBanner";
import WholesaleBanner from "@/components/home/WholesaleBanner";
import { EASE_SILK, ScrollReveal } from "@/components/ui/MotionPrimitives";

const BESTSELLER_SLUGS = [
  "face",
  "lips",
  "hair-wig-care",
  "skincare",
  "eyes",
] as const;

export default function HomeStorefront({
  categories,
  products,
}: {
  categories: ShopCategory[];
  products: ShopProduct[];
}) {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [quickViewProduct, setQuickViewProduct] = useState<ShopProduct | null>(
    null
  );

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const visibleTabs = useMemo(() => {
    const bySlug = new Map(categories.map((c) => [c.slug, c]));
    const ordered: Array<{ slug: string; label: string }> = [
      { slug: "all", label: "All" },
    ];
    for (const slug of BESTSELLER_SLUGS) {
      const cat = bySlug.get(slug);
      if (cat) {
        ordered.push({ slug: cat.slug, label: cat.name });
      }
    }
    return ordered;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const selectedCategory =
      categories.find((c) => c.slug === activeTab) ?? null;

    const pool =
      activeTab === "all"
        ? products
        : products.filter(
            (product) => product.category_id === selectedCategory?.id
          );
    return interleaveProductsByImage(pool, 8, activeTab === "all" ? 3 : 0);
  }, [categories, products, activeTab]);

  const viewAllHref =
    activeTab === "all"
      ? "/shop"
      : `/shop?category=${encodeURIComponent(activeTab)}`;

  return (
    <>
      {/* Tabbed Weekly Best Sellers */}
      <section
        aria-label="Weekly Best Sellers"
        className="border-t border-[#382418]/12 bg-ground py-12 sm:py-16"
      >
        <div className="container-bhf">
          <ScrollReveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
                  Shop By Category
                </p>
                <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#382418] sm:text-4xl">
                  Weekly Best Sellers
                </h2>
              </div>

              <Link
                href={viewAllHref}
                className="link-underline self-start sm:self-auto"
              >
                <span>View all products</span>
                <ArrowRight size={14} strokeWidth={1.7} />
              </Link>
            </div>

            {/* Horizontal Category Filter Pills with Sliding Active Indicator */}
            <div
              role="tablist"
              aria-label="Filter Weekly Best Sellers by category"
              className="snap-rail mt-6 gap-2 pb-1"
            >
              {visibleTabs.map((tab) => {
                const selected = activeTab === tab.slug;
                return (
                  <button
                    key={tab.slug}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.slug)}
                    className={`pressable relative inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-xs font-medium transition-colors ${
                      selected
                        ? "border-[#382418] text-[#f2ebda]"
                        : "border-[#382418]/16 bg-[#faf6ee] text-[#382418] hover:border-[#382418]/45"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="weekly-bestsellers-pill"
                        transition={{
                          type: "spring",
                          stiffness: 460,
                          damping: 36,
                        }}
                        className="absolute inset-0 rounded-full bg-[#382418]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* 2-col mobile / 3-col tablet / 4-col desktop grid */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: EASE_SILK }}
              className="mt-7 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
            >
              {filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  className="min-w-0"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.36,
                    delay: Math.min(index * 0.045, 0.22),
                    ease: EASE_SILK,
                  }}
                >
                  <ProductCard
                    product={product}
                    categoryLabel={
                      product.category_id
                        ? categoryById.get(product.category_id)?.name
                        : null
                    }
                    onSelectShade={setQuickViewProduct}
                  />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Perfect Line Swiss Lace Care Split */}
      <LaceSpotlightBanner />

      {/* Dark Espresso Wholesale Band */}
      <WholesaleBanner />

      {/* Shared Quick View & Shade Picker Bottom Sheet / Modal */}
      <ProductQuickView
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
