import type { Vehicle } from "@storefront/types/admin";

export interface VehiclesQueryFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  companyId?: string;
  country?: string;
  status?: string; // ALL, ACTIVE, INACTIVE, AVAILABLE
  sortBy?: "name_asc" | "name_desc" | "price_asc" | "price_desc" | "newest";
}

export interface VehiclesKPIStats {
  total: number;
  activeCount: number;
  availableCount: number;
  sedanCount: number;
  suvCount: number;
  luxuryCount: number;
}

export interface PaginatedVehiclesResult {
  data: Vehicle[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  stats: VehiclesKPIStats;
}

export const INITIAL_MOCK_VEHICLES: Vehicle[] = [];

export const VEHICLES_STORAGE_KEY = "revix_admin_vehicles_clean_v3";
const LEGACY_STORAGE_KEY = "revix_admin_vehicles_store_clean_v3";

export function deduplicateVehicles(vehicles: Vehicle[]): Vehicle[] {
  const seenIds = new Set<string>();
  const unique: Vehicle[] = [];
  for (const vehicle of vehicles) {
    if (!vehicle?.id || seenIds.has(vehicle.id)) continue;
    seenIds.add(vehicle.id);
    unique.push(vehicle);
  }

  return unique;
}

export function getStoredMockVehicles(): Vehicle[] {
  if (typeof window === "undefined") return INITIAL_MOCK_VEHICLES;
  try {
    const raw = localStorage.getItem(VEHICLES_STORAGE_KEY);
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);

    const parsedPrimary = raw ? JSON.parse(raw) : [];
    const parsedLegacy = legacyRaw ? JSON.parse(legacyRaw) : [];

    const map = new Map<string, Vehicle>();
    if (Array.isArray(parsedLegacy)) {
      for (const v of parsedLegacy) {
        if (v && typeof v === "object" && v.id) {
          map.set(v.id, v);
        }
      }
    }
    if (Array.isArray(parsedPrimary)) {
      for (const v of parsedPrimary) {
        if (v && typeof v === "object" && v.id) {
          map.set(v.id, v);
        }
      }
    }

    const rawList = Array.from(map.values());
    const cleaned = deduplicateVehicles(rawList);

    // Auto-prune stored storage if duplicates were removed
    if (cleaned.length !== rawList.length) {
      localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(cleaned));
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(cleaned));
    }

    return cleaned;
  } catch {
    return INITIAL_MOCK_VEHICLES;
  }
}

export function saveStoredMockVehicles(vehicles: Vehicle[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(vehicles));
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(vehicles));
    window.dispatchEvent(new CustomEvent("revix_vehicles_updated", { detail: vehicles }));
  } catch {
    // ignore quota
  }
}

export function queryMockVehicles(filters: VehiclesQueryFilters = {}): PaginatedVehiclesResult {
  const all = getStoredMockVehicles();
  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const pageSize = 15; // Fixed 15 per page

  let filtered = [...all];

  // Company scope filter
  if (filters.companyId && filters.companyId !== "ALL") {
    filtered = filtered.filter((v) => v.owningCompanyId === filters.companyId);
  }

  // Search
  if (filters.search && filters.search.trim()) {
    const q = filters.search.toLowerCase().trim();
    filtered = filtered.filter(
      (v) =>
        v.displayName.toLowerCase().includes(q) ||
        (v.displayNameAr && v.displayNameAr.includes(q)) ||
        (v.make || "").toLowerCase().includes(q) ||
        (v.model || "").toLowerCase().includes(q) ||
        (v.owningCompanyName || "").toLowerCase().includes(q) ||
        (v.branchName && v.branchName.toLowerCase().includes(q))
    );
  }

  // Category
  if (filters.category && filters.category !== "ALL") {
    filtered = filtered.filter((v) => v.category === filters.category);
  }

  // Status
  if (filters.status && filters.status !== "ALL") {
    if (filters.status === "AVAILABLE") {
      filtered = filtered.filter((v) => v.isAvailable && v.isActive);
    } else if (filters.status === "ACTIVE") {
      filtered = filtered.filter((v) => v.isActive);
    } else if (filters.status === "INACTIVE") {
      filtered = filtered.filter((v) => !v.isActive);
    }
  }

  // Sorting
  const sortBy = filters.sortBy || "newest";
  filtered.sort((a, b) => {
    if (sortBy === "name_asc") return a.displayName.localeCompare(b.displayName);
    if (sortBy === "name_desc") return b.displayName.localeCompare(a.displayName);
    if (sortBy === "price_asc") {
      const pA = a.basePriceTiers[0]?.dailyRate || 0;
      const pB = b.basePriceTiers[0]?.dailyRate || 0;
      return pA - pB;
    }
    if (sortBy === "price_desc") {
      const pA = a.basePriceTiers[0]?.dailyRate || 0;
      const pB = b.basePriceTiers[0]?.dailyRate || 0;
      return pB - pA;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const scopedForStats = filters.companyId && filters.companyId !== "ALL"
    ? all.filter((v) => v.owningCompanyId === filters.companyId)
    : all;

  const stats: VehiclesKPIStats = {
    total: scopedForStats.length,
    activeCount: scopedForStats.filter((v) => v.isActive).length,
    availableCount: scopedForStats.filter((v) => v.isAvailable && v.isActive).length,
    sedanCount: scopedForStats.filter((v) => v.category === "Sedan" || v.category === "Economy").length,
    suvCount: scopedForStats.filter((v) => v.category === "SUV").length,
    luxuryCount: scopedForStats.filter((v) => v.category === "Luxury").length,
  };

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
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

export function toggleVehicleStatus(vehicleId: string): Vehicle | null {
  const all = getStoredMockVehicles();
  const index = all.findIndex((v) => v.id === vehicleId);
  if (index === -1) return null;

  all[index].isActive = !all[index].isActive;
  saveStoredMockVehicles(all);
  return all[index];
}

export function getMockVehicleById(vehicleId: string): Vehicle | null {
  const all = getStoredMockVehicles();
  return all.find((v) => v.id === vehicleId) || null;
}

export function createMockVehicle(payload: Omit<Vehicle, "id" | "createdAt">): Vehicle {
  const all = getStoredMockVehicles();
  const newVehicle: Vehicle = {
    ...payload,
    id: `veh-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  const updated = [newVehicle, ...all];
  saveStoredMockVehicles(updated);
  return newVehicle;
}

export function updateMockVehicle(vehicleId: string, payload: Partial<Vehicle>): Vehicle | null {
  const all = getStoredMockVehicles();
  const index = all.findIndex((v) => v.id === vehicleId);
  if (index === -1) return null;

  const existing = all[index];
  const updated: Vehicle = {
    ...existing,
    ...payload,
  };

  all[index] = updated;
  saveStoredMockVehicles(all);
  return updated;
}

export function deleteMockVehicle(vehicleId: string): boolean {
  const all = getStoredMockVehicles();
  const next = all.filter((v) => v.id !== vehicleId);
  saveStoredMockVehicles(next);
  return true;
}

