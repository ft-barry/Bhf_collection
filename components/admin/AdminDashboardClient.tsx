"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  ImagePlus,
  Mail,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AdminStaffContext } from "@/lib/admin/auth";
import {
  adjustInventoryAction,
  reviewWholesaleAction,
  saveProductPrimaryImageAction,
  updateOrderStatusAction,
  updateProductPriceAction,
  updateProductStatusAction,
} from "@/app/admin/actions";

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

type AdminTab = "orders" | "wholesale" | "catalogue" | "enquiries";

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
}: {
  staff: AdminStaffContext;
  orders: AdminOrder[];
  wholesaleApplications: AdminWholesaleApplication[];
  products: AdminProductRow[];
  enquiries: AdminEnquiry[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const defaultTab: AdminTab = staff.canManageOrders
    ? "orders"
    : staff.canManageCatalogue
      ? "catalogue"
      : "wholesale";

  const [activeTab, setActiveTab] = useState<AdminTab>(defaultTab);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [catalogueSearch, setCatalogueSearch] = useState("");
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(
    null
  );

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

  const pendingWholesaleCount = wholesaleApplications.filter(
    (a) => a.status === "pending"
  ).length;
  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;

  const handleOrderStatus = (orderId: string, status: string) => {
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, status);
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

  const handleSavePrice = (
    product: AdminProductRow,
    channel: "retail" | "wholesale",
    variant?: AdminVariantPriceRow
  ) => {
    const draft = variant
      ? getVariantDraft(product, variant)
      : getDraft(product);
    const amount = Number(channel === "retail" ? draft.retail : draft.wholesale);
    const minQty = channel === "wholesale" ? Number(draft.minQty) || 3 : 1;

    if (!Number.isFinite(amount) || amount < 0) {
      showNotice(false, "Enter a valid KES amount.");
      return;
    }

    startTransition(async () => {
      const res = await updateProductPriceAction(
        product.id,
        channel,
        amount,
        minQty,
        variant?.id ?? null
      );
      const label = variant
        ? `${product.name} (${variant.name})`
        : product.name;
      showNotice(res.ok, `${label}: ${res.message}`);
      if (res.ok) router.refresh();
    });
  };

  const handleAdjustStock = (product: AdminProductRow, sign: 1 | -1) => {
    const draft = getDraft(product);
    const magnitude = Math.abs(Math.floor(Number(draft.stockDelta) || 0));
    if (magnitude <= 0) {
      showNotice(false, "Enter a whole number greater than 0.");
      return;
    }

    const delta = sign * magnitude;
    startTransition(async () => {
      const res = await adjustInventoryAction(
        product.id,
        delta,
        delta > 0 ? "Admin restock" : "Admin stock correction"
      );
      showNotice(res.ok, `${product.name}: ${res.message}`);
      if (res.ok) router.refresh();
    });
  };

  const handleToggleProductStatus = (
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
        showNotice(false, `Upload failed: ${uploadError.message}`);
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

  const tabs: Array<{
    id: AdminTab;
    label: string;
    count: number;
    visible: boolean;
    icon: typeof ShoppingBag;
  }> = [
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
      count: wholesaleApplications.length,
      visible: staff.canReviewWholesale,
      icon: Users,
    },
    {
      id: "catalogue",
      label: "Catalogue & Photos",
      count: products.length,
      visible: staff.canManageCatalogue,
      icon: Package,
    },
    {
      id: "enquiries",
      label: "Enquiries",
      count: enquiries.length,
      visible: staff.canManageOrders,
      icon: Mail,
    },
  ];

  return (
    <section className="bg-ground py-10 sm:py-14">
      <div className="container-bhf">
        {/* KPI summary cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e8dfcc] bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6f584a]">
              Pending Orders
            </p>
            <p className="tabular-nums mt-2 font-serif text-[32px] font-medium leading-none text-[#382418]">
              {pendingOrdersCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e8dfcc] bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6f584a]">
              Wholesale Pending
            </p>
            <p className="tabular-nums mt-2 font-serif text-[32px] font-medium leading-none text-[#382418]">
              {pendingWholesaleCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e8dfcc] bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6f584a]">
              Active Products
            </p>
            <p className="tabular-nums mt-2 font-serif text-[32px] font-medium leading-none text-[#382418]">
              {products.filter((p) => p.status === "active").length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e8dfcc] bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6f584a]">
              Customer Enquiries
            </p>
            <p className="tabular-nums mt-2 font-serif text-[32px] font-medium leading-none text-[#382418]">
              {enquiries.length}
            </p>
          </div>
        </div>

        {/* Status Toast */}
        {notice && (
          <div
            role={notice.ok ? "status" : "alert"}
            aria-live="polite"
            className={`mt-6 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-[13px] ${
              notice.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="mt-8 flex flex-wrap gap-2 border-b border-[#e8dfcc] pb-5"
        >
          {tabs
            .filter((t) => t.visible)
            .map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pressable inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors ${
                    active
                      ? "border-[#382418] bg-[#382418] text-[#f2ebda]"
                      : "border-[#e8dfcc] bg-white text-[#6f584a] hover:border-[#382418] hover:text-[#382418]"
                  }`}
                >
                  <Icon size={15} />
                  {tab.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-[#f2ebda] text-[#382418]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
        </div>

        {/* 1. ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="mt-8 space-y-5">
            {orders.length > 0 ? (
              orders.map((order) => {
                const recipient =
                  typeof order.shipping_address?.recipient_name === "string"
                    ? order.shipping_address.recipient_name
                    : order.customer_email;
                const city =
                  typeof order.shipping_address?.city === "string"
                    ? order.shipping_address.city
                    : "";
                const line1 =
                  typeof order.shipping_address?.address_line_1 === "string"
                    ? order.shipping_address.address_line_1
                    : "";

                return (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-[#e8e5e0] bg-white p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e8e5e0] pb-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#382418]">
                          {order.order_number} · {order.sales_channel}
                        </p>
                        <h3 className="mt-1 font-serif text-[22px] font-medium text-[#141414]">
                          {recipient}
                        </h3>
                        <p className="mt-1 text-[13px] text-[#66666b]">
                          {order.customer_email}
                          {order.customer_phone
                            ? ` · ${order.customer_phone}`
                            : ""}
                        </p>
                        {(line1 || city) && (
                          <p className="mt-0.5 text-[12px] text-[#66666b]">
                            {[line1, city].filter(Boolean).join(", ")}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-start gap-2 sm:items-end">
                        <p className="text-[16px] font-medium text-[#141414]">
                          {formatKes(order.total_amount)}
                        </p>
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={`order-status-${order.id}`}
                            className="sr-only"
                          >
                            Update status for {order.order_number}
                          </label>
                          <select
                            id={`order-status-${order.id}`}
                            value={order.status}
                            disabled={isPending}
                            onChange={(e) =>
                              handleOrderStatus(order.id, e.target.value)
                            }
                            className={compactInput}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st.charAt(0).toUpperCase() + st.slice(1)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {order.items.length > 0 && (
                      <ul className="mt-4 divide-y divide-[#e8e5e0] text-[13px]">
                        {order.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                          >
                            <span className="text-[#141414]">
                              {item.quantity} × {item.product_name}
                              {item.variant_name
                                ? ` (${item.variant_name})`
                                : ""}
                            </span>
                            <span className="font-medium text-[#141414]">
                              {formatKes(item.line_total)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {order.customer_notes && (
                      <p className="mt-3 rounded-xl bg-[#faf8f5] px-3.5 py-2.5 text-[12px] text-[#66666b]">
                        <span className="font-medium text-[#141414]">
                          Note:
                        </span>{" "}
                        {order.customer_notes}
                      </p>
                    )}
                  </article>
                );
              })
            ) : (
              <div className="rounded-2xl border border-[#e8e5e0] bg-white p-10">
                <p className="font-serif text-[24px] font-medium text-[#141414]">
                  No orders received yet.
                </p>
                <p className="mt-2 text-[14px] text-[#66666b]">
                  Customer orders placed at `/checkout` will appear here with
                  instant status and stock reconciliation controls.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 2. WHOLESALE TAB */}
        {activeTab === "wholesale" && (
          <div className="mt-8 space-y-5">
            {wholesaleApplications.length > 0 ? (
              wholesaleApplications.map((app) => (
                <article
                  key={app.id}
                  className="rounded-2xl border border-[#e8e5e0] bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-widest ${
                          app.status === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : app.status === "rejected"
                              ? "bg-red-50 text-red-700"
                              : "bg-[#382418]/10 text-[#382418]"
                        }`}
                      >
                        {app.status}
                      </span>

                      <h3 className="mt-2.5 font-serif text-[24px] font-medium text-[#141414]">
                        {app.business_name}
                      </h3>

                      <p className="mt-1 text-[13px] text-[#66666b]">
                        {app.business_email} · {app.business_phone} ·{" "}
                        {app.country_code}
                      </p>

                      {(app.business_website || app.registration_number) && (
                        <p className="mt-1 text-[12px] text-[#66666b]">
                          {[app.business_website, app.registration_number]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}

                      {app.estimated_monthly_order_value !== null && (
                        <p className="mt-1 text-[12px] font-medium text-[#141414]">
                          Est. monthly spend:{" "}
                          {formatKes(app.estimated_monthly_order_value)}
                        </p>
                      )}

                      {app.message && (
                        <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-[#66666b]">
                          {app.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {app.status !== "approved" && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleWholesaleDecision(app.id, "approved")
                          }
                          className="btn-espresso"
                        >
                          <Check size={14} />
                          Approve
                        </button>
                      )}
                      {app.status !== "rejected" && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleWholesaleDecision(app.id, "rejected")
                          }
                          className="btn-secondary"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-[#e8e5e0] bg-white p-10">
                <p className="font-serif text-[24px] font-medium text-[#141414]">
                  No wholesale applications yet.
                </p>
                <p className="mt-2 text-[14px] text-[#66666b]">
                  Salon, MUA and reseller applications submitted at{" "}
                  <Link href="/wholesale" className="underline">
                    /wholesale
                  </Link>{" "}
                  will appear here for one-click approval.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 3. CATALOGUE, PRICING, STOCK & PHOTO UPLOAD TAB */}
        {activeTab === "catalogue" && (
          <div className="mt-8">
            <div className="relative max-w-sm">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#66666b]"
              />
              <input
                type="search"
                value={catalogueSearch}
                onChange={(e) => setCatalogueSearch(e.target.value)}
                placeholder="Search 42 products by name or brand..."
                aria-label="Search admin catalogue"
                className="field-bhf pl-10 pr-4"
              />
            </div>

            <div className="mt-6 space-y-4">
              {filteredProducts.map((product) => {
                const draft = getDraft(product);
                const available =
                  product.quantity_on_hand - product.quantity_reserved;
                const isUploading = uploadingProductId === product.id;

                return (
                  <article
                    key={product.id}
                    className="rounded-2xl border border-[#e8e5e0] bg-white p-5 sm:p-6"
                  >
                    <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
                      {/* Photo + Upload + Basic info */}
                      <div className="flex gap-4 lg:col-span-4">
                        <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#faf8f5]">
                          <Image
                            src={product.primary_image_url}
                            alt={product.name}
                            fill
                            sizes="80px"
                            className="object-cover object-center"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          {product.brand && (
                            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#8c857b]">
                              {product.brand}
                            </p>
                          )}
                          <Link
                            href={`/shop/${encodeURIComponent(product.slug)}`}
                            className="mt-0.5 block font-serif text-[20px] font-medium leading-snug text-[#382418] hover:text-[#382418]"
                          >
                            {product.name}
                          </Link>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <label className="pressable inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#d9cfc1] bg-[#f2ebda] px-3 text-[11px] font-medium text-[#382418] transition-colors hover:border-[#382418]">
                              <ImagePlus size={13} />
                              {isUploading ? "Uploading..." : "Upload Photo"}
                              <input
                                type="file"
                                accept="image/webp,image/jpeg,image/png"
                                disabled={isUploading}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  void handlePhotoUpload(product, file);
                                  e.target.value = "";
                                }}
                                className="sr-only"
                              />
                            </label>

                            <select
                              aria-label={`Status for ${product.name}`}
                              value={product.status}
                              disabled={isPending}
                              onChange={(e) =>
                                handleToggleProductStatus(
                                  product,
                                  e.target.value as
                                    | "draft"
                                    | "active"
                                    | "archived",
                                  product.is_featured
                                )
                              }
                              className="min-h-9 rounded-full border border-[#d4d0c8] bg-white px-3 text-[11px] font-medium text-[#141414]"
                            >
                              <option value="active">Active</option>
                              <option value="draft">Draft</option>
                              <option value="archived">Archived</option>
                            </select>

                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() =>
                                handleToggleProductStatus(
                                  product,
                                  product.status,
                                  !product.is_featured
                                )
                              }
                              className={`inline-flex min-h-9 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                                product.is_featured
                                  ? "border-[#382418] bg-[#382418]/10 text-[#382418]"
                                  : "border-[#e8dfcc] bg-white text-[#6f584a]"
                              }`}
                            >
                              <Sparkles size={11} />
                              Featured
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Retail & Wholesale KES Prices */}
                      <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
                        <div className="rounded-xl bg-[#faf8f5] p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#66666b]">
                            Retail (KES)
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              step="50"
                              aria-label={`Retail KES price for ${product.name}`}
                              value={draft.retail}
                              onChange={(e) =>
                                setDraftField(product, "retail", e.target.value)
                              }
                              className={`${compactInput} w-full`}
                            />
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => handleSavePrice(product, "retail")}
                              className="pressable min-h-10 shrink-0 rounded-full bg-[#382418] px-4 text-[12px] font-medium text-[#f2ebda] transition-colors hover:bg-[#382418]"
                            >
                              Save
                            </button>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#faf8f5] p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#66666b]">
                            Wholesale (KES / Min Qty)
                          </p>
                          <div className="mt-2 flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              step="50"
                              placeholder="KES"
                              aria-label={`Wholesale KES price for ${product.name}`}
                              value={draft.wholesale}
                              onChange={(e) =>
                                setDraftField(
                                  product,
                                  "wholesale",
                                  e.target.value
                                )
                              }
                              className={`${compactInput} w-full min-w-20`}
                            />
                            <input
                              type="number"
                              min={1}
                              step="1"
                              placeholder="Min"
                              aria-label={`Wholesale min qty for ${product.name}`}
                              value={draft.minQty}
                              onChange={(e) =>
                                setDraftField(product, "minQty", e.target.value)
                              }
                              className={`${compactInput} w-16`}
                            />
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() =>
                                handleSavePrice(product, "wholesale")
                              }
                              className="pressable min-h-10 shrink-0 rounded-full bg-[#382418] px-3.5 text-[12px] font-medium text-[#f2ebda] transition-colors hover:bg-[#382418]"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Stock Control */}
                      <div className="rounded-xl bg-[#faf8f5] p-3 lg:col-span-3">
                        <div className="flex items-baseline justify-between text-[11px]">
                          <span className="font-semibold uppercase tracking-widest text-[#66666b]">
                            Stock
                          </span>
                          <span className="font-medium text-[#141414]">
                            {available} avail ({product.quantity_reserved} res)
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            max={10000}
                            aria-label={`Stock delta for ${product.name}`}
                            value={draft.stockDelta}
                            onChange={(e) =>
                              setDraftField(
                                product,
                                "stockDelta",
                                e.target.value
                              )
                            }
                            className={`${compactInput} w-full`}
                          />
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleAdjustStock(product, 1)}
                            className="min-h-10 shrink-0 rounded-xl bg-emerald-700 px-3 text-[12px] font-medium text-white hover:bg-emerald-800"
                          >
                            +Add
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleAdjustStock(product, -1)}
                            className="min-h-10 shrink-0 rounded-xl border border-[#d4d0c8] bg-white px-2.5 text-[12px] font-medium text-[#141414] hover:border-red-400 hover:text-red-700"
                          >
                            -Sub
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Per-Variant Retail & Wholesale KES Overrides */}
                    {product.variants.length > 0 && (
                      <div className="mt-4 border-t border-[#e8dfcc] pt-3">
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
                            className={`transition-transform duration-150 ${
                              expandedVariantProducts[product.id]
                                ? "rotate-180"
                                : ""
                            }`}
                          />
                          <span>
                            Shade / Variant KES Prices ({product.variants.length}
                            )
                          </span>
                        </button>

                        {expandedVariantProducts[product.id] && (
                          <div className="mt-3 space-y-2.5">
                            {product.variants.map((variant) => {
                              const vDraft = getVariantDraft(product, variant);
                              return (
                                <div
                                  key={variant.id}
                                  className="grid gap-3 rounded-xl bg-[#f2ebda]/60 p-3 sm:grid-cols-12 sm:items-center"
                                >
                                  <div className="min-w-0 sm:col-span-3">
                                    <p className="truncate text-[13px] font-semibold text-[#382418]">
                                      {variant.name}
                                    </p>
                                    {variant.sku && (
                                      <p className="truncate text-[11px] text-[#6f584a]">
                                        {variant.sku}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1.5 sm:col-span-4">
                                    <input
                                      type="number"
                                      min={0}
                                      step="50"
                                      placeholder="Retail KES"
                                      aria-label={`Retail KES price for ${product.name} ${variant.name}`}
                                      value={vDraft.retail}
                                      onChange={(e) =>
                                        setVariantDraftField(
                                          product,
                                          variant,
                                          "retail",
                                          e.target.value
                                        )
                                      }
                                      className={`${compactInput} w-full`}
                                    />
                                    <button
                                      type="button"
                                      disabled={isPending}
                                      onClick={() =>
                                        handleSavePrice(
                                          product,
                                          "retail",
                                          variant
                                        )
                                      }
                                      className="pressable min-h-10 shrink-0 rounded-full bg-[#382418] px-3 text-[11px] font-medium text-[#f2ebda]"
                                    >
                                      Save
                                    </button>
                                  </div>

                                  <div className="flex items-center gap-1.5 sm:col-span-5">
                                    <input
                                      type="number"
                                      min={0}
                                      step="50"
                                      placeholder="3+ Wholesale KES"
                                      aria-label={`Wholesale KES price for ${product.name} ${variant.name}`}
                                      value={vDraft.wholesale}
                                      onChange={(e) =>
                                        setVariantDraftField(
                                          product,
                                          variant,
                                          "wholesale",
                                          e.target.value
                                        )
                                      }
                                      className={`${compactInput} w-full min-w-20`}
                                    />
                                    <input
                                      type="number"
                                      min={1}
                                      step="1"
                                      placeholder="Min"
                                      aria-label={`Wholesale min qty for ${product.name} ${variant.name}`}
                                      value={vDraft.minQty}
                                      onChange={(e) =>
                                        setVariantDraftField(
                                          product,
                                          variant,
                                          "minQty",
                                          e.target.value
                                        )
                                      }
                                      className={`${compactInput} w-14`}
                                    />
                                    <button
                                      type="button"
                                      disabled={isPending}
                                      onClick={() =>
                                        handleSavePrice(
                                          product,
                                          "wholesale",
                                          variant
                                        )
                                      }
                                      className="pressable min-h-10 shrink-0 rounded-full bg-[#382418] px-3 text-[11px] font-medium text-[#f2ebda]"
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

        {/* 4. CUSTOMER ENQUIRIES TAB */}
        {activeTab === "enquiries" && (
          <div className="mt-8 space-y-4">
            {enquiries.length > 0 ? (
              enquiries.map((enquiry) => (
                <article
                  key={enquiry.id}
                  className="rounded-2xl border border-[#e8e5e0] bg-white p-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-[22px] font-medium text-[#141414]">
                      {enquiry.name}
                    </h3>
                    <span className="text-[12px] text-[#66666b]">
                      {new Date(enquiry.created_at).toLocaleDateString("en-KE", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#66666b]">
                    {enquiry.email}
                    {enquiry.subject ? ` · ${enquiry.subject}` : ""}
                    {enquiry.order_reference
                      ? ` · Ref: ${enquiry.order_reference}`
                      : ""}
                  </p>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#141414]">
                    {enquiry.message}
                  </p>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-[#e8e5e0] bg-white p-10">
                <p className="font-serif text-[24px] font-medium text-[#141414]">
                  No enquiries yet.
                </p>
                <p className="mt-2 text-[14px] text-[#66666b]">
                  Messages submitted through `/contact` will appear here.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
