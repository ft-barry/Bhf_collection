"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { EASE_OUT } from "@/components/ui/MotionPrimitives";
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

export default function ProductDetailClient({
  product,
}: {
  product: ShopProduct;
}) {
  const { items, addItem, isApprovedWholesale } = useCart();

  const resolvedFallback = getProductImageUrl(product);
  const orderedImages = product.images.length
    ? [...product.images].sort(
        (a, b) =>
          Number(b.is_primary) - Number(a.is_primary) ||
          a.display_order - b.display_order
      )
    : [
        {
          id: "studio-packshot",
          image_url: resolvedFallback,
          alt_text: product.name,
          is_primary: true,
          display_order: 0,
        },
      ];

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants[0]?.id ?? null
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [copied, setCopied] = useState(false);

  const addedTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const activeImage = orderedImages[selectedImageIdx] ?? orderedImages[0];
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? null;
  const { retail } = resolveProductPrices(product, selectedVariantId);
  const tier = resolveVariantTierPricing(product, selectedVariantId);

  const existingProductQtyInBag = items
    .filter((item) => item.productId === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);

  const projectedProductQty = existingProductQtyInBag + quantity;
  const isWholesaleApplied =
    tier.wholesalePrice !== null &&
    (isApprovedWholesale || projectedProductQty >= WHOLESALE_MIX_MIN_QTY);

  const activeUnitPrice = isWholesaleApplied
    ? tier.wholesalePrice!
    : (tier.retailPrice ?? retail?.amount ?? 0);

  const addButtonLabel =
    quantity > 1
      ? `Add ${quantity} to bag · ${formatKes(activeUnitPrice * quantity)}`
      : `Add to bag · ${formatKes(activeUnitPrice)}`;

  const subtitleParts = [product.brand, product.subcategory, product.finish].filter(
    Boolean
  );

  const handleAddToBag = () => {
    if (!retail) return;

    addItem(
      {
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        variantName: selectedVariant?.name ?? null,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        imageUrl: orderedImages[0]?.image_url ?? resolvedFallback,
        unitPrice: retail.amount,
        wholesalePrice: tier.wholesalePrice,
        currencyCode: "KES",
        quantity,
      },
      { openDrawer: false }
    );

    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    setJustAdded(true);
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      addedTimerRef.current = null;
    }, 1500);
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} | BHF COLLECTION`,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
      setCopied(true);
      copiedTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimerRef.current = null;
      }, 1800);
    } catch {
      // User dismissed share sheet or clipboard unavailable.
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Vertical Thumbnail Rail (Desktop) + Crisp 4/5 Studio Frame */}
        <div className="lg:col-span-6">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start">
            {orderedImages.length > 1 && (
              <div className="snap-rail gap-2.5 sm:flex-col sm:overflow-visible">
                {orderedImages.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    aria-pressed={idx === selectedImageIdx}
                    className={`pressable relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#faf6ee] transition-opacity ${
                      idx === selectedImageIdx
                        ? "border-2 border-[#382418] opacity-100"
                        : "border border-[#382418]/15 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img.image_url}
                      alt={img.alt_text ?? product.name}
                      fill
                      sizes="64px"
                      className="object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#382418]/14 bg-[#faf6ee]">
              <div className="relative aspect-4/5 w-full">
                <AnimatePresence initial={false} mode="sync">
                  <motion.div
                    key={activeImage.id}
                    initial={{ opacity: 0, scale: 1.015 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={activeImage.image_url}
                      alt={activeImage.alt_text ?? product.name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="h-full w-full object-cover object-center"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Seren-Style Editorial Details & Purchase Stack */}
        <div className="min-w-0 lg:col-span-6">
          <h1 className="font-serif text-3xl leading-[1.08] font-medium text-[#382418] sm:text-4xl">
            {product.name}
          </h1>

          {/* Price + Subtitle */}
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {retail ? (
              <p className="tabular-nums text-lg font-medium text-[#382418]">
                {formatKes(retail.amount)}
              </p>
            ) : (
              <p className="text-base font-medium text-[#6f584a]">
                Price on enquiry
              </p>
            )}
            {subtitleParts.length > 0 && (
              <p className="text-sm text-[#6f584a]">
                {subtitleParts.join(" · ")}
              </p>
            )}
          </div>

          {/* Concise 2-3 Line Description */}
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#6f584a]">
            {product.description ??
              product.short_description ??
              "Curated authentic beauty essential stocked for everyday retail and approved salon restocking across Kenya."}
          </p>

          {/* Selectable Shade / Size / Pack Grid */}
          {product.variants.length > 0 && (
            <div className="mt-6">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
                  Select Shade / Option
                </p>
                {selectedVariant && (
                  <p className="text-xs font-medium text-[#382418]">
                    {selectedVariant.name}
                  </p>
                )}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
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
                      aria-label={`Select ${variant.name}`}
                      aria-pressed={active}
                      className={`pressable flex min-h-15 flex-col justify-between rounded-xl p-3 text-left transition-colors ${
                        active
                          ? "border-2 border-[#382418] bg-white text-[#382418]"
                          : "border border-[#382418]/20 bg-[#faf6ee] text-[#382418] hover:border-[#382418]/45"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: swatch.hex }}
                          className={`h-3.5 w-3.5 shrink-0 rounded-full ${
                            swatch.isLight
                              ? "ring-1 ring-[#382418]/25"
                              : "ring-1 ring-black/15"
                          }`}
                        />
                        <span className="truncate text-xs font-semibold">
                          {variant.name}
                        </span>
                      </span>

                      {variantPrice && (
                        <span className="tabular-nums mt-1.5 text-[11px] text-[#6f584a]">
                          {formatKes(variantPrice.amount)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Warm Cream 3+ Mix-and-Match Tier Callout */}
          {tier.retailPrice !== null && tier.wholesalePrice !== null && (
            <div className="mt-6 rounded-xl border border-[#382418]/14 bg-[#faf6ee] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Mix &amp; Match Savings
                </p>
                {isWholesaleApplied && (
                  <span className="rounded-full bg-[#24563e]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#24563e]">
                    Wholesale rate active
                  </span>
                )}
              </div>

              <div className="mt-2.5 space-y-1.5 text-xs sm:text-[13px]">
                <div
                  className={`flex items-baseline justify-between gap-2 ${
                    !isWholesaleApplied
                      ? "font-semibold text-[#382418]"
                      : "text-[#6f584a]"
                  }`}
                >
                  <span>1–2 pcs</span>
                  <span className="tabular-nums">
                    {formatKes(tier.retailPrice)} each
                  </span>
                </div>

                <div
                  className={`flex flex-wrap items-baseline justify-between gap-2 rounded-lg px-2.5 py-1.5 ${
                    isWholesaleApplied
                      ? "bg-[#e8dfcc] font-semibold text-[#382418]"
                      : "bg-[#f2ebda]/80 text-[#382418]"
                  }`}
                >
                  <span>3+ pcs (mix any shades)</span>
                  <span className="tabular-nums font-semibold">
                    {formatKes(tier.wholesalePrice)} each · Save{" "}
                    {formatKes(tier.savingsPerUnit)}/pc
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Quantity + Full-Width Baby Blue Primary CTA */}
          <div className="mt-6 space-y-2.5">
            {retail ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-13 shrink-0 items-center rounded-full border border-[#382418]/20 bg-[#faf6ee] px-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[#382418]"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="tabular-nums min-w-7 text-center text-sm font-semibold text-[#382418]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                      className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[#382418]"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className={`pressable flex-1 rounded-full py-4 text-sm font-semibold transition-colors sm:text-base ${
                      justAdded
                        ? "bg-[#382418] text-[#f2ebda]"
                        : "bg-[#8cc9ff] text-[#382418] hover:bg-[#74bdff]"
                    }`}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {justAdded ? (
                        <motion.span
                          key="added"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center justify-center gap-2"
                        >
                          <Check size={16} strokeWidth={2} />
                          <span>Added to bag</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key={addButtonLabel}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="tabular-nums"
                        >
                          {addButtonLabel}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>

                {isWholesaleApplied && tier.savingsPerUnit > 0 && (
                  <p className="tabular-nums text-center text-xs font-medium text-[#24563e]">
                    Wholesale rate applied — saving{" "}
                    {formatKes(tier.savingsPerUnit * quantity)} on this
                    selection
                  </p>
                )}
              </>
            ) : (
              <Link
                href="/contact"
                className="btn-cta w-full py-4 text-sm sm:text-base"
              >
                <span>Enquire for Pricing</span>
                <ArrowRight size={15} />
              </Link>
            )}
          </div>

          {/* Warm Oat Authenticity Callout */}
          <div className="mt-6 rounded-xl bg-[#e8dfcc]/70 p-4 text-xs leading-relaxed text-[#382418] sm:text-sm">
            Every product stocked by BHF Collection is sourced directly from
            verified distributors and dispatched from Nairobi across Kenya with
            live KES inventory reservation at checkout.
          </div>

          {/* 3-Item Minimal Trust Row */}
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#382418]/14 pt-5 text-center text-[11px] font-medium text-[#6f584a] sm:text-xs">
            <div className="flex flex-col items-center gap-1.5">
              <ShieldCheck size={16} strokeWidth={1.6} className="text-[#382418]" />
              <span>Authentic Sourced</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Truck size={16} strokeWidth={1.6} className="text-[#382418]" />
              <span>Nairobi &amp; Nationwide</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Wallet size={16} strokeWidth={1.6} className="text-[#382418]" />
              <span>M-Pesa &amp; Card</span>
            </div>
          </div>

          {/* Quiet Utility Links */}
          <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-[#382418]/12 pt-4 text-xs text-[#6f584a]">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-10 items-center gap-1.5 font-medium text-[#382418] underline decoration-[#382418]/30 underline-offset-4"
            >
              {copied ? <Check size={13} /> : <Share2 size={13} />}
              <span>{copied ? "Link copied" : "Share"}</span>
            </button>

            <Link
              href="/wholesale"
              className="inline-flex min-h-10 items-center gap-1.5 font-medium text-[#6f584a] underline decoration-[#382418]/25 underline-offset-4 hover:text-[#382418]"
            >
              Ordering for a salon? Apply for Wholesale
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Add-to-Bag Bar */}
      {retail && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#382418]/15 bg-[#f2ebda] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <button
            type="button"
            onClick={handleAddToBag}
            className={`pressable w-full rounded-full py-3.5 text-sm font-semibold transition-colors ${
              justAdded
                ? "bg-[#382418] text-[#f2ebda]"
                : "bg-[#8cc9ff] text-[#382418] hover:bg-[#74bdff]"
            }`}
          >
            {justAdded ? (
              <span className="inline-flex items-center justify-center gap-1.5">
                <Check size={15} />
                Added to bag
              </span>
            ) : (
              <span className="tabular-nums">{addButtonLabel}</span>
            )}
          </button>
        </div>
      )}
    </>
  );
}
