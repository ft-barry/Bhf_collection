import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CheckoutClient, {
  type CheckoutUserPrefill,
} from "@/components/checkout/CheckoutClient";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function getCheckoutPrefill(): Promise<CheckoutUserPrefill | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return null;

    const [{ data: profile }, { data: defaultAddress }, { data: isWholesale }] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("addresses")
          .select(
            "recipient_name, phone, address_line_1, address_line_2, city, region"
          )
          .eq("user_id", user.id)
          .order("is_default", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.rpc("is_approved_wholesale_customer"),
      ]);

    const metaName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : "";

    return {
      email: user.email ?? "",
      fullName:
        defaultAddress?.recipient_name ?? profile?.full_name ?? metaName ?? "",
      phone: defaultAddress?.phone ?? profile?.phone ?? "",
      addressLine1: defaultAddress?.address_line_1 ?? "",
      addressLine2: defaultAddress?.address_line_2 ?? "",
      city: defaultAddress?.city ?? "Nairobi",
      region: defaultAddress?.region ?? "Nairobi County",
      isApprovedWholesale: isWholesale === true,
    };
  } catch {
    return null;
  }
}

export default async function CheckoutPage() {
  const userPrefill = await getCheckoutPrefill();

  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      <Header />

      <main className="min-h-[75vh]">
        <CheckoutClient user={userPrefill} />
      </main>

      <Footer />
    </div>
  );
}
