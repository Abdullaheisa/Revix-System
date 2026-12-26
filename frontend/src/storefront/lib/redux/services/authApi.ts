import { baseApi } from "./baseApi";
import type { AdminUser } from "../slices/authSlice";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ApiErrorResponse {
  code: string;
  message: string;
  details?: Array<{ field?: string; message: string }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiErrorResponse;
  meta?: {
    requestId: string;
    timestamp: string;
  };
}

export interface LoginResponseData {
  tokens: {
    accessToken: string;
    refreshToken?: string;
    expiresIn: number;
    tokenType: string;
  };
  admin?: AdminUser;
  user?: AdminUser;
}

export interface UpdateProfileRequest {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  ownerName?: string;
  companyName?: string;
  avatarUrl?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ProfileResponseData {
  admin: AdminUser;
  user: AdminUser;
}

export interface RegisterCustomerRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyResetTokenRequest {
  token: string;
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  email: string;
  newPassword: string;
}

export interface VerifyOnboardingRequest {
  token: string;
  email: string;
}

export interface VerifyOnboardingResponseData {
  valid: boolean;
  email: string;
  companyName: string;
  alreadyActivated: boolean;
}

export interface CompleteOnboardingRequest {
  token: string;
  email: string;
  password: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<LoginResponseData>, LoginRequest>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["Auth"],
    }),
    registerCustomer: builder.mutation<ApiResponse<LoginResponseData>, RegisterCustomerRequest>({
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
    forgotPassword: builder.mutation<
      ApiResponse<{ message: string }>,
      ForgotPasswordRequest
    >({
      query: (body) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),
    verifyResetToken: builder.mutation<
      ApiResponse<{ valid: boolean; email: string; accountType: string }>,
      VerifyResetTokenRequest
    >({
      query: (body) => ({
        url: "/auth/verify-reset-token",
        method: "POST",
        body,
      }),
    }),
    resetPassword: builder.mutation<ApiResponse<{ message: string }>, ResetPasswordRequest>({
      query: (body) => ({
        url: "/auth/reset-password",
        method: "POST",
        body,
      }),
    }),
    verifyOnboarding: builder.mutation<
      ApiResponse<VerifyOnboardingResponseData>,
      VerifyOnboardingRequest
    >({
      query: (body) => ({
        url: "/auth/verify-onboarding",
        method: "POST",
        body,
      }),
    }),
    completeOnboarding: builder.mutation<
      ApiResponse<LoginResponseData>,
      CompleteOnboardingRequest
    >({
      query: (body) => ({
        url: "/auth/complete-onboarding",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
    getMe: builder.query<ApiResponse<{ admin: AdminUser; user?: AdminUser }>, void>({
      query: () => "/auth/me",
      providesTags: ["Auth"],
    }),
    getProfile: builder.query<ApiResponse<ProfileResponseData>, void>({
      query: () => "/auth/profile",
      providesTags: ["Auth"],
    }),
    updateProfile: builder.mutation<ApiResponse<ProfileResponseData>, UpdateProfileRequest>({
      query: (body) => ({
        url: "/auth/profile",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
    changePassword: builder.mutation<ApiResponse<{ message: string }>, ChangePasswordRequest>({
      query: (body) => ({
        url: "/auth/profile/password",
        method: "PUT",
        body,
      }),
    }),
    logout: builder.mutation<ApiResponse<void>, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["Auth"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterCustomerMutation,
  useForgotPasswordMutation,
  useVerifyResetTokenMutation,
  useResetPasswordMutation,
  useVerifyOnboardingMutation,
  useCompleteOnboardingMutation,
  useGetMeQuery,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useLogoutMutation,
} = authApi;

