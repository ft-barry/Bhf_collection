import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/home/Hero";
import EditStrip from "@/components/home/EditStrip";
import HomeStorefront from "@/components/home/HomeStorefront";
import { getShopCategories, getShopProducts } from "@/lib/shop/queries";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [categories, products] = await Promise.all([
    getShopCategories(),
    getShopProducts(),
  ]);

  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />
      <main>
        <Hero />
        <EditStrip products={products} totalProductCount={products.length} />
        <HomeStorefront categories={categories} products={products} />
      </main>
      <Footer />
    </div>
  );
}
