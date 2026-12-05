"use client";

import Link from "next/link";
import {
  Armchair,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  Package,
  XCircle,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { CurrencyConfig, MockOrder } from "@/types";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { formatMinorPrice } from "@/lib/currency";
import { formatTableDisplay } from "@/lib/menu-utils";
import { BlobButton } from "@/components/ui/BlobButton";
import { DietaryBadge } from "@/components/ui/DietaryBadge";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";

function formatElapsed(placedIso: string, nowMs: number): string {
  const diffMins = Math.max(
    0,
    Math.floor((nowMs - new Date(placedIso).getTime()) / 60000)
  );
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const hrs = Math.floor(diffMins / 60);
  if (hrs < 24) return `${hrs}h ${diffMins % 60}m ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function OrderCard({
  order,
  currency,
  nowMs,
  onSelectOrder,
  onConfirmOrder,
  onOpenRejectModal,
}: {
  order: MockOrder;
  currency: CurrencyConfig;
  nowMs: number;
  onSelectOrder: (order: MockOrder) => void;
  onConfirmOrder: (orderId: string) => void;
  onOpenRejectModal: (order: MockOrder) => void;
}) {
  const prefersReduced = useReducedMotion();
  const paymentQr = useRestaurantStore(
    (s) => s.paymentQrByRestaurant[order.restaurantId]
  );
  const isPending = order.orderStatus === "pending_confirmation";
  const placedTime = new Date(order.placedAtIso).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.article
      layout={!prefersReduced}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "flex flex-col justify-between rounded-[24px] border bg-[var(--qruchi-card)] p-4 sm:p-5 shadow-[var(--qruchi-shadow)] transition-shadow hover:shadow-[var(--qruchi-shadow-hover)]",
        isPending
          ? "border-[#FF9500]/60 ring-1 ring-[#FF9500]/20"
          : "border-[var(--qruchi-border)]"
      )}
    >
      <div className="space-y-3.5">
        {/* Top Row: Token Badge + Table + Waiting Time */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex flex-col items-center justify-center rounded-2xl px-3.5 py-2 text-center shrink-0",
                isPending
                  ? "bg-[#FF9500] text-[#062D1C]"
                  : "bg-[#0B4D2E] text-[#FAF6EF] dark:bg-[#157347]"
              )}
            >
              <span className="text-[9px] font-extrabold uppercase tracking-wider opacity-85">
                Token
              </span>
              <span className="text-xl font-extrabold leading-tight">
                #{order.tokenNumber}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--qruchi-text-primary)]">
                {order.serviceMode === "dine-in" ? (
                  <Armchair className="h-4 w-4 text-[var(--qruchi-price)] shrink-0" aria-hidden="true" />
                ) : (
                  <Package className="h-4 w-4 text-[#FF9500] shrink-0" aria-hidden="true" />
                )}
                <span>
                  {order.serviceMode === "dine-in"
                    ? `Dine-In • ${formatTableDisplay(order.tableNumber)}`
                    : "Takeaway Pickup"}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--qruchi-text-secondary)]">
                {order.restaurantName} • {order.orderId}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--qruchi-bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--qruchi-text-secondary)]">
              <Clock className="h-3 w-3 text-[#FF9500]" aria-hidden="true" />
              <span>{nowMs > 0 ? formatElapsed(order.placedAtIso, nowMs) : placedTime}</span>
            </span>
            <p className="mt-1 text-[10px] text-[var(--qruchi-text-secondary)]">
              {placedTime}
            </p>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.orderStatus} compact />
          <PaymentStatusBadge
            status={order.paymentStatus}
            orderStatus={order.orderStatus}
            compact
          />
        </div>

        {/* Dish List */}
        <div className="rounded-2xl border border-[var(--qruchi-border)]/80 bg-[var(--qruchi-bg)] p-3 space-y-2">
          {order.items.map((item) => (
            <div key={item.cartItemId} className="space-y-0.5">
              <div className="flex items-start justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[var(--qruchi-text-primary)]">
                  <DietaryBadge type={item.dietaryType} compact />
                  <span>
                    {item.quantity} × {item.dishName}
                  </span>
                </span>
                <span className="shrink-0 font-bold text-[var(--qruchi-price)]">
                  {formatMinorPrice(
                    item.unitTotalMinor * item.quantity,
                    currency
                  )}
                </span>
              </div>
              {item.selectedCustomisations.length > 0 && (
                <p className="pl-5 text-[11px] text-[var(--qruchi-text-secondary)]">
                  {item.selectedCustomisations
                    .map((c) => c.selectedLabels.join(", "))
                    .join(" • ")}
                </p>
              )}
              {item.specialInstructions && (
                <p className="pl-5 text-[11px] italic text-[var(--qruchi-badge-accent-text)]">
                  Note: &ldquo;{item.specialInstructions}&rdquo;
                </p>
              )}
            </div>
          ))}

          {/* Totals */}
          <div className="mt-2 border-t border-dashed border-[var(--qruchi-border)] pt-2 text-[11px] space-y-1">
            <div className="flex justify-between text-[var(--qruchi-text-secondary)]">
              <span>Subtotal &amp; {order.taxLabel}</span>
              <span>
                {formatMinorPrice(order.subtotalMinor, currency)} +{" "}
                {formatMinorPrice(order.taxMinor, currency)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[var(--qruchi-text-primary)]">
              <span>Total Payable</span>
              <span className="text-[var(--qruchi-price)]">
                {formatMinorPrice(order.totalMinor, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Explanatory note after confirmation */}
        {order.orderStatus === "confirmed" &&
          order.paymentStatus === "awaiting_payment" && (
            <div className="flex items-start gap-1.5 rounded-xl bg-[#EFF6FF] px-3 py-2 text-[11px] text-[#1D4ED8] dark:bg-[#172554]/50 dark:text-[#93C5FD]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                In the connected system, the customer&apos;s payment QR will appear after confirmation.{" "}
                <Link
                  href="/payment-qr"
                  className="font-bold underline hover:opacity-80"
                >
                  {paymentQr?.qrImageUrl && paymentQr.isEnabled
                    ? `Custom QR active (${paymentQr.upiId || "configured"})`
                    : "Configure Payment QR →"}
                </Link>
              </span>
            </div>
          )}

        {order.orderStatus === "rejected" && order.rejectionReason && (
          <p className="rounded-xl bg-[#FEE2E2]/70 px-3 py-2 text-[11px] font-medium text-[#991B1B] dark:bg-[#3D1519]/70 dark:text-[#FCA5A5]">
            Rejected: {order.rejectionReason}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--qruchi-border)]/70">
        {isPending && (
          <>
            <BlobButton
              variant="primary"
              onClick={() => onConfirmOrder(order.orderId)}
              className="h-11 flex-1 min-w-[140px] rounded-xl px-4 text-xs sm:text-sm font-semibold"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Confirm Order</span>
            </BlobButton>

            <button
              type="button"
              onClick={() => onOpenRejectModal(order)}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#DC3545]/40 bg-[#FEE2E2] px-3.5 text-xs font-bold text-[#DC3545] transition hover:brightness-95 dark:bg-[#3D1519] dark:text-[#FCA5A5] cursor-pointer"
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              <span>Reject</span>
            </button>
          </>
        )}

        <BlobButton
          variant="secondary"
          onClick={() => onSelectOrder(order)}
          className={cn(
            "h-11 rounded-xl px-3.5 text-xs font-semibold",
            !isPending && "w-full"
          )}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          <span>View Order Slip</span>
        </BlobButton>
      </div>
    </motion.article>
  );
}
