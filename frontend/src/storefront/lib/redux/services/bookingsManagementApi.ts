import { baseApi } from "./baseApi";
import type { Booking } from "@storefront/types/admin";
import type { BookingsQueryFilters, PaginatedBookingsResult } from "@storefront/features/bookings/data/mockBookings";

export const bookingsManagementApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBookings: builder.query<PaginatedBookingsResult, BookingsQueryFilters | void>({
      query: (params) => ({ url: "/bookings", params: params || {} }),
      providesTags: ["Bookings"],
    }),
    getBookingDetails: builder.query<Booking, string>({
      query: (id) => `/bookings/${encodeURIComponent(id)}`,
      transformResponse: (response: { data: Booking }) => response.data,
      providesTags: ["Bookings"],
    }),
    cancelBooking: builder.mutation<Booking, { bookingId: string; reason?: string }>({
      query: ({ bookingId, reason }) => ({
        url: `/bookings/${encodeURIComponent(bookingId)}/cancel`,
        method: "POST",
        body: { reason },
      }),
      transformResponse: (response: { data: Booking }) => response.data,
      invalidatesTags: ["Bookings", "Vehicles", "Admin"],
    }),
    updateBookingStatus: builder.mutation<Booking, { bookingId: string; status: Booking["status"] }>({
      query: ({ bookingId, status }) => ({
        url: `/bookings/${encodeURIComponent(bookingId)}/status`,
        method: "PATCH",
        body: { status },
      }),
      transformResponse: (response: { data: Booking }) => response.data,
      invalidatesTags: ["Bookings", "Vehicles", "Admin"],
    }),
  }),
});

export const {
  useGetBookingsQuery,
  useGetBookingDetailsQuery,
  useCancelBookingMutation,
  useUpdateBookingStatusMutation,
} = bookingsManagementApi;
