"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  ClipboardList,
  PlusCircle,
  QrCode,
  ReceiptText,
  SlidersHorizontal,
} from "lucide-react";
import type { DashboardDateRange, DateRangePreset } from "@/types";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useOrdersStore } from "@/stores/orders-store";
import { useMenuStore } from "@/stores/menu-store";
import { selectDashboardAnalytics } from "@/selectors/dashboard-selectors";
import { formatMinorPrice } from "@/lib/currency";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { BlobButton, BlobLink } from "@/components/ui/BlobButton";
import { DashboardKpiGrid } from "@/components/dashboard/DashboardKpiGrid";
import { RevenueChartCard } from "@/components/dashboard/RevenueChartCard";
import { CategoryPerformanceCard } from "@/components/dashboard/CategoryPerformanceCard";
import { OrderPerformanceCard } from "@/components/dashboard/OrderPerformanceCard";
import { BestsellingDishesCard } from "@/components/dashboard/BestsellingDishesCard";
import { RecentTransactionsCard } from "@/components/dashboard/RecentTransactionsCard";
import { cn } from "@/lib/cn";

const PRESET_OPTIONS: { value: DateRangePreset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "custom", label: "Custom range" },
];

function getTodayYmd(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getDaysAgoYmd(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function DashboardView() {
  const restaurants = useRestaurantStore((s) => s.restaurants);
  const activeRestaurantId = useRestaurantStore((s) => s.activeRestaurantId);
  const ownerProfile = useRestaurantStore((s) => s.ownerProfile);
  const orders = useOrdersStore((s) => s.orders);
  const categories = useMenuStore((s) => s.categories);
  const items = useMenuStore((s) => s.items);

  const activeRestaurant =
    restaurants.find((r) => r.id === activeRestaurantId) ?? restaurants[0];

  const [dateRange, setDateRange] = useState<DashboardDateRange>({
    preset: "30d",
    customStart: getDaysAgoYmd(6),
    customEnd: getTodayYmd(),
  });

  const analytics = useMemo(
    () =>
      selectDashboardAnalytics(
        orders,
        categories,
        items,
        activeRestaurant.id,
        dateRange
      ),
    [orders, categories, items, activeRestaurant.id, dateRange]
  );

  const rangeLabel =
    PRESET_OPTIONS.find((p) => p.value === dateRange.preset)?.label ??
    "Selected Period";

  const scrollToTransactions = () => {
    document
      .getElementById("recent-transactions")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      {/* A1. DASHBOARD HEADER & DATE FILTER */}
      <FadeUp>
        <section className="rounded-[26px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 sm:p-6 shadow-[var(--qruchi-shadow)]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--qruchi-surface-secondary)] px-3 py-0.5 text-[11px] font-bold text-[var(--qruchi-price)]">
                  {activeRestaurant.name}
                </span>
                {activeRestaurant.bengaliSubtitle && (
                  <span className="font-bengali text-xs font-medium text-[var(--qruchi-text-secondary)]">
                    {activeRestaurant.bengaliSubtitle}
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--qruchi-text-primary)]">
                Welcome back, {ownerProfile.name.split(" ")[0]}
              </h2>
              <p className="text-sm text-[var(--qruchi-text-secondary)]">
                {analytics.successfulPaymentsCount} paid{" "}
                {analytics.successfulPaymentsCount === 1 ? "order" : "orders"}{" "}
                totalling{" "}
                <strong className="text-[var(--qruchi-price)]">
                  {formatMinorPrice(
                    analytics.paidRevenueMinor,
                    activeRestaurant.currency
                  )}
                </strong>{" "}
                in {rangeLabel.toLowerCase()}
                {analytics.pendingOrdersCount > 0
                  ? ` • ${analytics.pendingOrdersCount} awaiting confirmation.`
                  : " • All incoming orders addressed."}
              </p>
            </div>

            {/* Date Filter Pills */}
            <div className="flex flex-col items-start gap-2.5 lg:items-end">
              <div
                role="group"
                aria-label="Dashboard date range filter"
                className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-1.5"
              >
                {PRESET_OPTIONS.map((opt) => {
                  const isActive = dateRange.preset === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setDateRange((prev) => ({ ...prev, preset: opt.value }))
                      }
                      aria-pressed={isActive}
                      className={cn(
                        "rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                        isActive
                          ? "bg-[#0B4D2E] text-[#FAF6EF] dark:bg-[#157347]"
                          : "text-[var(--qruchi-text-secondary)] hover:text-[var(--qruchi-text-primary)]"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {dateRange.preset === "custom" && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Calendar
                    className="h-4 w-4 text-[var(--qruchi-price)]"
                    aria-hidden="true"
                  />
                  <input
                    type="date"
                    aria-label="Custom start date"
                    value={dateRange.customStart}
                    onChange={(e) =>
                      setDateRange((prev) => ({
                        ...prev,
                        customStart: e.target.value,
                      }))
                    }
                    className="h-9 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-2.5 text-xs font-semibold text-[var(--qruchi-text-primary)]"
                  />
                  <span className="text-[var(--qruchi-text-secondary)]">to</span>
                  <input
                    type="date"
                    aria-label="Custom end date"
                    value={dateRange.customEnd}
                    onChange={(e) =>
                      setDateRange((prev) => ({
                        ...prev,
                        customEnd: e.target.value,
                      }))
                    }
                    className="h-9 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-2.5 text-xs font-semibold text-[var(--qruchi-text-primary)]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* A8. QUICK ACTIONS */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[var(--qruchi-border)] pt-4">
            <BlobLink
              href="/orders?status=pending_confirmation"
              variant="primary"
              className="h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold"
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              <span>
                View Pending Orders ({analytics.pendingOrdersCount})
              </span>
            </BlobLink>

            <BlobLink
              href="/menu/new"
              variant="secondary"
              className="h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Add New Dish</span>
            </BlobLink>

            <BlobLink
              href="/menu"
              variant="secondary"
              className="h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Manage Menu Availability</span>
            </BlobLink>

            <BlobLink
              href="/payment-qr"
              variant="secondary"
              className="h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              <span>Payment QR Setup</span>
            </BlobLink>

            <BlobButton
              variant="card"
              onClick={scrollToTransactions}
              className="h-10 rounded-xl px-4 text-xs sm:text-sm font-semibold"
            >
              <ReceiptText className="h-4 w-4" aria-hidden="true" />
              <span>View Recent Transactions</span>
            </BlobButton>
          </div>
        </section>
      </FadeUp>

      {/* A2. KPI CARDS */}
      <DashboardKpiGrid
        analytics={analytics}
        currency={activeRestaurant.currency}
      />

      {/* A3 & A6. REVENUE CHART + CATEGORY PERFORMANCE */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <RevenueChartCard
            series={analytics.revenueSeries}
            currency={activeRestaurant.currency}
            rangeLabel={rangeLabel}
          />
        </div>
        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <CategoryPerformanceCard
            categories={analytics.categoryPerformance}
            currency={activeRestaurant.currency}
          />
        </div>
      </div>

      {/* A4 & A5. ORDER PERFORMANCE + BESTSELLING DISHES */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <OrderPerformanceCard
            breakdown={analytics.orderPerformance}
            totalOrders={analytics.totalOrders}
          />
        </div>
        <div className="min-w-0 lg:col-span-7">
          <BestsellingDishesCard
            dishes={analytics.bestsellingDishes}
            currency={activeRestaurant.currency}
          />
        </div>
      </div>

      {/* A7. RECENT TRANSACTIONS */}
      <RecentTransactionsCard
        orders={analytics.filteredOrders}
        currency={activeRestaurant.currency}
      />
    </div>
  );
}
