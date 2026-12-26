"use client";

import { useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@storefront/i18n/navigation";
import { persistPreferredLocale } from "./LocaleHistorySync";

export interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className = "" }: LanguageSwitcherProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const isEnglish = locale === "en";
  const isArabic = locale === "ar";

  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const switchLocale = (nextLocale: "en" | "ar") => {
    if (nextLocale === locale) return;
    persistPreferredLocale(nextLocale);
    const suffix = `${window.location.search}${window.location.hash}`;
    // A language change is the same page state, not a new history entry.
    router.replace(`${normalizedPath}${suffix}`, { locale: nextLocale, scroll: false });
  };

  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Language switcher"
      className={`inline-flex h-[44px] items-center gap-1 ${className}`.trim()}
    >
      <Link
        href={normalizedPath}
        locale="en"
        hrefLang="en"
        prefetch={false}
        onClick={(event) => { event.preventDefault(); switchLocale("en"); }}
        aria-current={isEnglish ? "true" : undefined}
        className={`inline-flex h-[38px] min-w-[35px] items-center justify-center rounded-[8px] px-2 text-[14px] leading-[21.7px] text-revix-primary transition-colors duration-[180ms] ease-in-out focus-visible:outline-2 focus-visible:outline-revix-primary ${
          isEnglish
            ? "bg-revix-tint font-bold"
            : "bg-revix-white font-normal hover:bg-revix-tint"
        }`}
      >
        EN
      </Link>
      <span
        aria-hidden="true"
        className="text-[14px] leading-[21.7px] text-revix-secondary select-none"
      >
        /
      </span>
      <Link
        href={normalizedPath}
        locale="ar"
        hrefLang="ar"
        prefetch={false}
        onClick={(event) => { event.preventDefault(); switchLocale("ar"); }}
        aria-current={isArabic ? "true" : undefined}
        className={`inline-flex h-[38px] min-w-[35px] items-center justify-center rounded-[8px] px-2 text-[14px] leading-[21.7px] text-revix-primary transition-colors duration-[180ms] ease-in-out focus-visible:outline-2 focus-visible:outline-revix-primary ${
          isArabic
            ? "bg-revix-tint font-bold"
            : "bg-revix-white font-normal hover:bg-revix-tint"
        }`}
      >
        AR
      </Link>
    </div>
  );
}
