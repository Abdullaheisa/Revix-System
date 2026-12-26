export function getActiveSiteSlug(pathnameOverride?: string): string {
  const source =
    pathnameOverride ?? (typeof window !== "undefined" ? window.location.pathname : "");
  const match = source.match(/\/site\/([^/]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : "";
}

export function withSitePrefix(path: string, currentPathname?: string): string {
  const slug = getActiveSiteSlug(currentPathname);
  if (!slug) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `/site/${slug}`;
  if (normalized === "/booking/results" || normalized.startsWith("/booking/results?")) {
    return `/site/${slug}/results${normalized.slice("/booking/results".length)}`;
  }
  if (normalized === "/booking/checkout" || normalized.startsWith("/booking/checkout?")) {
    return `/site/${slug}/checkout${normalized.slice("/booking/checkout".length)}`;
  }
  if (normalized.startsWith("/booking/cars/")) {
    return `/site/${slug}/cars/${normalized.slice("/booking/cars/".length)}`;
  }
  if (normalized === "/booking" || normalized.startsWith("/booking?")) {
    return `/site/${slug}/results${normalized.slice("/booking".length)}`;
  }
  if (normalized === "/manage-booking" || normalized.startsWith("/manage-booking?")) {
    return `/site/${slug}/my-bookings${normalized.slice("/manage-booking".length)}`;
  }
  if (normalized.startsWith("/manage-booking/")) {
    return `/site/${slug}/my-bookings/${normalized.slice("/manage-booking/".length)}`;
  }
  if (normalized.startsWith("/site/")) return normalized;
  return `/site/${slug}${normalized}`;
}
