"use client";

import {
  UnifiedVehicleCard,
  type UnifiedVehicleCardProps,
} from "@storefront/app/[locale]/(booking)/_components/UnifiedVehicleCard";
import type { VehicleSpecs, VehicleSupplier } from "./types";

export interface VehicleResultCardProps extends Omit<UnifiedVehicleCardProps, "mode"> {
  id: string;
  title: string;
  category: string;
  imageSrc: string;
  imageAlt?: string;
  orSimilarText?: string;
  specs: VehicleSpecs;
  supplier?: VehicleSupplier;
  badges?: string[];
  promotions?: Array<{ id?: string; name: string; description?: string }>;
  inclusions?: string[];
  currency?: string;
  pricePerDay?: number;
  totalPrice: number;
  durationDays?: number;
  pickupStation?: string;
  locationName?: string;
  pickupMode?: string;
  fuelPolicy?: string;
  selectButtonText?: string;
  onSelect?: (id: string) => void;
  className?: string;
  layoutVariant?: "responsive" | "desktop" | "tablet" | "mobile";
}

export function VehicleResultCard(props: VehicleResultCardProps) {
  return <UnifiedVehicleCard mode="result" {...props} />;
}

export default VehicleResultCard;