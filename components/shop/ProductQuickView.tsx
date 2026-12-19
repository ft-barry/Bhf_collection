"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { SwipeSheetModal } from "@/components/ui/MotionPrimitives";
import {
  formatKes,
  getProductImageUrl,
  resolveProductPrices,
} from "@/lib/product-image";
import {
  WHOLESALE_MIX_MIN_QTY,
  resolveVariantTierPricing,
} from "@/lib/pricing";
import { resolveVariantSwatch } from "@/lib/shop/swatches";
import type { ShopProduct } from "@/lib/shop/types";

type ProductQuickViewProps = {
  product: ShopProduct | null;
  onClose: () => void;
};

export default function ProductQuickView({
  product,
  onClose,
}: ProductQuickViewProps) {
  const { addItem, isApprovedWholesale } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product?.variants[0]?.id ?? null
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedVariantId(product?.variants[0]?.id ?? null);
    setQty(1);
    setAdded(false);
  }, [product]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const imageUrl = product ? getProductImageUrl(product) : "";
  const { retail } = product
    ? resolveProductPrices(product, selectedVariantId)
    : { retail: undefined };
  const tier = product
    ? resolveVariantTierPricing(product, selectedVariantId)
    : { retailPrice: null, wholesalePrice: null, savingsPerUnit: 0 };
  const selectedVariant =
    product?.variants.find((v) => v.id === selectedVariantId) ?? null;

  const isWholesaleRateActive =
    tier.wholesalePrice !== null &&
    (isApprovedWholesale || qty >= WHOLESALE_MIX_MIN_QTY);
  const activeUnitPrice = isWholesaleRateActive
    ? tier.wholesalePrice!
    : (tier.retailPrice ?? retail?.amount ?? 0);

  const handleAdd = () => {
    if (!product || !retail) return;

    addItem(
      {
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        variantName: selectedVariant?.name ?? null,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        imageUrl,
        unitPrice: retail.amount,
        wholesalePrice: tier.wholesalePrice,
        currencyCode: "KES",
        quantity: qty,
      },
      { openDrawer: false }
    );

    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setAdded(true);
    closeTimerRef.current = window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 600);
  };

  return (
    <SwipeSheetModal
      open={Boolean(product)}
      onClose={onClose}
      ariaLabelledBy="bhf-quick-view-title"
    >
      {product && (
        <div className="relative text-[#382418]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product preview"
            className="pressable absolute top-0 right-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418] hover:border-[#382418]"
          >
            <X size={18} strokeWidth={1.6} />
          </button>

          <div className="grid gap-7 md:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-[#382418]/12 bg-[#f2ebda] md:col-span-5">
              <div className="relative aspect-4/5 w-full">
                <Image
                  src={imageUrl}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 320px"
                  className="object-cover object-center"
                />
              </div>
            </div>

            <div className="flex min-w-0 flex-col justify-between md:col-span-7">
              <div>
                {product.brand && (
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6f584a]">
                    {product.brand}
                  </p>
                )}

                <h3
                  id="bhf-quick-view-title"
                  className="mt-1.5 pr-12 font-serif text-[28px] leading-tight font-medium text-[#382418] sm:text-[32px]"
                >
                  {product.name}
                </h3>

                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  {retail && (
                    <p className="tabular-nums text-[18px] font-medium text-[#382418]">
                      {formatKes(retail.amount)}
                    </p>
                  )}
                  {tier.wholesalePrice !== null && (
                    <span className="tabular-nums rounded-full border border-[#382418]/15 bg-[#e8dfcc] px-3 py-0.5 text-[12px] font-medium text-[#382418]">
                      3+ pcs: {formatKes(tier.wholesalePrice)}/pc · Save{" "}
                      {formatKes(tier.savingsPerUnit)}
                    </span>
                  )}
                </div>

                {(product.description || product.short_description) && (
                  <p className="mt-3.5 text-[14px] leading-relaxed text-[#6f584a]">
                    {product.description ?? product.short_description}
                  </p>
                )}

                {product.variants.length > 0 && (
                  <div className="mt-6">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                        Select Option
                      </p>
                      {selectedVariant && (
                        <p className="text-[12px] font-medium text-[#382418]">
                          {selectedVariant.name}
                        </p>
                      )}
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {product.variants.map((variant) => {
                        const active = selectedVariantId === variant.id;
                        const swatch = resolveVariantSwatch(variant);
                        const variantPrice = resolveProductPrices(
                          product,
                          variant.id
                        ).retail;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => setSelectedVariantId(variant.id)}
                            aria-label={`Select shade ${variant.name}`}
                            aria-pressed={active}
                            className={`pressable flex min-h-12 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12px] transition-colors ${
                              active
                                ? "border-2 border-[#382418] bg-white font-semibold text-[#382418]"
                                : "border border-[#382418]/20 bg-[#f2ebda]/60 font-medium text-[#382418] hover:border-[#382418]/50"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                aria-hidden="true"
                                style={{ backgroundColor: swatch.hex }}
                                className={`h-3.5 w-3.5 shrink-0 rounded-full ${
                                  swatch.isLight
                                    ? "ring-1 ring-[#382418]/25"
                                    : "ring-1 ring-black/15"
                                }`}
                              />
                              <span className="truncate">{variant.name}</span>
                            </span>
                            {variantPrice && (
                              <span className="tabular-nums shrink-0 text-[11px] text-[#6f584a]">
                                {formatKes(variantPrice.amount)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-7 border-t border-[#382418]/14 pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  {retail && (
                    <div className="inline-flex min-h-11.5 items-center rounded-full border border-[#382418]/25 bg-white px-1">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[#382418]"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="tabular-nums min-w-7 text-center text-[14px] font-medium text-[#382418]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.min(20, q + 1))}
                        aria-label="Increase quantity"
                        className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[#382418]"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  )}

                  {retail ? (
                    <button
                      type="button"
                      onClick={handleAdd}
                      className={`flex-1 ${
                        added
                          ? "pressable inline-flex min-h-11.5 items-center justify-center gap-2 rounded-full bg-[#382418] px-6 text-[14px] font-semibold text-[#f2ebda]"
                          : "btn-cta"
                      }`}
                    >
                      {added ? (
                        <>
                          <Check size={15} />
                          Added to bag
                        </>
                      ) : (
                        <span className="tabular-nums">
                          {qty > 1 ? `Add ${qty} to bag` : "Add to bag"} ·{" "}
                          {formatKes(activeUnitPrice * qty)}
                        </span>
                      )}
                    </button>
                  ) : (
                    <Link
                      href="/contact"
                      onClick={onClose}
                      className="btn-cta flex-1"
                    >
                      Enquire for Pricing
                      <ArrowRight size={15} />
                    </Link>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-5">
                  <Link
                    href={`/shop/${encodeURIComponent(product.slug)}`}
                    onClick={onClose}
                    className="link-underline text-[13px]"
                  >
                    View full product page
                    <ArrowRight size={13} />
                  </Link>
                  <Link
                    href="/wholesale"
                    onClick={onClose}
                    className="link-underline text-[13px] text-[#6f584a]"
                  >
                    Wholesale pricing
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </SwipeSheetModal>
  );
}
