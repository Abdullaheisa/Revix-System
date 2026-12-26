"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { RevixLogo } from "@storefront/components/shared/RevixLogo";
import { LanguageSwitcher } from "@storefront/components/shared/LanguageSwitcher";
import { CurrencySelector } from "@storefront/components/shared/CurrencySelector";
import { usePartnerInquiryModal } from "@storefront/components/shared/PartnerInquiryProvider";
import { Button, ButtonLink } from "@storefront/components/ui/Button";
import { RevixIcon, type RevixIconName } from "@storefront/components/ui/RevixIcons";
import { IconButton } from "@storefront/components/ui/IconButton";
import { Link, usePathname, useRouter } from "@storefront/i18n/navigation";
import { withSitePrefix } from "@storefront/lib/sitePath";
import { useAppSelector } from "@storefront/lib/redux/hooks";
import { type AppUser } from "@storefront/lib/redux/slices/authSlice";

export default function PartnershipNavbar() {
  const t = useTranslations("Navigation.partnership");
  const pathname = usePathname();
  const router = useRouter();
  const { openPartnerInquiry } = usePartnerInquiryModal();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuId = useId();

  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const authUser = useAppSelector((state) => state.auth.user);
  const [localUser, setLocalUser] = useState<AppUser | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    try {
      const saved = localStorage.getItem("revix_user");
      if (saved) {
        setLocalUser(JSON.parse(saved));
      }
    } catch {}

    const handleAuthChange = () => {
      try {
        const saved = localStorage.getItem("revix_user");
        setLocalUser(saved ? JSON.parse(saved) : null);
      } catch {}
    };
    window.addEventListener("revix_auth_updated", handleAuthChange);
    return () => window.removeEventListener("revix_auth_updated", handleAuthChange);
  }, []);

  const effectiveUser = isMounted ? (authUser || localUser) : null;
  const isLoggedIn = Boolean(effectiveUser);

  const navLinks = [
    { href: withSitePrefix("/presence", pathname), label: t("presence") },
    { href: withSitePrefix("/network", pathname), label: t("network") },
    { href: withSitePrefix("/benchmarking", pathname), label: t("benchmarking") },
    { href: withSitePrefix("/contact", pathname), label: t("contact") },
  ] as const;

  const normalizedPath = pathname.replace(/\/$/, "") || "/";
  const isLinkActive = (href: string) => {
    if (href === "/partner") {
      return normalizedPath === "/partner";
    }
    return normalizedPath === href || normalizedPath.startsWith(href + "/");
  };

  // Secondary action button: always routes customers to their account/bookings (never admin/company portals)
  const isOnPartnerPage = normalizedPath.includes("/partner");
  const portalHref = isOnPartnerPage
    ? withSitePrefix("/", pathname)
    : withSitePrefix("/manage-booking", pathname);
  const portalLabel = isOnPartnerPage
    ? t("rentACar")
    : isLoggedIn
      ? (isAr ? "حسابي" : "My account")
      : (isAr ? "إدارة الحجز" : "Manage booking");
  const portalIcon: RevixIconName = isOnPartnerPage
    ? "arrow-right"
    : isLoggedIn
      ? "user"
      : "calendar";

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsMobileMenuOpen(false);
        menuTriggerRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const isPartnershipPage =
    normalizedPath === "/partner" || normalizedPath.startsWith("/partner/");

  function handleBecomePartnerClick(e?: React.MouseEvent): void {
    setIsMobileMenuOpen(false);
    if (isPartnershipPage) {
      e?.preventDefault();
      if (openPartnerInquiry) {
        openPartnerInquiry();
      }
    } else {
      router.push(withSitePrefix("/partner", pathname));
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-revix-border bg-revix-white shadow-2xs">
      <div className="mx-auto flex h-[72px] sm:h-[80px] w-full max-w-[1440px] items-center justify-between px-3 sm:px-6 md:px-8 xl:h-[96px] xl:px-16">
        {/* Brand Wordmark */}
        <RevixLogo className="w-[126px] xs:w-[134px] sm:w-[140px] xl:w-[146px]" />

        {/* Desktop Primary Navigation (1280px+) */}
        <nav
          aria-label="Primary partnership navigation"
          className="hidden items-center gap-1 xl:gap-2 xl:flex"
        >
          {navLinks.map((item) => {
            const isActive = isLinkActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`group relative inline-flex items-center px-3.5 py-2 text-[14.5px] tracking-tight transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-revix-primary rounded-lg ${
                  isActive
                    ? "font-bold text-revix-primary"
                    : "font-medium text-slate-700 hover:text-revix-primary"
                }`}
              >
                <span className="relative inline-block">
                  {item.label}
                  <span
                    className={`absolute -bottom-1.5 start-0 h-[2.5px] rounded-full bg-revix-primary transition-all duration-300 ease-out ${
                      isActive
                        ? "w-full shadow-xs"
                        : "w-0 group-hover:w-full"
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions + Language Switcher */}
        <div className="hidden items-center gap-3 xl:flex">
          <ButtonLink
            href={withSitePrefix("/partner", pathname)}
            variant="primary"
            onClick={handleBecomePartnerClick}
          >
            {t("becomePartner")}
          </ButtonLink>
          <ButtonLink
            href={portalHref}
            variant="secondary"
            className="group min-h-[44px] px-4 rounded-xl font-semibold border-revix-primary/30 text-revix-primary hover:bg-revix-tint hover:border-revix-primary transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95 flex items-center gap-2"
          >
            <RevixIcon
              name={portalIcon}
              size={16}
              className={`text-revix-primary transition-transform duration-200 ${
                portalIcon === "arrow-right"
                  ? "group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180"
                  : ""
              }`}
            />
            <span>{portalLabel}</span>
          </ButtonLink>
          <CurrencySelector />
          <LanguageSwitcher />
        </div>

        {/* Tablet & Mobile Controls (<1280px) */}
        <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-3 xl:hidden">
          <CurrencySelector />
          <LanguageSwitcher />
          <IconButton
            ref={menuTriggerRef}
            aria-label={isMobileMenuOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={isMobileMenuOpen}
            aria-controls={mobileMenuId}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            <div className="relative flex items-center justify-center w-6 h-6">
              <span
                className={`absolute transition-all duration-300 ease-in-out ${
                  isMobileMenuOpen
                    ? "opacity-100 rotate-0 scale-100"
                    : "opacity-0 -rotate-90 scale-75 pointer-events-none"
                }`}
              >
                <RevixIcon name="close" size={24} className="text-revix-dark" />
              </span>
              <span
                className={`absolute transition-all duration-300 ease-in-out ${
                  isMobileMenuOpen
                    ? "opacity-0 rotate-90 scale-75 pointer-events-none"
                    : "opacity-100 rotate-0 scale-100"
                }`}
              >
                <RevixIcon name="menu" size={24} className="text-revix-dark" />
              </span>
            </div>
          </IconButton>
        </div>
      </div>

      {/* Mobile & Tablet Drawer with smooth open & close animation */}
      <div
        id={mobileMenuId}
        inert={!isMobileMenuOpen}
        aria-hidden={!isMobileMenuOpen}
        className={`grid xl:hidden transition-all duration-300 ease-in-out bg-revix-white ${
          isMobileMenuOpen
            ? "grid-rows-[1fr] opacity-100 border-t border-revix-border shadow-lg"
            : "grid-rows-[0fr] opacity-0 border-t-0 pointer-events-none shadow-none"
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`px-6 py-6 transition-transform duration-300 ease-out ${
              isMobileMenuOpen ? "translate-y-0" : "-translate-y-2"
            }`}
          >
            <nav
              aria-label="Mobile partnership navigation"
              className="mx-auto flex max-w-[1440px] flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                {navLinks.map((item) => {
                  const isActive = isLinkActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`rounded-xl px-4 py-3 text-[17px] font-bold transition-all duration-180 flex items-center justify-between focus-visible:outline-2 focus-visible:outline-revix-primary ${
                        isActive
                          ? "bg-emerald-50 text-revix-primary border border-emerald-300/50 shadow-2xs"
                          : "text-slate-800 hover:text-revix-primary hover:bg-slate-50"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          className="flex h-2 w-2 rounded-full bg-revix-primary"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3">
                <ButtonLink
                  href={withSitePrefix("/partner", pathname)}
                  variant="primary"
                  fullWidth
                  onClick={handleBecomePartnerClick}
                >
                  {t("becomePartner")}
                </ButtonLink>
                <ButtonLink
                  href={portalHref}
                  variant="secondary"
                  fullWidth
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <div className="flex items-center justify-center gap-2">
                    <RevixIcon name={portalIcon} size={16} />
                    <span>{portalLabel}</span>
                  </div>
                </ButtonLink>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
