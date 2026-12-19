import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ShopCatalogue from "@/components/shop/ShopCatalogue";
import { getShopCategories, getShopProducts } from "@/lib/shop/queries";

export const dynamic = "force-dynamic";

type ShopPageProps = {
  searchParams: Promise<{
    category?: string;
    product?: string;
    q?: string;
  }>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const [{ category, product, q }, categories, products] = await Promise.all([
    searchParams,
    getShopCategories(),
    getShopProducts(),
  ]);

  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main>
        <section
          aria-label="Shop introduction"
          className="container-bhf pt-8 pb-4 sm:pt-12"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#382418]/14 pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
                BHF Catalogue
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
                The <span className="italic">Collection.</span>
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#6f584a]">
                Authentic makeup, melanin-rich complexion essentials, skincare
                and Perfect Line Swiss lace care — live KES pricing with instant
                bag updates.
              </p>
            </div>

            <p className="tabular-nums text-xs font-medium text-[#6f584a]">
              {products.length}{" "}
              {products.length === 1 ? "Product" : "Products"} ·{" "}
              {categories.length}{" "}
              {categories.length === 1 ? "Category" : "Categories"}
            </p>
          </div>
        </section>

        <ShopCatalogue
          categories={categories}
          products={products}
          initialCategory={category}
          initialProduct={product}
          initialSearch={q}
        />

        <section
          aria-label="Wholesale partners"
          className="container-bhf pt-4 pb-16 md:pb-20"
        >
          <div className="rounded-3xl bg-[#382418] px-6 py-10 text-[#f2ebda] sm:px-10 sm:py-14">
            <div className="grid items-end gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#f2ebda]/70">
                  Salon &amp; MUA Trade
                </p>
                <h2 className="mt-2 font-serif text-3xl leading-[1.08] font-medium text-[#f2ebda] sm:text-4xl">
                  Stock your studio{" "}
                  <span className="italic">with BHF Wholesale.</span>
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#f2ebda]/80">
                  Approved makeup artists, hairstylists, salons and resellers
                  across Kenya unlock tiered KES wholesale pricing automatically
                  when signed in.
                </p>
              </div>

              <div className="flex lg:col-span-4 lg:justify-end">
                <Link href="/wholesale" className="btn-cta group">
                  <span>Apply for Wholesale</span>
                  <ArrowRight size={15} className="arrow-nudge" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
