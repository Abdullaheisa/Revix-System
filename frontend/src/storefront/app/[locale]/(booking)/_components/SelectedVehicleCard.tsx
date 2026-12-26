"use client";

import {
  UnifiedVehicleCard,
  type UnifiedVehicleCardProps,
  DEFAULT_RENTAL_INCLUSIONS_EN,
  DEFAULT_RENTAL_INCLUSIONS_AR,
} from "./UnifiedVehicleCard";

export { DEFAULT_RENTAL_INCLUSIONS_EN, DEFAULT_RENTAL_INCLUSIONS_AR };

export type SelectedVehicleCardProps = Omit<UnifiedVehicleCardProps, "mode">;

export function SelectedVehicleCard(props: SelectedVehicleCardProps) {
  return <UnifiedVehicleCard mode="selected" {...props} />;
}

export default SelectedVehicleCard;