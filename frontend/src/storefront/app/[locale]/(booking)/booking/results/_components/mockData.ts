import type { VehicleFleetItem, FilterState } from "./types";

export const INITIAL_FILTERS: FilterState = {
  category: "All",
  transmission: "All",
  seats: undefined,
  doors: undefined,
  luggage: undefined,
  fuel: undefined,
  acIncluded: false,
  depositTier: "ALL",
  maxPrice: 50000,
  instantOnly: false,
};

// Clean initial state — vehicles come strictly from backend search
export const MOCK_FLEET_VEHICLES: VehicleFleetItem[] = [];
