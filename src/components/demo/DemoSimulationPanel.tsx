"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BellPlus,
  CheckCircle2,
  Clock,
  CreditCard,
  FlaskConical,
  Layers,
  Loader2,
  RotateCcw,
  TimerOff,
  X,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ENABLE_DEMO_CONTROLS } from "@/config/demo-controls";
import { useDemoStore } from "@/stores/demo-store";
import { useOrdersStore } from "@/stores/orders-store";
import { useMenuStore } from "@/stores/menu-store";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useNotificationStore } from "@/stores/notification-store";
import { useAdminPreferencesStore } from "@/stores/preferences-store";
import { playIncomingOrderChime } from "@/lib/sound";
import { formatMinorPrice } from "@/lib/currency";
import { BlobButton } from "@/components/ui/BlobButton";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import type { PaymentStatus } from "@/types";

export function DemoSimulationPanel() {
  const prefersReduced = useReducedMotion();
  const demoPanelOpen = useDemoStore((s) => s.demoPanelOpen);
  const setDemoPanelOpen = useDemoStore((s) => s.setDemoPanelOpen);
  const resetAllDemoData = useDemoStore((s) => s.resetAllDemoData);

  const restaurants = useRestaurantStore((s) => s.restaurants);
  const activeRestaurantId = useRestaurantStore((s) => s.activeRestaurantId);
  const activeRestaurant =
    restaurants.find((r) => r.id === activeRestaurantId) ?? restaurants[0];

  const items = useMenuStore((s) => s.items);
  const categories = useMenuStore((s) => s.categories);

  const orders = useOrdersStore((s) => s.orders);
  const simulateIncomingOrder = useOrdersStore((s) => s.simulateIncomingOrder);
  const simulatePaymentStatus = useOrdersStore((s) => s.simulatePaymentStatus);

  const addNotification = useNotificationStore((s) => s.addNotification);
  const pushToast = useNotificationStore((s) => s.pushToast);
  const soundMuted = useAdminPreferencesStore((s) => s.soundMuted);

  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [confirmReset, setConfirmReset] = useState(false);

  if (!ENABLE_DEMO_CONTROLS) return null;

  const restaurantOrders = orders.filter(
    (o) => o.restaurantId === activeRestaurant.id
  );
  const confirmedOrders = restaurantOrders.filter(
    (o) => o.orderStatus === "confirmed"
  );

  const activeTargetOrder =
    confirmedOrders.find((o) => o.orderId === selectedOrderId) ??
    confirmedOrders.find((o) => o.paymentStatus !== "paid") ??
    confirmedOrders[0] ??
    null;

  const handleSimulateOneOrder = () => {
    const created = simulateIncomingOrder({
      restaurant: activeRestaurant,
      itemsPool: items,
      categories,
    });
    if (!created) {
      pushToast({
        title: "Cannot simulate order",
        description: "No menu dishes available for this restaurant.",
        tone: "warning",
      });
      return;
    }

    playIncomingOrderChime(soundMuted);
    addNotification({
      title: `New Order • Token #${created.tokenNumber}`,
      description: `${created.serviceMode === "dine-in" ? `Table ${created.tableNumber}` : "Takeaway"} • ${created.items.length} dish(es) • ${formatMinorPrice(created.totalMinor, activeRestaurant.currency)}`,
      type: "incoming_order",
      orderId: created.orderId,
    });
    pushToast({
      title: `Simulated Order #${created.tokenNumber} received`,
      description: `${created.serviceMode === "dine-in" ? `Table ${created.tableNumber}` : "Takeaway"} • Pending confirmation`,
      tone: "info",
    });
  };

  const handleSimulateBatchOrders = (count: number) => {
    const createdTokens: number[] = [];
    for (let i = 0; i < count; i += 1) {
      const created = simulateIncomingOrder({
        restaurant: activeRestaurant,
        itemsPool: items,
        categories,
      });
      if (created) {
        createdTokens.push(created.tokenNumber);
        addNotification({
          title: `New Order • Token #${created.tokenNumber}`,
          description: `${created.serviceMode === "dine-in" ? `Table ${created.tableNumber}` : "Takeaway"} • ${formatMinorPrice(created.totalMinor, activeRestaurant.currency)}`,
          type: "incoming_order",
          orderId: created.orderId,
        });
      }
    }
    if (createdTokens.length > 0) {
      playIncomingOrderChime(soundMuted);
      pushToast({
        title: `${createdTokens.length} simulated orders arrived`,
        description: `Tokens ${createdTokens.map((t) => `#${t}`).join(", ")}`,
        tone: "info",
      });
    }
  };

  const handlePaymentTransition = (status: PaymentStatus) => {
    if (!activeTargetOrder) {
      pushToast({
        title: "No confirmed order selected",
        description: "Confirm a pending order first before simulating payment.",
        tone: "warning",
      });
      return;
    }
    const res = simulatePaymentStatus(activeTargetOrder.orderId, status);
    if (!res.ok) {
      pushToast({
        title: "Payment simulation blocked",
        description: res.error,
        tone: "error",
      });
      return;
    }

    if (status === "paid") {
      addNotification({
        title: `Paid (Demo) • Token #${activeTargetOrder.tokenNumber}`,
        description: `${formatMinorPrice(activeTargetOrder.totalMinor, activeRestaurant.currency)} simulated payment settled.`,
        type: "payment_paid",
        orderId: activeTargetOrder.orderId,
      });
    } else if (status === "payment_failed") {
      addNotification({
        title: `Payment Failed (Demo) • Token #${activeTargetOrder.tokenNumber}`,
        description: "Simulated customer UPI attempt failed.",
        type: "payment_failed",
        orderId: activeTargetOrder.orderId,
      });
    }

    const labelMap: Record<PaymentStatus, string> = {
      not_initiated: "Payment reset to Not Initiated",
      awaiting_payment: "Awaiting Payment",
      payment_processing: "Payment Processing",
      paid: "Payment Succeeded (Demo)",
      payment_failed: "Payment Failed (Demo)",
      payment_expired: "Payment Expired (Demo)",
    };

    pushToast({
      title: `Token #${activeTargetOrder.tokenNumber}: ${labelMap[status]}`,
      description:
        status === "paid"
          ? "Dashboard paid revenue and order analytics updated."
          : "Local demonstration state updated.",
      tone:
        status === "paid"
          ? "success"
          : status === "payment_failed"
            ? "error"
            : "warning",
    });
  };

  return (
    <AnimatePresence>
      {demoPanelOpen && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDemoPanelOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Development Demo Simulation Panel"
            initial={prefersReduced ? { opacity: 1 } : { x: "100%" }}
            animate={{ x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--qruchi-border)] bg-[var(--qruchi-card)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[var(--qruchi-border)] bg-[#062D1C] px-5 py-4 text-[#FAF6EF]">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF9500]/20 text-[#FF9500]">
                  <FlaskConical className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#FF9500] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#062D1C]">
                    Dev / Demo Only
                  </span>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#FAF6EF]">
                    Simulation Controls
                  </h2>
                  <p className="text-xs text-[#B8C9BD]">
                    Test incoming orders &amp; payment states locally. Not real transactions.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDemoPanelOpen(false)}
                aria-label="Close simulation panel"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#FAF6EF]/80 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              {/* Warning Notice */}
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF9500]/35 bg-[var(--qruchi-surface-accent)] p-3.5 text-xs text-[var(--qruchi-badge-accent-text)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9500]" aria-hidden="true" />
                <p className="leading-relaxed">
                  These developer controls are separated from normal restaurant operations. Normal admin screens never allow manually faking electronic payments.
                </p>
              </div>

              {/* Section 1: Incoming Orders */}
              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                  1. Simulate Incoming Orders
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <BlobButton
                    variant="primary"
                    onClick={handleSimulateOneOrder}
                    className="h-11 rounded-xl px-4 text-sm font-semibold"
                  >
                    <BellPlus className="h-4 w-4" aria-hidden="true" />
                    <span>+1 Incoming Order</span>
                  </BlobButton>
                  <BlobButton
                    variant="secondary"
                    onClick={() => handleSimulateBatchOrders(3)}
                    className="h-11 rounded-xl px-4 text-sm font-semibold"
                  >
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    <span>+3 Batch Orders</span>
                  </BlobButton>
                </div>
              </section>

              {/* Section 2: Payment State Simulation */}
              <section className="space-y-3 border-t border-[var(--qruchi-border)] pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                  2. Simulate Payment State (Confirmed Orders Only)
                </h3>

                {confirmedOrders.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--qruchi-border)] p-4 text-xs text-[var(--qruchi-text-secondary)]">
                    No confirmed orders available. Confirm a pending order in Live Orders first.
                  </p>
                ) : (
                  <>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[var(--qruchi-text-primary)]">
                        Target Confirmed Order
                      </span>
                      <select
                        value={activeTargetOrder?.orderId ?? ""}
                        onChange={(e) => setSelectedOrderId(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-sm font-medium text-[var(--qruchi-text-primary)]"
                      >
                        {confirmedOrders.map((order) => (
                          <option key={order.orderId} value={order.orderId}>
                            Token #{order.tokenNumber} •{" "}
                            {order.serviceMode === "dine-in"
                              ? `Table ${order.tableNumber}`
                              : "Takeaway"}{" "}
                            •{" "}
                            {formatMinorPrice(
                              order.totalMinor,
                              activeRestaurant.currency
                            )}{" "}
                            ({order.paymentStatus ?? "not_initiated"})
                          </option>
                        ))}
                      </select>
                    </label>

                    {activeTargetOrder && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--qruchi-bg)] p-3 text-xs">
                        <OrderStatusBadge status={activeTargetOrder.orderStatus} compact />
                        <PaymentStatusBadge
                          status={activeTargetOrder.paymentStatus}
                          orderStatus={activeTargetOrder.orderStatus}
                          compact
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handlePaymentTransition("payment_processing")}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D97706]/40 bg-[#FFF0D6] px-3 py-2.5 text-xs font-semibold text-[#8C4E00] transition hover:brightness-95 dark:bg-[#382811] dark:text-[#FBBF24] cursor-pointer"
                      >
                        <Loader2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Processing</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePaymentTransition("paid")}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-[#218653]/40 bg-[#DCFCE7] px-3 py-2.5 text-xs font-semibold text-[#15803D] transition hover:brightness-95 dark:bg-[#14532D]/60 dark:text-[#6EE7A8] cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark Paid (Demo)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePaymentTransition("payment_failed")}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-[#DC3545]/40 bg-[#FEE2E2] px-3 py-2.5 text-xs font-semibold text-[#DC3545] transition hover:brightness-95 dark:bg-[#3D1519] dark:text-[#FCA5A5] cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Simulate Failed</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePaymentTransition("payment_expired")}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D97706]/40 bg-[#FEF3C7] px-3 py-2.5 text-xs font-semibold text-[#B45309] transition hover:brightness-95 dark:bg-[#3B2313] dark:text-[#FCD34D] cursor-pointer"
                      >
                        <TimerOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Simulate Expired</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePaymentTransition("awaiting_payment")}
                        className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-3 py-2 text-xs font-semibold text-[var(--qruchi-text-primary)] transition hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
                      >
                        <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset to Awaiting Payment</span>
                      </button>
                    </div>
                  </>
                )}
              </section>

              {/* Section 3: Reset All Demo Data */}
              <section className="space-y-3 border-t border-[var(--qruchi-border)] pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                  3. Reset Demonstration Dataset
                </h3>
                {!confirmReset ? (
                  <BlobButton
                    variant="secondary"
                    onClick={() => setConfirmReset(true)}
                    className="h-11 w-full rounded-xl px-4 text-sm font-semibold"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Reset All Demo Data</span>
                  </BlobButton>
                ) : (
                  <div className="space-y-2.5 rounded-2xl border border-[#DC3545]/35 bg-[#FEE2E2]/50 p-3.5 dark:bg-[#3D1519]/50">
                    <p className="text-xs font-semibold text-[var(--qruchi-text-primary)]">
                      Restore all mock orders, custom dishes, categories, and availability toggles to defaults?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          resetAllDemoData();
                          setConfirmReset(false);
                        }}
                        className="flex-1 rounded-xl bg-[#DC3545] px-3 py-2 text-xs font-bold text-white hover:brightness-95 cursor-pointer"
                      >
                        Yes, Reset All
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3 py-2 text-xs font-semibold text-[var(--qruchi-text-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
