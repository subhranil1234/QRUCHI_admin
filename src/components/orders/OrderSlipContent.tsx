"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Info,
  Printer,
  XCircle,
} from "lucide-react";
import type { CurrencyConfig, MockOrder } from "@/types";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { QRUCHI_BRAND } from "@/config/brand";
import { formatMinorPrice } from "@/lib/currency";
import { formatTableDisplay } from "@/lib/menu-utils";
import {
  generateOrderSlipPngBlob,
  triggerBlobDownload,
} from "@/lib/slip-image";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { BlobButton } from "@/components/ui/BlobButton";
import { DietaryBadge } from "@/components/ui/DietaryBadge";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";

export function OrderSlipContent({
  order,
  currency,
  onConfirmOrder,
  onOpenRejectModal,
}: {
  order: MockOrder;
  currency: CurrencyConfig;
  onConfirmOrder?: (orderId: string) => void;
  onOpenRejectModal?: (order: MockOrder) => void;
}) {
  const [downloading, setDownloading] = useState(false);
  const paymentQr = useRestaurantStore(
    (s) => s.paymentQrByRestaurant[order.restaurantId]
  );

  const placedAtFormatted = new Date(order.placedAtIso).toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  const handleDownloadSlip = async () => {
    setDownloading(true);
    try {
      const blob = await generateOrderSlipPngBlob(order, currency);
      const filename = `qruchi-token-${order.tokenNumber}-${order.tokenDate}.png`;
      triggerBlobDownload(blob, filename);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Branded Slip Banner (matching QRUCHI customer slip design) */}
      <div className="overflow-hidden rounded-[22px] border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)]">
        <div className="bg-[#062D1C] px-5 py-4 text-[#FAF6EF] border-b-4 border-[#FF9500]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <QruchiLogo size="sm" animated={false} />
              <div>
                <h3 className="font-display text-lg font-bold text-[#FAF6EF]">
                  {order.restaurantName}
                </h3>
                <p className="text-xs text-[#B8C9BD]">
                  {order.restaurantTagline ?? QRUCHI_BRAND.subtitle}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-[#FF9500] px-3.5 py-1.5 text-center text-[#062D1C]">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider">
                Daily Token
              </span>
              <span className="text-xl font-extrabold leading-none">
                #{order.tokenNumber}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8C9BD]">
            <span>Ref: {order.orderReference}</span>
            <span>Placed: {placedAtFormatted}</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Status + Service strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                Service &amp; Table
              </span>
              <span className="text-sm font-bold text-[var(--qruchi-text-primary)]">
                {order.serviceMode === "dine-in"
                  ? `Dine-In • ${formatTableDisplay(order.tableNumber)}`
                  : "Takeaway Pickup"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.orderStatus} />
              <PaymentStatusBadge
                status={order.paymentStatus}
                orderStatus={order.orderStatus}
              />
            </div>
          </div>

          {/* Demo explanatory note for confirmed orders awaiting payment */}
          {order.orderStatus === "confirmed" &&
            order.paymentStatus !== "paid" && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#2563EB]/25 bg-[#EFF6FF] p-3 text-xs text-[#1E40AF] dark:bg-[#172554]/50 dark:text-[#BFDBFE]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  In the connected system, the customer&apos;s payment QR will appear after confirmation.{" "}
                  <Link
                    href="/payment-qr"
                    className="font-bold underline hover:opacity-80"
                  >
                    {paymentQr?.qrImageUrl && paymentQr.isEnabled
                      ? `Configured QR (${paymentQr.upiId || paymentQr.payeeName})`
                      : "Set up Payment QR →"}
                  </Link>
                </p>
              </div>
            )}

          {/* Rejection reason callout */}
          {order.orderStatus === "rejected" && order.rejectionReason && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#DC3545]/30 bg-[#FEE2E2]/70 p-3 text-xs text-[#991B1B] dark:bg-[#3D1519]/70 dark:text-[#FCA5A5]">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">Rejection Reason</p>
                <p className="mt-0.5">{order.rejectionReason}</p>
              </div>
            </div>
          )}

          {/* Ordered Items */}
          <div className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
              Ordered Dishes ({order.items.reduce((s, i) => s + i.quantity, 0)})
            </h4>
            <ul className="mt-3 divide-y divide-[var(--qruchi-border)]/70">
              {order.items.map((item) => (
                <li
                  key={item.cartItemId}
                  className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <DietaryBadge type={item.dietaryType} compact />
                      <p className="text-sm font-bold text-[var(--qruchi-text-primary)]">
                        {item.quantity} × {item.dishName}
                      </p>
                    </div>
                    {item.selectedCustomisations.length > 0 && (
                      <p className="text-xs text-[var(--qruchi-text-secondary)]">
                        {item.selectedCustomisations
                          .map((c) => `${c.groupTitle}: ${c.selectedLabels.join(", ")}`)
                          .join(" • ")}
                      </p>
                    )}
                    {item.specialInstructions && (
                      <p className="rounded-lg bg-[var(--qruchi-surface-accent)]/60 px-2 py-1 text-xs italic text-[var(--qruchi-badge-accent-text)]">
                        Note: &ldquo;{item.specialInstructions}&rdquo;
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-sm font-bold text-[var(--qruchi-price)]">
                    {formatMinorPrice(
                      item.unitTotalMinor * item.quantity,
                      currency
                    )}
                  </span>
                </li>
              ))}
            </ul>

            {/* Financial Breakdown */}
            <div className="mt-4 space-y-1.5 border-t border-dashed border-[var(--qruchi-border)] pt-3 text-xs">
              <div className="flex justify-between text-[var(--qruchi-text-secondary)]">
                <span>Subtotal</span>
                <span className="font-semibold text-[var(--qruchi-text-primary)]">
                  {formatMinorPrice(order.subtotalMinor, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[var(--qruchi-text-secondary)]">
                <span>{order.taxLabel}</span>
                <span className="font-semibold text-[var(--qruchi-text-primary)]">
                  {formatMinorPrice(order.taxMinor, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 text-base font-extrabold text-[var(--qruchi-text-primary)]">
                <span>Total Payable (Demo)</span>
                <span className="text-[var(--qruchi-price)]">
                  {formatMinorPrice(order.totalMinor, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Order Timeline */}
          {order.timeline && order.timeline.length > 0 && (
            <div className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                Order &amp; Payment Timeline
              </h4>
              <ol className="mt-3 space-y-3">
                {order.timeline.map((event) => {
                  const dotColor =
                    event.tone === "success"
                      ? "bg-[#218653]"
                      : event.tone === "error"
                        ? "bg-[#DC3545]"
                        : event.tone === "warning"
                          ? "bg-[#D97706]"
                          : "bg-[#2563EB]";
                  return (
                    <li key={event.id} className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full",
                          dotColor
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[var(--qruchi-text-primary)]">
                          {event.label}
                        </p>
                        {event.detail && (
                          <p className="text-[11px] text-[var(--qruchi-text-secondary)]">
                            {event.detail}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-[11px] text-[var(--qruchi-text-secondary)]">
                        {new Date(event.timestampIso).toLocaleTimeString(
                          "en-IN",
                          { hour: "2-digit", minute: "2-digit" }
                        )}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          <p className="text-center text-[11px] font-semibold text-[var(--qruchi-text-secondary)]">
            {QRUCHI_BRAND.poweredBy} • {QRUCHI_BRAND.philosophy} • Internal ID:{" "}
            {order.orderId}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="no-print flex flex-wrap items-center gap-2.5">
        {order.orderStatus === "pending_confirmation" && onConfirmOrder && (
          <BlobButton
            variant="primary"
            onClick={() => onConfirmOrder(order.orderId)}
            className="h-11 flex-1 min-w-[160px] rounded-xl px-4 text-sm font-semibold"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Confirm Order</span>
          </BlobButton>
        )}

        {order.orderStatus === "pending_confirmation" && onOpenRejectModal && (
          <button
            type="button"
            onClick={() => onOpenRejectModal(order)}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#DC3545]/40 bg-[#FEE2E2] px-4 text-xs font-bold text-[#DC3545] hover:brightness-95 dark:bg-[#3D1519] dark:text-[#FCA5A5] cursor-pointer"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            <span>Reject Order</span>
          </button>
        )}

        <BlobButton
          variant="secondary"
          disabled={downloading}
          onClick={handleDownloadSlip}
          className="h-11 rounded-xl px-4 text-xs font-semibold"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{downloading ? "Exporting..." : "Download PNG Slip"}</span>
        </BlobButton>

        <BlobButton
          variant="card"
          onClick={() => window.print()}
          className="h-11 rounded-xl px-4 text-xs font-semibold"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Print Slip</span>
        </BlobButton>
      </div>
    </div>
  );
}
