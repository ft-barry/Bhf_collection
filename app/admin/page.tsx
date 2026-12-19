import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ShieldAlert } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AdminDashboardClient, {
  type AdminEnquiry,
  type AdminOrder,
  type AdminOrderItem,
  type AdminProductRow,
  type AdminWholesaleApplication,
} from "@/components/admin/AdminDashboardClient";
import { getAdminStaffContext } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const FALLBACK_IMAGE = "/images/products/foundation-luxe.webp";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/admin");
  }

  const staff = await getAdminStaffContext();

  if (!staff) {
    return (
      <>
        <Header />
        <main className="min-h-[75vh] overflow-x-clip bg-ground py-14 text-[#382418] sm:py-20">
          <div className="container-bhf">
            <div className="max-w-xl rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#382418]/15 bg-[#f2ebda] text-[#382418]">
                <ShieldAlert size={18} strokeWidth={1.6} />
              </div>

              <h1 className="mt-5 font-serif text-[30px] leading-tight font-medium text-[#382418]">
                Staff access required.
              </h1>

              <p className="mt-3 text-[14px] leading-relaxed text-[#6f584a]">
                Your account ({user.email}) is not currently assigned an active
                BHF staff role. If you are a store owner, assign your user ID an{" "}
                <code className="rounded bg-[#e8dfcc] px-1.5 py-0.5 text-[12px]">
                  owner
                </code>{" "}
                row in{" "}
                <code className="rounded bg-[#e8dfcc] px-1.5 py-0.5 text-[12px]">
                  public.staff_members
                </code>
                .
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <Link href="/account" className="btn-espresso">
                  Go to My Account
                  <ArrowRight size={15} />
                </Link>
                <Link href="/shop" className="link-underline">
                  Back to Shop
                </Link>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Fetch permitted datasets in parallel based on staff role
  const [
    ordersRes,
    wholesaleRes,
    productsRes,
    variantsRes,
    imagesRes,
    pricesRes,
    inventoryRes,
    enquiriesRes,
  ] = await Promise.all([
    staff.canManageOrders
      ? supabase
          .from("orders")
          .select(
            "id, order_number, customer_email, customer_phone, currency_code, status, total_amount, sales_channel, shipping_address, customer_notes, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [] }),

    staff.canReviewWholesale
      ? supabase
          .from("wholesale_applications")
          .select(
            "id, business_name, business_email, business_phone, country_code, business_website, registration_number, estimated_monthly_order_value, estimated_monthly_order_currency_code, message, status, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [] }),

    staff.canManageCatalogue
      ? supabase
          .from("products")
          .select("id, slug, name, brand, status, is_featured")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),

    staff.canManageCatalogue
      ? supabase
          .from("product_variants")
          .select("id, product_id, name, sku, display_order")
          .eq("is_active", true)
          .order("display_order", { ascending: true })
      : Promise.resolve({ data: [] }),

    staff.canManageCatalogue
      ? supabase
          .from("product_images")
          .select("product_id, image_url, is_primary, display_order")
          .order("is_primary", { ascending: false })
          .order("display_order", { ascending: true })
      : Promise.resolve({ data: [] }),

    staff.canManageCatalogue
      ? supabase
          .from("product_prices")
          .select(
            "product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity"
          )
          .eq("currency_code", "KES")
      : Promise.resolve({ data: [] }),

    staff.canManageCatalogue
      ? supabase
          .from("inventory")
          .select("product_id, variant_id, quantity_on_hand, quantity_reserved")
          .is("variant_id", null)
      : Promise.resolve({ data: [] }),

    staff.canManageOrders
      ? supabase
          .from("contact_submissions")
          .select(
            "id, name, email, subject, order_reference, message, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(40)
      : Promise.resolve({ data: [] }),
  ]);

  const rawOrders = (ordersRes.data ?? []) as Array<
    Omit<AdminOrder, "items">
  >;
  const orderIds = rawOrders.map((o) => o.id);

  const itemsByOrder = new Map<string, AdminOrderItem[]>();
  if (orderIds.length > 0 && staff.canManageOrders) {
    const { data: orderItems } = await supabase
      .from("order_items")
      .select(
        "id, order_id, product_name, variant_name, quantity, line_total, currency_code"
      )
      .in("order_id", orderIds);

    for (const row of (orderItems ?? []) as Array<
      AdminOrderItem & { order_id: string }
    >) {
      const list = itemsByOrder.get(row.order_id) ?? [];
      list.push({
        id: row.id,
        product_name: row.product_name,
        variant_name: row.variant_name,
        quantity: row.quantity,
        line_total: Number(row.line_total),
        currency_code: row.currency_code,
      });
      itemsByOrder.set(row.order_id, list);
    }
  }

  const orders: AdminOrder[] = rawOrders.map((o) => ({
    ...o,
    total_amount: Number(o.total_amount),
    items: itemsByOrder.get(o.id) ?? [],
  }));

  const wholesaleApplications = (wholesaleRes.data ?? []).map((app) => ({
    ...app,
    estimated_monthly_order_value:
      app.estimated_monthly_order_value !== null
        ? Number(app.estimated_monthly_order_value)
        : null,
  })) as AdminWholesaleApplication[];

  const primaryImageByProduct = new Map<string, string>();
  for (const img of (imagesRes.data ?? []) as Array<{
    product_id: string;
    image_url: string;
  }>) {
    if (!primaryImageByProduct.has(img.product_id)) {
      primaryImageByProduct.set(img.product_id, img.image_url);
    }
  }

  const retailPriceByKey = new Map<string, number>();
  const wholesalePriceByKey = new Map<
    string,
    { amount: number; minQty: number }
  >();
  for (const p of (pricesRes.data ?? []) as Array<{
    product_id: string;
    variant_id: string | null;
    sales_channel: "retail" | "wholesale";
    amount: number;
    minimum_quantity: number;
  }>) {
    const priceKey = `${p.product_id}:${p.variant_id ?? "base"}`;
    if (p.sales_channel === "retail") {
      retailPriceByKey.set(priceKey, Number(p.amount));
    } else {
      wholesalePriceByKey.set(priceKey, {
        amount: Number(p.amount),
        minQty: p.minimum_quantity,
      });
    }
  }

  const variantsByProduct = new Map<
    string,
    Array<{
      id: string;
      name: string;
      sku: string | null;
      retail_kes: number | null;
      wholesale_kes: number | null;
      wholesale_min_qty: number;
    }>
  >();

  for (const v of (variantsRes.data ?? []) as Array<{
    id: string;
    product_id: string;
    name: string;
    sku: string | null;
  }>) {
    const vKey = `${v.product_id}:${v.id}`;
    const vWh = wholesalePriceByKey.get(vKey);
    const list = variantsByProduct.get(v.product_id) ?? [];
    list.push({
      id: v.id,
      name: v.name,
      sku: v.sku,
      retail_kes: retailPriceByKey.get(vKey) ?? null,
      wholesale_kes: vWh ? vWh.amount : null,
      wholesale_min_qty: vWh ? vWh.minQty : 3,
    });
    variantsByProduct.set(v.product_id, list);
  }

  const stockByProduct = new Map<
    string,
    { onHand: number; reserved: number }
  >();
  for (const inv of (inventoryRes.data ?? []) as Array<{
    product_id: string;
    quantity_on_hand: number;
    quantity_reserved: number;
  }>) {
    stockByProduct.set(inv.product_id, {
      onHand: inv.quantity_on_hand,
      reserved: inv.quantity_reserved,
    });
  }

  const products: AdminProductRow[] = (
    (productsRes.data ?? []) as Array<{
      id: string;
      slug: string;
      name: string;
      brand: string | null;
      status: "draft" | "active" | "archived";
      is_featured: boolean;
    }>
  ).map((p) => {
    const baseKey = `${p.id}:base`;
    const wh = wholesalePriceByKey.get(baseKey);
    const inv = stockByProduct.get(p.id);
    return {
      ...p,
      primary_image_url: primaryImageByProduct.get(p.id) ?? FALLBACK_IMAGE,
      retail_kes: retailPriceByKey.get(baseKey) ?? null,
      wholesale_kes: wh ? wh.amount : null,
      wholesale_min_qty: wh ? wh.minQty : 3,
      quantity_on_hand: inv ? inv.onHand : 0,
      quantity_reserved: inv ? inv.reserved : 0,
      variants: variantsByProduct.get(p.id) ?? [],
    };
  });

  const enquiries = (enquiriesRes.data ?? []) as AdminEnquiry[];

  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
        <section className="border-b border-[#382418]/14 bg-ground py-10 sm:py-14">
          <div className="container-bhf flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6f584a]">
                Staff Operations · {staff.role.replace("_", " ")}
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-[1.06] font-medium text-[#382418]">
                BHF Store <span className="italic">Admin.</span>
              </h1>
              <p className="mt-2 text-[14px] text-[#6f584a]">
                Manage orders, review wholesale partners, adjust stock, set KES
                prices and upload real product photography.
              </p>
            </div>

            <Link href="/shop" className="btn-secondary">
              View Live Storefront
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>

        <AdminDashboardClient
          staff={staff}
          orders={orders}
          wholesaleApplications={wholesaleApplications}
          products={products}
          enquiries={enquiries}
        />
      </main>

      <Footer />
    </>
  );
}
