"use client";

import type { OrderPerformanceBreakdown } from "@/selectors/dashboard-selectors";
import { cn } from "@/lib/cn";

export function OrderPerformanceCard({
  breakdown,
  totalOrders,
}: {
  breakdown: OrderPerformanceBreakdown;
  totalOrders: number;
}) {
  const orderStageRows = [
    {
      label: "Pending Confirmation",
      count: breakdown.pendingConfirmation,
      dotClass: "bg-[#FF9500]",
      barClass: "bg-[#FF9500]",
    },
    {
      label: "Confirmed by Kitchen",
      count: breakdown.confirmedTotal,
      dotClass: "bg-[#218653]",
      barClass: "bg-[#218653]",
    },
    {
      label: "Rejected",
      count: breakdown.rejected,
      dotClass: "bg-[#DC3545]",
      barClass: "bg-[#DC3545]",
    },
    {
      label: "Cancelled",
      count: breakdown.cancelled,
      dotClass: "bg-slate-400",
      barClass: "bg-slate-400",
    },
  ];

  const paymentStageRows = [
    {
      label: "Awaiting Payment",
      count: breakdown.awaitingPayment,
      pillClass:
        "bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#172554]/60 dark:text-[#93C5FD]",
    },
    {
      label: "Processing",
      count: breakdown.paymentProcessing,
      pillClass:
        "bg-[#FFF0D6] text-[#B45309] dark:bg-[#382811] dark:text-[#FBBF24]",
    },
    {
      label: "Paid (Settled)",
      count: breakdown.paid,
      pillClass:
        "bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#6EE7A8]",
    },
    {
      label: "Failed / Expired",
      count: breakdown.paymentFailedOrExpired,
      pillClass:
        "bg-[#FEE2E2] text-[#DC3545] dark:bg-[#3D1519] dark:text-[#FCA5A5]",
    },
  ];

  return (
    <section
      aria-label="Order and payment lifecycle breakdown"
      className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-6 shadow-[var(--qruchi-shadow)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--qruchi-text-primary)]">
            Order Performance
          </h2>
          <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
            Order confirmation &amp; payment states tracked separately
          </p>
        </div>
        <span className="rounded-full bg-[var(--qruchi-surface-secondary)] px-3 py-1 text-xs font-bold text-[var(--qruchi-price)]">
          {totalOrders} total
        </span>
      </div>

      {/* Order Statuses */}
      <div className="mt-5 space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
          1. Kitchen Order Status
        </p>
        {orderStageRows.map((row) => {
          const pct =
            totalOrders > 0 ? Math.round((row.count / totalOrders) * 100) : 0;
          return (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-[var(--qruchi-text-primary)]">
                  <span className={cn("h-2 w-2 rounded-full", row.dotClass)} />
                  {row.label}
                </span>
                <span className="font-bold text-[var(--qruchi-text-primary)]">
                  {row.count}{" "}
                  <span className="font-normal text-[var(--qruchi-text-secondary)]">
                    ({pct}%)
                  </span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--qruchi-surface-secondary)]">
                <div
                  className={cn("h-full rounded-full transition-all duration-300", row.barClass)}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Statuses among Confirmed */}
      <div className="mt-5 border-t border-[var(--qruchi-border)] pt-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
          2. Payment Stage (Confirmed Orders)
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {paymentStageRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-3 py-2"
            >
              <span className="text-[11px] font-semibold text-[var(--qruchi-text-secondary)]">
                {row.label}
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-extrabold",
                  row.pillClass
                )}
              >
                {row.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
