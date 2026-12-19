import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/shop/ProductCard";
import ProductDetailClient from "@/components/shop/ProductDetailClient";
import { getProductImageUrl } from "@/lib/product-image";
import { getShopProductBySlug } from "@/lib/shop/queries";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getShopProductBySlug(slug);

  if (!result) {
    return {
      title: "Product Not Found | BHF COLLECTION",
    };
  }

  const { product } = result;
  const primaryImageUrl = getProductImageUrl(product);

  return {
    title: `${product.name} | BHF COLLECTION`,
    description:
      product.short_description ??
      product.description ??
      `Shop ${product.name} at BHF COLLECTION Kenya.`,
    openGraph: {
      title: `${product.name} | BHF COLLECTION`,
      description:
        product.short_description ??
        `Authentic beauty essentials from BHF COLLECTION.`,
      images: primaryImageUrl ? [{ url: primaryImageUrl }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const result = await getShopProductBySlug(slug);

  if (!result) {
    notFound();
  }

  const { product, category, related } = result;

  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main className="pb-24 md:pb-0">
        {/* Quiet Breadcrumb: Shop / <Category> / <Product Name> */}
        <nav
          aria-label="Breadcrumb"
          className="container-bhf pt-5 pb-2 sm:pt-7"
        >
          <ol className="flex flex-wrap items-center gap-2 text-xs text-[#6f584a]">
            <li>
              <Link
                href="/shop"
                className="transition-colors hover:text-[#382418]"
              >
                Shop
              </Link>
            </li>
            {category && (
              <>
                <li aria-hidden="true" className="text-[#382418]/30">
                  /
                </li>
                <li>
                  <Link
                    href={`/shop?category=${encodeURIComponent(category.slug)}`}
                    className="transition-colors hover:text-[#382418]"
                  >
                    {category.name}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true" className="text-[#382418]/30">
              /
            </li>
            <li
              aria-current="page"
              className="max-w-55 truncate font-medium text-[#382418] sm:max-w-none"
            >
              {product.name}
            </li>
          </ol>
        </nav>

        {/* Seren 2-Column Product Detail */}
        <section className="container-bhf py-6 sm:py-10 lg:py-12">
          <ProductDetailClient product={product} />
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section
            aria-label="You may also like"
            className="border-t border-[#382418]/12 py-12 sm:py-16"
          >
            <div className="container-bhf">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
                Pair With
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-medium text-[#382418] sm:text-4xl">
                You may also like
              </h2>

              <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
                {related.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    categoryLabel={category?.name}
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
