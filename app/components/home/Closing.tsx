import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Closing() {
  return (
    <section
      aria-label="Closing call to action"
      className="border-t border-[#e8e8ed] bg-white py-20 text-center sm:py-28 lg:py-32"
    >
      <div className="container-premium">
        <p className="eyebrow">BHF COLLECTION</p>

        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-[clamp(2.35rem,5vw,4.25rem)] font-medium leading-[1.05] text-[#1d1d1f]">
          Beauty is yours to define.
          <span className="block italic text-[#ec087a]">Make it yours.</span>
        </h2>

        <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-[#6e6e73]">
          Discover makeup and lace wigs crafted for
          personal style and wholesale partners.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <Link href="/shop" className="btn-primary">
            Explore the Store
            <ArrowRight size={16} />
          </Link>

          <Link href="/contact" className="btn-secondary">
            Contact BHF
          </Link>
        </div>
      </div>
    </section>
  );
}
