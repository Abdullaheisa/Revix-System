import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";
import { refreshSession, savedAccessToken } from "@storefront/lib/api/session";
import { setCredentials } from "../slices/authSlice";

const rawBaseQuery = fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1",
    credentials: "include",
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState;
      const token = typeof window !== "undefined" ? savedAccessToken() : state.auth?.accessToken;

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }

      return headers;
    },
  });

export const baseApi = createApi({
  reducerPath: "baseApi",
  refetchOnMountOrArgChange: true,
  baseQuery: async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);
    const code = (result.error?.data as { error?: { code?: string } })?.error?.code;
    if (result.error?.status === 401 && ["TOKEN_EXPIRED", "INVALID_TOKEN", "UNAUTHORIZED"].includes(code || "")) {
      if (await refreshSession()) {
        const accessToken = savedAccessToken();
        const user = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("revix_user") || "null") : null;
        if (accessToken && user) api.dispatch(setCredentials({ accessToken, user }));
        result = await rawBaseQuery(args, api, extraOptions);
      }
    }
    return result;
  },
  tagTypes: ["Auth", "Admin", "Bookings", "Vehicles"],
  endpoints: () => ({}),
});
