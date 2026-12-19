import Link from "next/link";
import BhfMark from "@/components/ui/BhfMark";

const shopLinks = [
  { name: "Shop All", href: "/shop" },
  { name: "Face & Complexion", href: "/shop?category=face" },
  { name: "Lips", href: "/shop?category=lips" },
  { name: "Lace & Wig Care", href: "/shop?category=hair-wig-care" },
  { name: "Skincare", href: "/shop?category=skincare" },
];

const tradeLinks = [
  { name: "Wholesale Hub", href: "/wholesale" },
  { name: "The BHF House", href: "/studio" },
  { name: "Editorial Journal", href: "/journal" },
  { name: "Contact Us", href: "/contact" },
];

const policyLinks = [
  { name: "FAQ", href: "/faq" },
  { name: "7-Day Returns", href: "/policies/returns" },
  { name: "Terms of Service", href: "/policies/terms" },
  { name: "Privacy & Cookies", href: "/policies/privacy" },
];

const accountLinks = [
  { name: "My Account", href: "/account" },
  { name: "Checkout", href: "/checkout" },
  { name: "Sign In", href: "/login" },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
      <div className="container-bhf py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-12 md:gap-8">
          {/* Brand Column */}
          <div className="sm:col-span-2 md:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[#382418]"
            >
              <BhfMark tone="espresso" className="h-6 w-6" />
              <span className="font-serif text-[18px] font-medium tracking-[0.18em]">
                BHF COLLECTION
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[#6f584a]">
              Curated authentic makeup, melanin-rich complexion staples,
              skincare, and Perfect Line Swiss lace care. Retail and salon
              wholesale across Kenya in KES.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {["M-Pesa", "Visa", "Mastercard"].map((method) => (
                <span
                  key={method}
                  className="inline-flex items-center rounded-full border border-[#382418]/18 bg-[#faf6ee] px-3 py-1 text-[11px] font-medium text-[#382418]"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* 4 Tidy Link Columns */}
          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
              Shop
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {shopLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-[#382418]/85 transition-opacity hover:opacity-65"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
              Wholesale &amp; House
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {tradeLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-[#382418]/85 transition-opacity hover:opacity-65"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
              Policies &amp; Help
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {policyLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-[#382418]/85 transition-opacity hover:opacity-65"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
              Account
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {accountLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-[#382418]/85 transition-opacity hover:opacity-65"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://www.instagram.com/bhf_collection/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#382418]/85 transition-opacity hover:opacity-65"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>@bhf_collection</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#382418]/12 pt-6 text-[12px] text-[#6f584a] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} BHF COLLECTION. All rights reserved.
          </p>
          <p>Nairobi &amp; Nationwide Kenya · All prices in KES</p>
        </div>
      </div>
    </footer>
  );
}
