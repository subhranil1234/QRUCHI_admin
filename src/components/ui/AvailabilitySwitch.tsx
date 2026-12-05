"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

interface AvailabilitySwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  showText?: boolean;
}

export function AvailabilitySwitch({
  checked,
  onChange,
  label = "Toggle availability",
  disabled = false,
  size = "md",
  showText = true,
}: AvailabilitySwitchProps) {
  const prefersReduced = useReducedMotion();

  const trackClass =
    size === "sm" ? "h-6 w-11" : "h-7 w-13";
  const thumbSize = size === "sm" ? 18 : 22;
  const travel = size === "sm" ? 20 : 24;

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          onChange(!checked);
        }}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#FF9500]",
          trackClass,
          checked
            ? "border-[#0B4D2E] bg-[#0B4D2E] dark:border-[#218653] dark:bg-[#218653]"
            : "border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)]",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <motion.span
          animate={{ x: checked ? travel : 0 }}
          transition={
            prefersReduced
              ? { duration: 0.01 }
              : { type: "spring", stiffness: 520, damping: 32 }
          }
          style={{ width: thumbSize, height: thumbSize }}
          className={cn(
            "block rounded-full shadow-xs transition-colors",
            checked ? "bg-[#FAF6EF]" : "bg-[#68746C] dark:bg-[#B8C9BD]"
          )}
        />
      </button>
      {showText && (
        <span
          className={cn(
            "text-xs font-semibold select-none",
            checked
              ? "text-[#218653] dark:text-[#6EE7A8]"
              : "text-[var(--qruchi-text-secondary)]"
          )}
        >
          {checked ? "ON • Available" : "OFF • Out of Stock"}
        </span>
      )}
    </div>
  );
}
