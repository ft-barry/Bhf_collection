"use client";

import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Mail,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import type { AdminStaffContext } from "@/lib/admin/auth";
import type {
  AdminEnquiry,
  AdminLowStockItem,
  AdminOrder,
  AdminOverviewStats,
  AdminTab,
  AdminWholesaleApplication,
} from "./AdminDashboardClient";

function formatKes(amount: number): string {
  return `KES ${Number(amount || 0).toLocaleString("en-KE")}`;
}

const STATUS_BARS: Array<{
  key: keyof AdminOverviewStats["statusCounts"];
  label: string;
  barClass: string;
  pillClass: string;
}> = [
  {
    key: "pending",
    label: "Pending",
    barClass: "bg-[#b07d3c]",
    pillClass: "bg-[#b07d3c]/14 text-[#7c5420]",
  },
  {
    key: "confirmed",
    label: "Paid / Confirmed",
    barClass: "bg-[#8cc9ff]",
    pillClass: "bg-[#8cc9ff]/35 text-[#382418]",
  },
  {
    key: "processing",
    label: "Packed / Processing",
    barClass: "bg-[#6f584a]",
    pillClass: "bg-[#e8dfcc] text-[#382418]",
  },
  {
    key: "shipped",
    label: "Shipped",
    barClass: "bg-[#382418]",
    pillClass: "bg-[#382418]/12 text-[#382418]",
  },
  {
    key: "delivered",
    label: "Delivered",
    barClass: "bg-[#24563e]",
    pillClass: "bg-[#24563e]/12 text-[#24563e]",
  },
  {
    key: "cancelled",
    label: "Cancelled",
    barClass: "bg-[#8e2a2a]",
    pillClass: "bg-[#8e2a2a]/12 text-[#8e2a2a]",
  },
];

