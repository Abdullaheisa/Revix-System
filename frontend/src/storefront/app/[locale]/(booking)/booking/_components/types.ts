import type { RevixIconName } from "@storefront/components/ui/RevixIcons";

export interface BookingSearchParams {
  pickupLocation: string;
  dropoffLocation?: string;
  differentDropoff: boolean;
  pickupDate: string;
  pickupTime: string;
  dropoffDate: string;
  dropoffTime: string;
  driverAge: number | string;
  countryOfResidence?: string;
}

export interface StationOption {
  id?: string;
  branchId?: string;
  companyId?: string;
  code: string;
  name: string;
  nameAr?: string;
  city: string;
  country: string;
  category: "Airport" | "Train Station" | "City Center";
  fullLabel: string;
  address?: string;
  currency?: string;
}

export interface RentalStep {
  stepNumber: string;
  title: string;
  description: string;
  badge?: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  badgeText: string;
  imageSrc: string;
  dimensions: { width: number; height: number };
}

export interface FleetCategoryOverview {
  name: string;
  example: string;
  seats: number;
  doors: number;
  luggage: string;
  transmission: string;
  priceFrom: number;
  badge: string;
}

export interface PopularDestination {
  city: string;
  country: string;
  code: string;
  tag: string;
}

export interface ValuePropItem {
  icon: RevixIconName;
  title: string;
  desc: string;
}
