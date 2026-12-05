export type ServiceMode = "dine-in" | "takeaway";

export type DietaryType = "veg" | "non-veg" | "vegan" | "egg";

export type SpiceLevel = "none" | "mild" | "medium" | "spicy";

export type ThemeMode = "light" | "dark";

export type OrderStatus =
  | "pending_confirmation"
  | "confirmed"
  | "rejected"
  | "cancelled";

export type PaymentStatus =
  | "not_initiated"
  | "awaiting_payment"
  | "payment_processing"
  | "payment_failed"
  | "payment_expired"
  | "paid";

export type OrderFlowStage = OrderStatus | PaymentStatus;

export interface CurrencyConfig {
  code: string;
  symbol: string;
  /** Number of minor units in 1 major unit (e.g., 100 paise per 1 INR). */
  minorUnitFactor: number;
  locale: string;
}

export interface DietaryInformation {
  type: DietaryType;
  spiceLevel?: SpiceLevel;
  servingSize?: string;
  calories?: number;
  allergens?: string[];
}

export interface CustomisationOption {
  id: string;
  label: string;
  priceDeltaMinor: number;
  isDefault?: boolean;
  isAvailable: boolean;
}

export interface CustomisationGroup {
  id: string;
  title: string;
  type: "single" | "multiple";
  required: boolean;
  minSelect?: number;
  maxSelect?: number;
  options: CustomisationOption[];
}

export interface OfferInfo {
  id: string;
  badgeText: string;
  title: string;
  discountType: "percentage" | "flat" | "combo";
  discountValue: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  bengaliName?: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  fallbackImageUrl?: string;
  priceMinor: number;
  originalPriceMinor?: number;
  isAvailable: boolean;
  isArchived?: boolean;
  dietary: DietaryInformation;
  isBestseller: boolean;
  isChefSpecial: boolean;
  isFeatured: boolean;
  offer?: OfferInfo;
  tags: string[];
  customisationGroups: CustomisationGroup[];
  allowSpecialInstructions?: boolean;
  preparationTimeMinutes?: number;
  isLocalDemoImage?: boolean;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  slug: string;
  name: string;
  bengaliName?: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isArchived?: boolean;
}

export interface RestaurantTheme {
  primary: string;
  primaryDark: string;
  accent: string;
  background: string;
  secondarySurface: string;
  accentSurface: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  cardSurface: string;
  darkBackground: string;
  darkCardSurface: string;
  darkNavSurface: string;
  darkTextPrimary: string;
  darkTextSecondary: string;
}

export interface OpeningHour {
  day: string;
  hours: string;
  isClosed?: boolean;
}

export interface PaymentQrConfig {
  qrImageUrl: string | null;
  upiId: string;
  payeeName: string;
  paymentNote: string;
  isEnabled: boolean;
  updatedAtIso?: string;
  isDemoGenerated?: boolean;
}

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  bengaliSubtitle?: string;
  description: string;
  story: string;
  logoUrl?: string;
  bannerImageUrl: string;
  address: string;
  phone: string;
  email: string;
  openingHours: OpeningHour[];
  currency: CurrencyConfig;
  /** Tax rate in basis points (e.g., 500 = 5.00%). */
  taxRateBasisPoints: number;
  taxLabel: string;
  enabledServiceModes: ServiceMode[];
  isOrderingEnabled: boolean;
  googleReviewUrl?: string;
  theme?: Partial<RestaurantTheme>;
  highlights: string[];
}

export interface SelectedCustomisation {
  groupId: string;
  groupTitle: string;
  selectedOptionIds: string[];
  selectedLabels: string[];
  priceDeltaMinor: number;
}

export interface CartItem {
  cartItemId: string;
  restaurantId: string;
  dishId: string;
  dishName: string;
  dishImageUrl: string;
  dishCategoryId?: string;
  dishCategoryName?: string;
  basePriceMinor: number;
  unitTotalMinor: number;
  quantity: number;
  selectedCustomisations: SelectedCustomisation[];
  specialInstructions: string;
  dietaryType: DietaryType;
}

export interface OrderTimelineEvent {
  id: string;
  label: string;
  timestampIso: string;
  tone: "neutral" | "success" | "warning" | "error" | "info";
  detail?: string;
}

export interface MockOrder {
  orderId: string;
  tokenNumber: number;
  tokenDate: string;
  orderReference: string;
  restaurantId: string;
  restaurantName: string;
  restaurantTagline?: string;
  tableNumber: string | null;
  serviceMode: ServiceMode;
  items: CartItem[];
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
  taxLabel: string;
  placedAtIso: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus | null;
  rejectionReason?: string;
  cancellationReason?: string;
  paymentReference?: string;
  confirmedAtIso?: string;
  rejectedAtIso?: string;
  cancelledAtIso?: string;
  paidAtIso?: string;
  timeline?: OrderTimelineEvent[];
  isDemoOnly: true;
}

export type DateRangePreset = "today" | "yesterday" | "7d" | "30d" | "custom";

export interface DashboardDateRange {
  preset: DateRangePreset;
  customStart: string; // YYYY-MM-DD
  customEnd: string;   // YYYY-MM-DD
}

export interface AdminNotification {
  id: string;
  title: string;
  description: string;
  createdAtIso: string;
  read: boolean;
  type: "incoming_order" | "payment_paid" | "payment_failed" | "menu_alert" | "system";
  orderId?: string;
}

export interface AdminToast {
  id: string;
  title: string;
  description?: string;
  tone: "success" | "warning" | "error" | "info";
  durationMs?: number;
}

export interface OwnerProfile {
  name: string;
  role: string;
  initials: string;
  email: string;
}

export type RejectionPresetReason =
  | "Dish unavailable"
  | "Kitchen temporarily unavailable"
  | "Unable to fulfil the order"
  | "Restaurant closing"
  | "Other";
