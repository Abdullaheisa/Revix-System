"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@storefront/i18n/navigation";

const LOCALE_COOKIE = "NEXT_LOCALE";

function getPreferredLocale(): "en" | "ar" | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=(en|ar)(?:;|$)/);
  return match?.[1] === "ar" || match?.[1] === "en" ? match[1] : null;
}

export function LocaleHistorySync() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const preferredLocale = getPreferredLocale();
    if (!preferredLocale || preferredLocale === locale) return;

    // App Router may restore a cached page from an older locale when the user
    // presses Back. Replace that history entry with the same route in the
    // most recently selected locale, while keeping search and hash state.
    const currentSuffix = `${window.location.search}${window.location.hash}`;
    router.replace(`${pathname}${currentSuffix}`, {
      locale: preferredLocale,
      scroll: false,
    });
  }, [locale, pathname, router]);

  return null;
}

export function persistPreferredLocale(locale: "en" | "ar") {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}
