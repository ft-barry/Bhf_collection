import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function ShopLoading() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />
      <main className="container-bhf py-10 sm:py-14">
        <div className="h-10 w-64 animate-pulse rounded bg-[#e8dfcc]" />
        <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded bg-[#faf6ee]" />

        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#382418]/10 bg-[#faf6ee] p-3"
            >
              <div className="aspect-4/5 w-full animate-pulse rounded-xl bg-[#e8dfcc]" />
              <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-[#e8dfcc]" />
              <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-[#e8dfcc]" />
              <div className="mt-4 h-11 w-full animate-pulse rounded-full bg-[#e8dfcc]" />
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
