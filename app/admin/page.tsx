import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ShieldAlert } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AdminDashboardClient, {
  type AdminCategoryOption,
  type AdminEnquiry,
  type AdminLowStockItem,
  type AdminOrder,
  type AdminOrderItem,
  type AdminOverviewStats,
  type AdminProductRow,
  type AdminStaffMemberRow,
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

  const canViewStaff = staff.role === "owner" || staff.role === "manager";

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
    categoriesRes,
    staffRes,
  ] = await Promise.all([
    staff.canManageOrders
      ? supabase
          .from("orders")
          .select(
            "id, order_number, customer_email, customer_phone, currency_code, status, total_amount, sales_channel, shipping_address, customer_notes, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(100)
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

    staff.canManageCatalogue
      ? supabase
          .from("categories")
          .select("id, name, slug")
          .eq("is_active", true)
          .order("display_order", { ascending: true })
      : Promise.resolve({ data: [] }),

    canViewStaff
      ? supabase
          .from("staff_members")
          .select("user_id, role, is_active, created_at")
          .order("created_at", { ascending: true })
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

  const stockByKey = new Map<string, { onHand: number; reserved: number }>();
  for (const inv of (inventoryRes.data ?? []) as Array<{
    product_id: string;
    variant_id: string | null;
    quantity_on_hand: number;
    quantity_reserved: number;
  }>) {
    const invKey = `${inv.product_id}:${inv.variant_id ?? "base"}`;
    stockByKey.set(invKey, {
      onHand: inv.quantity_on_hand,
      reserved: inv.quantity_reserved,
    });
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
      quantity_on_hand: number;
      quantity_reserved: number;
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
    const vInv = stockByKey.get(vKey);
    const baseInv = stockByKey.get(`${v.product_id}:base`);
    const resolvedInv = vInv ?? baseInv ?? { onHand: 0, reserved: 0 };

    const list = variantsByProduct.get(v.product_id) ?? [];
    list.push({
      id: v.id,
      name: v.name,
      sku: v.sku,
      retail_kes: retailPriceByKey.get(vKey) ?? null,
      wholesale_kes: vWh ? vWh.amount : null,
      wholesale_min_qty: vWh ? vWh.minQty : 3,
      quantity_on_hand: resolvedInv.onHand,
      quantity_reserved: resolvedInv.reserved,
    });
    variantsByProduct.set(v.product_id, list);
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
    const inv = stockByKey.get(baseKey);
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

  // Compute live low-stock alerts (available <= 5 across active products/variants)
  const lowStockItems: AdminLowStockItem[] = [];
  for (const product of products) {
    if (product.status === "archived") continue;
    if (product.variants.length > 0) {
      for (const variant of product.variants) {
        const available = Math.max(
          0,
          variant.quantity_on_hand - variant.quantity_reserved
        );
        if (available <= 5) {
          lowStockItems.push({
            key: `${product.id}:${variant.id}`,
            productId: product.id,
            variantId: variant.id,
            productName: product.name,
            variantLabel: variant.name,
            available,
            onHand: variant.quantity_on_hand,
          });
        }
      }
    } else {
      const available = Math.max(
        0,
        product.quantity_on_hand - product.quantity_reserved
      );
      if (available <= 5) {
        lowStockItems.push({
          key: `${product.id}:base`,
          productId: product.id,
          variantId: null,
          productName: product.name,
          variantLabel: null,
          available,
          onHand: product.quantity_on_hand,
        });
      }
    }
  }
  lowStockItems.sort((a, b) => a.available - b.available);

  // Compute live KPI & Order Status Breakdown
  const PAID_STATUSES = new Set([
    "confirmed",
    "processing",
    "shipped",
    "delivered",
  ]);
  let totalSalesKes = 0;
  let paidOrderCount = 0;
  const statusCounts = {
    pending: 0,
    confirmed: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  };

  for (const order of orders) {
    if (PAID_STATUSES.has(order.status)) {
      totalSalesKes += Number(order.total_amount || 0);
      paidOrderCount += 1;
    }
    if (order.status === "pending") statusCounts.pending += 1;
    else if (order.status === "confirmed") statusCounts.confirmed += 1;
    else if (order.status === "processing") statusCounts.processing += 1;
    else if (order.status === "shipped") statusCounts.shipped += 1;
    else if (order.status === "delivered") statusCounts.delivered += 1;
    else if (order.status === "cancelled" || order.status === "refunded") {
      statusCounts.cancelled += 1;
    }
  }

  const pendingWholesaleCount = wholesaleApplications.filter(
    (app) => app.status === "pending"
  ).length;

  const overviewStats: AdminOverviewStats = {
    totalSalesKes,
    paidOrderCount,
    totalOrderCount: orders.length,
    pendingOrdersCount: statusCounts.pending,
    lowStockCount: lowStockItems.length,
    pendingWholesaleCount,
    statusCounts,
    lowStockItems,
  };

  const enquiries = (enquiriesRes.data ?? []) as AdminEnquiry[];
  const categories = (categoriesRes.data ?? []) as AdminCategoryOption[];
  const staffMembers = (staffRes.data ?? []) as AdminStaffMemberRow[];

  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
        <AdminDashboardClient
          staff={staff}
          orders={orders}
          wholesaleApplications={wholesaleApplications}
          products={products}
          enquiries={enquiries}
          categories={categories}
          staffMembers={staffMembers}
          overviewStats={overviewStats}
        />
      </main>

      <Footer />
    </>
  );
}
