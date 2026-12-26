import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { FilterState, SortOption } from "@storefront/app/[locale]/(booking)/booking/results/_components/types";
import { INITIAL_FILTERS } from "@storefront/app/[locale]/(booking)/booking/results/_components/mockData";

export interface BookingSearchState {
  // Search Query
  pickupLocation: string;
  dropoffLocation: string;
  differentDropoff: boolean;
  pickupDate: string;
  pickupTime: string;
  dropoffDate: string;
  dropoffTime: string;
  driverAge: string;
  countryOfResidence: string;

  // Filters & Sorting
  filters: FilterState;
  sortBy: SortOption;

  // Active Booking Journey Selections
  selectedVehicleId: string | null;
  selectedProtection: "basic" | "standard" | "full";
  selectedExtras: Record<string, number>;
}

const initialState: BookingSearchState = {
  pickupLocation: "",
  dropoffLocation: "",
  differentDropoff: false,
  pickupDate: "",
  pickupTime: "10:00",
  dropoffDate: "",
  dropoffTime: "10:00",
  driverAge: "30",
  countryOfResidence: "Egypt",

  filters: INITIAL_FILTERS,
  sortBy: "price-asc",

  selectedVehicleId: null,
  selectedProtection: "standard",
  selectedExtras: {},
};

export const bookingSearchSlice = createSlice({
  name: "bookingSearch",
  initialState,
  reducers: {
    setSearchParams: (
      state,
      action: PayloadAction<Partial<Omit<BookingSearchState, "filters" | "sortBy">>>
    ) => {
      Object.assign(state, action.payload);
      if (!action.payload.dropoffLocation && action.payload.pickupLocation && !state.differentDropoff) {
        state.dropoffLocation = action.payload.pickupLocation;
      }
    },
    setFilters: (state, action: PayloadAction<FilterState>) => {
      state.filters = action.payload;
    },
    resetFilters: (state) => {
      state.filters = INITIAL_FILTERS;
    },
    setSortBy: (state, action: PayloadAction<SortOption>) => {
      state.sortBy = action.payload;
    },
    setSelectedVehicleId: (state, action: PayloadAction<string | null>) => {
      state.selectedVehicleId = action.payload;
    },
    setSelectedProtection: (state, action: PayloadAction<"basic" | "standard" | "full">) => {
      state.selectedProtection = action.payload;
    },
    setSelectedExtras: (state, action: PayloadAction<Record<string, number>>) => {
      state.selectedExtras = action.payload;
    },
  },
});

export const {
  setSearchParams,
  setFilters,
  resetFilters,
  setSortBy,
  setSelectedVehicleId,
  setSelectedProtection,
  setSelectedExtras,
} = bookingSearchSlice.actions;

export default bookingSearchSlice.reducer;
