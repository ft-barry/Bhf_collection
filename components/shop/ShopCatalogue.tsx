"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Search, ShoppingBag } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import ProductQuickView from "@/components/shop/ProductQuickView";
import type { ShopCategory, ShopProduct } from "@/lib/shop/types";

type ShopCatalogueProps = {
  categories: ShopCategory[];
  products: ShopProduct[];
  initialCategory?: string;
  initialProduct?: string;
  initialSearch?: string;
};

export default function ShopCatalogue({
  categories,
  products,
  initialCategory,
  initialProduct,
  initialSearch,
}: ShopCatalogueProps) {
  const validInitialSlug = useMemo(() => {
    if (!initialCategory) return "all";
    const match = categories.find(
      (c) => c.slug.toLowerCase() === initialCategory.toLowerCase()
    );
    return match ? match.slug : "all";
  }, [categories, initialCategory]);

  const [selectedSlug, setSelectedSlug] = useState<string>(validInitialSlug);
  const [search, setSearch] = useState(initialSearch ?? "");
  const [activeProduct, setActiveProduct] = useState<ShopProduct | null>(() => {
    if (!initialProduct) return null;
    return (
      products.find(
        (p) => p.slug.toLowerCase() === initialProduct.toLowerCase()
      ) ?? null
    );
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedSlug(validInitialSlug);
  }, [validInitialSlug]);

  useEffect(() => {
    if (initialSearch !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch(initialSearch);
    }
  }, [initialSearch]);

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedSlug) ?? null,
    [categories, selectedSlug]
  );

  const syncUrl = useCallback(
    (slug: string, productSlug?: string | null, query?: string) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (slug && slug !== "all") {
        url.searchParams.set("category", slug);
      } else {
        url.searchParams.delete("category");
      }
      if (productSlug) {
        url.searchParams.set("product", productSlug);
      } else {
        url.searchParams.delete("product");
      }
      if (query !== undefined) {
        if (query.trim()) url.searchParams.set("q", query.trim());
        else url.searchParams.delete("q");
      }
      window.history.replaceState({}, "", `${url.pathname}${url.search}`);
    },
    []
  );

  const handleSelectCategory = (slug: string) => {
    setSelectedSlug(slug);
    syncUrl(slug, activeProduct?.slug ?? null);
  };

  const handleOpenProduct = (product: ShopProduct) => {
    setActiveProduct(product);
    syncUrl(selectedSlug, product.slug);
  };

  const handleCloseProduct = () => {
    setActiveProduct(null);
    syncUrl(selectedSlug, null);
  };

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        selectedSlug === "all" ||
        (selectedCategoryObj?.slug === "wholesale-hub"
          ? product.prices.some((p) => p.sales_channel === "wholesale") ||
            product.category_id === selectedCategoryObj.id ||
            product.variants.some(
              (v) => v.attributes?.sales_channel === "wholesale"
            )
          : product.category_id === selectedCategoryObj?.id);

      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = [
        product.name,
        product.brand,
        product.subcategory,
        product.finish,
        product.short_description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [products, search, selectedSlug, selectedCategoryObj]);

  const tabItems = useMemo(
    () => [
      { slug: "all", label: `All (${products.length})` },
      ...categories.map((cat) => ({ slug: cat.slug, label: cat.name })),
    ],
    [categories, products.length]
  );

  return (
    <section
      id="catalogue"
      aria-label="Product catalogue"
      className="container-bhf py-6 md:py-8"
    >
      {/* Quiet Underline Filter Tabs + Search */}
      <div className="flex flex-col gap-4 border-b border-[#382418]/14 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="snap-rail gap-6 pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0"
        >
          {tabItems.map((tab) => {
            const active = selectedSlug === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectCategory(tab.slug)}
                className={`relative min-h-11 shrink-0 whitespace-nowrap pb-2 text-[13px] transition-colors ${
                  active
                    ? "font-semibold text-[#382418]"
                    : "font-medium text-[#6f584a] hover:text-[#382418]"
                }`}
              >
                {tab.label}
                {active && (
                  <motion.span
                    layoutId="shop-category-underline"
                    transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#382418]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="relative w-full shrink-0 lg:max-w-72.5">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6f584a]"
          />
          <input
            type="search"
            enterKeyHint="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              syncUrl(
                selectedSlug,
                activeProduct?.slug ?? null,
                event.target.value
              );
            }}
            placeholder="Search products, shades, brands..."
            aria-label="Search products"
            className="field-bhf rounded-full pl-10 pr-4"
          />
        </div>
      </div>

      {/* Results bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#6f584a]">
        <p className="tabular-nums">
          Showing{" "}
          <span className="font-semibold text-[#382418]">
            {filteredProducts.length}
          </span>{" "}
          {filteredProducts.length === 1 ? "product" : "products"}
          {selectedCategoryObj ? ` in ${selectedCategoryObj.name}` : ""}
        </p>

        {(selectedSlug !== "all" || search.trim() !== "") && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              handleSelectCategory("all");
              syncUrl("all", null, "");
            }}
            className="pressable inline-flex min-h-11 items-center text-[13px] font-medium text-[#382418] underline decoration-[#382418]/35 underline-offset-4"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* 2 cols mobile / 3 cols tablet / 4 cols desktop */}
      {filteredProducts.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryLabel={
                product.category_id
                  ? categoryById.get(product.category_id)?.name
                  : null
              }
              onSelectShade={handleOpenProduct}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-[#382418]/14 bg-[#faf6ee] px-6 py-14 text-left sm:px-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
            <ShoppingBag size={20} strokeWidth={1.5} />
          </div>

          <h2 className="mt-5 font-serif text-[28px] font-medium text-[#382418]">
            {products.length === 0
              ? "The collection is being updated."
              : "No matching products found."}
          </h2>

          <p className="mt-2.5 max-w-lg text-[14px] leading-relaxed text-[#6f584a]">
            {products.length === 0
              ? "Active products in your catalogue will display here with live shade options and KES pricing."
              : "Try searching a different shade, brand, or clearing the active category filter."}
          </p>

          <div className="mt-6">
            {products.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  handleSelectCategory("all");
                  syncUrl("all", null, "");
                }}
                className="btn-cta"
              >
                Show All Products
              </button>
            ) : (
              <Link href="/contact" className="btn-cta">
                Enquire with BHF
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Quick View / Shade Picker Sheet */}
      <ProductQuickView product={activeProduct} onClose={handleCloseProduct} />
    </section>
  );
}
