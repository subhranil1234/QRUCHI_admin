"use client";

import { Leaf, CircleDot, Egg, Sprout } from "lucide-react";
import type { DietaryType } from "@/types";
import { cn } from "@/lib/cn";

interface DietaryBadgeProps {
  type: DietaryType;
  compact?: boolean;
  className?: string;
}

const DIETARY_META: Record<
  DietaryType,
  { label: string; colorClass: string; borderClass: string }
> = {
  veg: {
    label: "Veg",
    colorClass: "text-[#218653]",
    borderClass: "border-[#218653]",
  },
  vegan: {
    label: "Vegan",
    colorClass: "text-[#0B4D2E] dark:text-[#6EE7A8]",
    borderClass: "border-[#0B4D2E] dark:border-[#6EE7A8]",
  },
  "non-veg": {
    label: "Non-Veg",
    colorClass: "text-[#C0392B] dark:text-[#F2746B]",
    borderClass: "border-[#C0392B] dark:border-[#F2746B]",
  },
  egg: {
    label: "Contains Egg",
    colorClass: "text-[#B45309] dark:text-[#FBBF24]",
    borderClass: "border-[#B45309] dark:border-[#FBBF24]",
  },
};

export function DietaryBadge({
  type,
  compact = false,
  className,
}: DietaryBadgeProps) {
  const meta = DIETARY_META[type];

  const Icon =
    type === "veg"
      ? Leaf
      : type === "vegan"
        ? Sprout
        : type === "egg"
          ? Egg
          : CircleDot;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",
        meta.colorClass,
        className
      )}
      aria-label={`Dietary type: ${meta.label}`}
    >
      <span
        className={cn(
          "inline-flex h-4 w-4 items-center justify-center rounded-[4px] border-[1.5px] shrink-0",
          meta.borderClass
        )}
        aria-hidden="true"
      >
        <Icon className="h-2.5 w-2.5" />
      </span>
      {!compact && <span>{meta.label}</span>}
    </span>
  );
}
