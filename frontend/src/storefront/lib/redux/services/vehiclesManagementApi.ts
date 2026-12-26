import { baseApi } from "./baseApi";
import type { Vehicle } from "@storefront/types/admin";
import type { VehiclesQueryFilters, PaginatedVehiclesResult } from "@storefront/features/vehicles/data/mockVehicles";

export const vehiclesManagementApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getManagedVehicles: builder.query<PaginatedVehiclesResult, VehiclesQueryFilters | void>({
      query: (filters) => ({ url: "/vehicles", params: filters || {} }),
      providesTags: [{ type: "Admin", id: "VEHICLES_LIST" }, "Vehicles"],
    }),
    getVehicleDetails: builder.query<Vehicle, string>({
      query: (id) => `/vehicles/${encodeURIComponent(id)}?mode=management`,
      transformResponse: (response: { data: Vehicle }) => response.data,
      providesTags: (_res, _err, id) => [{ type: "Admin", id: `veh-${id}` }],
    }),
    createVehicle: builder.mutation<Vehicle, Omit<Vehicle, "id" | "createdAt">>({
      query: (body) => ({ url: "/vehicles", method: "POST", body }),
      transformResponse: (response: { data: Vehicle }) => response.data,
      invalidatesTags: ["Admin", "Vehicles"],
    }),
    updateVehicle: builder.mutation<Vehicle, { id: string; payload: Partial<Vehicle> }>({
      query: ({ id, payload }) => ({ url: `/vehicles/${encodeURIComponent(id)}`, method: "PUT", body: payload }),
      transformResponse: (response: { data: Vehicle }) => response.data,
      invalidatesTags: ["Admin", "Vehicles"],
    }),
    toggleVehicleActive: builder.mutation<Vehicle, string>({
      query: (id) => ({ url: `/vehicles/${encodeURIComponent(id)}/toggle`, method: "PATCH" }),
      transformResponse: (response: { data: Vehicle }) => response.data,
      invalidatesTags: ["Admin", "Vehicles"],
    }),
    bulkUpdateVehicles: builder.mutation<{ updatedCount: number; savedForFuture: boolean }, {
      filters: { companyId?: string; category?: string; search?: string; status?: string };
      changes: { photoId?: string; fuelPolicy?: string; deliveryPolicy?: string; specifications?: Record<string, string> };
      saveForFuture: boolean;
    }>({
      query: (body) => ({ url: '/vehicles/bulk-update', method: 'POST', body }),
      transformResponse: (response: { data: { updatedCount: number; savedForFuture: boolean } }) => response.data,
      invalidatesTags: ['Admin', 'Vehicles'],
    }),
    deleteVehicle: builder.mutation<{ id: string; deleted: boolean }, string>({
      query: (id) => ({ url: `/vehicles/${encodeURIComponent(id)}`, method: "DELETE" }),
      transformResponse: (response: { data: { id: string; deleted: boolean } }) => response.data,
      invalidatesTags: ["Admin", "Vehicles"],
    }),
    bulkUpdateSecurityDeposit: builder.mutation<{ updatedCount: number; success: boolean }, {
      targetType: 'ALL_FLEET' | 'BY_COMPANY' | 'BY_BRANCH' | 'BY_COUNTRY' | 'SELECTED_ONLY';
      companyId?: string;
      branchId?: string;
      country?: string;
      vehicleIds?: string[];
      securityDeposit: number;
      securityDepositPolicy?: string | null;
    }>({
      query: (body) => ({ url: '/pricing/security-deposits/bulk', method: 'POST', body }),
      transformResponse: (response: { data: { updatedCount: number; success: boolean } }) => response.data,
      invalidatesTags: ['Admin', 'Vehicles'],
    }),
    updateVehicleSecurityDeposit: builder.mutation<Vehicle, { id: string; securityDeposit: number; securityDepositPolicy?: string | null }>({
      query: ({ id, ...body }) => ({ url: `/pricing/security-deposits/${encodeURIComponent(id)}`, method: 'PUT', body }),
      transformResponse: (response: { data: Vehicle }) => response.data,
      invalidatesTags: ['Admin', 'Vehicles'],
    }),
  }),
});

export const {
  useGetManagedVehiclesQuery: useGetVehiclesQuery,
  useGetVehicleDetailsQuery, useCreateVehicleMutation, useUpdateVehicleMutation,
  useToggleVehicleActiveMutation, useDeleteVehicleMutation,
  useBulkUpdateVehiclesMutation,
  useBulkUpdateSecurityDepositMutation,
  useUpdateVehicleSecurityDepositMutation,
} = vehiclesManagementApi;
