"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/components/cart/CartProvider";
import BhfMark from "@/components/ui/BhfMark";
import MobileNavDrawer from "@/components/layout/MobileNavDrawer";
import { EASE_OUT } from "@/components/ui/MotionPrimitives";

const desktopNavLinks = [
  { name: "Shop", href: "/shop" },
  { name: "Lace & Wigs", href: "/shop?category=hair-wig-care" },
  { name: "Complexion", href: "/shop?category=face" },
  { name: "Wholesale", href: "/wholesale" },
];

const quickSearches = [
  { label: "Perfect Line Swiss", href: "/shop?category=hair-wig-care" },
  { label: "Face & Complexion", href: "/shop?category=face" },
  { label: "Lips", href: "/shop?category=lips" },
  { label: "Skincare", href: "/shop?category=skincare" },
  { label: "Wholesale Hub", href: "/shop?category=wholesale-hub" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCart } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const frame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  };

  const isActive = (href: string) => {
    if (href.includes("?")) return false;
    return pathname === href;
  };

  return (
    <>
      {/* 100% Solid Opaque Sticky Single-Row Header */}
      <header className="sticky top-0 z-50 border-b border-[#382418]/12 bg-[#f2ebda]">
        {/* Desktop & Tablet Single Row */}
        <div className="mx-auto hidden h-16 max-w-7xl items-center justify-between gap-6 px-6 md:flex lg:px-8">
          <Link
            href="/"
            aria-label="BHF Collection Home"
            className="shrink-0 whitespace-nowrap font-serif text-[20px] font-medium tracking-[0.06em] text-[#382418]"
          >
            BHF COLLECTION
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-6 lg:gap-8"
          >
            {desktopNavLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap text-[13px] transition-opacity duration-150 ${
                    active
                      ? "font-semibold text-[#382418] underline decoration-[#382418]/40 underline-offset-4"
                      : "font-medium text-[#382418]/80 hover:text-[#382418]"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-3.5">
            <span className="hidden items-center gap-1.5 text-xs text-[#6f584a] lg:inline-flex">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#6f584a]/60"
              />
              <span>Nairobi &amp; Nationwide</span>
            </span>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag, ${itemCount} items`}
              className="pressable inline-flex min-h-9 items-center justify-center rounded-full bg-[#8cc9ff] px-4 text-xs font-semibold text-[#382418] transition-colors hover:bg-[#74bdff]"
            >
              <span className="tabular-nums">Bag ({itemCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-expanded={searchOpen}
              aria-label={searchOpen ? "Close search" : "Search catalogue"}
              className="pressable inline-flex h-9 w-9 items-center justify-center rounded-full text-[#382418]/80 transition-colors hover:bg-[#e8dfcc]/80 hover:text-[#382418]"
            >
              <Search size={16} strokeWidth={1.7} />
            </button>

            <Link
              href="/account"
              aria-label="My Account"
              aria-current={pathname === "/account" ? "page" : undefined}
              className="pressable inline-flex h-9 w-9 items-center justify-center rounded-full text-[#382418]/80 transition-colors hover:bg-[#e8dfcc]/80 hover:text-[#382418]"
            >
              <User size={16} strokeWidth={1.7} />
            </Link>
          </div>
        </div>

        {/* Mobile Strict 3-Zone Grid */}
        <div className="grid h-14 grid-cols-[44px_1fr_auto] items-center px-3 md:hidden">
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="pressable pointer-events-auto relative z-20 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#382418]"
          >
            <Menu size={21} strokeWidth={1.6} />
          </button>

          <Link
            href="/"
            aria-label="BHF Collection Home"
            className="flex min-w-0 items-center justify-center text-[#382418]"
          >
            <span className="inline-flex items-start gap-0.5 whitespace-nowrap">
              <span className="font-serif text-[23px] leading-none font-medium tracking-[0.06em]">
                BHF
              </span>
              <BhfMark tone="espresso" className="-mt-0.5 h-3.5 w-3.5" />
            </span>
          </Link>

          <div className="relative z-20 flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchOpen((prev) => !prev);
              }}
              aria-label={searchOpen ? "Close search" : "Search catalogue"}
              aria-expanded={searchOpen}
              className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-[#382418]"
            >
              {searchOpen ? (
                <X size={19} strokeWidth={1.6} />
              ) : (
                <Search size={19} strokeWidth={1.6} />
              )}
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag, ${itemCount} items`}
              className="pressable relative inline-flex h-10 min-w-10 items-center justify-center rounded-full px-1 text-[#382418]"
            >
              <ShoppingBag size={19} strokeWidth={1.6} />
              {itemCount > 0 && (
                <span className="tabular-nums absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8cc9ff] px-1 text-[10px] leading-none font-bold text-[#382418]">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Clean Opaque Search Overlay Bar */}
        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="border-t border-[#382418]/12 bg-[#faf6ee]"
            >
              <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                <form
                  onSubmit={handleSearchSubmit}
                  role="search"
                  className="flex items-center gap-2"
                >
                  <div className="relative min-w-0 flex-1">
                    <Search
                      size={16}
                      strokeWidth={1.6}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6f584a]"
                    />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search foundations, lip shades, Perfect Line Swiss..."
                      aria-label="Search BHF products"
                      className="field-bhf pl-10 pr-4"
                    />
                  </div>
                  <button type="submit" className="btn-espresso shrink-0 px-5">
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close search bar"
                    className="pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]"
                  >
                    <X size={16} strokeWidth={1.6} />
                  </button>
                </form>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[#6f584a]">
                  <span className="font-medium text-[#382418]">Popular:</span>
                  {quickSearches.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setSearchOpen(false)}
                      className="underline decoration-[#382418]/25 underline-offset-4 transition-colors hover:text-[#382418]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Dedicated Fixed z-100 Mobile Navigation Drawer */}
      <MobileNavDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        itemCount={itemCount}
        onOpenCart={openCart}
      />
    </>
  );
}
