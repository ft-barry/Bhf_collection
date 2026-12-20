import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LifeBuoy,
  LogOut,
  Package,
  ShieldCheck,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import { getAdminStaffContext } from "@/lib/admin/auth";
import { signOutAction } from "@/app/auth/actions";
import { formatKes } from "@/lib/product-image";
import type { SavedAddress } from "@/lib/addresses";
import ProfileForm from "./ProfileForm";
import AddressBookClient from "./AddressBookClient";

export const dynamic = "force-dynamic";

type OrderItemRow = {
  id: string;
  order_id: string;
  product_name: string;
  variant_name: string | null;
  image_url: string | null;
  quantity: number;
  currency_code: string;
  line_total: number;
};

type OrderRow = {
  id: string;
  order_number: string;
  currency_code: string;
  status: string;
  total_amount: number;
  sales_channel: string;
  shipping_address: Record<string, unknown> | null;
  created_at: string;
};

function formatMoney(amount: number, currencyCode: string): string {
  if (currencyCode === "KES") {
    return formatKes(Number(amount));
  }
  return `${currencyCode} ${Number(amount).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatStatusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

type AccountPageProps = {
  searchParams: Promise<{ passwordUpdated?: string }>;
};

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams;
  const passwordUpdated = params.passwordUpdated === "1";

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/account");
  }

  const [
    { data: profile },
    { data: ordersData },
    { data: addressesData },
    staffContext,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("orders")
      .select(
        "id, order_number, currency_code, status, total_amount, sales_channel, shipping_address, created_at"
      )
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("addresses")
      .select(
        "id, recipient_name, phone, address_line_1, address_line_2, city, region, country_code, delivery_instructions, is_default"
      )
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false }),
    getAdminStaffContext(),
  ]);

  const orders = (ordersData ?? []) as OrderRow[];
  const savedAddresses = (addressesData ?? []) as SavedAddress[];
  const orderIds = orders.map((order) => order.id);

  let itemsByOrder = new Map<string, OrderItemRow[]>();
  if (orderIds.length > 0) {
    const { data: orderItemsData } = await supabase
      .from("order_items")
      .select(
        "id, order_id, product_name, variant_name, image_url, quantity, currency_code, line_total"
      )
      .in("order_id", orderIds);

    const grouped = new Map<string, OrderItemRow[]>();
    for (const item of (orderItemsData ?? []) as OrderItemRow[]) {
      const list = grouped.get(item.order_id) ?? [];
      list.push(item);
      grouped.set(item.order_id, list);
    }
    itemsByOrder = grouped;
  }

  const displayName =
    profile?.full_name ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "") ||
    user.email ||
    "Member";

  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
        <section className="border-b border-[#382418]/14 bg-ground py-10 sm:py-14">
          <div className="container-bhf flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
                Member Account
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418] sm:text-5xl">
                Hello,
                <span className="block wrap-break-word italic">
                  {displayName}.
                </span>
              </h1>
              <p className="mt-3 text-[14px] text-[#6f584a]">
                Manage your delivery contact details and track your BHF
                Collection orders.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {staffContext && (
                <Link href="/admin" className="btn-espresso">
                  <ShieldCheck size={15} />
                  Staff Admin
                </Link>
              )}
              <form action={signOutAction}>
                <button type="submit" className="btn-secondary">
                  <LogOut size={15} />
                  Sign Out
                </button>
              </form>
            </div>
          </div>
        </section>

        <section className="bg-ground py-12 sm:py-16">
          <div className="container-bhf">
            {passwordUpdated && (
              <div
                role="status"
                aria-live="polite"
                className="mb-8 flex items-center gap-3 rounded-2xl border border-[#24563e]/25 bg-[#24563e]/8 px-5 py-4 text-[14px] font-medium text-[#24563e]"
              >
                <CheckCircle2 size={18} className="shrink-0" />
                <span>Your password has been updated successfully.</span>
              </div>
            )}

            <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Order history + Saved Addresses */}
              <div className="min-w-0 lg:col-span-7">
              <div className="flex items-center justify-between gap-4 border-b border-[#382418]/14 pb-4">
                <h2 className="font-serif text-[28px] font-medium text-[#382418]">
                  Order History
                </h2>
                <Link href="/shop" className="link-underline">
                  Shop Collection
                  <ArrowRight size={14} />
                </Link>
              </div>

              {orders.length > 0 ? (
                <div className="mt-6 space-y-5">
                  {orders.map((order) => {
                    const orderItems = itemsByOrder.get(order.id) ?? [];
                    const city =
                      typeof order.shipping_address?.city === "string"
                        ? order.shipping_address.city
                        : null;
                    const createdLabel = new Date(
                      order.created_at
                    ).toLocaleDateString("en-KE", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    });

                    return (
                      <article
                        key={order.id}
                        className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#382418]/12 pb-4">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                              {order.order_number}
                            </p>
                            <p className="mt-1 text-[13px] text-[#6f584a]">
                              Placed {createdLabel}
                              {city ? ` · ${city}` : ""}
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="inline-flex rounded-full border border-[#382418]/18 bg-[#f2ebda] px-3 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#382418]">
                              {formatStatusLabel(order.status)}
                            </span>
                            <p className="tabular-nums mt-1.5 text-[15px] font-semibold text-[#382418]">
                              {formatMoney(
                                order.total_amount,
                                order.currency_code
                              )}
                            </p>
                          </div>
                        </div>

                        {orderItems.length > 0 && (
                          <ul className="mt-4 divide-y divide-[#382418]/12">
                            {orderItems.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0"
                              >
                                <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-[#f2ebda]">
                                  <Image
                                    src={
                                      item.image_url ??
                                      "/images/products/foundation-luxe.webp"
                                    }
                                    alt={item.product_name}
                                    fill
                                    sizes="48px"
                                    className="object-cover object-center"
                                  />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-serif text-[17px] font-medium text-[#382418]">
                                    {item.product_name}
                                  </p>
                                  <p className="tabular-nums text-[12px] text-[#6f584a]">
                                    Qty {item.quantity}
                                    {item.variant_name
                                      ? ` · ${item.variant_name}`
                                      : ""}
                                  </p>
                                </div>

                                <p className="tabular-nums shrink-0 text-[13px] font-semibold text-[#382418]">
                                  {formatMoney(
                                    item.line_total,
                                    item.currency_code
                                  )}
                                </p>
                              </li>
                            ))}
                          </ul>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-8">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
                    <Package size={18} strokeWidth={1.6} />
                  </div>
                  <h3 className="mt-4 font-serif text-[24px] font-medium text-[#382418]">
                    No orders yet.
                  </h3>
                  <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#6f584a]">
                    When you place your first retail or wholesale order, your
                    order number, items and delivery status will appear here.
                  </p>
                  <div className="mt-6">
                    <Link href="/shop" className="btn-cta">
                      Explore the Shop
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              )}

              {/* Saved Kenya Delivery Addresses */}
              <AddressBookClient
                initialAddresses={savedAddresses}
                defaultName={profile?.full_name ?? ""}
                defaultPhone={profile?.phone ?? ""}
              />
            </div>

            {/* Profile details */}
            <aside className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-6 sm:p-7 lg:col-span-5">
              <h2 className="font-serif text-[24px] font-medium text-[#382418]">
                Profile Details
              </h2>
              <p className="mt-1.5 text-[13px] text-[#6f584a]">
                Used to prefill your delivery information at checkout.
              </p>

              <ProfileForm
                email={user.email ?? ""}
                initialFullName={profile?.full_name ?? ""}
                initialPhone={profile?.phone ?? ""}
              />

              <div className="mt-6 space-y-3 border-t border-[#382418]/12 pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f584a]">
                  Support &amp; Security
                </p>
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/contact#support-tickets"
                    className="inline-flex items-center gap-2 text-[13px] font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    <LifeBuoy size={14} />
                    Submit or view support tickets
                  </Link>
                  <Link
                    href="/update-password"
                    className="inline-flex items-center gap-2 text-[13px] font-medium text-[#382418] underline underline-offset-4 hover:opacity-75"
                  >
                    <KeyRound size={14} />
                    Change password
                  </Link>
                </div>
              </div>
            </aside>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
