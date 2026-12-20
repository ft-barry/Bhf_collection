"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ImagePlus,
  LayoutDashboard,
  LifeBuoy,
  Mail,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AdminStaffContext } from "@/lib/admin/auth";
import BhfMark from "@/components/ui/BhfMark";
import {
  adjustInventoryAction,
  reviewWholesaleAction,
  saveProductPrimaryImageAction,
  updateOrderStatusAction,
  updateProductPriceAction,
  updateProductStatusAction,
} from "@/app/admin/actions";
import {
  AddProductModal,
  AddVariantModal,
  type AdminCategoryOption,
} from "./AdminModals";
import AdminOverviewTab from "./AdminOverviewTab";

export type { AdminCategoryOption };

export type AdminOrderItem = {
  id: string;
  product_name: string;
  variant_name: string | null;
  quantity: number;
  line_total: number;
  currency_code: string;
};

export type AdminOrder = {
  id: string;
  order_number: string;
  customer_email: string;
  customer_phone: string | null;
  currency_code: string;
  status: string;
  total_amount: number;
  sales_channel: string;
  shipping_address: Record<string, unknown> | null;
  customer_notes: string | null;
  created_at: string;
  items: AdminOrderItem[];
};

export type AdminWholesaleApplication = {
  id: string;
  business_name: string;
  business_email: string;
  business_phone: string;
  country_code: string;
  business_website: string | null;
  registration_number: string | null;
  estimated_monthly_order_value: number | null;
  estimated_monthly_order_currency_code: string | null;
  message: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export type AdminVariantPriceRow = {
  id: string;
  name: string;
  sku: string | null;
  retail_kes: number | null;
  wholesale_kes: number | null;
  wholesale_min_qty: number;
  quantity_on_hand: number;
  quantity_reserved: number;
};

export type AdminProductRow = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  status: "draft" | "active" | "archived";
  is_featured: boolean;
  primary_image_url: string;
  retail_kes: number | null;
  wholesale_kes: number | null;
  wholesale_min_qty: number;
  quantity_on_hand: number;
  quantity_reserved: number;
  variants: AdminVariantPriceRow[];
};

export type AdminEnquiry = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  order_reference: string | null;
  message: string;
  created_at: string;
};

export type AdminStaffMemberRow = {
  user_id: string;
  role: string;
  is_active: boolean;
  created_at: string;
};

export type AdminLowStockItem = {
  key: string;
  productId: string;
  variantId: string | null;
  productName: string;
  variantLabel: string | null;
  available: number;
  onHand: number;
};

export type AdminOverviewStats = {
  totalSalesKes: number;
  paidOrderCount: number;
  totalOrderCount: number;
  pendingOrdersCount: number;
  lowStockCount: number;
  pendingWholesaleCount: number;
  statusCounts: {
    pending: number;
    confirmed: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
  };
  lowStockItems: AdminLowStockItem[];
};

export type AdminTab =
  | "overview"
  | "catalogue"
  | "orders"
  | "wholesale"
  | "enquiries"
  | "staff";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

const compactInput =
  "min-h-10 rounded-xl border border-[#d9cfc1] bg-white px-3 py-2 text-[13px] text-[#382418] outline-none transition-colors focus:border-[#382418]";

