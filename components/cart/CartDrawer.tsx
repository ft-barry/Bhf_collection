"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { EASE_OUT, ResponsiveSheet } from "@/components/ui/MotionPrimitives";
import { formatKes } from "@/lib/product-image";
import { useCart } from "./CartProvider";

export default function CartDrawer() {
  const {
    items,
    itemCount,
    pricing,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  // Track last line index per productId so multi-shade nudge pill renders once per product
  const lastIndexByProduct = new Map<string, number>();
  pricing.lines.forEach((line, index) => {
    lastIndexByProduct.set(line.item.productId, index);
  });

  return (
    <ResponsiveSheet
      open={isOpen}
      onClose={closeCart}
      desktopSide="right"
      ariaLabel="Shopping bag"
      maxWidthClass="max-w-md"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#382418]/14 bg-[#f2ebda] px-6 py-4 md:pt-[max(1.25rem,env(safe-area-inset-top))] md:pb-5">
        <div>
          <h2 className="font-serif text-[25px] leading-none font-medium text-[#382418]">
            Your Bag
          </h2>
          <p className="tabular-nums mt-1.5 text-[12px] text-[#6f584a]">
            {itemCount} {itemCount === 1 ? "item" : "items"} selected
          </p>
        </div>

        <button
          type="button"
          onClick={closeCart}
          aria-label="Close shopping bag"
          className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#382418]/15 bg-[#faf6ee] text-[#382418] hover:border-[#382418]"
        >
          <X size={18} strokeWidth={1.6} />
        </button>
      </div>

      {/* Body */}
      {items.length > 0 ? (
        <>
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
            <ul className="divide-y divide-[#382418]/12">
              <AnimatePresence initial={false} mode="popLayout">
                {pricing.lines.map((line, index) => {
                  const { item } = line;
                  const showNudge =
                    !line.isWholesaleApplied &&
                    line.neededForWholesale > 0 &&
                    line.wholesaleUnitPrice !== null &&
                    lastIndexByProduct.get(item.productId) === index;

                  return (
                    <motion.li
                      key={item.key}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.22, ease: EASE_OUT }}
                      className="py-4 first:pt-0"
                    >
                      <div className="flex gap-4">
                        <Link
                          href={`/shop/${encodeURIComponent(item.slug)}`}
                          onClick={closeCart}
                          className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-[#382418]/12 bg-[#f2ebda]"
                        >
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="80px"
                            className="object-cover object-center"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              {item.brand && (
                                <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-[#6f584a]">
                                  {item.brand}
                                </p>
                              )}
                              <Link
                                href={`/shop/${encodeURIComponent(item.slug)}`}
                                onClick={closeCart}
                                className="mt-0.5 line-clamp-2 font-serif text-[18px] leading-snug font-medium text-[#382418] transition-opacity hover:opacity-75"
                              >
                                {item.name}
                              </Link>
                              {item.variantName && (
                                <p className="mt-0.5 truncate text-[12px] text-[#6f584a]">
                                  {item.variantName}
                                </p>
                              )}

                              {line.isWholesaleApplied && (
                                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#24563e]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#24563e]">
                                  <Check size={10} strokeWidth={2.5} />
                                  Wholesale Rate Unlocked
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="pressable -mt-1 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#6f584a] hover:bg-[#e8dfcc] hover:text-[#8e2a2a]"
                            >
                              <Trash2 size={15} strokeWidth={1.6} />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="inline-flex items-center rounded-full bg-[#8cc9ff] px-0.5 text-[#382418]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.key, item.quantity - 1)
                                }
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="pressable inline-flex h-9 w-9 items-center justify-center rounded-full text-[#382418] hover:bg-[#382418]/10"
                              >
                                {item.quantity === 1 ? (
                                  <Trash2 size={12} />
                                ) : (
                                  <Minus size={12} />
                                )}
                              </button>
                              <span className="tabular-nums min-w-6.5 text-center text-[12px] font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.key, item.quantity + 1)
                                }
                                aria-label={`Increase quantity of ${item.name}`}
                                className="pressable inline-flex h-9 w-9 items-center justify-center rounded-full text-[#382418] hover:bg-[#382418]/10"
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            <div className="shrink-0 text-right">
                              {line.isWholesaleApplied && (
                                <p className="tabular-nums text-[11px] text-[#6f584a] line-through">
                                  {formatKes(line.originalRetailPrice)}/pc
                                </p>
                              )}
                              <p className="tabular-nums text-[14px] font-semibold text-[#382418]">
                                {formatKes(line.lineTotal)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {showNudge && line.wholesaleUnitPrice !== null && (
                        <div className="mt-3 rounded-xl bg-[#e8dfcc]/80 px-3 py-2 text-[11px] font-medium text-[#382418]">
                          Add {line.neededForWholesale} more (mix any shades) to
                          unlock{" "}
                          <span className="tabular-nums font-semibold">
                            {formatKes(line.wholesaleUnitPrice)}/pc
                          </span>
                        </div>
                      )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </div>

          {/* Footer */}
          <div className="border-t border-[#382418]/14 bg-[#f2ebda] px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {pricing.totalSavings > 0 && (
              <div className="mb-2 flex items-baseline justify-between gap-4 rounded-xl bg-[#24563e]/10 px-3.5 py-2 text-[12px] font-semibold text-[#24563e]">
                <span>Wholesale savings</span>
                <span className="tabular-nums">
                  − {formatKes(pricing.totalSavings)}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[13px] font-medium text-[#6f584a]">
                Subtotal
              </span>
              <span className="tabular-nums font-serif text-[25px] font-medium text-[#382418]">
                {formatKes(pricing.subtotal)}
              </span>
            </div>
            <p className="mt-1 text-[12px] text-[#6f584a]">
              Nairobi &amp; nationwide Kenya delivery confirmed at checkout.
            </p>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="btn-cta mt-5 w-full"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={15} strokeWidth={1.8} />
            </Link>

            <button
              type="button"
              onClick={closeCart}
              className="pressable mt-2 inline-flex min-h-11 w-full items-center justify-center text-[13px] font-medium text-[#6f584a] hover:text-[#382418]"
            >
              Continue Shopping
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col justify-center px-8 py-12 text-left">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
            <ShoppingBag size={20} strokeWidth={1.5} />
          </div>

          <h3 className="mt-5 font-serif text-[26px] leading-tight font-medium text-[#382418]">
            Your bag is empty.
          </h3>

          <p className="mt-2.5 text-[14px] leading-relaxed text-[#6f584a]">
            Explore curated complexion, lip, skincare and Perfect Line Swiss
            lace care essentials to add your favourites.
          </p>

          <div className="mt-7">
            <Link href="/shop" onClick={closeCart} className="btn-cta">
              <span>Explore the Shop</span>
              <ArrowRight size={15} strokeWidth={1.8} />
            </Link>
          </div>
        </div>
      )}
    </ResponsiveSheet>
  );
}
