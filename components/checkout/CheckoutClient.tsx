"use client";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Lock,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { EASE_OUT } from "@/components/ui/MotionPrimitives";
import { calculateCartPricing } from "@/lib/pricing";
import { formatKes } from "@/lib/product-image";
import type { SavedAddress } from "@/lib/addresses";

export type CheckoutUserPrefill = {
  email: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  region: string;
  notes?: string;
  savedAddresses?: SavedAddress[];
  isApprovedWholesale?: boolean;
};

type ConfirmedOrder = {
  order_id: string;
  order_number: string;
  status: string;
  currency_code: string;
  subtotal: number;
  total_amount: number;
  city: string;
};

function generateIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `bhf-${crypto.randomUUID()}`;
  }
  return `bhf-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function CheckoutClient({
  user,
}: {
  user: CheckoutUserPrefill | null;
}) {
  const {
    items,
    itemCount,
    isApprovedWholesale,
    hydrated,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const effectiveApprovedWholesale = Boolean(
    isApprovedWholesale || user?.isApprovedWholesale
  );
  const pricing = calculateCartPricing(items, effectiveApprovedWholesale);
  const subtotal = pricing.subtotal;

  const lastIndexByProduct = new Map<string, number>();
  pricing.lines.forEach((line, index) => {
    lastIndexByProduct.set(line.item.productId, index);
  });

  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const savedAddresses = user?.savedAddresses ?? [];
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    savedAddresses[0]?.id ?? null
  );

  const [recipientName, setRecipientName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [addressLine1, setAddressLine1] = useState(user?.addressLine1 ?? "");
  const [addressLine2, setAddressLine2] = useState(user?.addressLine2 ?? "");
  const [city, setCity] = useState(user?.city || "Nairobi");
  const [region, setRegion] = useState(user?.region || "Nairobi County");
  const [notes, setNotes] = useState(user?.notes ?? "");
  const [agreedToPolicies, setAgreedToPolicies] = useState(false);

  const applySavedAddress = (addr: SavedAddress) => {
    setSelectedAddressId(addr.id);
    setRecipientName(addr.recipient_name);
    setPhone(addr.phone);
    setAddressLine1(addr.address_line_1);
    setAddressLine2(addr.address_line_2 ?? "");
    setCity(addr.city);
    setRegion(addr.region ?? "");
    setNotes(addr.delivery_instructions ?? "");
    setErrorMessage(null);
  };

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [policyError, setPolicyError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null
  );

  const idempotencyRef = useRef<{ fingerprint: string; key: string } | null>(
    null
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !user || items.length === 0) return;

    const trimmedName = recipientName.trim();
    const trimmedPhone = phone.trim();
    const trimmedLine1 = addressLine1.trim();
    const trimmedLine2 = addressLine2.trim();
    const trimmedCity = city.trim();
    const trimmedRegion = region.trim();
    const trimmedNotes = notes.trim();

    if (trimmedName.length < 2) {
      setErrorMessage("Please enter the recipient's full name.");
      return;
    }
    if (trimmedPhone.length < 7) {
      setErrorMessage("Please enter a valid Kenya phone number for delivery.");
      return;
    }
    if (trimmedLine1.length < 3 || trimmedCity.length < 2) {
      setErrorMessage("Please enter your delivery street/estate and town.");
      return;
    }
    if (!agreedToPolicies) {
      setPolicyError(
        "Please agree to the Terms of Service and 7-Day Returns Policy before placing your order."
      );
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    setPolicyError(null);

    const payloadItems = items.map((item) => ({
      product_id: item.productId,
      variant_id: item.variantId,
      quantity: item.quantity,
    }));

    const shippingAddress = {
      recipient_name: trimmedName,
      phone: trimmedPhone,
      address_line_1: trimmedLine1,
      address_line_2: trimmedLine2 || null,
      city: trimmedCity,
      region: trimmedRegion || null,
      country_code: "KE",
    };

    const fingerprint = JSON.stringify({
      items: payloadItems,
      shippingAddress,
      trimmedNotes,
    });

    if (
      !idempotencyRef.current ||
      idempotencyRef.current.fingerprint !== fingerprint
    ) {
      idempotencyRef.current = {
        fingerprint,
        key: generateIdempotencyKey(),
      };
    }

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          idempotency_key: idempotencyRef.current.key,
          currency_code: "KES",
          sales_channel: "retail",
          items: payloadItems,
          shipping_address: shippingAddress,
          customer_phone: trimmedPhone,
          customer_notes: trimmedNotes || null,
        }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        error?: string;
        order_id?: string;
        order_number?: string;
        status?: string;
        currency_code?: string;
        subtotal?: number;
        total_amount?: number;
      };

      if (!response.ok || !data.success || !data.order_number) {
        setErrorMessage(
          data.error ??
            "We couldn't complete your order. Please review your details and try again."
        );
        return;
      }

      setConfirmedOrder({
        order_id: data.order_id ?? "",
        order_number: data.order_number,
        status: data.status ?? "pending",
        currency_code: "KES",
        subtotal: Number(data.subtotal ?? subtotal),
        total_amount: Number(data.total_amount ?? subtotal),
        city: trimmedCity,
      });

      idempotencyRef.current = null;
      clearCart();
    } catch {
      setErrorMessage(
        "Network error while creating your order. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="container-bhf py-12 sm:py-16">
        <div className="max-w-2xl rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#24563e]/10 text-[#24563e]">
            <CheckCircle2 size={22} strokeWidth={1.6} />
          </div>

          <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
            ORDER RESERVED · {confirmedOrder.order_number}
          </p>

          <h1 className="mt-2 font-serif text-3xl leading-[1.08] font-medium text-[#382418] sm:text-4xl">
            Thank you for <span className="italic">your order.</span>
          </h1>

          <p className="mt-4 text-[15px] leading-relaxed text-[#6f584a]">
            Your items have been reserved under order{" "}
            <span className="font-semibold text-[#382418]">
              {confirmedOrder.order_number}
            </span>{" "}
            for delivery to{" "}
            <span className="font-semibold text-[#382418]">
              {confirmedOrder.city}
            </span>
            . Our team will confirm M-Pesa or card payment and dispatch details
            shortly.
          </p>

          <div className="mt-7 grid gap-4 rounded-xl bg-[#e8dfcc]/70 p-5 sm:grid-cols-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6f584a]">
                Order Number
              </p>
              <p className="mt-1 text-[14px] font-semibold text-[#382418]">
                {confirmedOrder.order_number}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6f584a]">
                Total
              </p>
              <p className="tabular-nums mt-1 text-[14px] font-semibold text-[#382418]">
                {formatKes(confirmedOrder.total_amount)}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6f584a]">
                Status
              </p>
              <p className="mt-1 text-[14px] font-semibold capitalize text-[#382418]">
                {confirmedOrder.status}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/account" className="btn-cta">
              View Order in Account
              <ArrowRight size={15} />
            </Link>

            <Link href="/shop" className="link-underline">
              Continue Shopping
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!hydrated) {
    return (
      <section className="container-bhf py-14">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-[#e8dfcc]" />
        <div className="mt-4 h-5 w-96 max-w-full animate-pulse rounded-lg bg-[#faf6ee]" />
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container-bhf py-14 sm:py-20">
        <div className="max-w-2xl rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-8 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
            <ShoppingBag size={20} strokeWidth={1.5} />
          </div>

          <h1 className="mt-6 font-serif text-3xl leading-[1.06] font-medium text-[#382418] sm:text-4xl">
            Your shopping bag <span className="italic">is empty.</span>
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#6f584a]">
            Explore curated makeup, melanin-rich complexion essentials, skincare
            and Perfect Line Swiss lace care to add your selections.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/shop" className="btn-cta">
              Browse the Shop
              <ArrowRight size={15} />
            </Link>

            <Link href="/contact" className="link-underline">
              Wholesale or Order Help
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="container-bhf pt-8 pb-4 sm:pt-12">
        <div className="border-b border-[#382418]/14 pb-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
            Checkout
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
            Complete your <span className="italic">BHF order.</span>
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#6f584a]">
            Stock is reserved immediately upon order confirmation for Nairobi
            and nationwide Kenya dispatch.
          </p>
        </div>
      </section>

      <section className="container-bhf py-8 pb-16 sm:py-10 sm:pb-24">
        {/* Mobile Collapsible Order Summary Accordion */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-[#382418]/14 bg-[#faf6ee] md:hidden">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((prev) => !prev)}
            aria-expanded={mobileSummaryOpen}
            aria-controls="mobile-order-summary"
            className="pressable flex min-h-14 w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
          >
            <span className="flex items-center gap-2 text-[13px] font-medium text-[#382418]">
              <ShoppingBag size={15} className="text-[#382418]" />
              <span className="tabular-nums">
                Order Summary ({itemCount}{" "}
                {itemCount === 1 ? "item" : "items"})
              </span>
              <ChevronDown
                size={15}
                className={`text-[#6f584a] transition-transform duration-200 ease-out ${
                  mobileSummaryOpen ? "rotate-180" : ""
                }`}
              />
            </span>
            <span className="tabular-nums text-[14px] font-semibold text-[#382418]">
              {formatKes(subtotal)}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {mobileSummaryOpen && (
              <motion.div
                id="mobile-order-summary"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="overflow-hidden border-t border-[#382418]/12"
              >
                <div className="px-5 py-4">
                  <ul className="divide-y divide-[#382418]/12">
                    {pricing.lines.map((line, index) => {
                      const { item } = line;
                      const showNudge =
                        !line.isWholesaleApplied &&
                        line.neededForWholesale > 0 &&
                        line.wholesaleUnitPrice !== null &&
                        lastIndexByProduct.get(item.productId) === index;

                      return (
                        <li key={item.key} className="py-3 first:pt-0">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#f2ebda]">
                                <Image
                                  src={item.imageUrl}
                                  alt={item.name}
                                  fill
                                  sizes="48px"
                                  className="object-cover object-center"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-serif text-[16px] font-medium text-[#382418]">
                                  {item.name}
                                </p>
                                <p className="tabular-nums text-[12px] text-[#6f584a]">
                                  Qty {item.quantity}
                                  {item.variantName
                                    ? ` · ${item.variantName}`
                                    : ""}
                                </p>
                                {line.isWholesaleApplied && (
                                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#24563e]/12 px-2 py-0.5 text-[10px] font-semibold text-[#24563e]">
                                    <Check size={9} strokeWidth={2.5} />
                                    Wholesale Rate Unlocked
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="shrink-0 text-right">
                              {line.isWholesaleApplied && (
                                <p className="tabular-nums text-[11px] text-[#6f584a] line-through">
                                  {formatKes(line.originalRetailPrice)}/pc
                                </p>
                              )}
                              <span className="tabular-nums text-[13px] font-semibold text-[#382418]">
                                {formatKes(line.lineTotal)}
                              </span>
                            </div>
                          </div>

                          {showNudge && line.wholesaleUnitPrice !== null && (
                            <p className="mt-2 rounded-lg bg-[#e8dfcc]/80 px-2.5 py-1.5 text-[11px] font-medium text-[#382418]">
                              Add {line.neededForWholesale} more (mix any
                              shades) to unlock{" "}
                              <span className="tabular-nums font-semibold">
                                {formatKes(line.wholesaleUnitPrice)}/pc
                              </span>
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {pricing.totalSavings > 0 && (
                    <div className="mt-3 flex items-baseline justify-between rounded-lg bg-[#24563e]/10 px-3 py-1.5 text-[12px] font-semibold text-[#24563e]">
                      <span>Wholesale savings</span>
                      <span className="tabular-nums">
                        − {formatKes(pricing.totalSavings)}
                      </span>
                    </div>
                  )}

                  <div className="mt-3 flex items-baseline justify-between border-t border-[#382418]/12 pt-3 text-[13px]">
                    <span className="text-[#6f584a]">Subtotal</span>
                    <span className="tabular-nums font-semibold text-[#382418]">
                      {formatKes(subtotal)}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column */}
          <div className="lg:col-span-7">
            {!user ? (
              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7 sm:p-9">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
                  <Lock size={18} strokeWidth={1.5} />
                </div>

                <h2 className="mt-5 font-serif text-[28px] leading-tight font-medium text-[#382418]">
                  Sign in to continue to checkout.
                </h2>

                <p className="mt-2.5 max-w-lg text-[14px] leading-relaxed text-[#6f584a]">
                  Sign in to save your delivery details and track your order.
                  Your shopping bag stays completely intact and you&apos;ll
                  return straight here after signing in.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-6">
                  <Link href="/login?next=/checkout" className="btn-cta">
                    Sign In to Continue
                    <ArrowRight size={15} />
                  </Link>

                  <Link
                    href="/signup?next=/checkout"
                    className="link-underline"
                  >
                    Create an account
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#382418]/12 pb-4">
                  <h2 className="font-serif text-[26px] font-medium text-[#382418]">
                    Delivery Details
                  </h2>
                  <p className="text-[12px] text-[#6f584a]">
                    Signed in as{" "}
                    <span className="font-medium text-[#382418]">
                      {user.email}
                    </span>
                  </p>
                </div>

                <div className="mt-6 space-y-5">
                  {savedAddresses.length > 0 && (
                    <div className="rounded-xl border border-[#382418]/14 bg-[#f2ebda]/65 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#382418]">
                          <MapPin size={13} />
                          Saved Delivery Addresses
                        </p>
                        <Link
                          href="/account"
                          className="text-[12px] font-medium text-[#6f584a] underline underline-offset-4 hover:text-[#382418]"
                        >
                          Manage in Account
                        </Link>
                      </div>

                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {savedAddresses.map((addr) => {
                          const isSelected = selectedAddressId === addr.id;
                          return (
                            <button
                              key={addr.id}
                              type="button"
                              onClick={() => applySavedAddress(addr)}
                              aria-pressed={isSelected}
                              className={`pressable rounded-xl p-3.5 text-left transition-colors ${
                                isSelected
                                  ? "border-2 border-[#382418] bg-white"
                                  : "border border-[#382418]/18 bg-[#faf6ee] hover:bg-[#e8dfcc]/70"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="truncate text-[13px] font-semibold text-[#382418]">
                                  {addr.recipient_name}
                                </p>
                                {addr.is_default && (
                                  <span className="shrink-0 rounded-full bg-[#e8dfcc] px-2 py-0.5 text-[10px] font-semibold text-[#382418]">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 truncate text-[12px] text-[#6f584a]">
                                {addr.address_line_1}
                                {addr.address_line_2
                                  ? `, ${addr.address_line_2}`
                                  : ""}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-[#6f584a]">
                                {addr.city}
                                {addr.region ? `, ${addr.region}` : ""} ·{" "}
                                {addr.phone}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="checkout-name"
                        className="mb-1.5 block text-[13px] font-medium text-[#382418]"
                      >
                        Recipient full name
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={150}
                        autoComplete="name"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="Full name"
                        className="field-bhf"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="mb-1.5 block text-[13px] font-medium text-[#382418]"
                      >
                        Phone number (M-Pesa / delivery)
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        inputMode="tel"
                        required
                        minLength={7}
                        maxLength={40}
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 0712 345 678"
                        className="field-bhf"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address-1"
                      className="mb-1.5 block text-[13px] font-medium text-[#382418]"
                    >
                      Street, estate or building
                    </label>
                    <input
                      id="checkout-address-1"
                      type="text"
                      required
                      minLength={3}
                      maxLength={200}
                      autoComplete="street-address"
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      placeholder="e.g. Westlands Road, Mpaka Plaza"
                      className="field-bhf"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address-2"
                      className="mb-1.5 block text-[13px] font-medium text-[#382418]"
                    >
                      Apartment, floor or landmark{" "}
                      <span className="text-[#6f584a]">(optional)</span>
                    </label>
                    <input
                      id="checkout-address-2"
                      type="text"
                      maxLength={200}
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      placeholder="e.g. Suite 4B, near Sarit"
                      className="field-bhf"
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="mb-1.5 block text-[13px] font-medium text-[#382418]"
                      >
                        City / Town
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        autoComplete="address-level2"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Nairobi"
                        className="field-bhf"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-region"
                        className="mb-1.5 block text-[13px] font-medium text-[#382418]"
                      >
                        County / Region
                      </label>
                      <input
                        id="checkout-region"
                        type="text"
                        maxLength={100}
                        autoComplete="address-level1"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        placeholder="Nairobi County"
                        className="field-bhf"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="mb-1.5 block text-[13px] font-medium text-[#382418]"
                    >
                      Delivery notes{" "}
                      <span className="text-[#6f584a]">(optional)</span>
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={3}
                      maxLength={2000}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Preferred delivery window or rider instructions..."
                      className="field-bhf resize-y"
                    />
                  </div>

                  <div className="space-y-2.5 rounded-xl bg-[#e8dfcc]/70 p-4 text-[13px] text-[#382418]">
                    <div className="flex items-start gap-2.5">
                      <Truck
                        size={15}
                        className="mt-0.5 shrink-0 text-[#382418]"
                      />
                      <span>
                        <strong className="font-semibold">
                          Nairobi &amp; Nationwide Kenya Delivery:
                        </strong>{" "}
                        Stock is reserved immediately upon order confirmation.
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CreditCard
                        size={15}
                        className="mt-0.5 shrink-0 text-[#382418]"
                      />
                      <span>
                        <strong className="font-semibold">
                          M-Pesa &amp; Card Ready:
                        </strong>{" "}
                        Authoritative KES totals confirmed with your BHF order
                        number.
                      </span>
                    </div>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      aria-live="polite"
                      className="rounded-xl border border-[#8e2a2a]/30 bg-[#8e2a2a]/6 px-4 py-3 text-[13px] text-[#8e2a2a]"
                    >
                      {errorMessage}
                    </div>
                  )}

                  {/* Policy Agreement Checkbox */}
                  <div className="rounded-xl border border-[#382418]/14 bg-[#f2ebda]/70 p-4">
                    <label
                      htmlFor="checkout-policy-agreement"
                      className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-[#382418]"
                    >
                      <input
                        id="checkout-policy-agreement"
                        type="checkbox"
                        checked={agreedToPolicies}
                        onChange={(e) => {
                          setAgreedToPolicies(e.target.checked);
                          if (e.target.checked) setPolicyError(null);
                        }}
                        aria-invalid={policyError ? true : undefined}
                        aria-describedby={
                          policyError ? "checkout-policy-error" : undefined
                        }
                        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-[#382418]/40 accent-[#382418]"
                      />
                      <span>
                        I agree to the{" "}
                        <Link
                          href="/policies/terms"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold underline underline-offset-4 hover:opacity-75"
                        >
                          Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link
                          href="/policies/returns"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold underline underline-offset-4 hover:opacity-75"
                        >
                          7-Day Returns Policy
                        </Link>{" "}
                        (unopened items only).
                      </span>
                    </label>

                    {policyError && (
                      <p
                        id="checkout-policy-error"
                        role="alert"
                        aria-live="polite"
                        className="mt-2.5 pl-8 text-[12px] font-medium text-[#8e2a2a]"
                      >
                        {policyError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-cta tabular-nums w-full py-4 text-sm disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                  >
                    {submitting
                      ? "Reserving your order..."
                      : `Place Order · ${formatKes(subtotal)}`}
                    {!submitting && <ArrowRight size={15} />}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right column: Desktop Order Summary */}
          <aside className="hidden rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-7 md:block lg:col-span-5">
            <div className="flex items-baseline justify-between border-b border-[#382418]/12 pb-4">
              <h2 className="font-serif text-[24px] font-medium text-[#382418]">
                Order Summary
              </h2>
              <Link href="/shop" className="link-underline text-[12px]">
                Add more
              </Link>
            </div>

            <ul className="mt-5 divide-y divide-[#382418]/12">
              {pricing.lines.map((line, index) => {
                const { item } = line;
                const showNudge =
                  !line.isWholesaleApplied &&
                  line.neededForWholesale > 0 &&
                  line.wholesaleUnitPrice !== null &&
                  lastIndexByProduct.get(item.productId) === index;

                return (
                  <li key={item.key} className="py-4 first:pt-0">
                    <div className="flex gap-3.5">
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f2ebda]">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-cover object-center"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-serif text-[17px] font-medium text-[#382418]">
                              {item.name}
                            </p>
                            {item.variantName && (
                              <p className="truncate text-[12px] text-[#6f584a]">
                                {item.variantName}
                              </p>
                            )}
                            {line.isWholesaleApplied && (
                              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#24563e]/12 px-2 py-0.5 text-[10px] font-semibold text-[#24563e]">
                                <Check size={9} strokeWidth={2.5} />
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
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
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
                            <span className="tabular-nums min-w-6 text-center text-[12px] font-semibold">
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
                            <p className="tabular-nums text-[13px] font-semibold text-[#382418]">
                              {formatKes(line.lineTotal)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {showNudge && line.wholesaleUnitPrice !== null && (
                      <p className="mt-2.5 rounded-xl bg-[#e8dfcc]/80 px-3 py-1.5 text-[11px] font-medium text-[#382418]">
                        Add {line.neededForWholesale} more (mix any shades) to
                        unlock{" "}
                        <span className="tabular-nums font-semibold">
                          {formatKes(line.wholesaleUnitPrice)}/pc
                        </span>
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 space-y-2.5 border-t border-[#382418]/12 pt-5 text-[14px]">
              {pricing.totalSavings > 0 && (
                <div className="flex justify-between rounded-xl bg-[#24563e]/10 px-3 py-2 text-[13px] font-semibold text-[#24563e]">
                  <span>Wholesale savings</span>
                  <span className="tabular-nums">
                    − {formatKes(pricing.totalSavings)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#6f584a]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#382418]">
                  {formatKes(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#6f584a]">
                <span>Delivery</span>
                <span>Confirmed on dispatch</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#382418]/12 pt-3">
                <span className="font-semibold text-[#382418]">Total</span>
                <span className="tabular-nums font-serif text-[25px] font-medium text-[#382418]">
                  {formatKes(subtotal)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
