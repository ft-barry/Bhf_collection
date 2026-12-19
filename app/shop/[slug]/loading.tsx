import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />
      <main className="container-bhf py-10 sm:py-14">
        <div className="h-4 w-48 animate-pulse rounded bg-[#e8dfcc]" />

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="aspect-4/5 w-full animate-pulse rounded-2xl bg-[#faf6ee]" />
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="h-10 w-3/4 animate-pulse rounded bg-[#e8dfcc]" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-[#e8dfcc]" />
            <div className="h-16 w-full animate-pulse rounded bg-[#faf6ee]" />
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="h-16 animate-pulse rounded-xl bg-[#faf6ee]" />
              <div className="h-16 animate-pulse rounded-xl bg-[#faf6ee]" />
              <div className="h-16 animate-pulse rounded-xl bg-[#faf6ee]" />
            </div>
            <div className="h-14 w-full animate-pulse rounded-full bg-[#e8dfcc]" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
