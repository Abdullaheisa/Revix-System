const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";
let refreshInFlight: Promise<boolean> | null = null;

export function savedAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const token = localStorage.getItem("revix_access_token");
    return token && !token.startsWith("mock-token-") ? token : null;
  } catch { return null; }
}

/** Checks JWT `exp` claim locally (with clock skew) to avoid using stale tokens. */
export function isJwtExpired(token: string | null | undefined, skewSeconds = 10): boolean {
  if (!token || token.startsWith("mock-token-")) return true;
  const parts = token.split(".");
  if (parts.length !== 3) return true;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== "number") return false;
    return payload.exp <= Math.floor(Date.now() / 1000) + skewSeconds;
  } catch {
    return true;
  }
}

export function clearSavedSession(): void {
  if (typeof window === "undefined") return;
  for (const key of ['revix_access_token', 'revix_user', 'revix_auth_session']) {
    try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
  }
  try {
    Object.keys(sessionStorage).filter((key) => key.startsWith("revix_booking_email:"))
      .forEach((key) => sessionStorage.removeItem(key));
  } catch { /* Storage may be unavailable. */ }
  window.dispatchEvent(new CustomEvent("revix_auth_updated", { detail: null }));
}

export async function signOutSession(): Promise<void> {
  clearSavedSession();
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST", credentials: "include", signal: AbortSignal.timeout(10000),
    });
  } catch {
    // Local logout still takes effect when the server cannot be reached.
  }
}

async function performRefresh(previousToken: string): Promise<boolean> {
  try {
    // Re-check inside lock in case another tab already rotated and stored a fresh token.
    const latestBeforeFetch = savedAccessToken();
    if (!latestBeforeFetch) return false;
    if (latestBeforeFetch !== previousToken && !isJwtExpired(latestBeforeFetch)) {
      return true;
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST", credentials: "include", headers: { Accept: "application/json" },
    });
    // A refresh response must not restore a signed-out session or replace a newer login.
    const currentAfterFetch = savedAccessToken();
    if (currentAfterFetch !== previousToken) {
      return Boolean(currentAfterFetch && !isJwtExpired(currentAfterFetch));
    }
    if (response.status >= 500 || response.status === 429) return false;
    const json = await response.json();
    const currentAfterJson = savedAccessToken();
    if (currentAfterJson !== previousToken) {
      return Boolean(currentAfterJson && !isJwtExpired(currentAfterJson));
    }
    const accessToken = json?.data?.tokens?.accessToken;
    const user = json?.data?.user || json?.data?.admin;
    if (response.ok && accessToken && user) {
      localStorage.setItem("revix_access_token", accessToken);
      localStorage.setItem("revix_user", JSON.stringify(user));
      window.dispatchEvent(new CustomEvent("revix_auth_updated", { detail: { accessToken, user } }));
      return true;
    }
    const errorCode = json?.error?.code || json?.code;
    if (errorCode === "REFRESH_IN_PROGRESS") {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const syncedToken = savedAccessToken();
      return Boolean(syncedToken && !isJwtExpired(syncedToken));
    }
    clearSavedSession();
  } catch {
    // A network failure must not discard an otherwise recoverable session.
  }
  return false;
}

export function refreshSession(): Promise<boolean> {
  const previousToken = savedAccessToken();
  if (!previousToken) return Promise.resolve(false);
  if (refreshInFlight) return refreshInFlight;

  const runRefresh = (): Promise<boolean> => {
    if (typeof navigator !== "undefined" && navigator.locks?.request) {
      return navigator.locks.request("revix_auth_refresh_lock", async () => performRefresh(previousToken)) as unknown as Promise<boolean>;
    }
    return performRefresh(previousToken);
  };

  const promise = runRefresh().finally(() => { refreshInFlight = null; });
  refreshInFlight = promise;
  return promise;
}
