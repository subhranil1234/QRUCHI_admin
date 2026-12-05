import type { RestaurantTheme } from "@/types";

export const DEFAULT_QRUCHI_THEME: RestaurantTheme = {
  primary: "#0B4D2E",
  primaryDark: "#062D1C",
  accent: "#FF9500",
  background: "#FAF6EF",
  secondarySurface: "#E5EFE7",
  accentSurface: "#FFF0D6",
  textPrimary: "#18221C",
  textSecondary: "#68746C",
  border: "#E2E5DF",
  cardSurface: "#FFFFFF",
  darkBackground: "#10271D",
  darkCardSurface: "#1C382A",
  darkNavSurface: "#062D1C",
  darkTextPrimary: "#FAF6EF",
  darkTextSecondary: "#B8C9BD",
};

export const FUNCTIONAL_COLORS = {
  success: "#218653",
  warning: "#D97706",
  error: "#DC3545",
  info: "#2563EB",
} as const;

export function resolveRestaurantTheme(
  overrides?: Partial<RestaurantTheme>
): RestaurantTheme {
  return {
    ...DEFAULT_QRUCHI_THEME,
    ...overrides,
  };
}
