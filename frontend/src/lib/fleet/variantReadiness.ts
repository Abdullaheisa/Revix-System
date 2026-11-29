import type { FleetVehicleDto, VehicleVariantDto } from "@/store/api/fleetApi";
import type { BranchDto } from "@/store/api/workspaceApi";
import { SUPPORTED_COUNTRIES } from "@/lib/workspace/countryCatalog";

/**
 * Checks whether a fleet vehicle is ready for internal system reservation:
 * - Assigned to a branch (not unassigned company stock)
 * - Status is "available" (ready)
 * - Has at least one pricing tier configured (> 0)
 * (Photos, inclusions, and full specs are strictly enforced on the Partner API.)
 */
export function isVehicleReadyForBooking(
  vehicle: FleetVehicleDto,
  _variant?: VehicleVariantDto,
): boolean {
  if (!vehicle.branchId) return false;
  if (vehicle.status !== "available") return false;

  const hasPricing =
    Number(vehicle.dailyRate1to2 || 0) > 0 ||
    Number(vehicle.dailyRate3to7 || 0) > 0 ||
    Number(vehicle.dailyRate8Plus || 0) > 0;
  if (!hasPricing) return false;

  return true;
}

export interface BookableCountryOption {
  code: string;
  nameEn: string;
  nameAr: string;
}

export interface BookableSelectionResult {
  readyVehicles: FleetVehicleDto[];
  availableCountries: BookableCountryOption[];
  availableBranches: BranchDto[];
  availableVariants: VehicleVariantDto[];
}

/**
 * Computes bidirectionally filtered countries, branches, and variants so the user
 * can select Country, Branch, or Variant in any order, while hiding any country,
 * branch, or variant that has no ready/complete vehicles.
 */
export function computeBookableSelection(params: {
  variants: VehicleVariantDto[];
  vehicles: FleetVehicleDto[];
  branches: BranchDto[];
  countryCode: string;
  branchId: string;
  variantId: string;
}): BookableSelectionResult {
  const { variants, vehicles, branches, countryCode, branchId, variantId } = params;
  const variantById = new Map(variants.map((v) => [v.id, v]));
  const branchById = new Map(branches.map((b) => [b.id, b]));
  const normalizedCountry = countryCode.trim().toUpperCase();

  const readyVehicles = vehicles.filter((v) => {
    if (!v.branchId || !branchById.has(v.branchId)) return false;
    return isVehicleReadyForBooking(v, variantById.get(v.variantId));
  });

  // Countries that have at least one ready vehicle (narrowed by variantId if selected)
  const countryCodesWithReady = new Set<string>();
  for (const v of readyVehicles) {
    if (variantId && v.variantId !== variantId) continue;
    const branch = branchById.get(v.branchId as string);
    const code = branch?.countryCode?.trim().toUpperCase();
    if (code) countryCodesWithReady.add(code);
  }
  const availableCountries: BookableCountryOption[] = Array.from(countryCodesWithReady)
    .map((code) => {
      const meta = SUPPORTED_COUNTRIES.find((c) => c.code === code);
      return {
        code,
        nameEn: meta?.nameEn || code,
        nameAr: meta?.nameAr || code,
      };
    })
    .sort((a, b) => a.nameEn.localeCompare(b.nameEn));

  // Branches that have at least one ready vehicle (narrowed by countryCode and variantId)
  const branchIdsWithReady = new Set<string>();
  for (const v of readyVehicles) {
    if (variantId && v.variantId !== variantId) continue;
    branchIdsWithReady.add(v.branchId as string);
  }
  const availableBranches = branches.filter((b) => {
    if (!branchIdsWithReady.has(b.id)) return false;
    if (normalizedCountry && (b.countryCode || "").trim().toUpperCase() !== normalizedCountry) {
      return false;
    }
    return true;
  });

  // Variants that have at least one ready vehicle (narrowed by countryCode and branchId)
  const variantIdsWithReady = new Set<string>();
  for (const v of readyVehicles) {
    if (branchId && v.branchId !== branchId) continue;
    if (normalizedCountry) {
      const branch = branchById.get(v.branchId as string);
      if ((branch?.countryCode || "").trim().toUpperCase() !== normalizedCountry) continue;
    }
    variantIdsWithReady.add(v.variantId);
  }
  const availableVariants = variants.filter((v) => variantIdsWithReady.has(v.id));

  return {
    readyVehicles,
    availableCountries,
    availableBranches,
    availableVariants,
  };
}
