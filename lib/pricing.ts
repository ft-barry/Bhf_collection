import { resolveProductPrices } from "@/lib/product-image";
import type { ShopProduct } from "@/lib/shop/types";

export const WHOLESALE_MIX_MIN_QTY = 3;

export type PriceableCartItem = {
  key: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  unitPrice: number;
  wholesalePrice?: number | null;
};

export type CartLinePricing<T extends PriceableCartItem = PriceableCartItem> = {
  item: T;
  productTotalQty: number;
  originalRetailPrice: number;
  wholesaleUnitPrice: number | null;
  effectiveUnitPrice: number;
  isWholesaleApplied: boolean;
  lineTotal: number;
  lineSavings: number;
  neededForWholesale: number;
};

export type CartPricingSummary<T extends PriceableCartItem = PriceableCartItem> = {
  lines: CartLinePricing<T>[];
  byKey: Record<string, CartLinePricing<T>>;
  subtotal: number;
  retailSubtotal: number;
  totalSavings: number;
  hasAnyWholesaleApplied: boolean;
};

/**
 * Mirrors server-side `public.create_checkout_order` Mix-and-Match 3+ pricing:
 * - Aggregates total quantity per `productId` across all shades/variants.
 * - Applies active wholesale unit price when `isApprovedWholesale` is true OR
 *   `productTotalQty >= 3` (falling back to retail when no lower wholesale rate exists).
 */
export function calculateCartPricing<T extends PriceableCartItem>(
  items: T[],
  isApprovedWholesale = false
): CartPricingSummary<T> {
  const productTotals = new Map<string, number>();

  for (const item of items) {
    productTotals.set(
      item.productId,
      (productTotals.get(item.productId) ?? 0) + item.quantity
    );
  }

  let subtotal = 0;
  let retailSubtotal = 0;
  let totalSavings = 0;
  let hasAnyWholesaleApplied = false;

  const lines: CartLinePricing<T>[] = [];
  const byKey: Record<string, CartLinePricing<T>> = {};

  for (const item of items) {
    const originalRetailPrice = Number(item.unitPrice) || 0;
    const rawWholesale =
      typeof item.wholesalePrice === "number" &&
      Number.isFinite(item.wholesalePrice) &&
      item.wholesalePrice >= 0
        ? item.wholesalePrice
        : null;

    const hasDiscountedWholesale =
      rawWholesale !== null && rawWholesale < originalRetailPrice;
    const wholesaleUnitPrice = hasDiscountedWholesale ? rawWholesale : null;

    const productTotalQty =
      productTotals.get(item.productId) ?? item.quantity;

    const isWholesaleApplied =
      wholesaleUnitPrice !== null &&
      (isApprovedWholesale || productTotalQty >= WHOLESALE_MIX_MIN_QTY);

    const effectiveUnitPrice = isWholesaleApplied
      ? wholesaleUnitPrice
      : originalRetailPrice;

    const lineRetailTotal = originalRetailPrice * item.quantity;
    const lineTotal = effectiveUnitPrice * item.quantity;
    const lineSavings = Math.max(0, lineRetailTotal - lineTotal);

    const neededForWholesale =
      wholesaleUnitPrice !== null && !isApprovedWholesale
        ? Math.max(0, WHOLESALE_MIX_MIN_QTY - productTotalQty)
        : 0;

    if (isWholesaleApplied) {
      hasAnyWholesaleApplied = true;
    }

    subtotal += lineTotal;
    retailSubtotal += lineRetailTotal;
    totalSavings += lineSavings;

    const linePricing: CartLinePricing<T> = {
      item,
      productTotalQty,
      originalRetailPrice,
      wholesaleUnitPrice,
      effectiveUnitPrice,
      isWholesaleApplied,
      lineTotal,
      lineSavings,
      neededForWholesale,
    };

    lines.push(linePricing);
    byKey[item.key] = linePricing;
  }

  return {
    lines,
    byKey,
    subtotal,
    retailSubtotal,
    totalSavings,
    hasAnyWholesaleApplied,
  };
}

/**
 * Resolves the active retail & discounted wholesale KES unit prices for a product/variant.
 */
export function resolveVariantTierPricing(
  product: ShopProduct,
  variantId?: string | null
): {
  retailPrice: number | null;
  wholesalePrice: number | null;
  savingsPerUnit: number;
} {
  const { retail, wholesale } = resolveProductPrices(product, variantId);
  const retailPrice = retail ? Number(retail.amount) : null;
  const candidateWholesale = wholesale ? Number(wholesale.amount) : null;

  const wholesalePrice =
    retailPrice !== null &&
    candidateWholesale !== null &&
    candidateWholesale < retailPrice
      ? candidateWholesale
      : null;

  const savingsPerUnit =
    retailPrice !== null && wholesalePrice !== null
      ? Math.max(0, retailPrice - wholesalePrice)
      : 0;

  return {
    retailPrice,
    wholesalePrice,
    savingsPerUnit,
  };
}
