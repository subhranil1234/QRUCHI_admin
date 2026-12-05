import type {
  DashboardDateRange,
  MenuCategory,
  MenuItem,
  MockOrder,
} from "@/types";

export interface RevenuePoint {
  key: string;
  label: string;
  revenueMajor: number;
  revenueMinor: number;
  paidOrders: number;
}

export interface BestsellingDishStat {
  dishId: string;
  dishName: string;
  imageUrl: string;
  categoryName: string;
  quantitySold: number;
  revenueMinor: number;
}

export interface CategoryPerformanceStat {
  categoryId: string;
  categoryName: string;
  revenueMinor: number;
  revenueMajor: number;
  quantitySold: number;
  sharePct: number;
}

export interface OrderPerformanceBreakdown {
  pendingConfirmation: number;
  confirmedTotal: number;
  awaitingPayment: number;
  paymentProcessing: number;
  paid: number;
  paymentFailedOrExpired: number;
  rejected: number;
  cancelled: number;
}

export interface DashboardAnalytics {
  paidRevenueMinor: number;
  totalOrders: number;
  averagePaidOrderValueMinor: number;
  pendingOrdersCount: number;
  successfulPaymentsCount: number;
  rejectedOrdersCount: number;
  revenueDeltaPct: number | null;
  ordersDeltaPct: number | null;
  aovDeltaPct: number | null;
  paidCountDeltaPct: number | null;
  revenueSeries: RevenuePoint[];
  orderPerformance: OrderPerformanceBreakdown;
  bestsellingDishes: BestsellingDishStat[];
  categoryPerformance: CategoryPerformanceStat[];
  filteredOrders: MockOrder[];
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function resolveDateBounds(
  range: DashboardDateRange,
  now: Date = new Date()
): { start: Date; end: Date; prevStart: Date; prevEnd: Date; isSingleDay: boolean } {
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  if (range.preset === "today") {
    const prevStart = new Date(todayStart);
    prevStart.setDate(prevStart.getDate() - 1);
    const prevEnd = endOfDay(prevStart);
    return { start: todayStart, end: todayEnd, prevStart, prevEnd, isSingleDay: true };
  }

  if (range.preset === "yesterday") {
    const start = new Date(todayStart);
    start.setDate(start.getDate() - 1);
    const end = endOfDay(start);
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - 1);
    const prevEnd = endOfDay(prevStart);
    return { start, end, prevStart, prevEnd, isSingleDay: true };
  }

  if (range.preset === "7d") {
    const start = new Date(todayStart);
    start.setDate(start.getDate() - 6);
    const prevEnd = new Date(start.getTime() - 1);
    const prevStart = startOfDay(new Date(prevEnd));
    prevStart.setDate(prevStart.getDate() - 6);
    return { start, end: todayEnd, prevStart, prevEnd, isSingleDay: false };
  }

  if (range.preset === "30d") {
    const start = new Date(todayStart);
    start.setDate(start.getDate() - 29);
    const prevEnd = new Date(start.getTime() - 1);
    const prevStart = startOfDay(new Date(prevEnd));
    prevStart.setDate(prevStart.getDate() - 29);
    return { start, end: todayEnd, prevStart, prevEnd, isSingleDay: false };
  }

  const parsedStart = range.customStart
    ? startOfDay(new Date(`${range.customStart}T00:00:00`))
    : todayStart;
  const parsedEnd = range.customEnd
    ? endOfDay(new Date(`${range.customEnd}T23:59:59`))
    : todayEnd;
  const start = parsedStart <= parsedEnd ? parsedStart : parsedEnd;
  const end = parsedEnd >= parsedStart ? parsedEnd : parsedStart;
  const spanMs = Math.max(end.getTime() - start.getTime(), 86400000);
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - spanMs);
  const isSingleDay = end.getTime() - start.getTime() <= 86400000 + 1000;
  return { start, end, prevStart, prevEnd, isSingleDay };
}

