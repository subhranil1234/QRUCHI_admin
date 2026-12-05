import type {
  CartItem,
  MockOrder,
  OrderStatus,
  OrderTimelineEvent,
  PaymentStatus,
} from "@/types";
import { MOCK_CATEGORIES } from "@/data/mock-categories";
import { MOCK_MENU_ITEMS } from "@/data/mock-menu";
import { MOCK_RESTAURANTS } from "@/data/mock-restaurants";
import { calculateTaxMinor } from "@/lib/currency";
import { buildDefaultCustomisations } from "@/lib/menu-utils";

const DISH_MAP = new Map(MOCK_MENU_ITEMS.map((d) => [d.id, d]));
const CATEGORY_MAP = new Map(MOCK_CATEGORIES.map((c) => [c.id, c]));
const RESTAURANT_MAP = new Map(MOCK_RESTAURANTS.map((r) => [r.id, r]));

interface OrderLineSpec {
  dishId: string;
  quantity: number;
  withDefaults?: boolean;
  specialInstructions?: string;
}

interface OrderSeedSpec {
  orderId: string;
  tokenNumber: number;
  daysAgo: number;
  hoursAgo?: number;
  minutesAgo?: number;
  restaurantId: string;
  tableNumber: string | null;
  serviceMode: "dine-in" | "takeaway";
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  lines: OrderLineSpec[];
}

function buildCartItems(
  restaurantId: string,
  orderId: string,
  lines: OrderLineSpec[]
): CartItem[] {
  return lines.map((line, index) => {
    const dish = DISH_MAP.get(line.dishId);
    if (!dish) {
      throw new Error(`Missing mock dish ${line.dishId}`);
    }
    const category = CATEGORY_MAP.get(dish.categoryId);
    const customisations = line.withDefaults
      ? buildDefaultCustomisations(dish.customisationGroups)
      : [];
    const customDelta = customisations.reduce(
      (sum, c) => sum + c.priceDeltaMinor,
      0
    );
    const unitTotalMinor = dish.priceMinor + customDelta;

    return {
      cartItemId: `${orderId}-item-${index + 1}`,
      restaurantId,
      dishId: dish.id,
      dishName: dish.name,
      dishImageUrl: dish.imageUrl,
      dishCategoryId: dish.categoryId,
      dishCategoryName: category?.name ?? "Menu",
      basePriceMinor: dish.priceMinor,
      unitTotalMinor,
      quantity: line.quantity,
      selectedCustomisations: customisations,
      specialInstructions: line.specialInstructions ?? "",
      dietaryType: dish.dietary.type,
    };
  });
}

function formatLocalDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildTimeline(
  placedIso: string,
  spec: OrderSeedSpec,
  confirmedIso?: string,
  rejectedIso?: string,
  cancelledIso?: string,
  paidIso?: string
): OrderTimelineEvent[] {
  const events: OrderTimelineEvent[] = [
    {
      id: `${spec.orderId}-tl-1`,
      label: "Order placed via QR menu",
      timestampIso: placedIso,
      tone: "info",
      detail:
        spec.serviceMode === "dine-in"
          ? `Table ${spec.tableNumber ?? "01"}`
          : "Takeaway counter",
    },
  ];

  if (spec.orderStatus === "confirmed" && confirmedIso) {
    events.push({
      id: `${spec.orderId}-tl-2`,
      label: "Confirmed by kitchen admin",
      timestampIso: confirmedIso,
      tone: "success",
      detail: "Payment prompt unlocked (demo)",
    });
  }

  if (spec.orderStatus === "rejected" && rejectedIso) {
    events.push({
      id: `${spec.orderId}-tl-2`,
      label: "Order rejected",
      timestampIso: rejectedIso,
      tone: "error",
      detail: spec.rejectionReason ?? "Rejected by restaurant",
    });
  }

  if (spec.orderStatus === "cancelled" && cancelledIso) {
    events.push({
      id: `${spec.orderId}-tl-2`,
      label: "Order cancelled",
      timestampIso: cancelledIso,
      tone: "warning",
      detail: spec.cancellationReason ?? "Cancelled",
    });
  }

  if (spec.paymentStatus === "paid" && paidIso) {
    events.push({
      id: `${spec.orderId}-tl-3`,
      label: "Payment completed (Demo)",
      timestampIso: paidIso,
      tone: "success",
    });
  } else if (spec.paymentStatus === "payment_failed" && confirmedIso) {
    events.push({
      id: `${spec.orderId}-tl-3`,
      label: "Payment attempt failed (Demo)",
      timestampIso: new Date(
        new Date(confirmedIso).getTime() + 3 * 60000
      ).toISOString(),
      tone: "error",
    });
  } else if (spec.paymentStatus === "payment_expired" && confirmedIso) {
    events.push({
      id: `${spec.orderId}-tl-3`,
      label: "Payment window expired (Demo)",
      timestampIso: new Date(
        new Date(confirmedIso).getTime() + 15 * 60000
      ).toISOString(),
      tone: "warning",
    });
  } else if (spec.paymentStatus === "payment_processing" && confirmedIso) {
    events.push({
      id: `${spec.orderId}-tl-3`,
      label: "Customer payment processing (Demo)",
      timestampIso: new Date(
        new Date(confirmedIso).getTime() + 90000
      ).toISOString(),
      tone: "warning",
    });
  }

  return events;
}

