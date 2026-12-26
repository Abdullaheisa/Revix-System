import { DEFAULT_EXCHANGE_RATES } from "./currencies";

export type DepositTier = "ZERO" | "LOW" | "MEDIUM" | "HIGH";

/**
 * CONFIGURABLE THRESHOLDS FOR SECURITY DEPOSITS (in USD equivalent)
 * Modify these values here in one single place to change deposit tiers across the entire platform!
 */
export const DEPOSIT_TIER_THRESHOLDS = {
  // Low Deposit: > 0 and < LOW_MAX ($100 USD)
  LOW_MAX: 100,
  // Medium Deposit: >= LOW_MAX and <= MEDIUM_MAX ($100 to $400 USD)
  MEDIUM_MAX: 400,
  // High Deposit: > MEDIUM_MAX (> $400 USD)
} as const;

/**
 * Converts a raw deposit amount in a given currency to USD
 */
export function convertDepositToUSD(
  rawDeposit: number | undefined | null,
  currency: string = "USD",
  rates?: Record<string, number>
): number {
  const amount = Number(rawDeposit) || 0;
  if (amount <= 0) return 0;

  const code = (currency || "USD").toUpperCase();
  const rate = rates?.[code] || DEFAULT_EXCHANGE_RATES[code] || 1;
  return amount / rate;
}

/**
 * Single canonical function for classifying vehicle deposit tiers.
 * Used by UnifiedVehicleCard, SearchResultsFilters, and Page filtering.
 */
export function resolveDepositTier(
  rawDeposit: number | undefined | null,
  currency: string = "USD",
  rates?: Record<string, number>
): DepositTier {
  const amount = Number(rawDeposit) || 0;
  if (amount <= 0) return "ZERO";

  const depositInUSD = convertDepositToUSD(amount, currency, rates);

  if (depositInUSD < DEPOSIT_TIER_THRESHOLDS.LOW_MAX) {
    return "LOW";
  }
  if (depositInUSD <= DEPOSIT_TIER_THRESHOLDS.MEDIUM_MAX) {
    return "MEDIUM";
  }
  return "HIGH";
}

/**
 * Localized labels for each deposit tier
 */
export function getDepositTierLabel(
  tier: DepositTier,
  locale: string = "en"
): string {
  const isAr = locale.startsWith("ar");
  switch (tier) {
    case "ZERO":
      return isAr ? "بدون وديعة" : "Zero Deposit";
    case "LOW":
      return isAr ? "وديعة منخفضة" : "Low Deposit";
    case "MEDIUM":
      return isAr ? "وديعة متوسطة" : "Medium Deposit";
    case "HIGH":
      return isAr ? "وديعة مرتفعة" : "High Deposit";
  }
}
