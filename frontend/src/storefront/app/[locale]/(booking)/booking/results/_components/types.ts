import type { VehicleSpecs, VehicleSupplier } from "@storefront/app/[locale]/(booking)/_components/types";

export type { VehicleSpecs, VehicleSupplier };

export type SortOption = "price-asc" | "price-desc";

/**
 * Clean canonical vehicle offer returned from Search API.
 * Matches the backend response: zero fake ratings, zero deposits, zero exposed supplier/branch metadata.
 */
export interface VehicleFleetItem {
  id: string;
  displayName: string;
  title?: string;
  category: string;
  imageUrl: string;
  imageSrc?: string;
  specs: VehicleSpecs;
  specifications?: VehicleSpecs & Record<string, unknown>;
  fuelPolicy: string;
  deliveryPolicy: string;
  mileagePolicy?: string;
  mileage?: number | string | null;
  includedKmPerDay?: number | null;
  extraKmPrice?: number | null;
  excess?: number | null;
  address: string;
  inclusions: string[];
  freeCancellation: boolean;
  instantConfirmation: boolean;
  promotions: Array<{
    id: string;
    name: string;
    code?: string;
    description?: string;
  }>;
  badges: string[];
  durationDays: number;
  dailyRate: number;
  totalPrice: number;
  currency: string;
  securityDeposit?: number;
  securityDepositPolicy?: string | null;
  depositCurrency?: string;
  hasExtras: boolean;
  availableExtrasCount: number;
  rentalTerms?: Array<{
    id: string;
    title: string;
    description: string;
    scope: "BRANCH" | "COUNTRY";
  }>;
}

/**
 * Dynamic available filter options returned from search or computed from response
 */
export interface AvailableFilters {
  seats?: (string | number)[];
  doors?: (string | number)[];
  suitcases?: (string | number)[];
  transmission?: string[];
  fuel?: string[];
  categories?: string[];
}

import {
  resolveDepositTier,
  DEPOSIT_TIER_THRESHOLDS,
  getDepositTierLabel,
  type DepositTier,
} from "@storefront/lib/currency/depositTiers";

export { resolveDepositTier, DEPOSIT_TIER_THRESHOLDS, getDepositTierLabel, type DepositTier };
export const getDepositTier = resolveDepositTier;
export type DepositTierFilter = "ALL" | DepositTier;

/**
 * Filter state on the search results page.
 */
export interface FilterState {
  category: string;
  transmission: string;
  seats?: string;
  doors?: string;
  suitcases?: string;
  luggage?: string; // backwards compatibility alias
  fuel?: string;
  acIncluded?: boolean;
  depositTier?: DepositTierFilter;
  maxPrice?: number;
  instantOnly?: boolean;
}

/**
 * Canonical Search Period returned from Backend API (`searchPeriod`)
 */
export interface SearchPeriod {
  pickupLocation: string;
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  returnTime: string;
  durationDays: number;
}

/**
 * Canonical Search Criteria used across Search UI widgets
 */
export interface SearchCriteria {
  pickupLocation: string;
  dropoffLocation?: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  durationDays: number;
  driverAge?: number | string;
}

/**
 * Query parameters sent to `GET /api/v1/search/vehicles`.
 * Required: pickupLocation, pickupDate, returnDate (or dropoffDate).
 */
export interface VehicleSearchParams {
  // Required Search Criteria
  pickupLocation?: string;
  pickupDate?: string;
  returnDate?: string;
  dropoffDate?: string; // alias

  // Optional Criteria
  dropoffLocation?: string;
  pickupTime?: string;
  returnTime?: string;
  dropoffTime?: string; // alias
  driverAge?: number | string;

  // Filters
  category?: string;
  transmission?: string;
  seats?: string;
  doors?: string;
  suitcases?: string;
  luggage?: string; // alias
  fuel?: string;
  acIncluded?: boolean;
  maxPrice?: number;
  instantOnly?: boolean;

  // Sorting & Pagination
  sortBy?: SortOption;
  page?: number;
  pageSize?: number;
}

/**
 * Props for YourSearchCard in desktop sidebar and mobile drawer
 */
export interface YourSearchCardProps extends Partial<SearchCriteria> {
  pickupLocation: string;
  pickupDate: string;
  returnDate?: string;
  dropoffDate?: string; // alias
  pickupTime?: string;
  returnTime?: string;
  dropoffTime?: string; // alias
  durationDays?: number;
  driverAge?: number | string;
  onEditSearch?: () => void;
  className?: string;
}

/**
 * Props for SearchSummaryBar atop search results
 */
export interface SearchSummaryBarProps extends Partial<SearchCriteria> {
  pickupLocation: string;
  dropoffLocation?: string;
  pickupDate: string;
  pickupTime?: string;
  returnDate?: string;
  dropoffDate?: string; // alias
  returnTime?: string;
  dropoffTime?: string; // alias
  driverAge?: number | string;
  durationDays?: number;
  onModifySearch?: () => void;
  className?: string;
}
