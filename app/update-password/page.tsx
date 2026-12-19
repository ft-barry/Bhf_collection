import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import UpdatePasswordForm from "./UpdatePasswordForm";

export const metadata: Metadata = {
  title: "Choose New Password | BHF Collection",
  description: "Set a new password for your BHF Collection account.",
};

export const dynamic = "force-dynamic";

export default async function UpdatePasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main className="min-h-[80vh] py-14 sm:py-20">
        <div className="container-bhf">
          <div className="mx-auto max-w-lg">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
              Account Security
            </p>
            <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
              Choose a new <span className="block italic">password.</span>
            </h1>

            {user ? (
              <>
                <p className="mt-4 text-[15px] leading-relaxed text-[#6f584a]">
                  Enter a strong password of at least 8 characters to secure
                  your BHF Collection account.
                </p>

                <div className="mt-8">
                  <UpdatePasswordForm email={user.email ?? ""} />
                </div>
              </>
            ) : (
              <div className="mt-8 rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-7 sm:p-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
                  <Lock size={18} strokeWidth={1.6} />
                </div>
                <h2 className="mt-4 font-serif text-[26px] leading-tight font-medium text-[#382418]">
                  Reset link required.
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#6f584a]">
                  To update your password, please open the reset link sent to
                  your email or request a fresh one below.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <Link href="/forgot-password" className="btn-cta">
                    Request Reset Link
                    <ArrowRight size={15} />
                  </Link>
                  <Link href="/login" className="link-underline text-[13px]">
                    Back to Sign In
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
