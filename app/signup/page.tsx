import { redirect } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import { sanitizeInternalRedirect } from "@/lib/security/validation";
import SignupForm from "./SignupForm";

export const dynamic = "force-dynamic";

type SignupPageProps = {
  searchParams: Promise<{ next?: string; redirectTo?: string }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const candidate =
    typeof params.next === "string"
      ? params.next
      : typeof params.redirectTo === "string"
        ? params.redirectTo
        : "/account";
  const nextPath = sanitizeInternalRedirect(candidate, "/account");
  const isCheckoutReturn = nextPath.startsWith("/checkout");

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect(nextPath);
    }
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof (error as { digest?: unknown }).digest === "string" &&
      (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
  }

  return (
    <>
      <Header />

      <main className="min-h-[80vh] overflow-x-clip bg-ground py-14 text-[#382418] sm:py-20">
        <div className="container-bhf">
          <div className="mx-auto max-w-lg">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
              Join BHF Collection
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
              Create your <span className="block italic">BHF account.</span>
            </h1>

            <p className="mt-4 text-[15px] leading-relaxed text-[#6f584a]">
              {isCheckoutReturn
                ? "Create an account to save your delivery details and track your order — your bag will be waiting at checkout."
                : "Save your delivery details, review order confirmations, and shop retail or wholesale with ease."}
            </p>

            <div className="mt-8">
              <SignupForm nextPath={nextPath} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
