import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CheckoutClient, {
  type CheckoutUserPrefill,
} from "@/components/checkout/CheckoutClient";
import { createClient } from "@/lib/supabase/server";
import type { SavedAddress } from "@/lib/addresses";

export const dynamic = "force-dynamic";

async function getCheckoutPrefill(): Promise<CheckoutUserPrefill | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return null;

    const [{ data: profile }, { data: addressesData }, { data: isWholesale }] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("addresses")
          .select(
            "id, recipient_name, phone, address_line_1, address_line_2, city, region, country_code, delivery_instructions, is_default"
          )
          .eq("user_id", user.id)
          .order("is_default", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase.rpc("is_approved_wholesale_customer"),
      ]);

    const savedAddresses = (addressesData ?? []) as SavedAddress[];
    const defaultAddress = savedAddresses[0] ?? null;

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
      notes: defaultAddress?.delivery_instructions ?? "",
      savedAddresses,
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