function computeDeltaPct(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function isPaidOrder(order: MockOrder): boolean {
  return order.orderStatus === "confirmed" && order.paymentStatus === "paid";
}

export function selectDashboardAnalytics(
  allOrders: MockOrder[],
  categories: MenuCategory[],
  items: MenuItem[],
  restaurantId: string,
  range: DashboardDateRange
): DashboardAnalytics {
  const { start, end, prevStart, prevEnd, isSingleDay } =
    resolveDateBounds(range);

  const restaurantOrders = allOrders.filter(
    (o) => o.restaurantId === restaurantId
  );

  const filteredOrders = restaurantOrders.filter((o) => {
    const t = new Date(o.placedAtIso).getTime();
    return t >= start.getTime() && t <= end.getTime();
  });

  const previousOrders = restaurantOrders.filter((o) => {
    const t = new Date(o.placedAtIso).getTime();
    return t >= prevStart.getTime() && t <= prevEnd.getTime();
  });

  const paidOrders = filteredOrders.filter(isPaidOrder);
  const prevPaidOrders = previousOrders.filter(isPaidOrder);

  const paidRevenueMinor = paidOrders.reduce((s, o) => s + o.totalMinor, 0);
  const prevPaidRevenueMinor = prevPaidOrders.reduce(
    (s, o) => s + o.totalMinor,
    0
  );

  const successfulPaymentsCount = paidOrders.length;
  const prevPaidCount = prevPaidOrders.length;

  const averagePaidOrderValueMinor =
    successfulPaymentsCount > 0
      ? Math.round(paidRevenueMinor / successfulPaymentsCount)
      : 0;
  const prevAovMinor =
    prevPaidCount > 0 ? Math.round(prevPaidRevenueMinor / prevPaidCount) : 0;

  const pendingOrdersCount = filteredOrders.filter(
    (o) => o.orderStatus === "pending_confirmation"
  ).length;

  const rejectedOrdersCount = filteredOrders.filter(
    (o) => o.orderStatus === "rejected"
  ).length;

  const orderPerformance: OrderPerformanceBreakdown = {
    pendingConfirmation: pendingOrdersCount,
    confirmedTotal: filteredOrders.filter((o) => o.orderStatus === "confirmed")
      .length,
    awaitingPayment: filteredOrders.filter(
      (o) =>
        o.orderStatus === "confirmed" &&
        o.paymentStatus === "awaiting_payment"
    ).length,
    paymentProcessing: filteredOrders.filter(
      (o) =>
        o.orderStatus === "confirmed" &&
        o.paymentStatus === "payment_processing"
    ).length,
    paid: successfulPaymentsCount,
    paymentFailedOrExpired: filteredOrders.filter(
      (o) =>
        o.orderStatus === "confirmed" &&
        (o.paymentStatus === "payment_failed" ||
          o.paymentStatus === "payment_expired")
    ).length,
    rejected: rejectedOrdersCount,
    cancelled: filteredOrders.filter((o) => o.orderStatus === "cancelled")
      .length,
  };

  // Revenue chart series
  const revenueSeries: RevenuePoint[] = [];
  if (isSingleDay) {
    // 2-hour buckets across the day (8 AM to 11 PM, plus earlier if any)
    const buckets = new Map<number, { revenueMinor: number; paidOrders: number }>();
    for (let h = 8; h <= 22; h += 2) {
      buckets.set(h, { revenueMinor: 0, paidOrders: 0 });
    }
    for (const order of paidOrders) {
      const hour = new Date(order.placedAtIso).getHours();
      const bucketHour = Math.max(8, Math.min(22, Math.floor(hour / 2) * 2));
      const entry = buckets.get(bucketHour) ?? { revenueMinor: 0, paidOrders: 0 };
      entry.revenueMinor += order.totalMinor;
      entry.paidOrders += 1;
      buckets.set(bucketHour, entry);
    }
    for (const [hour, data] of Array.from(buckets.entries()).sort(
      (a, b) => a[0] - b[0]
    )) {
      const suffix = hour >= 12 ? "PM" : "AM";
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      revenueSeries.push({
        key: `h-${hour}`,
        label: `${displayHour} ${suffix}`,
        revenueMajor: Math.round(data.revenueMinor / 100),
        revenueMinor: data.revenueMinor,
        paidOrders: data.paidOrders,
      });
    }
  } else {
    const dayBuckets = new Map<
      string,
      { label: string; revenueMinor: number; paidOrders: number }
    >();
    const cursor = new Date(start);
    cursor.setHours(0, 0, 0, 0);
    const limitDate = new Date(end);
    limitDate.setHours(0, 0, 0, 0);

    let guard = 0;
    while (cursor <= limitDate && guard < 90) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      const label = cursor.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      dayBuckets.set(key, { label, revenueMinor: 0, paidOrders: 0 });
      cursor.setDate(cursor.getDate() + 1);
      guard += 1;
    }

    for (const order of paidOrders) {
      const d = new Date(order.placedAtIso);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const bucket = dayBuckets.get(key);
      if (bucket) {
        bucket.revenueMinor += order.totalMinor;
        bucket.paidOrders += 1;
      }
    }

    for (const [key, val] of dayBuckets.entries()) {
      revenueSeries.push({
        key,
        label: val.label,
        revenueMajor: Math.round(val.revenueMinor / 100),
        revenueMinor: val.revenueMinor,
        paidOrders: val.paidOrders,
      });
    }
  }

  // Bestselling dishes & Category performance from PAID orders only
  const dishMap = new Map(items.map((d) => [d.id, d]));
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const dishAgg = new Map<string, BestsellingDishStat>();
  const catAgg = new Map<
    string,
    { categoryId: string; categoryName: string; revenueMinor: number; quantitySold: number }
  >();

  for (const order of paidOrders) {
    for (const line of order.items) {
      const dish = dishMap.get(line.dishId);
      const catId = line.dishCategoryId ?? dish?.categoryId ?? "cat-other";
      const catName =
        line.dishCategoryName ?? catMap.get(catId)?.name ?? "Other";
      const lineRevenue = line.unitTotalMinor * line.quantity;

      const existingDish = dishAgg.get(line.dishId);
      if (existingDish) {
        existingDish.quantitySold += line.quantity;
        existingDish.revenueMinor += lineRevenue;
      } else {
        dishAgg.set(line.dishId, {
          dishId: line.dishId,
          dishName: line.dishName,
          imageUrl: dish?.imageUrl ?? line.dishImageUrl,
          categoryName: catName,
          quantitySold: line.quantity,
          revenueMinor: lineRevenue,
        });
      }

      const existingCat = catAgg.get(catId);
      if (existingCat) {
        existingCat.revenueMinor += lineRevenue;
        existingCat.quantitySold += line.quantity;
      } else {
        catAgg.set(catId, {
          categoryId: catId,
          categoryName: catName,
          revenueMinor: lineRevenue,
          quantitySold: line.quantity,
        });
      }
    }
  }

  const bestsellingDishes = Array.from(dishAgg.values())
    .sort((a, b) =>
      b.quantitySold !== a.quantitySold
        ? b.quantitySold - a.quantitySold
        : b.revenueMinor - a.revenueMinor
    )
    .slice(0, 6);

  const totalItemRevenueMinor = Array.from(catAgg.values()).reduce(
    (sum, c) => sum + c.revenueMinor,
    0
  );

  const categoryPerformance: CategoryPerformanceStat[] = Array.from(
    catAgg.values()
  )
    .sort((a, b) => b.revenueMinor - a.revenueMinor)
    .map((c) => ({
      categoryId: c.categoryId,
      categoryName: c.categoryName,
      revenueMinor: c.revenueMinor,
      revenueMajor: Math.round(c.revenueMinor / 100),
      quantitySold: c.quantitySold,
      sharePct:
        totalItemRevenueMinor > 0
          ? Math.round((c.revenueMinor / totalItemRevenueMinor) * 100)
          : 0,
    }));

  return {
    paidRevenueMinor,
    totalOrders: filteredOrders.length,
    averagePaidOrderValueMinor,
    pendingOrdersCount,
    successfulPaymentsCount,
    rejectedOrdersCount,
    revenueDeltaPct: computeDeltaPct(paidRevenueMinor, prevPaidRevenueMinor),
    ordersDeltaPct: computeDeltaPct(filteredOrders.length, previousOrders.length),
    aovDeltaPct: computeDeltaPct(averagePaidOrderValueMinor, prevAovMinor),
    paidCountDeltaPct: computeDeltaPct(successfulPaymentsCount, prevPaidCount),
    revenueSeries,
    orderPerformance,
    bestsellingDishes,
    categoryPerformance,
    filteredOrders,
  };
}
