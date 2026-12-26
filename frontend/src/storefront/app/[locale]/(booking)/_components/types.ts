export interface VehicleSpecs {
  seats: number;
  doors: number;
  suitcases: string | number;
  ac: boolean;
  fuel: string;
  transmission: "Automatic" | "Manual" | string;
}

export interface VehicleSupplier {
  name: string;
  logoSrc?: string;
  rating: number;
  pickupLocationBadge: string;
}

export interface SelectedVehicle {
  id: string;
  title: string;
  category: string;
  imageSrc: string;
  specs: VehicleSpecs;
  supplier: VehicleSupplier;
  dailyRate: number;
  totalDays: number;
  totalPrice: number;
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity?: number;
  dailyRate: number;
  totalDays: number;
  totalPrice: number;
  onRemove?: () => void;
  calculationNote?: string;
  amount?: number;
  isIncluded?: boolean;
  isDiscount?: boolean;
}

export interface BookingSearchCriteria {
  pickupLocation: string;
  dropoffLocation: string;
  differentDropoff: boolean;
  pickupDate: string;
  pickupTime: string;
  dropoffDate: string;
  dropoffTime: string;
  driverAge: number | string;
}
