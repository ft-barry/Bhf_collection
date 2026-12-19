"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import {
  calculateCartPricing,
  type CartPricingSummary,
} from "@/lib/pricing";

export type CartItem = {
  key: string;
  productId: string;
  variantId: string | null;
  variantName: string | null;
  slug: string;
  name: string;
  brand: string | null;
  imageUrl: string;
  unitPrice: number;
  wholesalePrice: number | null;
  currencyCode: string;
  quantity: number;
};

export type AddCartItemInput = Omit<
  CartItem,
  "key" | "quantity" | "wholesalePrice"
> & {
  quantity?: number;
  wholesalePrice?: number | null;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  retailSubtotal: number;
  totalSavings: number;
  pricing: CartPricingSummary<CartItem>;
  isApprovedWholesale: boolean;
  currencyCode: string;
  isOpen: boolean;
  hydrated: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: AddCartItemInput, options?: { openDrawer?: boolean }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "bhf_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

function buildCartKey(productId: string, variantId: string | null): string {
  return `${productId}:${variantId ?? "base"}`;
}

function normalizeWholesalePrice(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return value;
  }
  return null;
}

function parseStoredItem(value: unknown): CartItem | null {
  if (typeof value !== "object" || value === null) return null;
  const item = value as Record<string, unknown>;
  const valid =
    typeof item.key === "string" &&
    typeof item.productId === "string" &&
    (item.variantId === null || typeof item.variantId === "string") &&
    (item.variantName === null || typeof item.variantName === "string") &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    (item.brand === null || typeof item.brand === "string") &&
    typeof item.imageUrl === "string" &&
    typeof item.unitPrice === "number" &&
    Number.isFinite(item.unitPrice) &&
    item.unitPrice >= 0 &&
    typeof item.currencyCode === "string" &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= 100;

  if (!valid) return null;

  return {
    key: item.key as string,
    productId: item.productId as string,
    variantId: item.variantId as string | null,
    variantName: item.variantName as string | null,
    slug: item.slug as string,
    name: item.name as string,
    brand: item.brand as string | null,
    imageUrl: item.imageUrl as string,
    unitPrice: item.unitPrice as number,
    wholesalePrice: normalizeWholesalePrice(item.wholesalePrice),
    currencyCode: item.currencyCode as string,
    quantity: item.quantity as number,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [isApprovedWholesale, setIsApprovedWholesale] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const restored = parsed
            .map(parseStoredItem)
            .filter((entry): entry is CartItem => entry !== null);
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(restored);
        }
      }
    } catch {
      // Ignore malformed localStorage entries.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors.
    }
  }, [items, hydrated]);

  // Keep approved wholesale customer status synced with Supabase Auth session
  useEffect(() => {
    let active = true;
    const supabase = createClient();

    const checkWholesaleStatus = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          if (active) setIsApprovedWholesale(false);
          return;
        }
        const { data } = await supabase.rpc("is_approved_wholesale_customer");
        if (active) {
          setIsApprovedWholesale(data === true);
        }
      } catch {
        if (active) setIsApprovedWholesale(false);
      }
    };

    void checkWholesaleStatus();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void checkWholesaleStatus();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (input: AddCartItemInput, options?: { openDrawer?: boolean }) => {
      const quantityToAdd = Math.max(1, Math.min(99, input.quantity ?? 1));
      const key = buildCartKey(input.productId, input.variantId);
      const wholesalePrice = normalizeWholesalePrice(input.wholesalePrice);

      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex === -1) {
          return [
            ...prev,
            {
              key,
              productId: input.productId,
              variantId: input.variantId,
              variantName: input.variantName,
              slug: input.slug,
              name: input.name,
              brand: input.brand,
              imageUrl: input.imageUrl,
              unitPrice: input.unitPrice,
              wholesalePrice,
              currencyCode: input.currencyCode,
              quantity: quantityToAdd,
            },
          ];
        }

        return prev.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                unitPrice: input.unitPrice,
                wholesalePrice:
                  wholesalePrice !== null ? wholesalePrice : item.wholesalePrice,
                imageUrl: input.imageUrl,
                quantity: Math.min(99, item.quantity + quantityToAdd),
              }
            : item
        );
      });

      if (options?.openDrawer !== false) {
        setIsOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }

    const clamped = Math.min(99, Math.floor(quantity));
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: clamped } : item
      )
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const pricing = calculateCartPricing(items, isApprovedWholesale);
    const currencyCode = items[0]?.currencyCode ?? "KES";

    return {
      items,
      itemCount,
      subtotal: pricing.subtotal,
      retailSubtotal: pricing.retailSubtotal,
      totalSavings: pricing.totalSavings,
      pricing,
      isApprovedWholesale,
      currencyCode,
      isOpen,
      hydrated,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [
    items,
    isApprovedWholesale,
    isOpen,
    hydrated,
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
