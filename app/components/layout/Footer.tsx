import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const exploreLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "The Studio", href: "/studio" },
  { name: "Journal", href: "/journal" },
];

const shoppingLinks = [
  { name: "Makeup", href: "/shop#makeup" },
  { name: "Lace Wigs", href: "/shop#lace-wigs" },
  { name: "Retail & Wholesale", href: "/shop#how-to-shop" },
  { name: "Shopping Bag", href: "/checkout" },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#e8e8ed] bg-white">
      <div className="container-premium py-16 lg:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand identity */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/images/brand/BHF-logo.png"
                alt="BHF Collection"
                width={40}
                height={40}
                className="h-10 w-10 object-contain"
              />
              <span className="text-[13px] font-semibold tracking-[0.16em] text-[#1d1d1f]">
                BHF COLLECTION
              </span>
            </Link>

            <p className="mt-4 max-w-[260px] text-[14px] leading-relaxed text-[#6e6e73]">
              Makeup and lace wigs crafted for royalty,
              individuality and everyday luxury.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73]">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {exploreLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[32px] items-center text-[14px] text-[#1d1d1f] transition-colors hover:text-[#ec087a]"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Collections */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73]">
              Collections
            </h3>
            <ul className="mt-5 space-y-3">
              {shoppingLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[32px] items-center text-[14px] text-[#1d1d1f] transition-colors hover:text-[#ec087a]"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73]">
              Connect
            </h3>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[32px] items-center text-[14px] text-[#1d1d1f] transition-colors hover:text-[#ec087a]"
                >
                  Contact &amp; Wholesale Enquiries
                </Link>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/bhf_collection/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[32px] items-center gap-1.5 text-[14px] text-[#1d1d1f] transition-colors hover:text-[#ec087a]"
                >
                  Instagram (@bhf_collection)
                  <ArrowUpRight size={14} className="text-[#6e6e73]" />
                </a>
              </li>
            </ul>
            <p className="mt-4 text-[12px] leading-relaxed text-[#6e6e73]">
              Follow on Instagram for beauty inspiration and community updates.
              Orders are placed on the BHF website.
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-[#e8e8ed] pt-7 sm:flex-row sm:items-center">
          <p className="text-[12px] text-[#6e6e73]">
            © 2026 BHF COLLECTION. All rights reserved.
          </p>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6e6e73]">
            Beauty · Crown · Expression · Retail &amp; Wholesale
          </p>
        </div>
      </div>
    </footer>
  );
}
