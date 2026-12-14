"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Mail,
  MessageCircle,
  Search,
  ShoppingBag,
} from "lucide-react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

const instagram = "https://www.instagram.com/bhf_collection/";

const collections = [
  {
    name: "Makeup",
    subtitle: "THE BEAUTY COLLECTION",
    description:
      "Explore makeup essentials, colour and products for your everyday and royal-occasion looks.",
    image: "/images/bhf/cat-makeup.webp",
    alt: "Sculpted gold lip-motif luxury lipsticks on white marble",
    href: "#makeup",
  },
  {
    name: "Lace Wigs",
    subtitle: "THE CROWN COLLECTION",
    description:
      "Discover lace wigs selected for style, natural hairlines and a refined finish.",
    image: "/images/bhf/cat-lace-wigs.webp",
    alt: "Black beauty model in emerald suit with sleek straight lace-front hair",
    href: "#lace-wigs",
  },
];

type Category = "All" | "Makeup" | "Lace Wigs";

type Product = {
  id: string;
  name: string;
  category: Exclude<Category, "All">;
  description: string;
  price: number;
  image: string;
  available: boolean;
};

/*
  Add confirmed BHF products here.
  Do not enter estimated prices or unverified stock.
*/
const products: Product[] = [];

const contactChannels = [
  {
    name: "WhatsApp",
    detail: "Quick enquiries and order support",
    mark: "WA",
    href: "/contact",
  },
  {
    name: "Email",
    detail: "Product and business enquiries",
    mark: "@",
    href: "/contact",
  },
  {
    name: "Facebook",
    detail: "Connect with the BHF community",
    mark: "f",
    href: "/contact",
  },
  {
    name: "Instagram",
    detail: "Beauty looks and brand updates",
    mark: "◎",
    href: instagram,
  },
];

