"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CurrencyConfig } from "@/types";
import type { RevenuePoint } from "@/selectors/dashboard-selectors";
import { formatMinorPrice } from "@/lib/currency";
import { useAdminPreferencesStore } from "@/stores/preferences-store";
import { useIsMounted } from "@/hooks/use-is-mounted";

interface RevenueTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: RevenuePoint }>;
  currency: CurrencyConfig;
}

function RevenueTooltip({ active, payload, currency }: RevenueTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-bold text-[var(--qruchi-text-secondary)]">
        {pt.label}
      </p>
      <p className="mt-1 text-base font-extrabold text-[var(--qruchi-price)]">
        {formatMinorPrice(pt.revenueMinor, currency)}
      </p>
      <p className="text-[11px] font-medium text-[var(--qruchi-text-secondary)]">
        {pt.paidOrders} paid {pt.paidOrders === 1 ? "order" : "orders"}
      </p>
    </div>
  );
}

export function RevenueChartCard({
  series,
  currency,
  rangeLabel,
}: {
  series: RevenuePoint[];
  currency: CurrencyConfig;
  rangeLabel: string;
}) {
  const mounted = useIsMounted();
  const theme = useAdminPreferencesStore((s) => s.theme);
  const isDark = theme === "dark";

  const strokeColor = isDark ? "#6EE7A8" : "#0B4D2E";
  const gridColor = isDark ? "#264938" : "#E2E5DF";
  const tickColor = isDark ? "#B8C9BD" : "#68746C";
  const totalMinor = series.reduce((sum, p) => sum + p.revenueMinor, 0);

  return (
    <section
      aria-label="Paid revenue trend chart"
      className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-6 shadow-[var(--qruchi-shadow)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--qruchi-text-primary)]">
            Paid Revenue Trend
          </h2>
          <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
            {rangeLabel} • Derived strictly from settled paid orders
          </p>
        </div>
        <div className="rounded-xl bg-[var(--qruchi-surface-secondary)] px-3 py-1.5 text-right">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
            Period Total
          </span>
          <span className="text-sm font-extrabold text-[var(--qruchi-price)]">
            {formatMinorPrice(totalMinor, currency)}
          </span>
        </div>
      </div>

      <div className="mt-5 h-64 sm:h-72 w-full">
        {!mounted ? (
          <div className="h-full w-full animate-pulse rounded-2xl bg-[var(--qruchi-surface-secondary)]/60" />
        ) : series.every((p) => p.revenueMinor === 0) ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--qruchi-border)] p-6 text-center">
            <p className="text-sm font-bold text-[var(--qruchi-text-primary)]">
              No paid revenue in this date range
            </p>
            <p className="mt-1 text-xs text-[var(--qruchi-text-secondary)]">
              Confirm a pending order and settle it via Demo Controls, or widen the date filter.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={series}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="qruchiSageFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={isDark ? "#218653" : "#0B4D2E"}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor={isDark ? "#163325" : "#E5EFE7"}
                    stopOpacity={0.04}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="4 4"
                stroke={gridColor}
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: tickColor, fontSize: 11, fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
                minTickGap={18}
              />
              <YAxis
                tick={{ fill: tickColor, fontSize: 11, fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
                width={54}
                tickFormatter={(val: number) =>
                  val >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`
                }
              />
              <Tooltip
                content={<RevenueTooltip currency={currency} />}
                cursor={{ stroke: "#FF9500", strokeWidth: 1.5 }}
              />
              <Area
                type="monotone"
                dataKey="revenueMajor"
                stroke={strokeColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#qruchiSageFill)"
                activeDot={{
                  r: 6,
                  fill: "#FF9500",
                  stroke: isDark ? "#062D1C" : "#FFFFFF",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
