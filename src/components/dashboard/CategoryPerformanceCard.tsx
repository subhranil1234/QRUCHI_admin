"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CurrencyConfig } from "@/types";
import type { CategoryPerformanceStat } from "@/selectors/dashboard-selectors";
import { formatMinorPrice } from "@/lib/currency";
import { useAdminPreferencesStore } from "@/stores/preferences-store";
import { useIsMounted } from "@/hooks/use-is-mounted";

const BAR_COLORS_LIGHT = [
  "#0B4D2E",
  "#218653",
  "#FF9500",
  "#157347",
  "#D97706",
  "#083D24",
];

const BAR_COLORS_DARK = [
  "#6EE7A8",
  "#34D399",
  "#FF9500",
  "#10B981",
  "#FBBF24",
  "#A7F3D0",
];

interface CatTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: CategoryPerformanceStat }>;
  currency: CurrencyConfig;
}

function CategoryTooltip({ active, payload, currency }: CatTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-bold text-[var(--qruchi-text-primary)]">
        {item.categoryName}
      </p>
      <p className="mt-1 text-sm font-extrabold text-[var(--qruchi-price)]">
        {formatMinorPrice(item.revenueMinor, currency)} ({item.sharePct}%)
      </p>
      <p className="text-[11px] text-[var(--qruchi-text-secondary)]">
        {item.quantitySold} items sold
      </p>
    </div>
  );
}

export function CategoryPerformanceCard({
  categories,
  currency,
}: {
  categories: CategoryPerformanceStat[];
  currency: CurrencyConfig;
}) {
  const mounted = useIsMounted();
  const theme = useAdminPreferencesStore((s) => s.theme);
  const isDark = theme === "dark";

  const palette = isDark ? BAR_COLORS_DARK : BAR_COLORS_LIGHT;
  const tickColor = isDark ? "#B8C9BD" : "#68746C";

  return (
    <section
      aria-label="Category sales contribution"
      className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-6 shadow-[var(--qruchi-shadow)]"
    >
      <div>
        <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--qruchi-text-primary)]">
          Category Performance
        </h2>
        <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
          Paid item revenue share by menu category
        </p>
      </div>

      {!mounted ? (
        <div className="mt-5 h-60 w-full animate-pulse rounded-2xl bg-[var(--qruchi-surface-secondary)]/60" />
      ) : categories.length === 0 ? (
        <div className="mt-5 flex h-52 items-center justify-center rounded-2xl border border-dashed border-[var(--qruchi-border)] p-6 text-center text-xs text-[var(--qruchi-text-secondary)]">
          No paid category sales recorded for the selected period.
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categories}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  hide
                />
                <YAxis
                  type="category"
                  dataKey="categoryName"
                  width={84}
                  tick={{ fill: tickColor, fontSize: 12, fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={<CategoryTooltip currency={currency} />}
                  cursor={{ fill: "rgba(255, 149, 0, 0.08)" }}
                />
                <Bar dataKey="revenueMajor" radius={[0, 10, 10, 0]} barSize={20}>
                  {categories.map((entry, idx) => (
                    <Cell
                      key={entry.categoryId}
                      fill={palette[idx % palette.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ul className="space-y-2 border-t border-[var(--qruchi-border)] pt-3">
            {categories.map((cat, idx) => (
              <li
                key={cat.categoryId}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="flex items-center gap-2 font-semibold text-[var(--qruchi-text-primary)]">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: palette[idx % palette.length] }}
                  />
                  <span>{cat.categoryName}</span>
                </span>
                <span className="text-[var(--qruchi-text-secondary)]">
                  <strong className="text-[var(--qruchi-price)]">
                    {formatMinorPrice(cat.revenueMinor, currency)}
                  </strong>{" "}
                  • {cat.sharePct}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
