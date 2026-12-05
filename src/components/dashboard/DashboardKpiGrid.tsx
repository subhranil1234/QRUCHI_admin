"use client";

import {
  CheckCircle2,
  Clock,
  IndianRupee,
  ReceiptText,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import type { CurrencyConfig } from "@/types";
import type { DashboardAnalytics } from "@/selectors/dashboard-selectors";
import { formatMinorPrice } from "@/lib/currency";
import {
  AnimatedNumber,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/MotionPrimitives";
import { cn } from "@/lib/cn";

interface KpiCardItem {
  id: string;
  label: string;
  value: number;
  formatter: (val: number) => string;
  deltaPct: number | null;
  helperText: string;
  Icon: typeof IndianRupee;
  accentClass: string;
}

export function DashboardKpiGrid({
  analytics,
  currency,
}: {
  analytics: DashboardAnalytics;
  currency: CurrencyConfig;
}) {
  const cards: KpiCardItem[] = [
    {
      id: "paid-revenue",
      label: "Total Paid Revenue",
      value: analytics.paidRevenueMinor,
      formatter: (v) => formatMinorPrice(v, currency),
      deltaPct: analytics.revenueDeltaPct,
      helperText: "Paid mock orders only",
      Icon: IndianRupee,
      accentClass:
        "bg-[#E5EFE7] text-[#0B4D2E] dark:bg-[#163325] dark:text-[#6EE7A8]",
    },
    {
      id: "total-orders",
      label: "Total Orders",
      value: analytics.totalOrders,
      formatter: (v) => v.toLocaleString("en-IN"),
      deltaPct: analytics.ordersDeltaPct,
      helperText: "All statuses in range",
      Icon: ShoppingBag,
      accentClass:
        "bg-[#FFF0D6] text-[#8C4E00] dark:bg-[#382811] dark:text-[#FFB84D]",
    },
    {
      id: "avg-order-value",
      label: "Avg. Paid Order Value",
      value: analytics.averagePaidOrderValueMinor,
      formatter: (v) => formatMinorPrice(v, currency),
      deltaPct: analytics.aovDeltaPct,
      helperText:
        analytics.successfulPaymentsCount > 0
          ? `Across ${analytics.successfulPaymentsCount} paid`
          : "No paid orders yet",
      Icon: ReceiptText,
      accentClass:
        "bg-[#E5EFE7] text-[#0B4D2E] dark:bg-[#163325] dark:text-[#6EE7A8]",
    },
    {
      id: "pending-orders",
      label: "Pending Orders",
      value: analytics.pendingOrdersCount,
      formatter: (v) => v.toLocaleString("en-IN"),
      deltaPct: null,
      helperText: "Awaiting confirmation",
      Icon: Clock,
      accentClass:
        "bg-[#FFF0D6] text-[#D97706] dark:bg-[#382811] dark:text-[#FBBF24]",
    },
    {
      id: "successful-payments",
      label: "Successful Payments",
      value: analytics.successfulPaymentsCount,
      formatter: (v) => v.toLocaleString("en-IN"),
      deltaPct: analytics.paidCountDeltaPct,
      helperText: "Settled demo payments",
      Icon: CheckCircle2,
      accentClass:
        "bg-[#DCFCE7] text-[#218653] dark:bg-[#14532D]/60 dark:text-[#6EE7A8]",
    },
    {
      id: "rejected-orders",
      label: "Rejected Orders",
      value: analytics.rejectedOrdersCount,
      formatter: (v) => v.toLocaleString("en-IN"),
      deltaPct: null,
      helperText: "Excluded from payment",
      Icon: XCircle,
      accentClass:
        "bg-[#FEE2E2] text-[#DC3545] dark:bg-[#3D1519] dark:text-[#FCA5A5]",
    },
  ];

  return (
    <StaggerContainer className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.Icon;
        const hasDelta = card.deltaPct !== null;
        const isPositive = (card.deltaPct ?? 0) >= 0;

        return (
          <StaggerItem key={card.id} className="min-w-0">
            <article className="group rounded-[22px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-5 shadow-[var(--qruchi-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--qruchi-shadow-hover)]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--qruchi-text-secondary)]">
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl sm:text-[28px] font-extrabold tracking-tight text-[var(--qruchi-text-primary)]">
                    <AnimatedNumber
                      value={card.value}
                      formatter={card.formatter}
                    />
                  </p>
                </div>
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
                    card.accentClass
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                <span className="text-[var(--qruchi-text-secondary)]">
                  {card.helperText}
                </span>
                {hasDelta ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold",
                      isPositive
                        ? "bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#6EE7A8]"
                        : "bg-[#FEE2E2] text-[#DC3545] dark:bg-[#3D1519] dark:text-[#FCA5A5]"
                    )}
                  >
                    {isPositive ? (
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <TrendingDown className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>
                      {isPositive ? "+" : ""}
                      {card.deltaPct}%
                    </span>
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-[var(--qruchi-text-secondary)]/80">
                    Live count
                  </span>
                )}
              </div>
            </article>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
