"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, ShoppingBag, X } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "The Studio", href: "/studio" },
  { name: "Journal", href: "/journal" },
  { name: "Contact", href: "/contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div
        className={`pointer-events-auto mx-auto max-w-[1280px] rounded-2xl transition-all duration-300 lg:rounded-full ${
          scrolled
            ? "floating-glass shadow-[0_14px_40px_rgba(18,14,18,0.12)]"
            : "floating-glass"
        }`}
      >
        <div className="relative flex h-14 items-center justify-between px-3 sm:px-5 lg:h-[64px] lg:px-7">
          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#1d1d1f] transition-colors hover:bg-[#f5f5f7] lg:hidden"
          >
            {open ? <X size={20} strokeWidth={1.6} /> : <Menu size={20} strokeWidth={1.6} />}
          </button>

          {/* Brand mark — centered on mobile, left-aligned on desktop */}
          <Link
            href="/"
            onClick={() => setOpen(false)}
            aria-label="BHF Collection home"
            className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2.5 lg:static lg:translate-x-0"
          >
            <Image
              src="/images/brand/BHF-logo.png"
              alt="BHF Collection"
              width={36}
              height={36}
              className="h-8 w-8 object-contain lg:h-9 lg:w-9"
              priority
            />
            <span className="hidden text-[12px] font-semibold tracking-[0.18em] text-[#1d1d1f] lg:inline">
              BHF COLLECTION
            </span>
          </Link>

          {/* Desktop navigation with animated floating indicator */}
          <nav aria-label="Primary" className="hidden items-center gap-2 lg:flex">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-full px-4 py-2 text-[13px] font-medium tracking-[0.01em] transition-colors duration-200 ${
                    active
                      ? "text-[#c40665]"
                      : "text-[#1d1d1f]/80 hover:text-[#ec087a]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="header-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#ec087a]/[0.08]"
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Shopping bag */}
          <Link
            href="/checkout"
            aria-label="Shopping bag"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#1d1d1f] transition-colors hover:bg-[#f5f5f7] hover:text-[#ec087a]"
          >
            <ShoppingBag size={19} strokeWidth={1.6} />
          </Link>
        </div>

        {/* Mobile quick-access bar */}
        <nav
          aria-label="Mobile quick navigation"
          className="flex items-center justify-center gap-5 border-t border-[#e8e8ed]/70 px-4 lg:hidden"
        >
          {navLinks.slice(1).map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[40px] items-center px-1 text-[12px] font-medium transition-colors ${
                  active ? "text-[#c40665]" : "text-[#6e6e73] hover:text-[#1d1d1f]"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile full menu drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="pointer-events-auto floating-glass mx-auto mt-2 max-w-[1280px] rounded-2xl px-5 py-4 lg:hidden"
          >
            <div className="divide-y divide-[#e8e8ed]">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className="flex min-h-[50px] items-center justify-between py-2.5"
                  >
                    <span
                      className={`font-serif text-[22px] font-medium ${
                        active ? "text-[#c40665]" : "text-[#1d1d1f]"
                      }`}
                    >
                      {link.name}
                    </span>
                    <ArrowUpRight
                      size={17}
                      className={active ? "text-[#ec087a]" : "text-[#6e6e73]"}
                    />
                  </Link>
                );
              })}

              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="flex min-h-[50px] items-center justify-between py-2.5 text-[15px] font-medium text-[#1d1d1f]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <ShoppingBag size={18} strokeWidth={1.6} />
                  Shopping Bag
                </span>
                <ArrowUpRight size={17} className="text-[#6e6e73]" />
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
