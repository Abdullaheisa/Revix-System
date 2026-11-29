import type { FleetVehicleDto, VehicleVariantDto } from "@/store/api/fleetApi";

/**
 * Checks whether a fleet vehicle is ready for reservation / external booking:
 * - Assigned to a branch (not unassigned company stock)
 * - Status is "available" (ready)
 * - Has at least one pricing tier configured (> 0)
 * - Has inclusions / features configured
 * - Has photo and core variant specifications (seats, transmission, fuel)
 */
export function isVehicleReadyForBooking(
  vehicle: FleetVehicleDto,
  variant?: VehicleVariantDto,
): boolean {
  if (!vehicle.branchId) return false;
  if (vehicle.status !== "available") return false;

  const hasPricing =
    Number(vehicle.dailyRate1to2 || 0) > 0 ||
    Number(vehicle.dailyRate3to7 || 0) > 0 ||
    Number(vehicle.dailyRate8Plus || 0) > 0;
  if (!hasPricing) return false;

  const hasInclusions =
    Array.isArray(vehicle.inclusions) && vehicle.inclusions.length > 0;
  if (!hasInclusions) return false;

  if (!vehicle.photoUrl?.trim()) return false;

  const targetVariant = variant ?? vehicle.variant;
  if (!targetVariant) return false;

  const seats = Number(targetVariant.seatingCapacity ?? vehicle.seats ?? 0);
  const transmission = (targetVariant.transmission || vehicle.transmission || "").trim();
  const fuel = (targetVariant.fuelType || vehicle.fuelType || "").trim();
  if (seats <= 0 || !transmission || !fuel) return false;

  return true;
}

/**
 * Filters variants down to only those with at least one branch-assigned, ready,
 * priced, featured, and fully specified vehicle.
 */
export function filterBookableVariants(
  variants: VehicleVariantDto[],
  vehicles: FleetVehicleDto[],
): VehicleVariantDto[] {
  const readyVariantIds = new Set<string>();
  const variantById = new Map(variants.map((v) => [v.id, v]));

  for (const vehicle of vehicles) {
    const variant = variantById.get(vehicle.variantId);
    if (isVehicleReadyForBooking(vehicle, variant)) {
      readyVariantIds.add(vehicle.variantId);
    }
  }

  return variants.filter((v) => readyVariantIds.has(v.id));
}
