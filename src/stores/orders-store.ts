"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  CartItem,
  MenuCategory,
  MenuItem,
  MockOrder,
  OrderTimelineEvent,
  PaymentStatus,
  Restaurant,
} from "@/types";
import { createInitialMockOrders } from "@/data/mock-orders";
import { calculateTaxMinor } from "@/lib/currency";
import { buildDefaultCustomisations } from "@/lib/menu-utils";

interface OrdersStoreState {
  orders: MockOrder[];
  nextTokenNumber: number;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  confirmOrder: (orderId: string) => boolean;
  rejectOrder: (orderId: string, reason: string) => boolean;
  simulatePaymentStatus: (
    orderId: string,
    nextStatus: PaymentStatus
  ) => { ok: boolean; error?: string };
  simulateIncomingOrder: (params: {
    restaurant: Restaurant;
    itemsPool: MenuItem[];
    categories: MenuCategory[];
  }) => MockOrder | null;
  resetOrdersData: () => void;
}

const INITIAL_ORDERS = createInitialMockOrders();
const INITIAL_MAX_TOKEN = INITIAL_ORDERS.reduce(
  (max, o) => Math.max(max, o.tokenNumber),
  142
);

function formatLocalDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const useOrdersStore = create<OrdersStoreState>()(
  persist(
    (set, get) => ({
      orders: INITIAL_ORDERS,
      nextTokenNumber: INITIAL_MAX_TOKEN + 1,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      confirmOrder: (orderId) => {
        let updated = false;
        const nowIso = new Date().toISOString();
        set((state) => ({
          orders: state.orders.map((order) => {
            if (
              order.orderId !== orderId ||
              order.orderStatus !== "pending_confirmation"
            ) {
              return order;
            }
            updated = true;
            const nextEvent: OrderTimelineEvent = {
              id: `${orderId}-tl-${Date.now()}`,
              label: "Confirmed by kitchen admin",
              timestampIso: nowIso,
              tone: "success",
              detail: "Awaiting customer payment (demo)",
            };
            return {
              ...order,
              orderStatus: "confirmed",
              paymentStatus: "awaiting_payment",
              confirmedAtIso: nowIso,
              timeline: [...(order.timeline ?? []), nextEvent],
            };
          }),
        }));
        return updated;
      },

      rejectOrder: (orderId, reason) => {
        let updated = false;
        const nowIso = new Date().toISOString();
        const trimmedReason = reason.trim() || "Rejected by restaurant";
        set((state) => ({
          orders: state.orders.map((order) => {
            if (
              order.orderId !== orderId ||
              order.orderStatus !== "pending_confirmation"
            ) {
              return order;
            }
            updated = true;
            const nextEvent: OrderTimelineEvent = {
              id: `${orderId}-tl-${Date.now()}`,
              label: "Order rejected by admin",
              timestampIso: nowIso,
              tone: "error",
              detail: trimmedReason,
            };
            return {
              ...order,
              orderStatus: "rejected",
              paymentStatus: "not_initiated",
              rejectionReason: trimmedReason,
              rejectedAtIso: nowIso,
              timeline: [...(order.timeline ?? []), nextEvent],
            };
          }),
        }));
        return updated;
      },

      simulatePaymentStatus: (orderId, nextStatus) => {
        const target = get().orders.find((o) => o.orderId === orderId);
        if (!target) {
          return { ok: false, error: "Order not found." };
        }
        if (target.orderStatus !== "confirmed") {
          return {
            ok: false,
            error:
              "Only confirmed orders can enter or update the payment stage. Rejected, cancelled, or pending orders cannot be marked paid.",
          };
        }

        const nowIso = new Date().toISOString();
        const labelMap: Record<PaymentStatus, string> = {
          not_initiated: "Payment reset to not initiated (Demo)",
          awaiting_payment: "Awaiting customer QR payment (Demo)",
          payment_processing: "Simulated payment processing",
          payment_failed: "Simulated payment failed",
          payment_expired: "Simulated payment window expired",
          paid: "Simulated payment succeeded",
        };
        const toneMap: Record<
          PaymentStatus,
          OrderTimelineEvent["tone"]
        > = {
          not_initiated: "neutral",
          awaiting_payment: "info",
          payment_processing: "warning",
          payment_failed: "error",
          payment_expired: "warning",
          paid: "success",
        };

        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.orderId !== orderId) return order;
            const nextEvent: OrderTimelineEvent = {
              id: `${orderId}-tl-${Date.now()}`,
              label: labelMap[nextStatus],
              timestampIso: nowIso,
              tone: toneMap[nextStatus],
              detail: "Development demo simulation control",
            };
            return {
              ...order,
              paymentStatus: nextStatus,
              paidAtIso: nextStatus === "paid" ? nowIso : order.paidAtIso,
              paymentReference:
                nextStatus === "paid"
                  ? order.paymentReference ?? `DEMO-UPI-${order.tokenNumber}99`
                  : order.paymentReference,
              timeline: [...(order.timeline ?? []), nextEvent],
            };
          }),
        }));
        return { ok: true };
      },

      simulateIncomingOrder: ({ restaurant, itemsPool, categories }) => {
        const availableDishes = itemsPool.filter(
          (d) => d.restaurantId === restaurant.id && !d.isArchived && d.isAvailable
        );
        const sourcePool =
          availableDishes.length > 0
            ? availableDishes
            : itemsPool.filter(
                (d) => d.restaurantId === restaurant.id && !d.isArchived
              );

        if (sourcePool.length === 0) return null;

        const categoryMap = new Map(categories.map((c) => [c.id, c]));
        const dishCount = Math.min(sourcePool.length, Math.random() > 0.45 ? 2 : 3);
        const shuffled = [...sourcePool].sort(() => Math.random() - 0.5);
        const chosen = shuffled.slice(0, dishCount);

        const token = get().nextTokenNumber;
        const now = new Date();
        const nowIso = now.toISOString();
        const tokenDate = formatLocalDateYmd(now);
        const orderId = `ord-${token}-${Date.now().toString(36).slice(-4)}`;

        const isTakeaway = Math.random() < 0.25;
        const serviceMode = isTakeaway ? "takeaway" : "dine-in";
        const tableNumber = isTakeaway
          ? null
          : String(Math.floor(Math.random() * 14) + 1).padStart(2, "0");

        const sampleNotes = [
          "",
          "",
          "Less spicy please",
          "Serve beverages with starters",
          "No onions on the side",
        ];

        const cartItems: CartItem[] = chosen.map((dish, idx) => {
          const customisations = buildDefaultCustomisations(
            dish.customisationGroups
          );
          const customDelta = customisations.reduce(
            (sum, c) => sum + c.priceDeltaMinor,
            0
          );
          const quantity = idx === 0 && Math.random() > 0.5 ? 2 : 1;
          const note =
            idx === 0
              ? sampleNotes[Math.floor(Math.random() * sampleNotes.length)]
              : "";
          return {
            cartItemId: `${orderId}-item-${idx + 1}`,
            restaurantId: restaurant.id,
            dishId: dish.id,
            dishName: dish.name,
            dishImageUrl: dish.imageUrl,
            dishCategoryId: dish.categoryId,
            dishCategoryName: categoryMap.get(dish.categoryId)?.name ?? "Menu",
            basePriceMinor: dish.priceMinor,
            unitTotalMinor: dish.priceMinor + customDelta,
            quantity,
            selectedCustomisations: customisations,
            specialInstructions: note,
            dietaryType: dish.dietary.type,
          };
        });

        const subtotalMinor = cartItems.reduce(
          (sum, item) => sum + item.unitTotalMinor * item.quantity,
          0
        );
        const taxMinor = calculateTaxMinor(
          subtotalMinor,
          restaurant.taxRateBasisPoints
        );
        const totalMinor = subtotalMinor + taxMinor;

        const newOrder: MockOrder = {
          orderId,
          tokenNumber: token,
          tokenDate,
          orderReference: `QRU-${tokenDate.replace(/-/g, "").slice(2)}-${token}`,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          restaurantTagline: restaurant.tagline,
          tableNumber,
          serviceMode,
          items: cartItems,
          subtotalMinor,
          taxMinor,
          totalMinor,
          taxLabel: restaurant.taxLabel,
          placedAtIso: nowIso,
          orderStatus: "pending_confirmation",
          paymentStatus: "not_initiated",
          timeline: [
            {
              id: `${orderId}-tl-1`,
              label: "Simulated incoming order received",
              timestampIso: nowIso,
              tone: "info",
              detail:
                serviceMode === "dine-in"
                  ? `Table ${tableNumber}`
                  : "Takeaway pickup",
            },
          ],
          isDemoOnly: true,
        };

        set((state) => ({
          orders: [newOrder, ...state.orders],
          nextTokenNumber: state.nextTokenNumber + 1,
        }));

        return newOrder;
      },

      resetOrdersData: () => {
        const fresh = createInitialMockOrders(new Date());
        const maxTok = fresh.reduce((m, o) => Math.max(m, o.tokenNumber), 142);
        set({
          orders: fresh,
          nextTokenNumber: maxTok + 1,
        });
      },
    }),
    {
      name: "qruchi-admin-orders-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        orders: state.orders,
        nextTokenNumber: state.nextTokenNumber,
      }),
    }
  )
);
