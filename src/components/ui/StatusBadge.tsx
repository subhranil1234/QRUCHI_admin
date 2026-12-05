"use client";

import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  ShieldAlert,
  TimerOff,
  XCircle,
} from "lucide-react";
import type { OrderStatus, PaymentStatus } from "@/types";
import { cn } from "@/lib/cn";

const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    Icon: typeof Clock;
  }
> = {
  pending_confirmation: {
    label: "Pending Confirmation",
    bgClass: "bg-[#FFF0D6] dark:bg-[#382811]",
    textClass: "text-[#8C4E00] dark:text-[#FFB84D]",
    borderClass: "border-[#FF9500]/35",
    Icon: Clock,
  },
  confirmed: {
    label: "Confirmed",
    bgClass: "bg-[#E5EFE7] dark:bg-[#163325]",
    textClass: "text-[#0B4D2E] dark:text-[#6EE7A8]",
    borderClass: "border-[#218653]/30",
    Icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    bgClass: "bg-[#FEE2E2] dark:bg-[#3D1519]",
    textClass: "text-[#B91C1C] dark:text-[#FCA5A5]",
    borderClass: "border-[#DC3545]/30",
    Icon: XCircle,
  },
  cancelled: {
    label: "Cancelled",
    bgClass: "bg-slate-100 dark:bg-slate-800/70",
    textClass: "text-slate-700 dark:text-slate-300",
    borderClass: "border-slate-300 dark:border-slate-700",
    Icon: Ban,
  },
};

const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  {
    label: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    Icon: typeof CreditCard;
    spin?: boolean;
  }
> = {
  not_initiated: {
    label: "Not Initiated",
    bgClass: "bg-[var(--qruchi-bg)]",
    textClass: "text-[var(--qruchi-text-secondary)]",
    borderClass: "border-[var(--qruchi-border)]",
    Icon: ShieldAlert,
  },
  awaiting_payment: {
    label: "Awaiting Payment",
    bgClass: "bg-[#EFF6FF] dark:bg-[#172554]/60",
    textClass: "text-[#1D4ED8] dark:text-[#93C5FD]",
    borderClass: "border-[#2563EB]/30",
    Icon: CreditCard,
  },
  payment_processing: {
    label: "Processing",
    bgClass: "bg-[#FFF0D6] dark:bg-[#382811]",
    textClass: "text-[#B45309] dark:text-[#FBBF24]",
    borderClass: "border-[#D97706]/30",
    Icon: Loader2,
    spin: true,
  },
  paid: {
    label: "Paid",
    bgClass: "bg-[#DCFCE7] dark:bg-[#14532D]/50",
    textClass: "text-[#15803D] dark:text-[#6EE7A8]",
    borderClass: "border-[#218653]/35",
    Icon: CheckCircle2,
  },
  payment_failed: {
    label: "Payment Failed",
    bgClass: "bg-[#FEE2E2] dark:bg-[#3D1519]",
    textClass: "text-[#DC3545] dark:text-[#FCA5A5]",
    borderClass: "border-[#DC3545]/30",
    Icon: AlertCircle,
  },
  payment_expired: {
    label: "Payment Expired",
    bgClass: "bg-[#FEF3C7] dark:bg-[#3B2313]",
    textClass: "text-[#B45309] dark:text-[#FCD34D]",
    borderClass: "border-[#D97706]/30",
    Icon: TimerOff,
  },
};

export function OrderStatusBadge({
  status,
  compact = false,
  className,
}: {
  status: OrderStatus;
  compact?: boolean;
  className?: string;
}) {
  const meta = ORDER_STATUS_META[status];
  const Icon = meta.Icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        meta.bgClass,
        meta.textClass,
        meta.borderClass,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  orderStatus,
  compact = false,
  className,
}: {
  status: PaymentStatus | null;
  orderStatus?: OrderStatus;
  compact?: boolean;
  className?: string;
}) {
  const resolved: PaymentStatus =
    status ??
    (orderStatus === "rejected" || orderStatus === "cancelled"
      ? "not_initiated"
      : "not_initiated");

  const meta = PAYMENT_STATUS_META[resolved];
  const Icon = meta.Icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        meta.bgClass,
        meta.textClass,
        meta.borderClass,
        className
      )}
    >
      <Icon
        className={cn("h-3.5 w-3.5 shrink-0", meta.spin && "animate-spin")}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}