function formatKes(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return "—";
  return `KES ${Number(amount).toLocaleString("en-KE")}`;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

function buildStorageUploadPath(slug: string, mimeType: string): string {
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, "").slice(0, 120) || "product";
  const ext = MIME_TO_EXT[mimeType] ?? "webp";
  const uniqueSuffix =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}`;
  return `${safeSlug}/${uniqueSuffix}.${ext}`;
}

export default function AdminDashboardClient({
  staff,
  orders,
  wholesaleApplications,
  products,
  enquiries,
  categories,
  staffMembers,
  overviewStats,
}: {
  staff: AdminStaffContext;
  orders: AdminOrder[];
  wholesaleApplications: AdminWholesaleApplication[];
  products: AdminProductRow[];
  enquiries: AdminEnquiry[];
  categories: AdminCategoryOption[];
  staffMembers: AdminStaffMemberRow[];
  overviewStats: AdminOverviewStats;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [catalogueSearch, setCatalogueSearch] = useState("");
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(
    null
  );
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [addVariantProduct, setAddVariantProduct] =
    useState<AdminProductRow | null>(null);

  // Local editable drafts per product ID (and per variant ID)
  const [priceDrafts, setPriceDrafts] = useState<
    Record<
      string,
      { retail: string; wholesale: string; minQty: string; stockDelta: string }
    >
  >({});
  const [expandedVariantProducts, setExpandedVariantProducts] = useState<
    Record<string, boolean>
  >({});

  const showNotice = (ok: boolean, text: string) => {
    setNotice({ ok, text });
  };

  const getDraft = (product: AdminProductRow) =>
    priceDrafts[product.id] ?? {
      retail: product.retail_kes !== null ? String(product.retail_kes) : "",
      wholesale:
        product.wholesale_kes !== null ? String(product.wholesale_kes) : "",
      minQty: String(product.wholesale_min_qty || 3),
      stockDelta: "10",
    };

  const getVariantDraft = (
    product: AdminProductRow,
    variant: AdminVariantPriceRow
  ) => {
    const key = `${product.id}:${variant.id}`;
    return (
      priceDrafts[key] ?? {
        retail: variant.retail_kes !== null ? String(variant.retail_kes) : "",
        wholesale:
          variant.wholesale_kes !== null ? String(variant.wholesale_kes) : "",
        minQty: String(variant.wholesale_min_qty || 3),
        stockDelta: "10",
      }
    );
  };

  const setVariantDraftField = (
    product: AdminProductRow,
    variant: AdminVariantPriceRow,
    field: "retail" | "wholesale" | "minQty",
    value: string
  ) => {
    const key = `${product.id}:${variant.id}`;
    const current = getVariantDraft(product, variant);
    setPriceDrafts((prev) => ({
      ...prev,
      [key]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const setDraftField = (
    product: AdminProductRow,
    field: "retail" | "wholesale" | "minQty" | "stockDelta",
    value: string
  ) => {
    const current = getDraft(product);
    setPriceDrafts((prev) => ({
      ...prev,
      [product.id]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const filteredProducts = useMemo(() => {
    const q = catalogueSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.brand ?? ""} ${p.slug}`.toLowerCase().includes(q)
    );
  }, [products, catalogueSearch]);

  const handleOrderStatus = (orderId: string, newStatus: string) => {
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, newStatus);
      showNotice(res.ok, res.message);
      if (res.ok) router.refresh();
    });
  };

  const handleWholesaleDecision = (
    applicationId: string,
    decision: "approved" | "rejected"
  ) => {
    startTransition(async () => {
      const res = await reviewWholesaleAction(applicationId, decision);
      showNotice(res.ok, res.message);
      if (res.ok) router.refresh();
    });
  };

  const handleSavePrices = (product: AdminProductRow) => {
    const draft = getDraft(product);
    const retailNum = Number(draft.retail);
    const wholesaleNum = Number(draft.wholesale);
    const minQtyNum = Math.max(1, Number(draft.minQty) || 3);

    startTransition(async () => {
      const messages: string[] = [];
      let allOk = true;

      if (draft.retail.trim() !== "" && Number.isFinite(retailNum)) {
        const res = await updateProductPriceAction(
          product.id,
          "retail",
          retailNum,
          1
        );
        if (!res.ok) allOk = false;
        messages.push(res.message);
      }

      if (draft.wholesale.trim() !== "" && Number.isFinite(wholesaleNum)) {
        const res = await updateProductPriceAction(
          product.id,
          "wholesale",
          wholesaleNum,
          minQtyNum
        );
        if (!res.ok) allOk = false;
        messages.push(res.message);
      }

      if (messages.length === 0) {
        showNotice(false, "Enter a retail or wholesale KES amount first.");
        return;
      }

      showNotice(allOk, `${product.name}: ${messages.join(" ")}`);
      if (allOk) router.refresh();
    });
  };

  const handleSaveVariantPrices = (
    product: AdminProductRow,
    variant: AdminVariantPriceRow
  ) => {
    const draft = getVariantDraft(product, variant);
    const retailNum = Number(draft.retail);
    const wholesaleNum = Number(draft.wholesale);
    const minQtyNum = Math.max(1, Number(draft.minQty) || 3);

    startTransition(async () => {
      const messages: string[] = [];
      let allOk = true;

      if (draft.retail.trim() !== "" && Number.isFinite(retailNum)) {
        const res = await updateProductPriceAction(
          product.id,
          "retail",
          retailNum,
          1,
          variant.id
        );
        if (!res.ok) allOk = false;
        messages.push(res.message);
      }

      if (draft.wholesale.trim() !== "" && Number.isFinite(wholesaleNum)) {
        const res = await updateProductPriceAction(
          product.id,
          "wholesale",
          wholesaleNum,
          minQtyNum,
          variant.id
        );
        if (!res.ok) allOk = false;
        messages.push(res.message);
      }

      if (messages.length === 0) {
        showNotice(false, "Enter a retail or wholesale KES amount first.");
        return;
      }

      showNotice(
        allOk,
        `${product.name} (${variant.name}): ${messages.join(" ")}`
      );
      if (allOk) router.refresh();
    });
  };

  const handleStockAdjust = (product: AdminProductRow, sign: 1 | -1) => {
    const draft = getDraft(product);
    const qty = Math.abs(parseInt(draft.stockDelta, 10));
    if (!Number.isInteger(qty) || qty === 0) {
      showNotice(false, "Enter a whole number greater than 0.");
      return;
    }

    startTransition(async () => {
      const res = await adjustInventoryAction(
        product.id,
        qty * sign,
        sign > 0 ? "Admin restock" : "Admin stock deduction"
      );
      showNotice(res.ok, `${product.name}: ${res.message}`);
      if (res.ok) router.refresh();
    });
  };

  const handleQuickRestock = (item: AdminLowStockItem) => {
    startTransition(async () => {
      const res = await adjustInventoryAction(
        item.productId,
        10,
        "Quick restock (+10) from Owner Overview",
        item.variantId
      );
      const label = item.variantLabel
        ? `${item.productName} (${item.variantLabel})`
        : item.productName;
      showNotice(res.ok, `${label}: ${res.message}`);
      if (res.ok) router.refresh();
    });
  };

  const handleProductStatus = (
    product: AdminProductRow,
    status: "draft" | "active" | "archived",
    isFeatured: boolean
  ) => {
    startTransition(async () => {
      const res = await updateProductStatusAction(
        product.id,
        status,
        isFeatured
      );
      showNotice(res.ok, `${product.name}: ${res.message}`);
      if (res.ok) router.refresh();
    });
  };

  const handlePhotoUpload = async (
    product: AdminProductRow,
    file: File | undefined
  ) => {
    if (!file) return;

    const allowed = ["image/webp", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) {
      showNotice(false, "Use JPEG, PNG, or WebP images only.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showNotice(false, "Image must be 5 MB or smaller.");
      return;
    }

    setUploadingProductId(product.id);
    try {
      const supabase = createClient();
      const filePath = buildStorageUploadPath(product.slug, file.type);

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, {
          cacheControl: "31536000",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        showNotice(
          false,
          "Photo upload failed. Ensure the file is JPEG, PNG, or WebP under 5 MB."
        );
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(filePath);

      const saveRes = await saveProductPrimaryImageAction(
        product.id,
        publicUrl,
        product.name
      );
      showNotice(saveRes.ok, `${product.name}: ${saveRes.message}`);
      if (saveRes.ok) router.refresh();
    } catch {
      showNotice(false, "Unexpected error while uploading photo.");
    } finally {
      setUploadingProductId(null);
    }
  };

  const canViewStaff = staff.role === "owner" || staff.role === "manager";

  const navItems: Array<{
    id: AdminTab;
    label: string;
    count?: number;
    visible: boolean;
    icon: typeof LayoutDashboard;
  }> = [
    {
      id: "overview",
      label: "Overview",
      visible: true,
      icon: LayoutDashboard,
    },
    {
      id: "catalogue",
      label: "Products",
      count: products.length,
      visible: staff.canManageCatalogue,
      icon: Package,
    },
    {
      id: "orders",
      label: "Orders",
      count: orders.length,
      visible: staff.canManageOrders,
      icon: ShoppingBag,
    },
    {
      id: "wholesale",
      label: "Wholesale",
      count: overviewStats.pendingWholesaleCount,
      visible: staff.canReviewWholesale,
      icon: Users,
    },
    {
      id: "enquiries",
      label: "Enquiries",
      count: enquiries.length,
      visible: staff.canManageOrders,
      icon: Mail,
    },
    {
      id: "staff",
      label: "Staff",
      count: staffMembers.length,
      visible: canViewStaff,
      icon: ShieldCheck,
    },
  ];

  const visibleNav = navItems.filter((item) => item.visible);

  return (
    <section className="container-bhf py-6 pb-20 sm:py-8">
      {/* Mobile Scrollable Pill Tabs (< lg) */}
      <div className="mb-5 lg:hidden">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {visibleNav.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pressable inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[#382418] text-[#f2ebda]"
                    : "border border-[#382418]/16 bg-[#faf6ee] text-[#382418] hover:bg-[#e8dfcc]"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] ${
                      active
                        ? "bg-[#f2ebda]/18 text-[#f2ebda]"
                        : "bg-[#e8dfcc] text-[#382418]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}

          <Link
            href="/helpdesk"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#382418]/16 bg-[#faf6ee] px-4 py-2 text-[13px] font-medium text-[#382418] hover:bg-[#e8dfcc]"
          >
            <LifeBuoy size={14} />
            <span>Support Inbox</span>
          </Link>

          <Link
            href="/shop"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#382418]/16 bg-[#faf6ee] px-4 py-2 text-[13px] font-medium text-[#382418] hover:bg-[#e8dfcc]"
          >
            <span>Live Store</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        {/* Desktop Espresso Sidebar (lg+) */}
        <aside className="sticky top-20 hidden flex-col justify-between rounded-2xl bg-[#382418] p-4 text-[#f2ebda] lg:flex">
          <div>
            <div className="flex items-center gap-2.5 border-b border-[#f2ebda]/12 px-2 pb-4">
              <BhfMark tone="cream" className="h-5 w-5 shrink-0" />
              <div className="min-w-0">
                <p className="truncate font-serif text-[15px] font-medium tracking-[0.12em]">
                  BHF ADMIN
                </p>
                <p className="truncate text-[11px] capitalize text-[#f2ebda]/65">
                  {staff.role.replace("_", " ")}
                </p>
              </div>
            </div>

            <nav aria-label="Admin sections" className="mt-4 space-y-1">
              {visibleNav.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`pressable flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-[#8cc9ff] text-[#382418]"
                        : "text-[#f2ebda]/85 hover:bg-[#f2ebda]/10 hover:text-[#f2ebda]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon size={15} />
                      <span>{tab.label}</span>
                    </span>
                    {typeof tab.count === "number" && (
                      <span
                        className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          active
                            ? "bg-[#382418]/15 text-[#382418]"
                            : "bg-[#f2ebda]/14 text-[#f2ebda]"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-8 space-y-1 border-t border-[#f2ebda]/12 pt-4">
            <Link
              href="/helpdesk"
              className="flex min-h-11 items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-[#f2ebda]/90 transition-colors hover:bg-[#f2ebda]/10 hover:text-[#f2ebda]"
            >
              <span className="inline-flex items-center gap-2.5">
                <LifeBuoy size={15} className="text-[#8cc9ff]" />
                <span>Support Inbox</span>
              </span>
              <ArrowUpRight size={14} />
            </Link>

            <Link
              href="/shop"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-[#f2ebda]/85 transition-colors hover:bg-[#f2ebda]/10 hover:text-[#f2ebda]"
            >
              <span>View Live Store</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="min-w-0">
          {/* Status Banner */}
          {notice && (
            <div
              role={notice.ok ? "status" : "alert"}
              aria-live="polite"
              className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] ${
                notice.ok
                  ? "border-[#24563e]/25 bg-[#24563e]/8 text-[#24563e]"
                  : "border-[#8e2a2a]/25 bg-[#8e2a2a]/6 text-[#8e2a2a]"
              }`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full opacity-70 hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* TAB 0: OWNER OVERVIEW */}
          {activeTab === "overview" && (
            <AdminOverviewTab
              staff={staff}
              stats={overviewStats}
              orders={orders}
              enquiries={enquiries}
              wholesaleApplications={wholesaleApplications}
              isPending={isPending}
              onNavigateTab={setActiveTab}
              onOpenAddProduct={() => setAddProductOpen(true)}
              onQuickRestock={handleQuickRestock}
            />
          )}

          {/* TAB 1: ORDERS */}
          {activeTab === "orders" && staff.canManageOrders && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-[28px] font-medium text-[#382418]">
                    Orders
                  </h2>
                  <p className="text-[13px] text-[#6f584a]">
                    Update fulfillment statuses and reconcile reserved stock.
                  </p>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-8 text-[14px] text-[#6f584a]">
                  No orders have been placed yet.
                </div>
              ) : (
                orders.map((order) => {
                  const ship = order.shipping_address ?? {};
                  const city =
                    typeof ship.city === "string" ? ship.city : "Kenya";
                  const recipient =
                    typeof ship.recipient_name === "string"
                      ? ship.recipient_name
                      : order.customer_email;
                  const line1 =
                    typeof ship.address_line_1 === "string"
                      ? ship.address_line_1
                      : "";
                  const created = new Date(order.created_at).toLocaleString(
                    "en-KE",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  );

                  return (
                    <article
                      key={order.id}
                      className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#382418]/12 pb-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#382418]">
                              {order.order_number}
                            </span>
                            <span className="rounded-full bg-[#e8dfcc] px-2.5 py-0.5 text-[11px] font-medium uppercase text-[#382418]">
                              {order.sales_channel}
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] text-[#6f584a]">
                            {recipient} · {order.customer_email}
                            {order.customer_phone
                              ? ` · ${order.customer_phone}`
                              : ""}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#6f584a]">
                            {line1 ? `${line1}, ` : ""}
                            {city} · {created}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span className="tabular-nums text-[15px] font-semibold text-[#382418]">
                            {formatKes(order.total_amount)}
                          </span>

                          <select
                            aria-label={`Status for ${order.order_number}`}
                            value={order.status}
                            disabled={isPending}
                            onChange={(e) =>
                              handleOrderStatus(order.id, e.target.value)
                            }
                            className={`${compactInput} min-h-10 font-medium capitalize`}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {order.items.length > 0 && (
                        <ul className="mt-3 divide-y divide-[#382418]/10 text-[13px]">
                          {order.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0"
                            >
                              <span className="text-[#382418]">
                                {item.product_name}
                                {item.variant_name
                                  ? ` (${item.variant_name})`
                                  : ""}{" "}
                                <span className="text-[#6f584a]">
                                  × {item.quantity}
                                </span>
                              </span>
                              <span className="tabular-nums shrink-0 font-medium text-[#382418]">
                                {formatKes(item.line_total)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {order.customer_notes && (
                        <p className="mt-3 rounded-xl bg-[#e8dfcc]/70 px-3.5 py-2 text-[12px] text-[#382418]">
                          <strong className="font-semibold">Note:</strong>{" "}
                          {order.customer_notes}
                        </p>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: WHOLESALE APPLICATIONS */}
          {activeTab === "wholesale" && staff.canReviewWholesale && (
            <div className="space-y-4">
              <div>
                <h2 className="font-serif text-[28px] font-medium text-[#382418]">
                  Wholesale Applications
                </h2>
                <p className="text-[13px] text-[#6f584a]">
                  Approve or reject salon, MUA, and reseller trade accounts.
                </p>
              </div>

              {wholesaleApplications.length === 0 ? (
                <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-8 text-[14px] text-[#6f584a]">
                  No wholesale applications submitted yet.
                </div>
              ) : (
                wholesaleApplications.map((app) => (
                  <article
                    key={app.id}
                    className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-serif text-[22px] font-medium text-[#382418]">
                            {app.business_name}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] ${
                              app.status === "approved"
                                ? "bg-[#24563e]/12 text-[#24563e]"
                                : app.status === "rejected"
                                  ? "bg-[#8e2a2a]/12 text-[#8e2a2a]"
                                  : "bg-[#e8dfcc] text-[#382418]"
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>

                        <p className="mt-1 text-[13px] text-[#6f584a]">
                          {app.business_email} · {app.business_phone} ·{" "}
                          {app.country_code}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#6f584a]">
                          {app.estimated_monthly_order_value !== null && (
                            <span className="tabular-nums">
                              Est. monthly:{" "}
                              {formatKes(app.estimated_monthly_order_value)}
                            </span>
                          )}
                          {app.registration_number && (
                            <span>Reg: {app.registration_number}</span>
                          )}
                          {app.business_website && (
                            <span>Web/IG: {app.business_website}</span>
                          )}
                        </div>

                        {app.message && (
                          <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-[#382418]/85">
                            {app.message}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {app.status !== "approved" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              handleWholesaleDecision(app.id, "approved")
                            }
                            className="btn-cta text-[13px] disabled:opacity-60"
                          >
                            <Check size={14} />
                            Approve Partner
                          </button>
                        )}
                        {app.status !== "rejected" && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              handleWholesaleDecision(app.id, "rejected")
                            }
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#8e2a2a]/35 px-4 py-2 text-[13px] font-medium text-[#8e2a2a] transition-colors hover:bg-[#8e2a2a] hover:text-white disabled:opacity-60"
                          >
                            <X size={14} />
                            Reject
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {/* TAB 3: CATALOGUE, PRICING, STOCK & PHOTOS */}
          {activeTab === "catalogue" && staff.canManageCatalogue && (
            <div>
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="relative w-full sm:max-w-md">
                  <Search
                    size={15}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6f584a]"
                  />
                  <input
                    type="search"
                    value={catalogueSearch}
                    onChange={(e) => setCatalogueSearch(e.target.value)}
                    placeholder="Filter products by name, brand or slug..."
                    className="field-bhf pl-10"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <p className="tabular-nums text-[12px] text-[#6f584a]">
                    Showing {filteredProducts.length} of {products.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => setAddProductOpen(true)}
                    className="btn-cta text-[13px]"
                  >
                    <Plus size={15} />
                    Add Product
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {filteredProducts.map((product) => {
                  const draft = getDraft(product);
                  const available = Math.max(
                    0,
                    product.quantity_on_hand - product.quantity_reserved
                  );
                  const isUploading = uploadingProductId === product.id;

                  return (
                    <article
                      key={product.id}
                      className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5"
                    >
                      <div className="grid gap-5 lg:grid-cols-12">
                        {/* Photo + uploader */}
                        <div className="flex gap-4 lg:col-span-4">
                          <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#f2ebda]">
                            <Image
                              src={product.primary_image_url}
                              alt={product.name}
                              fill
                              sizes="80px"
                              className="object-cover object-center"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f584a]">
                              {product.brand || "BHF Collection"}
                            </p>
                            <h3 className="mt-0.5 font-serif text-[20px] leading-snug font-medium text-[#382418]">
                              {product.name}
                            </h3>

                            <div className="mt-2.5 flex flex-wrap items-center gap-2">
                              <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#382418]/20 bg-[#f2ebda] px-3 py-1 text-[12px] font-medium text-[#382418] transition-colors hover:bg-[#e8dfcc]">
                                <ImagePlus size={13} />
                                {isUploading ? "Uploading..." : "Upload Photo"}
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  disabled={isUploading}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    void handlePhotoUpload(product, file);
                                    e.target.value = "";
                                  }}
                                  className="sr-only"
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() => setAddVariantProduct(product)}
                                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#382418]/20 bg-white px-3 py-1 text-[12px] font-medium text-[#382418] transition-colors hover:bg-[#e8dfcc]"
                              >
                                <Plus size={12} />
                                Add Shade
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Status, Featured & KES Prices */}
                        <div className="space-y-3 lg:col-span-5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <select
                              aria-label={`Status for ${product.name}`}
                              value={product.status}
                              disabled={isPending}
                              onChange={(e) =>
                                handleProductStatus(
                                  product,
                                  e.target.value as
                                    | "draft"
                                    | "active"
                                    | "archived",
                                  product.is_featured
                                )
                              }
                              className={`${compactInput} min-h-9 py-1.5 text-[12px] font-medium capitalize`}
                            >
                              <option value="active">active</option>
                              <option value="draft">draft</option>
                              <option value="archived">archived</option>
                            </select>

                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() =>
                                handleProductStatus(
                                  product,
                                  product.status,
                                  !product.is_featured
                                )
                              }
                              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                                product.is_featured
                                  ? "border-[#382418] bg-[#382418] text-[#f2ebda]"
                                  : "border-[#382418]/18 bg-[#f2ebda] text-[#6f584a] hover:text-[#382418]"
                              }`}
                            >
                              <Sparkles size={12} />
                              {product.is_featured ? "Featured" : "Feature"}
                            </button>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6f584a]">
                                Retail (KES)
                              </label>
                              <input
                                type="number"
                                min={0}
                                step="1"
                                value={draft.retail}
                                onChange={(e) =>
                                  setDraftField(
                                    product,
                                    "retail",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g. 1800"
                                className={`${compactInput} tabular-nums w-full`}
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6f584a]">
                                Whls (KES)
                              </label>
                              <input
                                type="number"
                                min={0}
                                step="1"
                                value={draft.wholesale}
                                onChange={(e) =>
                                  setDraftField(
                                    product,
                                    "wholesale",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g. 1350"
                                className={`${compactInput} tabular-nums w-full`}
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6f584a]">
                                Min Qty
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={draft.minQty}
                                onChange={(e) =>
                                  setDraftField(
                                    product,
                                    "minQty",
                                    e.target.value
                                  )
                                }
                                className={`${compactInput} tabular-nums w-full`}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSavePrices(product)}
                            className="inline-flex min-h-9 items-center rounded-full bg-[#382418] px-4 py-1.5 text-[12px] font-medium text-[#f2ebda] transition-opacity hover:opacity-90 disabled:opacity-60"
                          >
                            Save KES Prices
                          </button>
                        </div>

                        {/* Inventory controls */}
                        <div className="border-t border-[#382418]/12 pt-4 lg:col-span-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6f584a]">
                            Base Stock
                          </p>
                          <p className="tabular-nums mt-1 text-[15px] font-semibold text-[#382418]">
                            {available} available
                          </p>
                          <p className="tabular-nums text-[12px] text-[#6f584a]">
                            {product.quantity_on_hand} on hand ·{" "}
                            {product.quantity_reserved} reserved
                          </p>

                          <div className="mt-3 flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              value={draft.stockDelta}
                              onChange={(e) =>
                                setDraftField(
                                  product,
                                  "stockDelta",
                                  e.target.value
                                )
                              }
                              aria-label={`Stock delta for ${product.name}`}
                              className={`${compactInput} tabular-nums w-16`}
                            />
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleStockAdjust(product, 1)}
                              className="inline-flex min-h-10 items-center rounded-full bg-[#24563e] px-3 py-1.5 text-[12px] font-medium text-white hover:opacity-90 disabled:opacity-60"
                            >
                              + Add
                            </button>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleStockAdjust(product, -1)}
                              className="inline-flex min-h-10 items-center rounded-full border border-[#382418]/20 px-3 py-1.5 text-[12px] font-medium text-[#382418] hover:bg-[#e8dfcc] disabled:opacity-60"
                            >
                              − Deduct
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Per-Variant / Shade Pricing & Stock */}
                      {product.variants.length > 0 && (
                        <div className="mt-4 border-t border-[#382418]/12 pt-3">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedVariantProducts((prev) => ({
                                ...prev,
                                [product.id]: !prev[product.id],
                              }))
                            }
                            aria-expanded={Boolean(
                              expandedVariantProducts[product.id]
                            )}
                            className="inline-flex min-h-9 items-center gap-1.5 text-[12px] font-medium text-[#382418] hover:opacity-75"
                          >
                            <ChevronDown
                              size={14}
                              className={`transition-transform duration-200 ${
                                expandedVariantProducts[product.id]
                                  ? "rotate-180"
                                  : ""
                              }`}
                            />
                            <span>
                              Shades / Variants ({product.variants.length})
                            </span>
                          </button>

                          {expandedVariantProducts[product.id] && (
                            <div className="mt-3 space-y-2.5">
                              {product.variants.map((variant) => {
                                const vDraft = getVariantDraft(
                                  product,
                                  variant
                                );
                                const vAvail = Math.max(
                                  0,
                                  variant.quantity_on_hand -
                                    variant.quantity_reserved
                                );
                                return (
                                  <div
                                    key={variant.id}
                                    className="grid items-end gap-2.5 rounded-xl bg-[#f2ebda]/70 p-3 sm:grid-cols-12"
                                  >
                                    <div className="sm:col-span-4">
                                      <p className="text-[13px] font-medium text-[#382418]">
                                        {variant.name}
                                      </p>
                                      <p className="tabular-nums text-[11px] text-[#6f584a]">
                                        {variant.sku ? `${variant.sku} · ` : ""}
                                        {vAvail} avail
                                      </p>
                                    </div>

                                    <div className="sm:col-span-2">
                                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6f584a]">
                                        Retail
                                      </label>
                                      <input
                                        type="number"
                                        min={0}
                                        step="1"
                                        value={vDraft.retail}
                                        onChange={(e) =>
                                          setVariantDraftField(
                                            product,
                                            variant,
                                            "retail",
                                            e.target.value
                                          )
                                        }
                                        placeholder={
                                          product.retail_kes !== null
                                            ? String(product.retail_kes)
                                            : "KES"
                                        }
                                        className={`${compactInput} tabular-nums w-full`}
                                      />
                                    </div>

                                    <div className="sm:col-span-2">
                                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6f584a]">
                                        3+ Whls
                                      </label>
                                      <input
                                        type="number"
                                        min={0}
                                        step="1"
                                        value={vDraft.wholesale}
                                        onChange={(e) =>
                                          setVariantDraftField(
                                            product,
                                            variant,
                                            "wholesale",
                                            e.target.value
                                          )
                                        }
                                        placeholder={
                                          product.wholesale_kes !== null
                                            ? String(product.wholesale_kes)
                                            : "KES"
                                        }
                                        className={`${compactInput} tabular-nums w-full`}
                                      />
                                    </div>

                                    <div className="sm:col-span-2">
                                      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6f584a]">
                                        Min Qty
                                      </label>
                                      <input
                                        type="number"
                                        min={1}
                                        value={vDraft.minQty}
                                        onChange={(e) =>
                                          setVariantDraftField(
                                            product,
                                            variant,
                                            "minQty",
                                            e.target.value
                                          )
                                        }
                                        className={`${compactInput} tabular-nums w-full`}
                                      />
                                    </div>

                                    <div className="sm:col-span-2">
                                      <button
                                        type="button"
                                        disabled={isPending}
                                        onClick={() =>
                                          handleSaveVariantPrices(
                                            product,
                                            variant
                                          )
                                        }
                                        className="inline-flex min-h-10 w-full items-center justify-center rounded-full bg-[#382418] px-3 py-1.5 text-[11px] font-medium text-[#f2ebda] transition-opacity hover:opacity-90 disabled:opacity-60"
                                      >
                                        Save
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: CONTACT ENQUIRIES */}
          {activeTab === "enquiries" && staff.canManageOrders && (
            <div className="space-y-4">
              <div>
                <h2 className="font-serif text-[28px] font-medium text-[#382418]">
                  Contact Enquiries
                </h2>
                <p className="text-[13px] text-[#6f584a]">
                  Messages submitted via the storefront Contact page.
                </p>
              </div>

              {enquiries.length === 0 ? (
                <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-8 text-[14px] text-[#6f584a]">
                  No customer enquiries yet.
                </div>
              ) : (
                enquiries.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#382418]/10 pb-3">
                      <div>
                        <p className="font-serif text-[20px] font-medium text-[#382418]">
                          {item.subject || "Customer Enquiry"}
                        </p>
                        <p className="text-[12px] text-[#6f584a]">
                          {item.name} · {item.email}
                          {item.order_reference
                            ? ` · Order ${item.order_reference}`
                            : ""}
                        </p>
                      </div>
                      <span className="text-[12px] text-[#6f584a]">
                        {new Date(item.created_at).toLocaleDateString("en-KE", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="mt-3 text-[14px] leading-relaxed text-[#382418]/85">
                      {item.message}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}

          {/* TAB 5: STAFF */}
          {activeTab === "staff" && canViewStaff && (
            <div className="space-y-4">
              <div>
                <h2 className="font-serif text-[28px] font-medium text-[#382418]">
                  Staff &amp; Permissions
                </h2>
                <p className="text-[13px] text-[#6f584a]">
                  Active staff roles authorized to access BHF Store Admin.
                </p>
              </div>

              <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5 sm:p-6">
                {staffMembers.length === 0 ? (
                  <p className="text-[14px] text-[#6f584a]">
                    No staff records visible.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#382418]/10">
                    {staffMembers.map((member) => (
                      <li
                        key={member.user_id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-[12px] text-[#382418]">
                            {member.user_id}
                            {member.user_id === staff.userId && (
                              <span className="ml-2 font-sans text-[11px] font-semibold text-[#6f584a]">
                                (You · {staff.email})
                              </span>
                            )}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#6f584a]">
                            Added{" "}
                            {new Date(member.created_at).toLocaleDateString(
                              "en-KE",
                              { day: "numeric", month: "short", year: "numeric" }
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#e8dfcc] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#382418]">
                            {member.role.replace("_", " ")}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                              member.is_active
                                ? "bg-[#24563e]/12 text-[#24563e]"
                                : "bg-[#8e2a2a]/12 text-[#8e2a2a]"
                            }`}
                          >
                            {member.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      <AddProductModal
        open={addProductOpen}
        categories={categories}
        onClose={() => setAddProductOpen(false)}
        onSuccess={(message) => {
          setAddProductOpen(false);
          setActiveTab("catalogue");
          showNotice(true, message);
          router.refresh();
        }}
      />

      {/* Add Variant / Shade Modal */}
      <AddVariantModal
        key={addVariantProduct?.id ?? "closed"}
        product={addVariantProduct}
        onClose={() => setAddVariantProduct(null)}
        onSuccess={(message) => {
          setAddVariantProduct(null);
          showNotice(true, message);
          router.refresh();
        }}
      />
    </section>
  );
}
