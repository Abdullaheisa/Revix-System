import type { Booking, BookingSourceType, BookingStatus } from "@storefront/types/admin";
import { DEFAULT_EXCHANGE_RATES } from "@storefront/lib/currency/currencies";

let liveRatesInMemory: Record<string, number> | null = null;

// Dynamically fetch and update live market rates in memory
if (typeof window !== "undefined") {
  fetch("https://open.er-api.com/v6/latest/USD")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data?.rates && typeof data.rates === "object") {
        liveRatesInMemory = data.rates;
      }
    })
    .catch(() => {});
}

function convertToUsd(amount: number, fromCurrency?: string): number {
  if (!amount || isNaN(amount)) return 0;
  if (!fromCurrency) return amount;
  const curr = fromCurrency.trim().toUpperCase();
  if (curr === "USD") return amount;
  const rate = (liveRatesInMemory && liveRatesInMemory[curr]) || DEFAULT_EXCHANGE_RATES[curr];
  if (!rate || rate <= 0) return amount;
  return amount / rate;
}

export interface BookingsQueryFilters {
  search?: string;
  status?: BookingStatus | "ALL";
  source?: BookingSourceType | "ALL";
  companyId?: string | "ALL";
  sortBy?: "date_desc" | "date_asc" | "amount_desc" | "amount_asc";
  page?: number;
  pageSize?: number;
}

export interface BookingsKPIStats {
  total: number;
  directCount: number;
  b2bCount: number;
  activeCount: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  totalRevenue: number;
  totalRevenueUsd?: number;
  totalPlatformProfitUsd?: number;
}

export interface PaginatedBookingsResult {
  data: Booking[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  stats: BookingsKPIStats;
}

const STORAGE_KEY = "revix_admin_bookings_store_clean_v3";

// Clean initial state — no pre-seeded mock bookings
export const INITIAL_MOCK_BOOKINGS: Booking[] = [];

export function getStoredMockBookings(): Booking[] {
  if (typeof window === "undefined") return INITIAL_MOCK_BOOKINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_BOOKINGS));
      return INITIAL_MOCK_BOOKINGS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_MOCK_BOOKINGS;
  } catch {
    return INITIAL_MOCK_BOOKINGS;
  }
}

export function saveStoredMockBookings(bookings: Booking[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Storage quota or disabled
  }
}

/**
 * Filter, sort, and paginate bookings in memory
 */
export function queryMockBookings(filters: BookingsQueryFilters = {}): PaginatedBookingsResult {
  const all = getStoredMockBookings();
  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const pageSize = filters.pageSize && filters.pageSize > 0 ? filters.pageSize : 15;

  let filtered = [...all];

  // Search filter
  if (filters.search && filters.search.trim()) {
    const q = filters.search.toLowerCase().trim();
    filtered = filtered.filter(
      (b) =>
        b.referenceNumber.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        b.customerPhone.includes(q) ||
        b.vehicleName.toLowerCase().includes(q) ||
        (b.externalPartnerName && b.externalPartnerName.toLowerCase().includes(q))
    );
  }

  // Status filter
  if (filters.status && filters.status !== "ALL") {
    filtered = filtered.filter((b) => b.status === filters.status);
  }

  // Booking Source filter (REVIX_WEBSITE vs EXTERNAL_PARTNER)
  if (filters.source && filters.source !== "ALL") {
    filtered = filtered.filter((b) => b.bookingSource === filters.source);
  }

  // Company scope filter (For admin company filter or company portal isolation)
  if (filters.companyId && filters.companyId !== "ALL") {
    filtered = filtered.filter((b) => b.vehicleOwningCompanyId === filters.companyId);
  }

  // Sort
  const sortBy = filters.sortBy || "date_desc";
  filtered.sort((a, b) => {
    if (sortBy === "date_desc") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "date_asc") {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === "amount_desc") {
      return b.priceSnapshot.customerGrandTotal - a.priceSnapshot.customerGrandTotal;
    }
    if (sortBy === "amount_asc") {
      return a.priceSnapshot.customerGrandTotal - b.priceSnapshot.customerGrandTotal;
    }
    return 0;
  });

  const scopedForStats =
    filters.companyId && filters.companyId !== "ALL"
      ? all.filter((b) => b.vehicleOwningCompanyId === filters.companyId)
      : all;

  const stats: BookingsKPIStats = {
    total: scopedForStats.length,
    directCount: scopedForStats.filter((b) => b.bookingSource === "REVIX_WEBSITE").length,
    b2bCount: scopedForStats.filter((b) => b.bookingSource === "EXTERNAL_PARTNER").length,
    activeCount: scopedForStats.filter((b) => b.status === "ACTIVE").length,
    confirmedCount: scopedForStats.filter((b) => b.status === "CONFIRMED").length,
    completedCount: scopedForStats.filter((b) => b.status === "COMPLETED").length,
    cancelledCount: scopedForStats.filter((b) => b.status === "CANCELLED").length,
    totalRevenue: Math.round(
      scopedForStats.reduce((acc, curr) => {
        if (curr.status === "CANCELLED") return acc;
        const bCurr = curr.priceSnapshot?.currency || "USD";
        const total = curr.priceSnapshot?.customerGrandTotal ?? curr.priceSnapshot?.companyBaseTotal ?? 0;
        return acc + convertToUsd(total, bCurr);
      }, 0) * 100
    ) / 100,
    totalRevenueUsd: Math.round(
      scopedForStats.reduce((acc, curr) => {
        if (curr.status === "CANCELLED") return acc;
        const bCurr = curr.priceSnapshot?.currency || "USD";
        const total = curr.priceSnapshot?.customerGrandTotal ?? curr.priceSnapshot?.companyBaseTotal ?? 0;
        return acc + convertToUsd(total, bCurr);
      }, 0) * 100
    ) / 100,
    totalPlatformProfitUsd: Math.round(
      scopedForStats.reduce((acc, curr) => {
        if (curr.status === "CANCELLED") return acc;
        const bCurr = curr.priceSnapshot?.currency || "USD";
        const customerTotal = curr.priceSnapshot?.customerGrandTotal ?? 0;
        let profit = curr.priceSnapshot?.revixMarkupTotal;
        if (profit === undefined || profit === null || profit <= 0) {
          const base = curr.priceSnapshot?.companyBaseTotal;
          profit = base !== undefined && base < customerTotal ? customerTotal - base : customerTotal * 0.1;
        }
        return acc + convertToUsd(profit, bCurr);
      }, 0) * 100
    ) / 100,
  };

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const startIndex = (page - 1) * pageSize;
  const data = filtered.slice(startIndex, startIndex + pageSize);

  return {
    data,
    totalCount,
    page,
    pageSize,
    totalPages,
    stats,
  };
}

/**
 * Cancel a booking with reason and persist
 */
export function cancelMockBooking(bookingId: string, reason?: string): Booking | null {
  const all = getStoredMockBookings();
  const index = all.findIndex((b) => b.id === bookingId);
  if (index === -1) return null;

  const target = all[index];
  const updated: Booking = {
    ...target,
    status: "CANCELLED",
    paymentStatus: "REFUNDED",
    notes: reason ? `Cancelled: ${reason}` : target.notes,
    updatedAt: new Date().toISOString(),
  };

  all[index] = updated;
  saveStoredMockBookings(all);
  return updated;
}

/**
 * Get single booking by ID
 */
export function getMockBookingById(bookingId: string): Booking | null {
  const all = getStoredMockBookings();
  return all.find((b) => b.id === bookingId) || null;
}
