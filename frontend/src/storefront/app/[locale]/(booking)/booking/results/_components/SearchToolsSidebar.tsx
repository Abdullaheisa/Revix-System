"use client";

import { YourSearchCard } from "./YourSearchCard";
import { SearchResultsFilters } from "./SearchResultsFilters";
import type { FilterState, AvailableFilters, VehicleFleetItem } from "./types";

export interface SearchToolsSidebarProps {
  pickupLocation: string;
  pickupDate: string;
  pickupTime?: string;
  dropoffDate: string;
  dropoffTime?: string;
  durationDays: number;
  driverAge: number | string;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  onResetFilters: () => void;
  onEditSearch?: () => void;
  onSearchAgain?: (params: {
    pickupLocation: string;
    pickupDate: string;
    pickupTime: string;
    dropoffDate: string;
    dropoffTime: string;
    driverAge: number | string;
  }) => void;
  availableFilters?: AvailableFilters;
  vehicles?: VehicleFleetItem[];
  isAr?: boolean;
  className?: string;
}

export function SearchToolsSidebar({
  pickupLocation,
  pickupDate,
  pickupTime,
  dropoffDate,
  dropoffTime,
  durationDays,
  driverAge,
  filters,
  onFilterChange,
  onResetFilters,
  onEditSearch,
  onSearchAgain,
  availableFilters,
  vehicles,
  isAr = false,
  className = "",
}: SearchToolsSidebarProps) {
  return (
    <aside
      aria-label="Search tools"
      className={`flex flex-col gap-4 ${className}`.trim()}
    >
      {/* 1. Your Search Summary Card */}
      <YourSearchCard
        pickupLocation={pickupLocation}
        pickupDate={pickupDate}
        pickupTime={pickupTime}
        dropoffDate={dropoffDate}
        dropoffTime={dropoffTime}
        durationDays={durationDays}
        driverAge={driverAge}
        onEditSearch={onEditSearch}
        onSearchAgain={onSearchAgain}
        isAr={isAr}
      />

      {/* 2. Filters Card */}
      <SearchResultsFilters
        filters={filters}
        onChange={onFilterChange}
        onReset={onResetFilters}
        availableFilters={availableFilters}
        vehicles={vehicles}
      />
    </aside>
  );
}
