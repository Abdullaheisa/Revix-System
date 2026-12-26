export interface DriverDetailsData {
  title: "Mr" | "Mrs" | "Ms" | "Dr";
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phoneCode: string;
  phoneNumber: string;
  country: string;
  flightNumber?: string;
  rememberMe?: boolean;
  agreeTerms?: boolean;
  promoSubscribe?: boolean;
  specialRequests?: string;
}

export interface BookingConfirmationSummary {
  bookingReference: string;
  status: "Confirmed" | "Pending";
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  dropoffDate: string;
  totalAmount: number;
  currency: string;
  driverName: string;
  driverEmail: string;
}
