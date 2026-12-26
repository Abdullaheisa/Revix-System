import { baseApi } from "./baseApi";

export interface CountryCoverageItem {
  code: string;
  name: string;
  nameAr: string;
  companiesCount: number;
  branchesCount: number;
  vehiclesCount: number;
}

export interface AdminDashboardResponse {
  kpis: {
    totalBookings: number;
    activeVehicles: number;
    totalVehicles: number;
    partnerCompanies: number;
    activeCompanies: number;
    totalBranches: number;
    activeCountries?: number;
    supportedCountries?: number;
    registeredCustomers: number;
    pendingPartnershipRequests: number;
    totalPartnershipRequests: number;
    grossBookingValue: number;
    currency: string;
  };
  countries?: CountryCoverageItem[];
  bookingStatusCounts: {
    confirmed: number;
    active: number;
    completed: number;
    cancelled: number;
    pending: number;
  };
  bookingSourceCounts: {
    revixWebsite: number;
    externalPartner: number;
    admin: number;
  };
  recentBookings: Array<{
    id: string;
    referenceNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    vehicleName: string;
    vehicleCategory: string;
    vehicleImageUrl: string;
    pickupLocation: string;
    dropoffLocation: string;
    branchName: string;
    pickupDate: string;
    returnDate: string;
    rentalDurationDays: number;
    status: string;
    paymentStatus: string;
    totalPrice: number;
    currency: string;
    createdAt: string;
  }>;
  recentPartnershipRequests: Array<{
    id: string;
    companyName: string;
    contactPerson: string;
    email: string;
    phone: string;
    city: string;
    fleetSize: number;
    status: "PENDING" | "APPROVED" | "REJECTED";
    createdAt?: string;
  }>;
  recentActivity: Array<{
    id: string;
    type: "booking" | "partnership" | "fleet";
    titleEn: string;
    titleAr: string;
    timestamp: string;
  }>;
}

export interface CompanyDashboardResponse {
  companyInfo: {
    id: string;
    name: string;
    city?: string;
    country?: string;
    currency?: string;
    branchesCount: number;
  };
  kpis: {
    totalVehicles: number;
    activeVehicles: number;
    maintenanceVehicles: number;
    totalBookings: number;
    totalBranches: number;
    totalEarnings: number;
    currency: string;
  };
  bookingStatusCounts: {
    confirmed: number;
    active: number;
    completed: number;
    cancelled: number;
  };
  recentBookings: Array<{
    id: string;
    reference: string;
    customerName: string;
    vehicleModel: string;
    pickupDate: string;
    returnDate: string;
    station: string;
    status: string;
    netEarnings: number;
    currency: string;
  }>;
  fleetSummary: Array<{
    id: string;
    plateNumber: string;
    model: string;
    category: string;
    fuel: string;
    transmission: string;
    status: "AVAILABLE" | "RENTED" | "MAINTENANCE";
    station: string;
    isAvailable: boolean;
  }>;
}

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminDashboardStats: builder.query<AdminDashboardResponse, string | void>({
      query: (period) => ({ url: "/dashboard/admin", params: period ? { period } : {} }),
      transformResponse: (response: { data: AdminDashboardResponse }) => response.data,
      providesTags: ["Admin", "Bookings", "Vehicles"],
    }),
    getCompanyDashboardStats: builder.query<CompanyDashboardResponse, { companyId?: string; period?: string } | void>({
      query: (params) => ({ url: "/dashboard/company", params: params || {} }),
      transformResponse: (response: { data: CompanyDashboardResponse }) => response.data,
      providesTags: ["Admin", "Bookings", "Vehicles"],
    }),
  }),
});
export const { useGetAdminDashboardStatsQuery, useGetCompanyDashboardStatsQuery } = dashboardApi;
