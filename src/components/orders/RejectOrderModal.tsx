"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MockOrder, RejectionPresetReason } from "@/types";
import { cn } from "@/lib/cn";

const PRESET_REASONS: RejectionPresetReason[] = [
  "Dish unavailable",
  "Kitchen temporarily unavailable",
  "Unable to fulfil the order",
  "Restaurant closing",
  "Other",
];

function RejectOrderDialogContent({
  order,
  onClose,
  onConfirmReject,
}: {
  order: MockOrder;
  onClose: () => void;
  onConfirmReject: (orderId: string, reason: string) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [selectedPreset, setSelectedPreset] =
    useState<RejectionPresetReason>("Dish unavailable");
  const [customNote, setCustomNote] = useState("");

  const finalReason =
    selectedPreset === "Other"
      ? customNote.trim() || "Other — unable to fulfil"
      : customNote.trim()
        ? `${selectedPreset} — ${customNote.trim()}`
        : selectedPreset;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmReject(order.orderId, finalReason);
    onClose();
  };

  return (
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
        aria-labelledby="reject-modal-title"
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
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC3545] dark:bg-[#3D1519] dark:text-[#FCA5A5]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="reject-modal-title"
                className="font-display text-lg font-bold text-[var(--qruchi-text-primary)]"
              >
                Reject Token #{order.tokenNumber}?
              </h2>
              <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
                Rejected orders will not enter the payment stage.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rejection modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="space-y-2">
            <span className="block text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
              Select Rejection Reason
            </span>
            <div className="grid grid-cols-1 gap-2">
              {PRESET_REASONS.map((reason) => {
                const active = selectedPreset === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedPreset(reason)}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer",
                      active
                        ? "border-[#DC3545] bg-[#FEE2E2]/60 text-[#B91C1C] dark:bg-[#3D1519]/70 dark:text-[#FCA5A5]"
                        : "border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
                    )}
                  >
                    <span>{reason}</span>
                    <span
                      className={cn(
                        "h-3.5 w-3.5 rounded-full border-2",
                        active
                          ? "border-[#DC3545] bg-[#DC3545]"
                          : "border-[var(--qruchi-border)]"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--qruchi-text-primary)]">
              Additional Explanation{" "}
              <span className="font-normal text-[var(--qruchi-text-secondary)]">
                (Optional)
              </span>
            </span>
            <textarea
              rows={2}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="e.g., Last portion just finished; alternative dish suggested at table."
              className="w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] p-3 text-xs text-[var(--qruchi-text-primary)] placeholder:text-[var(--qruchi-text-secondary)]"
            />
          </label>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-4 py-2.5 text-xs font-bold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
            >
              Keep Pending
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#DC3545] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:brightness-95 cursor-pointer"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function RejectOrderModal({
  order,
  open,
  onClose,
  onConfirmReject,
}: {
  order: MockOrder | null;
  open: boolean;
  onClose: () => void;
  onConfirmReject: (orderId: string, reason: string) => void;
}) {
  return (
    <AnimatePresence>
      {open && order && (
        <RejectOrderDialogContent
          key={order.orderId}
          order={order}
          onClose={onClose}
          onConfirmReject={onConfirmReject}
        />
      )}
    </AnimatePresence>
  );
}
