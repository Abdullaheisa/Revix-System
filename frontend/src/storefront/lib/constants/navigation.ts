 export interface PlannedNavItem {
  readonly key: string;
  readonly href: string;
  readonly kind: "route" | "anchor" | "cta";
}

/**
 * Navigation items for PartnershipNavbar.
 * The partnership landing page is now located at /partner.
 */
export const PARTNERSHIP_NAV_ITEMS: readonly PlannedNavItem[] = [
  { key: "home", href: "/partner", kind: "route" },
  { key: "presence", href: "/presence", kind: "route" },
  { key: "network", href: "/network", kind: "route" },
  { key: "benchmarking", href: "/benchmarking", kind: "route" },
  { key: "contact", href: "/contact", kind: "route" },
  { key: "becomePartner", href: "/partner#partnership-form", kind: "anchor" },
  { key: "rentACar", href: "/", kind: "cta" },
] as const;

/**
 * Navigation items for BookingNavbar.
 * The customer booking home page is located at / (and /booking).
 */
export const BOOKING_NAV_ITEMS: readonly PlannedNavItem[] = [
  { key: "startBooking", href: "/", kind: "route" },
  { key: "manageBooking", href: "/manage-booking", kind: "route" },
  { key: "partnerWithUs", href: "/partner", kind: "route" },
] as const;