export default function ShopPage() {
  const [purchaseType, setPurchaseType] = useState<"retail" | "wholesale">(
    "retail",
  );
  const [category, setCategory] = useState<Category>("All");
  const [search, setSearch] = useState("");

  const filteredProducts = products.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-white pt-28 text-[#1d1d1f] sm:pt-32 lg:pt-24">
        {/* HERO */}
        <section className="border-b border-[#e8e8ed] bg-white py-12 sm:py-16 lg:py-20">
          <div className="container-premium grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="eyebrow">WELCOME TO THE BHF STORE</p>

              <h1 className="mt-4 font-serif text-[clamp(2.5rem,5.5vw,4.5rem)] font-medium leading-[1.04] text-[#1d1d1f]">
                Beauty worth
                <span className="block italic text-[#ec087a]">
                  discovering.
                </span>
              </h1>

              <p className="mt-5 max-w-[460px] text-[15px] leading-relaxed text-[#6e6e73]">
                Discover luxury makeup and lace wigs selected for quality, poise
                and individual style.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link href="#collections" className="btn-primary">
                  Explore the Store
                  <ArrowRight size={15} />
                </Link>

                <Link href="#how-to-shop" className="btn-secondary">
                  Retail &amp; Wholesale
                </Link>
              </div>

              <div className="mt-10 grid max-w-md grid-cols-2 gap-6 border-t border-[#e8e8ed] pt-6">
                <div>
                  <p className="font-serif text-[20px] font-medium text-[#1d1d1f]">
                    Two Signatures
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#6e6e73]">
                    Makeup · Lace Wigs
                  </p>
                </div>

                <div>
                  <p className="font-serif text-[20px] font-medium text-[#1d1d1f]">
                    Two ways to shop
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#6e6e73]">
                    Retail &amp; Wholesale
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl bg-[#121011] shadow-[0_20px_50px_rgba(18,14,18,0.1)] lg:col-span-6">
              <div className="relative aspect-[4/5] w-full sm:aspect-[5/4]">
                <Image
                  src="/images/bhf/hero-royal.webp"
                  alt="Regal Black beauty model with metallic gold eyeshadow and sculpted bun"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 620px"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* STORE PROMISE */}
        <section className="border-b border-[#e8e8ed] bg-white">
          <div className="container-premium grid grid-cols-3 divide-x divide-[#e8e8ed] py-7 text-center">
            {[
              ["Quality", "Carefully Selected"],
              ["Craft", "Beauty & Crown"],
              ["Flexible", "Retail & Wholesale"],
            ].map(([title, subtitle]) => (
              <div key={title} className="px-2">
                <p className="font-serif text-[18px] font-medium text-[#1d1d1f] sm:text-[22px]">
                  {title}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#6e6e73] sm:text-[11px]">
                  {subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* RETAIL AND WHOLESALE */}
        <section
          id="how-to-shop"
          className="border-b border-[#e8e8ed] bg-[#f5f5f7]/60 py-16 md:py-24"
        >
          <div className="container-premium">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">YOUR BHF SHOPPING EXPERIENCE</p>

              <h2 className="mt-3 font-serif text-[clamp(2rem,3.8vw,3.2rem)] font-medium text-[#1d1d1f]">
                Shop your way.
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#6e6e73]">
                Whether purchasing for yourself or for your business, choose the
                shopping option that suits you.
              </p>
            </div>

            <div className="mx-auto mt-9 grid max-w-xl grid-cols-2 rounded-full border border-[#e8e8ed] bg-white p-1.5">
              <button
                type="button"
                onClick={() => setPurchaseType("retail")}
                aria-pressed={purchaseType === "retail"}
                className={`min-h-[44px] rounded-full text-[12px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  purchaseType === "retail"
                    ? "bg-[#1d1d1f] text-white"
                    : "text-[#6e6e73] hover:text-[#ec087a]"
                }`}
              >
                Retail
              </button>

              <button
                type="button"
                onClick={() => setPurchaseType("wholesale")}
                aria-pressed={purchaseType === "wholesale"}
                className={`min-h-[44px] rounded-full text-[12px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  purchaseType === "wholesale"
                    ? "bg-[#1d1d1f] text-white"
                    : "text-[#6e6e73] hover:text-[#ec087a]"
                }`}
              >
                Wholesale
              </button>
            </div>

            <div className="mx-auto mt-5 max-w-xl rounded-2xl border border-[#e8e8ed] bg-white px-6 py-8 text-center sm:px-10">
              {purchaseType === "retail" ? (
                <>
                  <h3 className="font-serif text-[24px] font-medium text-[#1d1d1f] sm:text-[28px]">
                    Shopping for yourself?
                  </h3>

                  <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-[#6e6e73]">
                    Browse individual products, choose your favourites and
                    purchase directly through the BHF online store.
                  </p>

                  <a
                    href="#catalogue"
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#c40665] hover:text-[#ec087a]"
                  >
                    Shop Retail
                    <ArrowRight size={15} />
                  </a>
                </>
              ) : (
                <>
                  <h3 className="font-serif text-[24px] font-medium text-[#1d1d1f] sm:text-[28px]">
                    Buying for your business?
                  </h3>

                  <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-[#6e6e73]">
                    Explore wholesale purchasing. Product-specific minimum
                    quantities and wholesale prices will be displayed with
                    eligible products.
                  </p>

                  <a
                    href="#catalogue"
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#c40665] hover:text-[#ec087a]"
                  >
                    Explore Wholesale
                    <ArrowRight size={15} />
                  </a>
                </>
              )}
            </div>
          </div>
        </section>

        {/* COLLECTIONS */}
        <section id="collections" className="bg-white py-16 md:py-24">
          <div className="container-premium">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">THE BHF COLLECTIONS</p>
                <h2 className="mt-3 font-serif text-[clamp(2rem,3.8vw,3.2rem)] font-medium text-[#1d1d1f]">
                  Explore the store.
                </h2>
              </div>

              <p className="max-w-sm text-[14px] leading-relaxed text-[#6e6e73]">
                Makeup and lace wigs. Two signatures, one royal BHF experience.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
              {collections.map((item) => (
                <a
                  href={item.href}
                  key={item.name}
                  className="group relative overflow-hidden rounded-2xl bg-[#161415]"
                >
                  <div className="relative aspect-[5/4] w-full">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 620px"
                      className="object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
                    <div>
                      <p className="mb-1.5 text-[10px] font-semibold tracking-[0.16em] text-white/80">
                        {item.subtitle}
                      </p>
                      <h3 className="font-serif text-[28px] font-medium">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-white/85">
                        {item.description}
                      </p>
                    </div>

                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/60 transition-colors group-hover:border-[#ec087a] group-hover:bg-[#ec087a]">
                      <ArrowRight size={16} />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* MAKEUP */}
        <section
          id="makeup"
          className="border-t border-[#e8e8ed] bg-white py-16 md:py-24"
        >
          <div className="container-premium grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <p className="eyebrow">THE BEAUTY COLLECTION</p>

              <h2 className="mt-3 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium leading-tight text-[#1d1d1f]">
                Makeup for every expression.
              </h2>

              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#6e6e73]">
                Discover BHF&apos;s curated beauty selection. Explore rich
                pigments, lip colour, textures and everyday essentials.
              </p>

              <Link
                href="#catalogue"
                onClick={() => setCategory("Makeup")}
                className="btn-primary mt-7"
              >
                Explore Makeup
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="overflow-hidden rounded-2xl bg-[#f5f5f7]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/bhf/editorial-poise.webp"
                  alt="High-fashion beauty portrait showcasing luminous skin finish"
                  fill
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover object-[50%_15%]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* LACE WIGS */}
        <section
          id="lace-wigs"
          className="border-t border-[#e8e8ed] bg-white py-16 md:py-24"
        >
          <div className="container-premium grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="order-2 overflow-hidden rounded-2xl bg-[#f5f5f7] lg:order-1">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/bhf/studio-royal.webp"
                  alt="Black beauty model with sleek hair holding a gold and ruby crown"
                  fill
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover object-[50%_20%]"
                />
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <p className="eyebrow">THE CROWN COLLECTION</p>

              <h2 className="mt-3 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium leading-tight text-[#1d1d1f]">
                A crown of your own.
              </h2>

              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#6e6e73]">
                Explore BHF lace wigs—selected for natural hairlines, sculpted
                volume and effortless versatility.
              </p>

              <Link
                href="#catalogue"
                onClick={() => setCategory("Lace Wigs")}
                className="mt-7 inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[#ec087a] px-6 py-3 text-[13px] font-medium text-white transition-colors hover:bg-[#c40665]"
              >
                Explore Lace Wigs
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        {/* PRODUCT CATALOGUE */}
        <section
          id="catalogue"
          className="border-t border-[#e8e8ed] bg-[#f5f5f7]/60 py-16 md:py-24"
        >
          <div className="container-premium">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">SHOP BHF</p>
                <h2 className="mt-3 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium text-[#1d1d1f]">
                  Find your favourites.
                </h2>
              </div>

              <p className="max-w-sm text-[14px] leading-relaxed text-[#6e6e73]">
                Browse available products and choose how you would like to shop.
              </p>
            </div>

            {/* FILTERS AND SEARCH */}
            <div className="mt-8 flex flex-col gap-5 border-b border-[#e8e8ed] pb-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-2">
                {(["All", "Makeup", "Lace Wigs"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    className={`min-h-[44px] rounded-full border px-5 text-[12px] font-medium transition-colors ${
                      category === item
                        ? "border-[#ec087a] bg-[#ec087a] text-white"
                        : "border-[#d2d2d7] bg-white text-[#6e6e73] hover:border-[#ec087a] hover:text-[#1d1d1f]"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:max-w-[300px]">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6e6e73]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="min-h-[44px] w-full rounded-full border border-[#d2d2d7] bg-white py-2.5 pl-10 pr-4 text-[14px] text-[#1d1d1f] outline-none placeholder:text-[#6e6e73] focus:border-[#ec087a]"
                />
              </div>
            </div>

            {/* PRODUCT GRID OR EMPTY STATE */}
            {filteredProducts.length > 0 ? (
              <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <article key={product.id} className="group">
                    <div className="overflow-hidden rounded-2xl bg-white">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={900}
                        height={1000}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="aspect-[0.9] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="pt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#c40665]">
                        {product.category}
                      </p>
                      <h3 className="mt-1.5 font-serif text-[20px] font-medium text-[#1d1d1f]">
                        {product.name}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#6e6e73]">
                        {product.description}
                      </p>
                      <p className="mt-2.5 text-[14px] font-medium text-[#1d1d1f]">
                        KSh {product.price.toLocaleString("en-KE")}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-9 rounded-2xl border border-[#e8e8ed] bg-white px-6 py-16 text-center sm:px-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ec087a]/10 text-[#c40665]">
                  <ShoppingBag size={22} strokeWidth={1.5} />
                </div>

                <h3 className="mt-5 font-serif text-[24px] font-medium text-[#1d1d1f] sm:text-[28px]">
                  {search
                    ? "No matching products found."
                    : "The collection is being prepared."}
                </h3>

                <p className="mx-auto mt-3 max-w-lg text-[14px] leading-relaxed text-[#6e6e73]">
                  {search
                    ? "Try another product name or select a different category."
                    : "Our makeup and lace wig products will appear here with their photographs, prices and available purchasing options."}
                </p>

                <Link
                  href="/contact"
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#c40665] hover:text-[#ec087a]"
                >
                  Ask BHF a question
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* WHOLESALE BANNER */}
        <section className="border-t border-[#e8e8ed] bg-white py-16 md:py-24">
          <div className="container-premium">
            <div className="rounded-3xl bg-[#1d1d1f] px-6 py-14 text-center text-white sm:px-12 md:py-20">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f59dc5]">
                RETAIL &amp; WHOLESALE
              </p>

              <h2 className="mx-auto mt-4 max-w-2xl font-serif text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.08]">
                Beauty for yourself.
                <span className="block italic text-white/85">
                  Possibilities for business.
                </span>
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-white/75">
                Purchase individual products or explore BHF&apos;s wholesale
                options. Product-specific quantities and prices will be
                displayed with the catalogue.
              </p>

              <Link
                href="/contact"
                className="mt-8 inline-flex min-h-[44px] items-center gap-3 rounded-full bg-white px-7 py-3 text-[13px] font-medium text-[#1d1d1f] transition-colors hover:bg-[#ec087a] hover:text-white"
              >
                Wholesale Enquiries
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        {/* CONTACT CHANNELS */}
        <section className="border-t border-[#e8e8ed] bg-white py-16 md:py-24">
          <div className="container-premium">
            <div className="mb-10 max-w-2xl">
              <p className="eyebrow">HERE WHEN YOU NEED US</p>

              <h2 className="mt-3 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium text-[#1d1d1f]">
                Connect with BHF.
              </h2>

              <p className="mt-4 text-[15px] leading-relaxed text-[#6e6e73]">
                Questions about products, orders or wholesale purchasing? Choose
                your preferred way to reach our team. Purchases are made through
                the BHF website.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {contactChannels.map((channel) => (
                <a
                  href={channel.href}
                  key={channel.name}
                  target={channel.name === "Instagram" ? "_blank" : undefined}
                  rel={
                    channel.name === "Instagram"
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="group flex min-h-[156px] flex-col justify-between rounded-2xl border border-[#e8e8ed] bg-[#f5f5f7]/60 p-6 transition-all duration-200 hover:border-[#ec087a]/60 hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ec087a] text-[13px] font-medium text-white">
                      {channel.name === "WhatsApp" ? (
                        <MessageCircle size={17} />
                      ) : channel.name === "Email" ? (
                        <Mail size={17} />
                      ) : (
                        channel.mark
                      )}
                    </span>

                    <ArrowRight
                      size={16}
                      className="text-[#6e6e73] transition-transform group-hover:translate-x-1 group-hover:text-[#ec087a]"
                    />
                  </div>

                  <div>
                    <h3 className="font-serif text-[20px] font-medium text-[#1d1d1f]">
                      {channel.name}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#6e6e73]">
                      {channel.detail}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
