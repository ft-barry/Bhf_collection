import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ForgotPasswordForm from "./ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password | BHF Collection",
  description:
    "Request a secure password reset link for your BHF Collection account.",
};

export const dynamic = "force-dynamic";

type ForgotPasswordPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;
  const expiredLink = params.error === "expired_link";

  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main className="min-h-[80vh] py-14 sm:py-20">
        <div className="container-bhf">
          <div className="mx-auto max-w-lg">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
              Account Recovery
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
              Reset your <span className="block italic">password.</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#6f584a]">
              Enter the email address linked to your BHF Collection account and
              we&apos;ll send you a secure reset link.
            </p>

            <div className="mt-8">
              <ForgotPasswordForm expiredLink={expiredLink} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
