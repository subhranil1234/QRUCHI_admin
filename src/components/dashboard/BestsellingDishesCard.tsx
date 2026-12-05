"use client";

import { Flame } from "lucide-react";
import type { CurrencyConfig } from "@/types";
import type { BestsellingDishStat } from "@/selectors/dashboard-selectors";
import { formatMinorPrice } from "@/lib/currency";
import { DishImage } from "@/components/ui/DishImage";

export function BestsellingDishesCard({
  dishes,
  currency,
}: {
  dishes: BestsellingDishStat[];
  currency: CurrencyConfig;
}) {
  return (
    <section
      aria-label="Bestselling dishes"
      className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-6 shadow-[var(--qruchi-shadow)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--qruchi-text-primary)]">
            Bestselling Dishes
          </h2>
          <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
            Ranked by units sold across paid orders
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--qruchi-surface-accent)] text-[#FF9500]">
          <Flame className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
      </div>

      {dishes.length === 0 ? (
        <div className="mt-5 flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--qruchi-border)] p-6 text-center">
          <p className="text-sm font-bold text-[var(--qruchi-text-primary)]">
            No bestselling dish data yet
          </p>
          <p className="mt-1 text-xs text-[var(--qruchi-text-secondary)]">
            Paid orders in the selected date window will automatically populate dish rankings here.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {dishes.map((dish, idx) => (
            <li
              key={dish.dishId}
              className="flex items-center gap-3 rounded-2xl border border-[var(--qruchi-border)]/70 bg-[var(--qruchi-bg)] p-2.5 transition-colors hover:bg-[var(--qruchi-surface-secondary)]/50"
            >
              <span
                className={
                  idx === 0
                    ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF9500] text-xs font-extrabold text-[#062D1C]"
                    : "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--qruchi-surface-secondary)] text-xs font-bold text-[var(--qruchi-price)]"
                }
              >
                #{idx + 1}
              </span>

              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--qruchi-surface-secondary)]">
                <DishImage
                  src={dish.imageUrl}
                  alt={dish.dishName}
                  sizes="48px"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[var(--qruchi-text-primary)]">
                  {dish.dishName}
                </p>
                <p className="text-[11px] text-[var(--qruchi-text-secondary)]">
                  {dish.categoryName} • {dish.quantitySold} sold
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-sm font-extrabold text-[var(--qruchi-price)]">
                  {formatMinorPrice(dish.revenueMinor, currency)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
