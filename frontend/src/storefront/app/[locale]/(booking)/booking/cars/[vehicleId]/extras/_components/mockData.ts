import type { ProtectionOption, ExtraItemDef } from "./types";

export const MOCK_PROTECTION_OPTIONS: ProtectionOption[] = [
  {
    tier: "included",
    title: "Collision Damage Waiver",
    badge: "Included with Rental",
    dailyPrice: 0,
    currency: "USD",
    excessAmount: 0,
    features: [],
  },
];

// Clean initial state — paid extras come strictly from backend (/api/v1/booking-options)
export const MOCK_RENTAL_EXTRAS: ExtraItemDef[] = [];
