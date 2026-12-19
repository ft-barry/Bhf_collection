"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, User, X } from "lucide-react";
import BhfMark from "@/components/ui/BhfMark";

const primaryDrawerLinks = [
  { name: "Home", href: "/" },
  { name: "Shop All", href: "/shop" },
  { name: "Lace & Wigs", href: "/shop?category=hair-wig-care" },
  { name: "Complexion", href: "/shop?category=face" },
  { name: "Wholesale", href: "/wholesale" },
  { name: "Contact", href: "/contact" },
];

type MobileNavDrawerProps = {
  open: boolean;
  onClose: () => void;
  itemCount: number;
  onOpenCart: () => void;
};

export default function MobileNavDrawer({
  open,
  onClose,
  itemCount,
  onOpenCart,
}: MobileNavDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="mobile-nav-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      className="fixed inset-0 z-100 flex"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        className="fixed inset-0 bg-[#382418]/45 backdrop-blur-[2px]"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-dvh w-full max-w-xs flex-col border-r border-[#382418]/15 bg-[#faf6ee] text-[#382418] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#382418]/12 bg-[#f2ebda] px-5 py-3.5">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-2 text-[#382418]"
          >
            <BhfMark tone="espresso" className="h-5 w-5" />
            <span className="font-serif text-[17px] font-medium tracking-[0.12em]">
              BHF COLLECTION
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full text-[#382418] hover:bg-[#e8dfcc]"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <nav
          aria-label="Mobile menu links"
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-4"
        >
          <ul className="divide-y divide-[#382418]/10">
            {primaryDrawerLinks.map((item) => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="flex min-h-12 items-center font-serif text-[22px] font-medium text-[#382418] transition-opacity hover:opacity-70"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-[#382418]/12 pt-4">
            <Link
              href="/account"
              onClick={onClose}
              className="flex min-h-11 items-center gap-2.5 text-[14px] font-medium text-[#382418]"
            >
              <User size={16} strokeWidth={1.6} />
              <span>My Account</span>
            </Link>
          </div>
        </nav>

        <div className="border-t border-[#382418]/12 bg-[#f2ebda] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCart();
            }}
            className="btn-cta w-full"
          >
            <ShoppingBag size={15} strokeWidth={1.7} />
            <span className="tabular-nums">View Bag ({itemCount})</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
