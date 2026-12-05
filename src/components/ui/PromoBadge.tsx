"use client";

import { Crown, Flame, Tag } from "lucide-react";
import { cn } from "@/lib/cn";

interface PromoBadgeProps {
  variant: "chef-special" | "bestseller" | "offer";
  label?: string;
  className?: string;
}

export function PromoBadge({ variant, label, className }: PromoBadgeProps) {
  const content =
    label ??
    (variant === "chef-special"
      ? "Chef's Special"
      : variant === "bestseller"
        ? "Bestseller"
        : "Special Offer");

  const Icon =
    variant === "chef-special"
      ? Crown
      : variant === "bestseller"
        ? Flame
        : Tag;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight",
        "bg-[var(--qruchi-surface-accent)] text-[var(--qruchi-badge-accent-text)]",
        className
      )}
    >
      <Icon
        className="h-3 w-3 text-[#FF9500] shrink-0"
        aria-hidden="true"
      />
      <span>{content}</span>
    </span>
  );
}
