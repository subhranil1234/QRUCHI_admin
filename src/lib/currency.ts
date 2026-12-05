import type { CurrencyConfig } from "@/types";

export const DEFAULT_CURRENCY: CurrencyConfig = {
  code: "INR",
  symbol: "₹",
  minorUnitFactor: 100,
  locale: "en-IN",
};

/**
 * Formats integer minor currency units (e.g., 42000 paise -> "₹420").
 * Uses decimal places only when there are non-zero fractional minor units.
 */
export function formatMinorPrice(
  amountMinor: number,
  currency: CurrencyConfig = DEFAULT_CURRENCY
): string {
  const factor = currency.minorUnitFactor || 100;
  const major = amountMinor / factor;
  const hasFraction = amountMinor % factor !== 0;

  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: currency.code,
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(major);
}

/**
 * Formats compact Indian currency for charts/KPI badges (e.g., ₹48.2k).
 */
export function formatCompactMinorInr(amountMinor: number): string {
  const major = amountMinor / 100;
  if (major >= 100000) {
    return `₹${(major / 100000).toFixed(2)}L`;
  }
  if (major >= 10000) {
    return `₹${(major / 1000).toFixed(1)}k`;
  }
  return formatMinorPrice(amountMinor);
}

/**
 * Calculates tax in integer minor units using basis points (e.g., 500 = 5%).
 */
export function calculateTaxMinor(
  subtotalMinor: number,
  taxRateBasisPoints: number
): number {
  if (subtotalMinor <= 0 || taxRateBasisPoints <= 0) return 0;
  return Math.round((subtotalMinor * taxRateBasisPoints) / 10000);
}
