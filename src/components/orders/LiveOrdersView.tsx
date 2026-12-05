"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownUp,
  BellPlus,
  CheckCircle2,
  LayoutGrid,
  List,
  Search,
  XCircle,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import type { MockOrder } from "@/types";
import { ENABLE_DEMO_CONTROLS } from "@/config/demo-controls";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useOrdersStore } from "@/stores/orders-store";
import { useMenuStore } from "@/stores/menu-store";
import { useNotificationStore } from "@/stores/notification-store";
import { useAdminPreferencesStore } from "@/stores/preferences-store";
import { formatMinorPrice } from "@/lib/currency";
import { formatTableDisplay } from "@/lib/menu-utils";
import { playIncomingOrderChime } from "@/lib/sound";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { BlobButton } from "@/components/ui/BlobButton";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { OrderCard } from "@/components/orders/OrderCard";
import { RejectOrderModal } from "@/components/orders/RejectOrderModal";
import { OrderDetailDrawer } from "@/components/orders/OrderDetailDrawer";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { cn } from "@/lib/cn";

type OrderTab =
  | "all"
  | "pending_confirmation"
  | "confirmed"
  | "awaiting_payment"
  | "paid"
  | "rejected";

export function LiveOrdersView() {
  const searchParams = useSearchParams();
  const initialStatusParam = searchParams.get("status") as OrderTab | null;

  const restaurants = useRestaurantStore((s) => s.restaurants);
  const activeRestaurantId = useRestaurantStore((s) => s.activeRestaurantId);
  const activeRestaurant =
    restaurants.find((r) => r.id === activeRestaurantId) ?? restaurants[0];

  const orders = useOrdersStore((s) => s.orders);
  const confirmOrder = useOrdersStore((s) => s.confirmOrder);
  const rejectOrder = useOrdersStore((s) => s.rejectOrder);
  const simulateIncomingOrder = useOrdersStore((s) => s.simulateIncomingOrder);

  const items = useMenuStore((s) => s.items);
  const categories = useMenuStore((s) => s.categories);

  const addNotification = useNotificationStore((s) => s.addNotification);
  const pushToast = useNotificationStore((s) => s.pushToast);
  const soundMuted = useAdminPreferencesStore((s) => s.soundMuted);

  const mounted = useIsMounted();
  const validInitialTab: OrderTab =
    initialStatusParam &&
    [
      "all",
      "pending_confirmation",
      "confirmed",
      "awaiting_payment",
      "paid",
      "rejected",
    ].includes(initialStatusParam)
      ? initialStatusParam
      : "all";

  const [prevParam, setPrevParam] = useState(initialStatusParam);
  const [activeTab, setActiveTab] = useState<OrderTab>(validInitialTab);
  if (initialStatusParam !== prevParam) {
    setPrevParam(initialStatusParam);
    setActiveTab(validInitialTab);
  }

  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<
    "all" | "today" | "yesterday" | "7d" | "30d"
  >("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [sortDir, setSortDir] = useState<"newest" | "oldest">("newest");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<MockOrder | null>(null);
  const [tickMs, setTickMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setTickMs(Date.now()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  const nowMs = mounted ? tickMs : 0;

  const restaurantOrders = useMemo(
    () => orders.filter((o) => o.restaurantId === activeRestaurant.id),
    [orders, activeRestaurant.id]
  );

  const tabCounts = useMemo(() => {
    return {
      all: restaurantOrders.length,
      pending_confirmation: restaurantOrders.filter(
        (o) => o.orderStatus === "pending_confirmation"
      ).length,
      confirmed: restaurantOrders.filter((o) => o.orderStatus === "confirmed")
        .length,
      awaiting_payment: restaurantOrders.filter(
        (o) =>
          o.orderStatus === "confirmed" &&
          (o.paymentStatus === "awaiting_payment" ||
            o.paymentStatus === "payment_processing")
      ).length,
      paid: restaurantOrders.filter(
        (o) => o.orderStatus === "confirmed" && o.paymentStatus === "paid"
      ).length,
      rejected: restaurantOrders.filter((o) => o.orderStatus === "rejected")
        .length,
    };
  }, [restaurantOrders]);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const sevenDaysAgo = new Date(todayStart);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const thirtyDaysAgo = new Date(todayStart);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);

    const q = searchQuery.trim().toLowerCase();

    return restaurantOrders
      .filter((order) => {
        if (
          activeTab === "pending_confirmation" &&
          order.orderStatus !== "pending_confirmation"
        ) {
          return false;
        }
        if (activeTab === "confirmed" && order.orderStatus !== "confirmed") {
          return false;
        }
        if (
          activeTab === "awaiting_payment" &&
          !(
            order.orderStatus === "confirmed" &&
            (order.paymentStatus === "awaiting_payment" ||
              order.paymentStatus === "payment_processing")
          )
        ) {
          return false;
        }
        if (
          activeTab === "paid" &&
          !(order.orderStatus === "confirmed" && order.paymentStatus === "paid")
        ) {
          return false;
        }
        if (activeTab === "rejected" && order.orderStatus !== "rejected") {
          return false;
        }

        if (
          paymentFilter !== "all" &&
          (order.paymentStatus ?? "not_initiated") !== paymentFilter
        ) {
          return false;
        }

        const t = new Date(order.placedAtIso).getTime();
        if (dateFilter === "today" && t < todayStart.getTime()) return false;
        if (
          dateFilter === "yesterday" &&
          (t < yesterdayStart.getTime() || t >= todayStart.getTime())
        ) {
          return false;
        }
        if (dateFilter === "7d" && t < sevenDaysAgo.getTime()) return false;
        if (dateFilter === "30d" && t < thirtyDaysAgo.getTime()) return false;

        if (q) {
          const tokenMatch = String(order.tokenNumber).includes(q);
          const tableMatch = (order.tableNumber ?? "")
            .toLowerCase()
            .includes(q);
          const modeMatch = order.serviceMode.toLowerCase().includes(q);
          const refMatch = order.orderReference.toLowerCase().includes(q);
          if (!tokenMatch && !tableMatch && !modeMatch && !refMatch) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const diff =
          new Date(b.placedAtIso).getTime() - new Date(a.placedAtIso).getTime();
        return sortDir === "newest" ? diff : -diff;
      });
  }, [
    restaurantOrders,
    activeTab,
    paymentFilter,
    dateFilter,
    searchQuery,
    sortDir,
  ]);

  const selectedOrder =
    restaurantOrders.find((o) => o.orderId === selectedOrderId) ?? null;

  const handleConfirm = (orderId: string) => {
    const order = restaurantOrders.find((o) => o.orderId === orderId);
    const ok = confirmOrder(orderId);
    if (ok && order) {
      pushToast({
        title: `Token #${order.tokenNumber} Confirmed`,
        description:
          "Order moved to Confirmed • Awaiting Payment (Demo QR unlocked in connected app).",
        tone: "success",
      });
    }
  };

  const handleConfirmReject = (orderId: string, reason: string) => {
    const order = restaurantOrders.find((o) => o.orderId === orderId);
    const ok = rejectOrder(orderId, reason);
    if (ok && order) {
      pushToast({
        title: `Token #${order.tokenNumber} Rejected`,
        description: reason,
        tone: "warning",
      });
    }
  };

  const handleSimulateOrder = () => {
    const created = simulateIncomingOrder({
      restaurant: activeRestaurant,
      itemsPool: items,
      categories,
    });
    if (!created) return;
    playIncomingOrderChime(soundMuted);
    addNotification({
      title: `New Order • Token #${created.tokenNumber}`,
      description: `${created.serviceMode === "dine-in" ? `Table ${created.tableNumber}` : "Takeaway"} • ${formatMinorPrice(created.totalMinor, activeRestaurant.currency)}`,
      type: "incoming_order",
      orderId: created.orderId,
    });
    pushToast({
      title: `Incoming Order #${created.tokenNumber}`,
      description: `${created.serviceMode === "dine-in" ? `Table ${created.tableNumber}` : "Takeaway"} • Awaiting confirmation`,
      tone: "info",
    });
  };

  const TABS: { key: OrderTab; label: string; count: number }[] = [
    { key: "all", label: "All Orders", count: tabCounts.all },
    {
      key: "pending_confirmation",
      label: "Pending",
      count: tabCounts.pending_confirmation,
    },
    { key: "confirmed", label: "Confirmed", count: tabCounts.confirmed },
    {
      key: "awaiting_payment",
      label: "Awaiting Payment",
      count: tabCounts.awaiting_payment,
    },
    { key: "paid", label: "Paid", count: tabCounts.paid },
    { key: "rejected", label: "Rejected", count: tabCounts.rejected },
  ];

  return (
    <div className="space-y-5">
      {/* Header + Filter Controls */}
      <FadeUp>
        <section className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-5 shadow-[var(--qruchi-shadow)] space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--qruchi-text-primary)]">
                Kitchen &amp; Counter Queue
              </h2>
              <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
                Confirm incoming table &amp; takeaway orders promptly. Payment status updates separately after confirmation.
              </p>
            </div>

            {ENABLE_DEMO_CONTROLS && (
              <BlobButton
                variant="secondary"
                onClick={handleSimulateOrder}
                className="h-10 shrink-0 rounded-xl px-4 text-xs font-bold"
              >
                <BellPlus className="h-4 w-4 text-[#FF9500]" aria-hidden="true" />
                <span>Simulate Incoming Order</span>
              </BlobButton>
            )}
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Order status filters"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer",
                    active
                      ? "border-[#0B4D2E] bg-[#0B4D2E] text-[#FAF6EF] dark:border-[#157347] dark:bg-[#157347]"
                      : "border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] text-[var(--qruchi-text-secondary)] hover:text-[var(--qruchi-text-primary)]"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                      active
                        ? "bg-[#FF9500] text-[#062D1C]"
                        : "bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-price)]"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search, Date, Payment, Sort & View Switcher */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--qruchi-text-secondary)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search token # or table #..."
                  aria-label="Search orders by token number or table number"
                  className="h-10 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] pr-3 pl-9 text-xs font-medium text-[var(--qruchi-text-primary)] placeholder:text-[var(--qruchi-text-secondary)]"
                />
              </div>

              <select
                value={dateFilter}
                onChange={(e) =>
                  setDateFilter(e.target.value as typeof dateFilter)
                }
                aria-label="Filter orders by date"
                className="h-10 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold text-[var(--qruchi-text-primary)]"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                aria-label="Filter orders by payment state"
                className="h-10 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold text-[var(--qruchi-text-primary)]"
              >
                <option value="all">All Payment States</option>
                <option value="not_initiated">Not Initiated</option>
                <option value="awaiting_payment">Awaiting Payment</option>
                <option value="payment_processing">Processing</option>
                <option value="paid">Paid</option>
                <option value="payment_failed">Failed</option>
                <option value="payment_expired">Expired</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSortDir((prev) => (prev === "newest" ? "oldest" : "newest"))
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-3 text-xs font-semibold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
              >
                <ArrowDownUp className="h-3.5 w-3.5 text-[var(--qruchi-price)]" aria-hidden="true" />
                <span>{sortDir === "newest" ? "Newest First" : "Oldest First"}</span>
              </button>

              <div
                role="group"
                aria-label="Order layout mode"
                className="inline-flex rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-1"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  aria-label="Card grid view"
                  aria-pressed={viewMode === "cards"}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer",
                    viewMode === "cards"
                      ? "bg-[#0B4D2E] text-[#FAF6EF]"
                      : "text-[var(--qruchi-text-secondary)]"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  aria-label="Table list view"
                  aria-pressed={viewMode === "table"}
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer",
                    viewMode === "table"
                      ? "bg-[#0B4D2E] text-[#FAF6EF]"
                      : "text-[var(--qruchi-text-secondary)]"
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </FadeUp>

      {/* Orders Display */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-10 text-center">
          <p className="font-display text-lg font-bold text-[var(--qruchi-text-primary)]">
            No orders match the active filters
          </p>
          <p className="mt-1 text-xs text-[var(--qruchi-text-secondary)]">
            Try switching status tabs, clearing the search box, or simulating a new incoming order.
          </p>
        </div>
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.orderId}
                order={order}
                currency={activeRestaurant.currency}
                nowMs={nowMs}
                onSelectOrder={(o) => setSelectedOrderId(o.orderId)}
                onConfirmOrder={handleConfirm}
                onOpenRejectModal={(o) => setRejectTarget(o)}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] shadow-[var(--qruchi-shadow)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                  <th className="px-4 py-3">Token</th>
                  <th className="px-4 py-3">Service / Table</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--qruchi-border)]/70">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.orderId}
                    onClick={() => setSelectedOrderId(order.orderId)}
                    className="cursor-pointer transition-colors hover:bg-[var(--qruchi-bg)]/70"
                  >
                    <td className="px-4 py-3.5 font-extrabold text-[var(--qruchi-price)]">
                      #{order.tokenNumber}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold whitespace-nowrap">
                      {order.serviceMode === "dine-in"
                        ? formatTableDisplay(order.tableNumber)
                        : "Takeaway"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[var(--qruchi-text-secondary)]">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.dishName}`)
                        .slice(0, 2)
                        .join(", ")}
                      {order.items.length > 2 &&
                        ` +${order.items.length - 2} more`}
                    </td>
                    <td className="px-4 py-3.5 font-bold whitespace-nowrap">
                      {formatMinorPrice(
                        order.totalMinor,
                        activeRestaurant.currency
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <OrderStatusBadge status={order.orderStatus} compact />
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentStatusBadge
                        status={order.paymentStatus}
                        orderStatus={order.orderStatus}
                        compact
                      />
                    </td>
                    <td
                      className="px-4 py-3.5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        {order.orderStatus === "pending_confirmation" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleConfirm(order.orderId)}
                              title="Confirm Order"
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0B4D2E] px-2.5 text-xs font-bold text-white hover:bg-[#083D24] cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Confirm</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectTarget(order)}
                              title="Reject Order"
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#FEE2E2] px-2.5 text-xs font-bold text-[#DC3545] hover:brightness-95 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(order.orderId)}
                          className="inline-flex h-8 items-center rounded-lg border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-2.5 text-xs font-semibold text-[var(--qruchi-price)] cursor-pointer"
                        >
                          Slip
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OrderDetailDrawer
        order={selectedOrder}
        currency={activeRestaurant.currency}
        onClose={() => setSelectedOrderId(null)}
        onConfirmOrder={handleConfirm}
        onOpenRejectModal={(o) => setRejectTarget(o)}
      />

      <RejectOrderModal
        order={rejectTarget}
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirmReject={handleConfirmReject}
      />
    </div>
  );
}