export default function AdminOverviewTab({
  staff,
  stats,
  orders,
  enquiries,
  wholesaleApplications,
  isPending,
  onNavigateTab,
  onOpenAddProduct,
  onQuickRestock,
}: {
  staff: AdminStaffContext;
  stats: AdminOverviewStats;
  orders: AdminOrder[];
  enquiries: AdminEnquiry[];
  wholesaleApplications: AdminWholesaleApplication[];
  isPending: boolean;
  onNavigateTab: (tab: AdminTab) => void;
  onOpenAddProduct: () => void;
  onQuickRestock: (item: AdminLowStockItem) => void;
}) {
  const pendingWholesaleList = wholesaleApplications
    .filter((app) => app.status === "pending")
    .slice(0, 3);
  const recentOrders = orders.slice(0, 5);
  const latestEnquiries = enquiries.slice(0, 3);
  const topLowStock = stats.lowStockItems.slice(0, 5);

  const totalOrdersForBars = Math.max(1, stats.totalOrderCount);

  return (
    <div className="space-y-6">
      {/* Greeting Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6f584a]">
            Owner Dashboard · {staff.role.replace("_", " ")}
          </p>
          <h1 className="mt-1 font-serif text-3xl leading-tight font-medium text-[#382418] sm:text-4xl">
            Welcome <span className="italic">back.</span>
          </h1>
          <p className="mt-1 text-[13px] text-[#6f584a]">
            Live store performance, order fulfillment, and stock health in KES.
          </p>
        </div>

        {staff.canManageCatalogue && (
          <button
            type="button"
            onClick={onOpenAddProduct}
            className="btn-cta shrink-0 text-[13px]"
          >
            <Plus size={16} />
            Add Product
          </button>
        )}
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f584a]">
              Total Sales
            </span>
            <TrendingUp size={15} className="shrink-0 text-[#24563e]" />
          </div>
          <p className="tabular-nums mt-2.5 font-serif text-2xl leading-tight font-medium text-[#382418] sm:text-[28px]">
            {formatKes(stats.totalSalesKes)}
          </p>
          <p className="tabular-nums mt-1 text-[12px] text-[#6f584a]">
            {stats.paidOrderCount}{" "}
            {stats.paidOrderCount === 1 ? "confirmed order" : "confirmed orders"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => staff.canManageOrders && onNavigateTab("orders")}
          className="pressable rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-4 text-left transition-colors hover:border-[#382418]/35 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f584a]">
              Pending Orders
            </span>
            <Clock size={15} className="shrink-0 text-[#b07d3c]" />
          </div>
          <p className="tabular-nums mt-2.5 font-serif text-2xl leading-tight font-medium text-[#382418] sm:text-[28px]">
            {stats.pendingOrdersCount}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-[#6f584a]">
            Awaiting action
            <ArrowRight size={11} />
          </p>
        </button>

        <button
          type="button"
          onClick={() => staff.canManageCatalogue && onNavigateTab("catalogue")}
          className="pressable rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-4 text-left transition-colors hover:border-[#382418]/35 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f584a]">
              Low Stock Alerts
            </span>
            <AlertTriangle
              size={15}
              className={`shrink-0 ${
                stats.lowStockCount > 0 ? "text-[#8e2a2a]" : "text-[#24563e]"
              }`}
            />
          </div>
          <p className="tabular-nums mt-2.5 font-serif text-2xl leading-tight font-medium text-[#382418] sm:text-[28px]">
            {stats.lowStockCount}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-[#6f584a]">
            Available ≤ 5 pcs
            <ArrowRight size={11} />
          </p>
        </button>

        <button
          type="button"
          onClick={() => staff.canReviewWholesale && onNavigateTab("wholesale")}
          className="pressable rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-4 text-left transition-colors hover:border-[#382418]/35 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6f584a]">
              Wholesale Queue
            </span>
            <Users size={15} className="shrink-0 text-[#382418]" />
          </div>
          <p className="tabular-nums mt-2.5 font-serif text-2xl leading-tight font-medium text-[#382418] sm:text-[28px]">
            {stats.pendingWholesaleCount}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-[#6f584a]">
            Pending review
            <ArrowRight size={11} />
          </p>
        </button>
      </div>

      {/* Visual Breakdown Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Orders by Status */}
        <section className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#382418]/10 pb-3.5">
            <h2 className="font-serif text-[22px] font-medium text-[#382418]">
              Orders by Status
            </h2>
            <span className="tabular-nums text-[12px] text-[#6f584a]">
              {stats.totalOrderCount} total
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {STATUS_BARS.map((row) => {
              const count = stats.statusCounts[row.key];
              const pct = Math.round((count / totalOrdersForBars) * 100);
              return (
                <div key={row.key}>
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="text-[#382418]">{row.label}</span>
                    <span
                      className={`tabular-nums rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${row.pillClass}`}
                    >
                      {count}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#e8dfcc]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
                      style={{ width: `${count > 0 ? Math.max(6, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Orders Feed */}
        <section className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[#382418]/10 pb-3.5">
            <h2 className="font-serif text-[22px] font-medium text-[#382418]">
              Recent Orders
            </h2>
            {staff.canManageOrders && (
              <button
                type="button"
                onClick={() => onNavigateTab("orders")}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#382418] underline underline-offset-4 hover:opacity-70"
              >
                All orders
                <ArrowRight size={12} />
              </button>
            )}
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center">
              <ShoppingBag
                size={20}
                className="mx-auto text-[#6f584a]/60"
                strokeWidth={1.5}
              />
              <p className="mt-2.5 text-[14px] text-[#6f584a]">
                No orders placed yet. New retail and wholesale orders will
                appear here live.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#382418]/10">
              {recentOrders.map((order) => {
                const recipient =
                  typeof order.shipping_address?.recipient_name === "string"
                    ? order.shipping_address.recipient_name
                    : order.customer_email;
                const dateLabel = new Date(order.created_at).toLocaleDateString(
                  "en-KE",
                  { day: "numeric", month: "short" }
                );
                return (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-[#382418]">
                        {order.order_number}{" "}
                        <span className="font-normal text-[#6f584a]">
                          · {recipient}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#6f584a]">
                        {dateLabel} · {order.items.length}{" "}
                        {order.items.length === 1 ? "line" : "lines"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="rounded-full border border-[#382418]/16 bg-[#f2ebda] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#382418]">
                        {order.status}
                      </span>
                      <span className="tabular-nums text-[13px] font-semibold text-[#382418]">
                        {formatKes(order.total_amount)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Action Needed Panel */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Top 5 Low Stock with 1-click Restock */}
        <section className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#382418]/10 pb-3">
            <h3 className="font-serif text-[20px] font-medium text-[#382418]">
              Low Stock Watchlist
            </h3>
            {staff.canManageCatalogue && (
              <button
                type="button"
                onClick={() => onNavigateTab("catalogue")}
                className="text-[12px] font-medium text-[#6f584a] underline underline-offset-4 hover:text-[#382418]"
              >
                Catalogue
              </button>
            )}
          </div>

          {topLowStock.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#6f584a]">
              All active products and shades have more than 5 units available.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#382418]/10">
              {topLowStock.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[#382418]">
                      {item.productName}
                    </p>
                    <p className="tabular-nums truncate text-[11px] text-[#8e2a2a]">
                      {item.variantLabel ? `${item.variantLabel} · ` : ""}
                      {item.available} left
                    </p>
                  </div>
                  {staff.canManageCatalogue && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => onQuickRestock(item)}
                      className="pressable shrink-0 rounded-full bg-[#8cc9ff] px-3 py-1.5 text-[11px] font-semibold text-[#382418] hover:bg-[#74bdff] disabled:opacity-60"
                    >
                      +10 Restock
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Latest Contact Enquiries */}
        <section className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#382418]/10 pb-3">
            <h3 className="font-serif text-[20px] font-medium text-[#382418]">
              Latest Enquiries
            </h3>
            {staff.canManageOrders && (
              <button
                type="button"
                onClick={() => onNavigateTab("enquiries")}
                className="text-[12px] font-medium text-[#6f584a] underline underline-offset-4 hover:text-[#382418]"
              >
                View all
              </button>
            )}
          </div>

          {latestEnquiries.length === 0 ? (
            <div className="mt-4 flex items-center gap-2 text-[13px] text-[#6f584a]">
              <Mail size={14} />
              <span>No customer enquiries yet.</span>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#382418]/10">
              {latestEnquiries.map((enq) => (
                <li key={enq.id} className="py-2.5 first:pt-0 last:pb-0">
                  <p className="truncate text-[13px] font-medium text-[#382418]">
                    {enq.subject || enq.name}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[#6f584a]">
                    {enq.name} · {enq.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Pending Wholesale Applications */}
        <section className="rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#382418]/10 pb-3">
            <h3 className="font-serif text-[20px] font-medium text-[#382418]">
              Wholesale Queue
            </h3>
            {staff.canReviewWholesale && (
              <button
                type="button"
                onClick={() => onNavigateTab("wholesale")}
                className="text-[12px] font-medium text-[#6f584a] underline underline-offset-4 hover:text-[#382418]"
              >
                Review
              </button>
            )}
          </div>

          {pendingWholesaleList.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#6f584a]">
              No pending salon or MUA wholesale applications right now.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#382418]/10">
              {pendingWholesaleList.map((app) => (
                <li key={app.id} className="py-2.5 first:pt-0 last:pb-0">
                  <p className="truncate text-[13px] font-medium text-[#382418]">
                    {app.business_name}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[#6f584a]">
                    {app.business_phone} · {app.country_code}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
