"use client";

import Link from "next/link";
import { ExternalLink, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { CurrencyConfig, MockOrder } from "@/types";
import { OrderSlipContent } from "@/components/orders/OrderSlipContent";

export function OrderDetailDrawer({
  order,
  currency,
  onClose,
  onConfirmOrder,
  onOpenRejectModal,
}: {
  order: MockOrder | null;
  currency: CurrencyConfig;
  onClose: () => void;
  onConfirmOrder: (orderId: string) => void;
  onOpenRejectModal: (order: MockOrder) => void;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {order && (
        <div className="no-print fixed inset-0 z-40 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`Order details for token #${order.tokenNumber}`}
            initial={prefersReduced ? { opacity: 1 } : { x: "100%" }}
            animate={{ x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[var(--qruchi-border)] bg-[var(--qruchi-card)] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--qruchi-border)] px-5 py-3.5">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--qruchi-text-primary)]">
                  Order Slip • Token #{order.tokenNumber}
                </h2>
                <p className="text-xs text-[var(--qruchi-text-secondary)]">
                  {order.orderReference}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/orders/${order.orderId}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-3 text-xs font-semibold text-[var(--qruchi-price)] hover:bg-[var(--qruchi-surface-secondary)]"
                >
                  <span>Full Page</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close order drawer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--qruchi-border)] text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <OrderSlipContent
                order={order}
                currency={currency}
                onConfirmOrder={onConfirmOrder}
                onOpenRejectModal={onOpenRejectModal}
              />
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
