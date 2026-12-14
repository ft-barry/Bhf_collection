import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

export default function CheckoutPage() {
  return (
    <>
      <Header />

      <main className="min-h-[75vh] overflow-x-clip bg-white pt-32 pb-20 text-[#1d1d1f] sm:pt-36 sm:pb-28">
        <div className="container-premium max-w-xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ec087a]/10 text-[#c40665]">
            <ShoppingBag size={24} strokeWidth={1.5} />
          </div>

          <p className="eyebrow mt-6">SHOPPING BAG</p>

          <h1 className="mt-3 font-serif text-[clamp(2.2rem,4.5vw,3rem)] font-medium text-[#1d1d1f]">
            Your bag is empty.
          </h1>

          <p className="mt-4 text-[15px] leading-relaxed text-[#6e6e73]">
            Our online makeup and lace wig catalogue is
            currently being prepared. Once products are published, you will be
            able to add retail or wholesale selections directly to your bag and
            complete checkout here.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link href="/shop" className="btn-primary">
              Browse the Shop
              <ArrowRight size={15} />
            </Link>

            <Link href="/contact" className="btn-secondary">
              Contact BHF
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
