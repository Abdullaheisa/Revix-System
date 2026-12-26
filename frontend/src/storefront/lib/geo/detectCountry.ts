import { COUNTRIES, type ResidenceCountry } from "@storefront/app/[locale]/(booking)/booking/_components/mockData";

export const RESIDENCE_COUNTRY_STORAGE_KEY = "dryyve_residence_country";

/**
 * Mapping of known IANA timezones to ISO country codes in our supported COUNTRIES list.
 * Provides instant 0ms, zero-permission, client-side offline detection.
 */
const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  // Arab / Gulf / Middle East
  "Africa/Cairo": "EG",
  "Africa/Tripoli": "EG",
  "Africa/Alexandria": "EG",
  "Asia/Riyadh": "SA",
  "Asia/Kuwait": "KW",
  "Asia/Dubai": "AE",
  "Asia/Qatar": "QA",
  "Asia/Bahrain": "BH",
  "Asia/Muscat": "OM",
  "Asia/Amman": "JO",
  "Africa/Casablanca": "MA",

  // Europe
  "Europe/Vienna": "AT",
  "Europe/Berlin": "DE",
  "Europe/Frankfurt": "DE",
  "Europe/Paris": "FR",
  "Europe/Rome": "IT",
  "Europe/London": "GB",
};

/**
 * 1. Resolves saved user selection.
 * Note: Per user specification, manual country choice is NOT persisted across page refreshes.
 * A refresh always reverts to the user's actual location (where they live).
 */
export function getSavedResidenceCountry(): ResidenceCountry | null {
  // Purposely returns null so refresh always re-detects user's real location
  return null;
}

/**
 * Clear any legacy saved residence country from localStorage
 */
export function clearSavedResidenceCountry(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(RESIDENCE_COUNTRY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * 2. Instant client-side detection based on the user's system timezone.
 * Requires 0 network requests and 0 browser permissions.
 */
export function detectCountryFromTimezone(): ResidenceCountry | null {
  if (typeof window === "undefined") return null;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      if (TIMEZONE_TO_COUNTRY[tz]) {
        const found = COUNTRIES.find((c) => c.code === TIMEZONE_TO_COUNTRY[tz]);
        if (found) return found;
      }
      if (tz.startsWith("America/")) {
        const found = COUNTRIES.find((c) => c.code === "US");
        if (found) return found;
      }
      if (tz.startsWith("Europe/")) {
        const found = COUNTRIES.find((c) => c.code === "DE") || COUNTRIES.find((c) => c.code === "GB");
        if (found) return found;
      }
    }
  } catch {
    // Graceful fallback
  }
  return null;
}

/**
 * 3. Background IP Geolocation lookup.
 * Uses lightweight HTTPS endpoint without prompting the user for GPS permissions.
 */
export async function detectCountryFromIP(): Promise<ResidenceCountry | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch("https://api.country.is/", {
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const data = await res.json();
      const code = data?.country?.toUpperCase();
      if (code) {
        const found = COUNTRIES.find((c) => c.code === code);
        if (found) return found;
      }
    }
  } catch {
    // Silent fallback
  }
  return null;
}

/**
 * Manual user country choice: In-memory only, NOT persisted across refreshes.
 */
export function saveResidenceCountry(_countryCode: string): void {
  // Intentionally no-op per user request: refreshes always re-detect where the user actually lives.
}
