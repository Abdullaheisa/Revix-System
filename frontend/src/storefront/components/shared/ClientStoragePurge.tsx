"use client";

import { useEffect } from "react";

const OBSOLETE_KEYS = [
  "revix_admin_vehicles_clean_v3",
  "revix_admin_vehicles_store_clean_v3",
  "revix_admin_bookings_clean_v3",
  "revix_admin_bookings_store_clean_v3",
  "revix_vehicle_specifications_clean_v3",
  "revix_specs_catalog",
  "revix_admin_companies_clean_v3",
  "revix_admin_categories_clean_v3",
  "revix_admin_included_features_clean_v3",
  "revix_admin_paid_options_clean_v3",
  "revix_admin_specifications_clean_v3",
  "revix_admin_branches_clean_v3",
  "revix_admin_branches_store_clean_v3",
  "revix_company_branches_clean_v3",
];

export function ClientStoragePurge() {
  useEffect(() => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        for (const k of OBSOLETE_KEYS) {
          window.localStorage.removeItem(k);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  return null;
}
