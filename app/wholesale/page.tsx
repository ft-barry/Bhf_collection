import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Lock } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import WholesaleForm from "./WholesaleForm";

export const dynamic = "force-dynamic";

type ExistingApplication = {
  id: string;
  business_name: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export default async function WholesalePage() {
  let userEmail = "";
  let userPhone = "";
  let isSignedIn = false;
  let latestApplication: ExistingApplication | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      isSignedIn = true;
      userEmail = user.email ?? "";

      const [{ data: profile }, { data: applications }] = await Promise.all([
        supabase
          .from("profiles")
          .select("phone")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("wholesale_applications")
          .select("id, business_name, status, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1),
      ]);

      userPhone = profile?.phone ?? "";
      if (applications && applications.length > 0) {
        latestApplication = applications[0] as ExistingApplication;
      }
    }
  } catch {
    // Graceful fallback if env vars are missing.
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main>
        <section className="container-bhf pt-8 pb-4 sm:pt-10">
          <div className="rounded-3xl bg-[#382418] px-6 py-10 text-[#f2ebda] sm:px-10 sm:py-14">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#f2ebda]/70">
              Wholesale &amp; Trade Portal
            </p>
            <h1 className="mt-2.5 font-serif text-4xl leading-[1.06] font-medium text-[#f2ebda] sm:text-5xl">
              Wholesale for salons,{" "}
              <span className="italic">MUAs &amp; stockists.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#f2ebda]/80">
              Partner directly with BHF Collection for reliable makeup, skincare
              and Perfect Line Swiss wig-care restocking across Kenya with
              tiered KES trade pricing.
            </p>
          </div>
        </section>

        <section className="container-bhf py-8 pb-16 sm:py-10 sm:pb-24">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              {!isSignedIn ? (
                <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7 sm:p-9">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
                    <Lock size={18} strokeWidth={1.5} />
                  </div>

                  <h2 className="mt-5 font-serif text-[28px] leading-tight font-medium text-[#382418]">
                    Sign in to apply for wholesale.
                  </h2>

                  <p className="mt-2.5 max-w-lg text-[14px] leading-relaxed text-[#6f584a]">
                    Wholesale approval links directly to your BHF account so
                    tiered KES trade prices appear automatically in the shop
                    once approved.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-6">
                    <Link href="/login?next=/wholesale" className="btn-cta">
                      Sign In to Apply
                      <ArrowRight size={15} />
                    </Link>

                    <Link
                      href="/signup?next=/wholesale"
                      className="link-underline"
                    >
                      Create an account
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ) : latestApplication?.status === "approved" ? (
                <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7 sm:p-9">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#24563e]/10 text-[#24563e]">
                    <CheckCircle2 size={20} strokeWidth={1.6} />
                  </div>

                  <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#24563e]">
                    Approved Wholesale Partner
                  </p>

                  <h2 className="mt-2 font-serif text-[28px] leading-tight font-medium text-[#382418]">
                    {latestApplication.business_name} is approved.
                  </h2>

                  <p className="mt-3 text-[14px] leading-relaxed text-[#6f584a]">
                    Wholesale KES pricing and minimum pack quantities are active
                    on your account whenever you browse the BHF store while
                    signed in.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-6">
                    <Link
                      href="/shop?category=wholesale-hub"
                      className="btn-cta"
                    >
                      Browse Wholesale Hub
                      <ArrowRight size={15} />
                    </Link>

                    <Link href="/shop" className="link-underline">
                      View Full Catalogue
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ) : latestApplication?.status === "pending" ? (
                <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7 sm:p-9">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
                    <Clock size={18} strokeWidth={1.5} />
                  </div>

                  <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#6f584a]">
                    Application Under Review
                  </p>

                  <h2 className="mt-2 font-serif text-[28px] leading-tight font-medium text-[#382418]">
                    We&apos;re reviewing {latestApplication.business_name}.
                  </h2>

                  <p className="mt-3 text-[14px] leading-relaxed text-[#6f584a]">
                    Submitted on{" "}
                    {new Date(latestApplication.created_at).toLocaleDateString(
                      "en-KE",
                      { day: "numeric", month: "short", year: "numeric" }
                    )}
                    . Once approved by our Nairobi team, wholesale prices will
                    unlock automatically on your account.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-6">
                    <Link href="/shop" className="btn-cta">
                      Continue Browsing Shop
                      <ArrowRight size={15} />
                    </Link>

                    <Link href="/contact" className="link-underline">
                      Have a question? Contact BHF
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ) : (
                <WholesaleForm
                  defaultEmail={userEmail}
                  defaultPhone={userPhone}
                />
              )}
            </div>

            <aside className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6f584a]">
                  Trade Benefits
                </p>
                <h2 className="mt-2 font-serif text-[24px] font-medium text-[#382418]">
                  Why stock with BHF
                </h2>
                <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-[#6f584a]">
                  <li>
                    <span className="font-semibold text-[#382418]">
                      Tiered KES Pricing:
                    </span>{" "}
                    Automatic wholesale rates displayed directly inside the live
                    storefront once approved.
                  </li>
                  <li>
                    <span className="font-semibold text-[#382418]">
                      Authentic Inventory:
                    </span>{" "}
                    Verified complexion, eye, lip, skincare and wig-care lines
                    curated for Kenyan skin tones.
                  </li>
                  <li>
                    <span className="font-semibold text-[#382418]">
                      Nationwide Dispatch:
                    </span>{" "}
                    Nairobi fulfillment and reliable courier delivery across
                    Kenya.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6f584a]">
                  Who Can Apply
                </p>
                <h2 className="mt-2 font-serif text-[24px] font-medium text-[#382418]">
                  Salons, MUAs &amp; Resellers
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#6f584a]">
                  Open to working makeup artists, hairstylists, beauty salons,
                  boutique retailers and online resellers ordering in bulk.
                </p>
                <Link href="/contact" className="link-underline mt-4">
                  General enquiry? Contact our team
                  <ArrowRight size={14} />
                </Link>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
