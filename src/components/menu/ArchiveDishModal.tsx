"use client";

import { useState } from "react";
import { AlertTriangle, Info, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MenuItem } from "@/types";

export function ArchiveDishModal({
  dish,
  open,
  onClose,
  onConfirmArchive,
}: {
  dish: MenuItem | null;
  open: boolean;
  onClose: () => void;
  onConfirmArchive: (dishId: string) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [submitting, setSubmitting] = useState(false);

  if (!dish) return null;

  const handleConfirm = () => {
    setSubmitting(true);
    onConfirmArchive(dish.id);
    setSubmitting(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="archive-dish-title"
            initial={
              prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 10 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }
            }
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0D6] text-[#D97706] dark:bg-[#382811] dark:text-[#FBBF24]">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="archive-dish-title"
                    className="font-display text-lg font-bold text-[var(--qruchi-text-primary)]"
                  >
                    Archive &ldquo;{dish.name}&rdquo;?
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--qruchi-text-secondary)]">
                    Archiving removes this dish from the active customer menu preview and marks it unavailable.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close archive dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-3 text-xs text-[var(--qruchi-text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--qruchi-price)]" aria-hidden="true" />
              <p>
                Historical orders and sales analytics preserve their original dish snapshots and will not be altered. You can also restore archived dishes anytime.
              </p>
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-4 py-2.5 text-xs font-bold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirm}
                className="flex-1 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-bold text-white hover:brightness-95 cursor-pointer"
              >
                Archive Dish
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
