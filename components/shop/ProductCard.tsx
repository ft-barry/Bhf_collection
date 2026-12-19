"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { EASE_OUT, SPRING_STEPPER } from "@/components/ui/MotionPrimitives";
import {
  formatKes,
  getProductImageUrl,
  resolveProductPrices,
} from "@/lib/product-image";
import { resolveVariantTierPricing } from "@/lib/pricing";
import { resolveVariantSwatch } from "@/lib/shop/swatches";
import type { ShopProduct } from "@/lib/shop/types";

type ProductCardProps = {
  product: ShopProduct;
  categoryLabel?: string | null;
  onSelectShade?: (product: ShopProduct) => void;
};

export default function ProductCard({
  product,
  categoryLabel,
  onSelectShade,
}: ProductCardProps) {
  const { items, addItem, updateQuantity } = useCart();

  const imageUrl = getProductImageUrl(product);
  const hasMultipleVariants = product.variants.length > 1;
  const defaultVariant = product.variants[0] ?? null;
  const { retail } = resolveProductPrices(product, defaultVariant?.id ?? null);
  const { wholesalePrice } = resolveVariantTierPricing(
    product,
    defaultVariant?.id ?? null
  );

  const defaultKey = `${product.id}:${defaultVariant?.id ?? "base"}`;
  const matchingSingleItem = !hasMultipleVariants
    ? items.find((item) => item.key === defaultKey)
    : undefined;
  const multiVariantQty = hasMultipleVariants
    ? items
        .filter((item) => item.productId === product.id)
        .reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const isInBag = Boolean(matchingSingleItem) || multiVariantQty > 0;
  const subtitle =
    [product.brand, product.subcategory ?? categoryLabel]
      .filter(Boolean)
      .join(" · ") || product.finish;

  const handleDirectAdd = () => {
    if (!retail) return;
    addItem(
      {
        productId: product.id,
        variantId: defaultVariant?.id ?? null,
        variantName: defaultVariant?.name ?? null,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        imageUrl,
        unitPrice: retail.amount,
        wholesalePrice,
        currencyCode: "KES",
        quantity: 1,
      },
      { openDrawer: false }
    );
  };

  return (
    <article
      className={`group flex min-w-0 flex-col rounded-2xl border bg-[#faf6ee] p-3 transition-[border-color] duration-200 ${
        isInBag ? "border-[#382418]/40" : "border-[#382418]/14"
      }`}
    >
      {/* Studio Packshot Frame */}
      <Link
        href={`/shop/${encodeURIComponent(product.slug)}`}
        className="relative block overflow-hidden rounded-xl bg-[#f2ebda]"
      >
        <div className="relative aspect-4/5 w-full">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="media-zoom h-full w-full object-cover object-center"
          />
        </div>

        {product.variants.length > 0 && (
          <span className="tabular-nums absolute bottom-2 left-2 rounded-full border border-[#382418]/12 bg-[#faf6ee]/95 px-2.5 py-0.5 text-[10px] font-medium text-[#382418]">
            {product.variants.length}{" "}
            {product.variants.length === 1 ? "shade" : "shades"}
          </span>
        )}
      </Link>

      {/* Product Metadata */}
      <div className="mt-3 flex min-w-0 flex-1 flex-col justify-between">
        <div className="min-w-0">
          {subtitle && (
            <p className="truncate text-[11px] text-[#6f584a]">{subtitle}</p>
          )}

          <Link
            href={`/shop/${encodeURIComponent(product.slug)}`}
            title={product.name}
            className="mt-1 line-clamp-2 font-serif text-[18px] leading-snug font-medium text-[#382418] transition-opacity duration-150 group-hover:opacity-75 sm:text-[19px]"
          >
            {product.name}
          </Link>

          {product.variants.length > 0 && (
            <div
              aria-label={`${product.variants.length} shades`}
              className="mt-2 flex items-center gap-1.5"
            >
              {product.variants.slice(0, 5).map((variant) => {
                const swatch = resolveVariantSwatch(variant);
                return (
                  <span
                    key={variant.id}
                    title={variant.name}
                    style={{ backgroundColor: swatch.hex }}
                    className={`h-3 w-3 shrink-0 rounded-full ${
                      swatch.isLight
                        ? "ring-1 ring-[#382418]/25"
                        : "ring-1 ring-black/15"
                    }`}
                  />
                );
              })}
              {product.variants.length > 5 && (
                <span className="tabular-nums text-[10px] font-medium text-[#6f584a]">
                  +{product.variants.length - 5}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Price + Outlined Pill → Baby Blue Active Stepper */}
        <div className="mt-3.5 pt-1">
          <p className="tabular-nums mb-2.5 text-[14px] font-semibold text-[#382418]">
            {retail ? formatKes(retail.amount) : "Price on enquiry"}
          </p>

          {!retail ? (
            <button
              type="button"
              disabled
              className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-full border border-[#382418]/12 bg-[#e8dfcc]/60 px-3 text-[12px] font-medium text-[#6f584a]"
            >
              Out of stock
            </button>
          ) : hasMultipleVariants ? (
            <button
              type="button"
              onClick={() => onSelectShade?.(product)}
              className={
                multiVariantQty > 0
                  ? "pressable inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[#8cc9ff] px-3 text-[12px] font-semibold text-[#382418] hover:bg-[#74bdff]"
                  : "btn-card-add"
              }
            >
              <Plus size={13} strokeWidth={2} />
              <span className="tabular-nums truncate">
                {multiVariantQty > 0
                  ? `${multiVariantQty} in bag · Shades`
                  : "Select shade"}
              </span>
            </button>
          ) : (
            <div className="relative min-h-11 w-full">
              <AnimatePresence mode="popLayout" initial={false}>
                {matchingSingleItem ? (
                  <motion.div
                    key="stepper"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={SPRING_STEPPER}
                    className="flex h-11 w-full items-center justify-between rounded-full bg-[#8cc9ff] px-1 text-[#382418]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          matchingSingleItem.key,
                          matchingSingleItem.quantity - 1
                        )
                      }
                      aria-label={
                        matchingSingleItem.quantity === 1
                          ? `Remove ${product.name} from bag`
                          : `Decrease quantity of ${product.name}`
                      }
                      className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[#382418] hover:bg-[#382418]/10"
                    >
                      {matchingSingleItem.quantity === 1 ? (
                        <Trash2 size={14} strokeWidth={1.8} />
                      ) : (
                        <Minus size={14} strokeWidth={1.8} />
                      )}
                    </button>

                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={matchingSingleItem.quantity}
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.14, ease: EASE_OUT }}
                        className="tabular-nums text-[13px] font-semibold"
                      >
                        {matchingSingleItem.quantity}
                      </motion.span>
                    </AnimatePresence>

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          matchingSingleItem.key,
                          matchingSingleItem.quantity + 1
                        )
                      }
                      aria-label={`Increase quantity of ${product.name}`}
                      className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[#382418] hover:bg-[#382418]/10"
                    >
                      <Plus size={14} strokeWidth={1.8} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="add"
                    type="button"
                    onClick={handleDirectAdd}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={SPRING_STEPPER}
                    className="btn-card-add"
                  >
                    <Plus size={13} strokeWidth={2} />
                    <span>Add to bag</span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
