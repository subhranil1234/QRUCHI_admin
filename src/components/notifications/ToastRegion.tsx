"use client";

import { useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useNotificationStore } from "@/stores/notification-store";
import type { AdminToast } from "@/types";
import { cn } from "@/lib/cn";

const TONE_META: Record<
  AdminToast["tone"],
  { Icon: typeof CheckCircle2; borderClass: string; iconClass: string }
> = {
  success: {
    Icon: CheckCircle2,
    borderClass: "border-l-4 border-l-[#218653]",
    iconClass: "text-[#218653] dark:text-[#6EE7A8]",
  },
  warning: {
    Icon: AlertTriangle,
    borderClass: "border-l-4 border-l-[#D97706]",
    iconClass: "text-[#D97706] dark:text-[#FBBF24]",
  },
  error: {
    Icon: XCircle,
    borderClass: "border-l-4 border-l-[#DC3545]",
    iconClass: "text-[#DC3545] dark:text-[#FCA5A5]",
  },
  info: {
    Icon: Info,
    borderClass: "border-l-4 border-l-[#2563EB]",
    iconClass: "text-[#2563EB] dark:text-[#93C5FD]",
  },
};

function ToastItem({ toast }: { toast: AdminToast }) {
  const dismissToast = useNotificationStore((s) => s.dismissToast);
  const prefersReduced = useReducedMotion();
  const meta = TONE_META[toast.tone];
  const Icon = meta.Icon;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dismissToast(toast.id);
    }, toast.durationMs ?? 4200);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.durationMs, dismissToast]);

  return (
    <motion.div
      layout={!prefersReduced}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-3.5 shadow-[var(--qruchi-shadow-hover)]",
        meta.borderClass
      )}
    >
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", meta.iconClass)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-[var(--qruchi-text-primary)]">
          {toast.title}
        </p>
        {toast.description && (
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--qruchi-text-secondary)]">
            {toast.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Dismiss notification"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

export function ToastRegion() {
  const toasts = useNotificationStore((s) => s.toasts);

  return (
    <div
      aria-label="Notifications"
      className="no-print pointer-events-none fixed right-3 bottom-20 z-50 flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
