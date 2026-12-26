import { baseApi } from "./baseApi";
import { resolveAssetUrl } from "@/store/api/baseApi";
import type {
  VehicleFleetItem,
  VehicleSearchParams,
  AvailableFilters,
} from "@storefront/app/[locale]/(booking)/booking/results/_components/types";
import type { StationOption } from "@storefront/app/[locale]/(booking)/booking/_components/types";
import type { Booking } from "@storefront/types/admin";

function getActiveSiteSlug(): string {
  if (typeof window === "undefined") return "";
  const match = window.location.pathname.match(/\/site\/([^/]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : "";
}

function extractLocationCode(raw: string): string {
  const trimmed = (raw || "").trim();
  const parenMatch = trimmed.match(/\(([A-Z]{3})\)/i);
  return parenMatch?.[1] ? parenMatch[1].toUpperCase() : trimmed;
}

export interface VehiclesResponse {
  data: VehicleFleetItem[];
  totalCount: number;
  total?: number;
  availableFilters?: AvailableFilters;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface CreateBookingPayload {
  vehicleId: string;
  pickupLocation: string;
  dropoffLocation: string;
  address?: string;
  pickupDate: string;
  pickupTime: string;
  dropoffDate: string;
  dropoffTime: string;
  owningCompanyId?: string;
  owningCompanyName?: string;
  driverAge?: number | string;
  countryOfResidence?: string;
  protectionTier: string;
  extras: Record<string, number>;
  promoCode?: string;
  idempotencyKey?: string;
  currency?: string;
  expectedTotal?: number;
  driver: {
    title: string;
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    phoneCode: string;
    phoneNumber: string;
    country: string;
    flightNumber?: string;
  };
}

export interface BookingResponse {
  bookingReference: string;
  status: "Confirmed" | "Pending";
  createdAt: string;
  totalAmount: number;
  currency?: string;
  owningCompanyId?: string;
  owningCompanyName?: string;
  financialBreakdown?: {
    currency: string;
    durationDays: number;
    vehicleDailyRate: number;
    supplierDailyRate: number;
    vehicleOnlyTotal: number;
    paidExtrasTotal: number;
    platformCommissionAmount: number;
    supplierNetTotal: number;
    discountTotal: number;
    grandTotal: number;
  };
  auth?: {
    accountStatus: "EXISTING_VERIFIED" | "CREATED";
    accessToken?: string;
    user?: {
      id: string;
      email: string;
      fullName: string;
      role: string;
      phone?: string;
      country?: string;
      status: string;
      createdAt: string;
    };
  } | null;
  booking?: Booking;
  vehicle: VehicleFleetItem;
}

interface StorebackOffer {
  vehicleId: string;
  displayName: string;
  category: string;
  imageUrl: string | null;
  companyName: string;
  specifications: {
    seats: number;
    doors: number;
    fuel: string;
    transmission: string;
    airConditioning: boolean;
    suitcases?: number;
    bags?: number;
  };
  mileagePolicy?: string;
  fuelPolicy?: string;
  instantConfirmation?: boolean;
  pricing?: {
    currency: string;
    durationDays?: number;
    dailyRate?: number;
    totalPrice?: number;
    rates?: Array<{ amount: number; dailyEquivalent: number }>;
  };
  securityDeposit?: {
    amount: number;
    currency: string;
    required: boolean;
    refundable: boolean;
    policy?: string;
  };
  availableExtras?: Array<{
    id: string;
    nameAr: string;
    nameEn: string;
    descriptionAr?: string | null;
    descriptionEn?: string | null;
    pricingType: "per_day" | "per_booking";
    price: number;
    maxQuantity: number;
  }>;
}

function mapOfferToVehicleItem(o: StorebackOffer): VehicleFleetItem {
  const daily =
    o.pricing?.dailyRate ?? o.pricing?.rates?.[0]?.dailyEquivalent ?? 0;
  const durationDays = o.pricing?.durationDays ?? 1;
  const total = o.pricing?.totalPrice ?? daily * durationDays;
  const currency = o.pricing?.currency ?? "SAR";
  const seats = o.specifications?.seats ?? 5;
  const doors = o.specifications?.doors ?? 4;
  const suitcases = o.specifications?.suitcases ?? o.specifications?.bags ?? 2;
  const fuel = o.specifications?.fuel || "Petrol";
  const transmission = o.specifications?.transmission || "Automatic";
  const airConditioning = o.specifications?.airConditioning ?? true;
  const specs = {
    seats,
    doors,
    suitcases,
    fuel,
    transmission,
    airConditioning,
  };
  const extras = (o.availableExtras ?? []).map((e) => ({
    id: e.id,
    name: e.nameEn,
    nameAr: e.nameAr,
    description: e.descriptionEn || "",
    descriptionAr: e.descriptionAr || "",
    price: e.price,
    pricingType: e.pricingType,
    pricingBasis: e.pricingType === "per_booking" ? "PER_BOOKING" : "PER_DAY",
    maxQuantity: e.maxQuantity,
  }));

  const resolvedImageUrl = o.imageUrl ? resolveAssetUrl(o.imageUrl) : "/images/fleet/fleet-sedan.png";
  return {
    id: o.vehicleId,
    displayName: o.displayName,
    title: o.displayName,
    category: o.category || "Economy",
    imageUrl: resolvedImageUrl,
    imageSrc: resolvedImageUrl,
    companyName: o.companyName,
    specs,
    specifications: { ...specs, bags: suitcases },
    fuelPolicy: o.fuelPolicy || "Same to same",
    deliveryPolicy: "Meet & Greet",
    mileagePolicy: o.mileagePolicy || "Unlimited",
    address: "",
    inclusions: [],
    freeCancellation: true,
    instantConfirmation: Boolean(o.instantConfirmation),
    promotions: [],
    badges: [],
    durationDays,
    dailyRate: daily,
    totalPrice: total,
    currency,
    securityDeposit: o.securityDeposit?.amount ?? 0,
    securityDepositPolicy: o.securityDeposit?.policy ?? null,
    depositCurrency: o.securityDeposit?.currency ?? currency,
    hasExtras: extras.length > 0,
    availableExtrasCount: extras.length,
    availableExtras: extras,
  } as unknown as VehicleFleetItem;
}

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVehicles: builder.query<VehiclesResponse, VehicleSearchParams | void>({
      query: (params) => {
        const slug = getActiveSiteSlug();
        const p = (params || {}) as Record<string, string | undefined>;
        const pickup = p.pickup || p.pickupLocation || "";
        const pickupDate = p.pickupDate || "";
        const dropoffDate = p.dropoffDate || "";
        if (slug && pickup && pickupDate && dropoffDate) {
          const normalizedPickup = extractLocationCode(pickup);
          const normalizedDropoff = extractLocationCode(p.dropoff || p.dropoffLocation || pickup);
          return {
            url: `/storefront/${encodeURIComponent(slug)}/offers`,
            params: {
              pickup_location: normalizedPickup,
              return_location: normalizedDropoff,
              pickup_date: pickupDate,
              return_date: dropoffDate,
              pickup_time: p.pickupTime || "10:00",
              return_time: p.dropoffTime || "10:00",
              driver_age: p.driverAge || 30,
              limit: 50,
            },
          };
        }
        return slug
          ? { url: `/storefront/${encodeURIComponent(slug)}/catalog`, params: { limit: 50 } }
          : { url: "/search/vehicles", params: params || {} };
      },
      transformResponse: (response: { data?: { data?: StorebackOffer[] } | StorebackOffer[]; totalCount?: number }) => {
        const rawList = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];
        const mapped = rawList.map(mapOfferToVehicleItem);
        return {
          data: mapped,
          totalCount: response?.totalCount ?? mapped.length,
          total: mapped.length,
        };
      },
      providesTags: ["Vehicles"],
    }),
    getVehicleById: builder.query<
      VehicleFleetItem & {
        availableExtras?: Array<{
          id: string;
          name: string;
          nameAr?: string;
          price: number;
          pricingBasis?: string;
          pricingType?: string;
          maxQuantity?: number;
        }>;
        includedFeatures?: unknown[];
      },
      string | { id: string; pickupDate?: string; dropoffDate?: string; pickupTime?: string; dropoffTime?: string; driverAge?: string; dropoffLocation?: string }
    >({
      query: (arg) => {
        const slug = getActiveSiteSlug();
        const obj = typeof arg === "string" ? { id: arg } : arg;
        const { id } = obj;
        if (slug) {
          const urlParams =
            typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
          const pickup =
            extractLocationCode(
              obj.dropoffLocation || urlParams?.get("pickup") || "",
            );
          const pickupDate = obj.pickupDate || urlParams?.get("pickupDate") || "";
          const dropoffDate = obj.dropoffDate || urlParams?.get("dropoffDate") || "";
          if (pickup && pickupDate && dropoffDate) {
            return {
              url: `/storefront/${encodeURIComponent(slug)}/offers`,
              params: {
                pickup_location: pickup,
                return_location: extractLocationCode(urlParams?.get("dropoff") || pickup),
                pickup_date: pickupDate,
                return_date: dropoffDate,
                pickup_time: obj.pickupTime || urlParams?.get("pickupTime") || "10:00",
                return_time: obj.dropoffTime || urlParams?.get("dropoffTime") || "10:00",
                driver_age: obj.driverAge || urlParams?.get("driverAge") || 30,
                limit: 50,
              },
            };
          }
          return { url: `/storefront/${encodeURIComponent(slug)}/catalog`, params: { limit: 50 } };
        }
        return { url: `/vehicles/${encodeURIComponent(id)}`, params: { mode: "offer" } };
      },
      transformResponse: (response: { data?: { data?: StorebackOffer[] } | StorebackOffer }, _meta, arg) => {
        const id = typeof arg === "string" ? arg : arg.id;
        const raw = response?.data;
        if (raw && !Array.isArray(raw) && "data" in raw && Array.isArray(raw.data)) {
          const found = raw.data.find((o) => o.vehicleId === id) ?? raw.data[0];
          return found ? mapOfferToVehicleItem(found) : ({} as VehicleFleetItem);
        }
        return raw ? mapOfferToVehicleItem(raw as StorebackOffer) : ({} as VehicleFleetItem);
      },
      providesTags: ["Vehicles"],
    }),
    searchStations: builder.query<StationOption[], string>({
      query: (q) => {
        const slug = getActiveSiteSlug();
        return slug
          ? { url: `/storefront/${encodeURIComponent(slug)}/locations` }
          : { url: "/stations", params: { q: q.trim() } };
      },
      transformResponse: (
        response: {
          data: Array<{
            id: string;
            code: string;
            name: string;
            nameAr?: string;
            city?: string;
            country?: string;
            type?: string;
            companyName?: string;
          }>;
        },
        _meta,
        q,
      ) => {
        const list = Array.isArray(response?.data) ? response.data : [];
        const needle = (q || "").trim().toLowerCase();
        const filtered = needle
          ? list.filter(
              (s) =>
                s.name?.toLowerCase().includes(needle) ||
                s.nameAr?.toLowerCase().includes(needle) ||
                s.code?.toLowerCase().includes(needle) ||
                s.city?.toLowerCase().includes(needle),
            )
          : list;
        return filtered.map((s) => ({
          id: s.id,
          code: s.code,
          name: s.name,
          nameAr: s.nameAr || s.name,
          fullLabel: s.name,
          city: s.city || s.name,
          country: s.country || "SA",
          type: s.type || "city",
          companyName: s.companyName || "",
        })) as unknown as StationOption[];
      },
    }),
    createBooking: builder.mutation<BookingResponse, CreateBookingPayload>({
      query: (body) => {
        const slug = getActiveSiteSlug();
        if (!slug) {
          return { url: "/bookings", method: "POST", body };
        }
        const selectedExtras = Object.entries(body.extras || {})
          .filter(([, qty]) => qty > 0)
          .map(([id, quantity]) => ({ id, quantity }));
        return {
          url: `/storefront/${encodeURIComponent(slug)}/bookings`,
          method: "POST",
          body: {
            pickup_location: extractLocationCode(body.pickupLocation),
            return_location: extractLocationCode(body.dropoffLocation || body.pickupLocation),
            pickup_date: body.pickupDate,
            return_date: body.dropoffDate,
            pickup_time: body.pickupTime,
            return_time: body.dropoffTime,
            driver_age: Number(body.driverAge) || 30,
            vehicle_id: body.vehicleId,
            selected_extras: selectedExtras,
            expected_total: body.expectedTotal ?? 0,
            currency: body.currency || "SAR",
            customer: {
              first_name: body.driver.firstName,
              last_name: body.driver.lastName,
              email: body.driver.email,
              phone: `${body.driver.phoneCode}${body.driver.phoneNumber}`,
              country_of_residence: body.driver.country || "SA",
              flight_number: body.driver.flightNumber || undefined,
            },
          },
        };
      },
      transformResponse: (response: {
        data: BookingResponse & {
          booking?: {
            bookingReference?: string;
            status?: string;
            pricing?: { currency?: string; grandTotal?: number; totalPrice?: number };
          };
          whatsappUrl?: string | null;
        };
      }) => {
        const raw = response.data;
        if (raw && !raw.bookingReference && raw.booking?.bookingReference) {
          const grandTotal = raw.booking.pricing?.grandTotal ?? raw.booking.pricing?.totalPrice ?? raw.totalAmount ?? 0;
          const currency = raw.booking.pricing?.currency ?? raw.currency ?? "SAR";
          return {
            ...raw,
            bookingReference: raw.booking.bookingReference,
            status: raw.booking.status === "CONFIRMED" ? "Confirmed" : "Pending",
            totalAmount: grandTotal,
            currency,
            financialBreakdown: {
              ...(raw.financialBreakdown ?? {
                currency,
                durationDays: 1,
                vehicleDailyRate: grandTotal,
                supplierDailyRate: grandTotal,
                vehicleOnlyTotal: grandTotal,
                paidExtrasTotal: 0,
                platformCommissionAmount: 0,
                supplierNetTotal: grandTotal,
                discountTotal: 0,
                grandTotal,
              }),
              currency,
              grandTotal,
            },
          } as BookingResponse;
        }
        return raw;
      },
      invalidatesTags: (_result, error) => (error ? [] : ["Vehicles", "Bookings", "Admin"]),
    }),
    lookupBooking: builder.query<Booking, { reference: string; email?: string }>({
      query: (params) => {
        const slug = getActiveSiteSlug();
        return slug
          ? {
              url: `/storefront/${encodeURIComponent(slug)}/bookings/lookup`,
              method: "POST",
              body: { reference: params.reference, email: params.email || "" },
            }
          : { url: "/bookings/lookup", params };
      },
      transformResponse: (response: { data: Booking }) => response.data,
      providesTags: ["Bookings"],
    }),
    getMyBookings: builder.query<Booking[], { email?: string } | void>({
      query: (params) => {
        const slug = getActiveSiteSlug();
        return slug
          ? { url: `/storefront/${encodeURIComponent(slug)}/bookings/my` }
          : { url: "/bookings/my-bookings", params: params || {} };
      },
      transformResponse: (response: { data: Booking[] }) => response.data,
      providesTags: ["Bookings"],
    }),
    cancelCustomerBooking: builder.mutation<Booking, { idOrRef: string; reason?: string }>({
      query: ({ idOrRef, reason }) => ({
        url: `/bookings/${encodeURIComponent(idOrRef)}/cancel`,
        method: "POST",
        body: { reason },
      }),
      transformResponse: (response: { data: Booking }) => response.data,
      invalidatesTags: ["Bookings", "Vehicles", "Admin"],
    }),
  }),
});

export const {
  useGetVehiclesQuery,
  useGetVehicleByIdQuery,
  useSearchStationsQuery,
  useCreateBookingMutation,
  useLookupBookingQuery,
  useGetMyBookingsQuery,
  useCancelCustomerBookingMutation,
} = bookingApi;
