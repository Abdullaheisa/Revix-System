import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "OPERATOR"
  | "COMPANY"
  | "PARTNER"
  | "CUSTOMER"
  | "USER";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  companyId?: string | null;
  companyName?: string | null;
  phone?: string | null;
  address?: string | null;
  avatarUrl?: string | null;
  country?: string | null;
  city?: string | null;
  ownerName?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
}

export type AppUser = AdminUser;

/**
 * Intelligent redirection resolver based on the user's role:
 * - Admin roles -> /admin
 * - Company/Partner roles -> /company
 * - Customer/User roles -> /manage-booking
 */
export function getPortalRouteForRole(_role?: string | null): string {
  // Storefront websites are strictly customer-facing (no admin/company portals).
  return "/manage-booking";
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  tokenType?: string;
}

export interface AuthState {
  user: AdminUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

// Safely load initial auth state from localStorage in browser
export const getInitialAuthState = (): AuthState => {
  if (typeof window === "undefined") {
    return {
      user: null,
      accessToken: null,
      isAuthenticated: false,
    };
  }

  try {
    const savedToken = localStorage.getItem("revix_access_token");
    const savedUser = localStorage.getItem("revix_user");
    if (savedToken && savedUser && !savedToken.startsWith("mock-token-")) {
      return {
        accessToken: savedToken,
        user: JSON.parse(savedUser) as AdminUser,
        isAuthenticated: true,
      };
    }
    if (savedToken?.startsWith("mock-token-")) {
      localStorage.removeItem("revix_access_token");
      localStorage.removeItem("revix_user");
    }
  } catch {
    // Ignore JSON parse or storage errors
  }

  return {
    user: null,
    accessToken: null,
    isAuthenticated: false,
  };
};

export const authSlice = createSlice({
  name: "auth",
  initialState: getInitialAuthState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: AdminUser; accessToken: string }>
    ) => {
      const { user, accessToken } = action.payload;
      state.user = user;
      state.accessToken = accessToken;
      state.isAuthenticated = true;

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("revix_access_token", accessToken);
          localStorage.setItem("revix_user", JSON.stringify(user));
        } catch {
          // Ignore storage quota/permission errors
        }
      }
    },
    updateUser: (state, action: PayloadAction<AdminUser>) => {
      state.user = action.payload;
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("revix_user", JSON.stringify(action.payload));
        } catch {
          // Ignore
        }
      }
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;

      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem("revix_access_token");
          localStorage.removeItem("revix_user");
          localStorage.removeItem("revix_auth_session");
        } catch {
          // Ignore
        }
      }
    },
  },
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;