const ORDER_SEEDS: OrderSeedSpec[] = [
  // --- LIVE PENDING CONFIRMATION (TODAY) ---
  {
    orderId: "ord-1042",
    tokenNumber: 142,
    daysAgo: 0,
    minutesAgo: 3,
    restaurantId: "rest-abc-cafe",
    tableNumber: "04",
    serviceMode: "dine-in",
    orderStatus: "pending_confirmation",
    paymentStatus: "not_initiated",
    lines: [
      { dishId: "dish-bangla-chicken-steak", quantity: 1, withDefaults: true, specialInstructions: "Extra kasundi on the side please" },
      { dishId: "dish-gondhoraj-iced-tea", quantity: 2, withDefaults: true },
    ],
  },
  {
    orderId: "ord-1041",
    tokenNumber: 141,
    daysAgo: 0,
    minutesAgo: 7,
    restaurantId: "rest-abc-cafe",
    tableNumber: null,
    serviceMode: "takeaway",
    orderStatus: "pending_confirmation",
    paymentStatus: "not_initiated",
    lines: [
      { dishId: "dish-butter-croissant", quantity: 2 },
      { dishId: "dish-cold-coffee", quantity: 1, withDefaults: true, specialInstructions: "Less ice" },
    ],
  },
  {
    orderId: "ord-1040",
    tokenNumber: 140,
    daysAgo: 0,
    minutesAgo: 11,
    restaurantId: "rest-abc-cafe",
    tableNumber: "09",
    serviceMode: "dine-in",
    orderStatus: "pending_confirmation",
    paymentStatus: "not_initiated",
    lines: [
      { dishId: "dish-kosha-mangsho-bowl", quantity: 2, withDefaults: true },
      { dishId: "dish-paneer-veg-chop", quantity: 1, withDefaults: true },
      { dishId: "dish-mishti-doi-cheesecake", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1039",
    tokenNumber: 139,
    daysAgo: 0,
    minutesAgo: 16,
    restaurantId: "rest-abc-cafe",
    tableNumber: "02",
    serviceMode: "dine-in",
    orderStatus: "pending_confirmation",
    paymentStatus: "not_initiated",
    lines: [
      { dishId: "dish-adda-sandwich-combo", quantity: 1, withDefaults: true },
      { dishId: "dish-spiced-masala-chai", quantity: 2, withDefaults: true },
    ],
  },

  // --- LIVE CONFIRMED / PAYMENT STAGES (TODAY) ---
  {
    orderId: "ord-1038",
    tokenNumber: 138,
    daysAgo: 0,
    minutesAgo: 19,
    restaurantId: "rest-abc-cafe",
    tableNumber: "07",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "payment_processing",
    lines: [
      { dishId: "dish-herb-butter-fish", quantity: 1, withDefaults: true },
      { dishId: "dish-aam-porar-shorbot", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1037",
    tokenNumber: 137,
    daysAgo: 0,
    minutesAgo: 26,
    restaurantId: "rest-abc-cafe",
    tableNumber: "11",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "awaiting_payment",
    lines: [
      { dishId: "dish-creamy-alfredo-pasta", quantity: 1, withDefaults: true },
      { dishId: "dish-crispy-chicken", quantity: 1, withDefaults: true },
      { dishId: "dish-nolen-gur-latte", quantity: 1, withDefaults: true },
    ],
  },
  {
    orderId: "ord-1036",
    tokenNumber: 136,
    daysAgo: 0,
    minutesAgo: 38,
    restaurantId: "rest-abc-cafe",
    tableNumber: null,
    serviceMode: "takeaway",
    orderStatus: "confirmed",
    paymentStatus: "awaiting_payment",
    lines: [
      { dishId: "dish-chocolate-cake", quantity: 2 },
      { dishId: "dish-cardamom-cinnamon-roll", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1035",
    tokenNumber: 135,
    daysAgo: 0,
    minutesAgo: 54,
    restaurantId: "rest-abc-cafe",
    tableNumber: "05",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "payment_failed",
    lines: [
      { dishId: "dish-chilli-garlic-prawns", quantity: 1, withDefaults: true },
      { dishId: "dish-darjeeling-first-flush", quantity: 1 },
    ],
  },

  // --- TODAY PAID ORDERS ---
  {
    orderId: "ord-1034",
    tokenNumber: 134,
    daysAgo: 0,
    hoursAgo: 1,
    minutesAgo: 20,
    restaurantId: "rest-abc-cafe",
    tableNumber: "03",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bangla-chicken-steak", quantity: 2, withDefaults: true },
      { dishId: "dish-cold-coffee", quantity: 2, withDefaults: true },
      { dishId: "dish-mishti-doi-cheesecake", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1033",
    tokenNumber: 133,
    daysAgo: 0,
    hoursAgo: 2,
    minutesAgo: 5,
    restaurantId: "rest-abc-cafe",
    tableNumber: "08",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-basanti-pulao-paneer", quantity: 1, withDefaults: true },
      { dishId: "dish-mochar-croquettes", quantity: 1 },
      { dishId: "dish-gondhoraj-iced-tea", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1032",
    tokenNumber: 132,
    daysAgo: 0,
    hoursAgo: 2,
    minutesAgo: 45,
    restaurantId: "rest-abc-cafe",
    tableNumber: null,
    serviceMode: "takeaway",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-morning-bakery-pairing", quantity: 2, withDefaults: true },
      { dishId: "dish-herb-focaccia-sandwich", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1031",
    tokenNumber: 131,
    daysAgo: 0,
    hoursAgo: 3,
    minutesAgo: 15,
    restaurantId: "rest-abc-cafe",
    tableNumber: "01",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bangla-feast-for-two", quantity: 1, withDefaults: true },
      { dishId: "dish-nolen-gur-tiramisu", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1030",
    tokenNumber: 130,
    daysAgo: 0,
    hoursAgo: 4,
    minutesAgo: 0,
    restaurantId: "rest-abc-cafe",
    tableNumber: "06",
    serviceMode: "dine-in",
    orderStatus: "rejected",
    paymentStatus: "not_initiated",
    rejectionReason: "Dish unavailable — Boneless Ilish Bhapa Plate sold out for lunch",
    lines: [
      { dishId: "dish-smoked-hilsa-plate", quantity: 1 },
      { dishId: "dish-darjeeling-first-flush", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1029",
    tokenNumber: 129,
    daysAgo: 0,
    hoursAgo: 4,
    minutesAgo: 35,
    restaurantId: "rest-abc-cafe",
    tableNumber: "10",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bhuna-chicken-pasta", quantity: 1, withDefaults: true },
      { dishId: "dish-crispy-chicken", quantity: 1, withDefaults: true },
      { dishId: "dish-cold-coffee", quantity: 1 },
    ],
  },

  // --- YESTERDAY ORDERS ---
  {
    orderId: "ord-1028",
    tokenNumber: 128,
    daysAgo: 1,
    hoursAgo: 2,
    restaurantId: "rest-abc-cafe",
    tableNumber: "04",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-kosha-mangsho-bowl", quantity: 2, withDefaults: true },
      { dishId: "dish-aam-porar-shorbot", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1027",
    tokenNumber: 127,
    daysAgo: 1,
    hoursAgo: 3,
    restaurantId: "rest-abc-cafe",
    tableNumber: "12",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-gondhoraj-chicken-skewers", quantity: 2 },
      { dishId: "dish-kasundi-mushroom-risotto", quantity: 1 },
      { dishId: "dish-chocolate-cake", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1026",
    tokenNumber: 126,
    daysAgo: 1,
    hoursAgo: 5,
    restaurantId: "rest-abc-cafe",
    tableNumber: null,
    serviceMode: "takeaway",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-butter-croissant", quantity: 3 },
      { dishId: "dish-nolen-gur-latte", quantity: 2, withDefaults: true },
    ],
  },
  {
    orderId: "ord-1025",
    tokenNumber: 125,
    daysAgo: 1,
    hoursAgo: 6,
    restaurantId: "rest-abc-cafe",
    tableNumber: "02",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "payment_expired",
    lines: [
      { dishId: "dish-truffle-potato-wedges", quantity: 1 },
      { dishId: "dish-spiced-masala-chai", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1024",
    tokenNumber: 124,
    daysAgo: 1,
    hoursAgo: 7,
    restaurantId: "rest-abc-cafe",
    tableNumber: "07",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bangla-chicken-steak", quantity: 1, withDefaults: true },
      { dishId: "dish-creamy-alfredo-pasta", quantity: 1, withDefaults: true },
      { dishId: "dish-warm-brownie-fudge", quantity: 2 },
    ],
  },

  // --- LAST 7 DAYS ORDERS ---
  {
    orderId: "ord-1023",
    tokenNumber: 123,
    daysAgo: 2,
    hoursAgo: 3,
    restaurantId: "rest-abc-cafe",
    tableNumber: "05",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-herb-butter-fish", quantity: 2, withDefaults: true },
      { dishId: "dish-gondhoraj-iced-tea", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1022",
    tokenNumber: 122,
    daysAgo: 2,
    hoursAgo: 5,
    restaurantId: "rest-abc-cafe",
    tableNumber: "03",
    serviceMode: "dine-in",
    orderStatus: "cancelled",
    paymentStatus: "not_initiated",
    cancellationReason: "Table changed plans before kitchen confirmation",
    lines: [
      { dishId: "dish-paneer-veg-chop", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1021",
    tokenNumber: 121,
    daysAgo: 3,
    hoursAgo: 2,
    restaurantId: "rest-abc-cafe",
    tableNumber: "09",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bangla-feast-for-two", quantity: 1, withDefaults: true },
      { dishId: "dish-mishti-doi-cheesecake", quantity: 2 },
      { dishId: "dish-cold-coffee", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1020",
    tokenNumber: 120,
    daysAgo: 3,
    hoursAgo: 6,
    restaurantId: "rest-abc-cafe",
    tableNumber: "01",
    serviceMode: "dine-in",
    orderStatus: "rejected",
    paymentStatus: "not_initiated",
    rejectionReason: "Kitchen temporarily unavailable during equipment maintenance",
    lines: [
      { dishId: "dish-chilli-garlic-prawns", quantity: 1 },
      { dishId: "dish-crispy-chicken", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1019",
    tokenNumber: 119,
    daysAgo: 4,
    hoursAgo: 4,
    restaurantId: "rest-abc-cafe",
    tableNumber: null,
    serviceMode: "takeaway",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-adda-sandwich-combo", quantity: 2, withDefaults: true },
      { dishId: "dish-chocolate-cake", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1018",
    tokenNumber: 118,
    daysAgo: 4,
    hoursAgo: 7,
    restaurantId: "rest-abc-cafe",
    tableNumber: "06",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-kosha-mangsho-bowl", quantity: 1, withDefaults: true },
      { dishId: "dish-bangla-chicken-steak", quantity: 1, withDefaults: true },
      { dishId: "dish-aam-porar-shorbot", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1017",
    tokenNumber: 117,
    daysAgo: 5,
    hoursAgo: 3,
    restaurantId: "rest-abc-cafe",
    tableNumber: "08",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-basanti-pulao-paneer", quantity: 2, withDefaults: true },
      { dishId: "dish-paneer-veg-chop", quantity: 2 },
      { dishId: "dish-nolen-gur-tiramisu", quantity: 1 },
    ],
  },
  {
    orderId: "ord-1016",
    tokenNumber: 116,
    daysAgo: 6,
    hoursAgo: 2,
    restaurantId: "rest-abc-cafe",
    tableNumber: "14",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-creamy-alfredo-pasta", quantity: 2, withDefaults: true },
      { dishId: "dish-crispy-chicken", quantity: 2 },
      { dishId: "dish-cold-coffee", quantity: 3 },
    ],
  },

  // --- DAYS 8–29 HISTORICAL ORDERS (30-DAY WINDOW) ---
  {
    orderId: "ord-1015",
    tokenNumber: 115,
    daysAgo: 8,
    hoursAgo: 4,
    restaurantId: "rest-abc-cafe",
    tableNumber: "03",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bangla-chicken-steak", quantity: 2, withDefaults: true },
      { dishId: "dish-truffle-potato-wedges", quantity: 1 },
      { dishId: "dish-gondhoraj-iced-tea", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1014",
    tokenNumber: 114,
    daysAgo: 10,
    hoursAgo: 3,
    restaurantId: "rest-abc-cafe",
    tableNumber: null,
    serviceMode: "takeaway",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-morning-bakery-pairing", quantity: 2, withDefaults: true },
      { dishId: "dish-cardamom-cinnamon-roll", quantity: 3 },
    ],
  },
  {
    orderId: "ord-1013",
    tokenNumber: 113,
    daysAgo: 12,
    hoursAgo: 5,
    restaurantId: "rest-abc-cafe",
    tableNumber: "10",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bhuna-chicken-pasta", quantity: 2, withDefaults: true },
      { dishId: "dish-gondhoraj-chicken-skewers", quantity: 1 },
      { dishId: "dish-warm-brownie-fudge", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1012",
    tokenNumber: 112,
    daysAgo: 14,
    hoursAgo: 2,
    restaurantId: "rest-abc-cafe",
    tableNumber: "02",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "payment_failed",
    lines: [
      { dishId: "dish-herb-focaccia-sandwich", quantity: 2 },
      { dishId: "dish-darjeeling-first-flush", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1011",
    tokenNumber: 111,
    daysAgo: 16,
    hoursAgo: 4,
    restaurantId: "rest-abc-cafe",
    tableNumber: "05",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-kosha-mangsho-bowl", quantity: 2, withDefaults: true },
      { dishId: "dish-chilli-garlic-prawns", quantity: 1 },
      { dishId: "dish-mishti-doi-cheesecake", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1010",
    tokenNumber: 110,
    daysAgo: 19,
    hoursAgo: 6,
    restaurantId: "rest-abc-cafe",
    tableNumber: "11",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bangla-feast-for-two", quantity: 2, withDefaults: true },
      { dishId: "dish-nolen-gur-latte", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1009",
    tokenNumber: 109,
    daysAgo: 22,
    hoursAgo: 3,
    restaurantId: "rest-abc-cafe",
    tableNumber: null,
    serviceMode: "takeaway",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-butter-croissant", quantity: 4 },
      { dishId: "dish-chocolate-cake", quantity: 2 },
      { dishId: "dish-cold-coffee", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1008",
    tokenNumber: 108,
    daysAgo: 25,
    hoursAgo: 4,
    restaurantId: "rest-abc-cafe",
    tableNumber: "07",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-herb-butter-fish", quantity: 2, withDefaults: true },
      { dishId: "dish-kasundi-mushroom-risotto", quantity: 1 },
      { dishId: "dish-spiced-masala-chai", quantity: 2 },
    ],
  },
  {
    orderId: "ord-1007",
    tokenNumber: 107,
    daysAgo: 28,
    hoursAgo: 5,
    restaurantId: "rest-abc-cafe",
    tableNumber: "04",
    serviceMode: "dine-in",
    orderStatus: "confirmed",
    paymentStatus: "paid",
    lines: [
      { dishId: "dish-bangla-chicken-steak", quantity: 1, withDefaults: true },
      { dishId: "dish-crispy-chicken", quantity: 1 },
      { dishId: "dish-nolen-gur-tiramisu", quantity: 1 },
    ],
  },
];

export function createInitialMockOrders(anchorNow: Date = new Date()): MockOrder[] {
  return ORDER_SEEDS.map((seed) => {
    const restaurant = RESTAURANT_MAP.get(seed.restaurantId) ?? MOCK_RESTAURANTS[0];
    const placedDate = new Date(anchorNow);
    placedDate.setDate(placedDate.getDate() - seed.daysAgo);
    if (seed.hoursAgo) {
      placedDate.setHours(placedDate.getHours() - seed.hoursAgo);
    }
    if (seed.minutesAgo) {
      placedDate.setMinutes(placedDate.getMinutes() - seed.minutesAgo);
    }

    const placedAtIso = placedDate.toISOString();
    const tokenDate = formatLocalDateYmd(placedDate);
    const items = buildCartItems(seed.restaurantId, seed.orderId, seed.lines);
    const subtotalMinor = items.reduce(
      (sum, item) => sum + item.unitTotalMinor * item.quantity,
      0
    );
    const taxMinor = calculateTaxMinor(
      subtotalMinor,
      restaurant.taxRateBasisPoints
    );
    const totalMinor = subtotalMinor + taxMinor;

    const confirmedAtIso =
      seed.orderStatus === "confirmed"
        ? new Date(placedDate.getTime() + 2 * 60000).toISOString()
        : undefined;
    const rejectedAtIso =
      seed.orderStatus === "rejected"
        ? new Date(placedDate.getTime() + 3 * 60000).toISOString()
        : undefined;
    const cancelledAtIso =
      seed.orderStatus === "cancelled"
        ? new Date(placedDate.getTime() + 4 * 60000).toISOString()
        : undefined;
    const paidAtIso =
      seed.paymentStatus === "paid" && confirmedAtIso
        ? new Date(new Date(confirmedAtIso).getTime() + 5 * 60000).toISOString()
        : undefined;

    return {
      orderId: seed.orderId,
      tokenNumber: seed.tokenNumber,
      tokenDate,
      orderReference: `QRU-${tokenDate.replace(/-/g, "").slice(2)}-${seed.tokenNumber}`,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantTagline: restaurant.tagline,
      tableNumber: seed.tableNumber,
      serviceMode: seed.serviceMode,
      items,
      subtotalMinor,
      taxMinor,
      totalMinor,
      taxLabel: restaurant.taxLabel,
      placedAtIso,
      orderStatus: seed.orderStatus,
      paymentStatus: seed.paymentStatus,
      rejectionReason: seed.rejectionReason,
      cancellationReason: seed.cancellationReason,
      paymentReference:
        seed.paymentStatus === "paid"
          ? `DEMO-UPI-${seed.tokenNumber}89`
          : undefined,
      confirmedAtIso,
      rejectedAtIso,
      cancelledAtIso,
      paidAtIso,
      timeline: buildTimeline(
        placedAtIso,
        seed,
        confirmedAtIso,
        rejectedAtIso,
        cancelledAtIso,
        paidAtIso
      ),
      isDemoOnly: true,
    };
  });
}
