"use client";

import { useState, useEffect, type ReactNode } from "react";
import { setCredentials, logout, getInitialAuthState } from "./slices/authSlice";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "./store";
import { baseApi } from "./services/baseApi";

interface StoreProviderProps {
  children: ReactNode;
}

export default function StoreProvider({ children }: StoreProviderProps) {
  const [store] = useState<AppStore>(() => makeStore());

  useEffect(() => {
    // Remove contact details cached by older builds of the partnership form.
    try { localStorage.removeItem("revix_admin_partnership_requests_clean_v3"); } catch { /* Storage may be unavailable. */ }

    const clearSessionState = () => {
      const hadSession = store.getState().auth.isAuthenticated;
      store.dispatch(logout());
      if (hadSession) store.dispatch(baseApi.util.resetApiState());
    };
    const updateSession = (event: Event) => {
      const credentials = (event as CustomEvent).detail;
      if (credentials) store.dispatch(setCredentials(credentials));
      else clearSessionState();
    };
    window.addEventListener("revix_auth_updated", updateSession);
    const syncSavedSession = () => {
      const session = getInitialAuthState();
      if (session.user && session.accessToken) {
        store.dispatch(setCredentials({ user: session.user, accessToken: session.accessToken }));
      } else {
        clearSessionState();
      }
    };
    const syncStorage = (event: StorageEvent) => {
      if (event.key === null || ['revix_access_token', 'revix_user', 'revix_auth_session'].includes(event.key)) syncSavedSession();
    };
    syncSavedSession();
    window.addEventListener("storage", syncStorage);
    window.addEventListener("focus", syncSavedSession);
    return () => {
      window.removeEventListener("revix_auth_updated", updateSession);
      window.removeEventListener("storage", syncStorage);
      window.removeEventListener("focus", syncSavedSession);
    };
  }, [store]);
  return <Provider store={store}>{children}</Provider>;
}
