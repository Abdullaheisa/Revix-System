"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { RevixLogo } from "@storefront/components/shared/RevixLogo";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Link, usePathname } from "@storefront/i18n/navigation";
import { withSitePrefix } from "@storefront/lib/sitePath";
import { useStorefrontBrand } from "@storefront/lib/brand/StorefrontBrandContext";
import { CONTACT_CONFIG, fetchLiveContactConfig, getLiveContactConfig } from "@storefront/lib/constants/contactConfig";

export default function BookingFooter() {
  const tNav = useTranslations("Navigation.booking");
  const tPartnership = useTranslations("Navigation.partnership");
  const tFooter = useTranslations("Footer");
  const tBookingFooter = useTranslations("Booking.footer");
  const pathname = usePathname() || "";
  const currentYear = new Date().getFullYear();
  const siteConfig = useStorefrontBrand();
  const brandEmail = siteConfig?.brand?.email || CONTACT_CONFIG.email;
  const brandPhone = siteConfig?.brand?.phone || `${CONTACT_CONFIG.phone.countryCode} ${CONTACT_CONFIG.phone.display}`;
  const brandName = siteConfig?.brand?.name;

  const footerRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [socialLinks, setSocialLinks] = useState(CONTACT_CONFIG.socialLinks);

  const effectiveSocialLinks = siteConfig
    ? [
        siteConfig.brand.socials.instagram
          ? { name: "instagram", label: "Instagram", href: siteConfig.brand.socials.instagram, icon: "instagram" as const }
          : null,
        siteConfig.brand.socials.facebook
          ? { name: "facebook", label: "Facebook", href: siteConfig.brand.socials.facebook, icon: "facebook" as const }
          : null,
        siteConfig.brand.socials.x
          ? { name: "x", label: "X", href: siteConfig.brand.socials.x, icon: "x" as const }
          : null,
      ].filter((item): item is NonNullable<typeof item> => Boolean(item))
    : socialLinks;

  useEffect(() => {
    let active = true;
    setSocialLinks(getLiveContactConfig().socialLinks);
    fetchLiveContactConfig().then((live) => {
      if (active) setSocialLinks(live.socialLinks);
    });
    const onUpdate = () => setSocialLinks(getLiveContactConfig().socialLinks);
    window.addEventListener("revix:website-settings-updated", onUpdate);
    return () => {
      active = false;
      window.removeEventListener("revix:website-settings-updated", onUpdate);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const companyLinks = [
    { href: withSitePrefix("/presence", pathname), label: tPartnership("presence") },
    { href: withSitePrefix("/network", pathname), label: tPartnership("network") },
    { href: withSitePrefix("/benchmarking", pathname), label: tPartnership("benchmarking") },
    { href: withSitePrefix("/partner", pathname), label: tNav("partnerWithUs") },
  ] as const;

  const supportLinks = [
    { href: withSitePrefix("/booking", pathname), label: tPartnership("rentACar") },
    { href: withSitePrefix("/manage-booking", pathname), label: tNav("manageBooking") },
    { href: withSitePrefix("/faq", pathname), label: tNav("faq") },
    { href: withSitePrefix("/contact", pathname), label: tNav("contact") },
  ] as const;

  return (
    <footer
      ref={footerRef}
      className="w-full border-t border-slate-200 bg-[#F4F5F7] pt-12 pb-8 overflow-hidden select-none"
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-4 sm:px-6 md:px-8">
        {/* 4-Column Responsive Grid with Staggered Scroll Reveal */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* 1. Brand & Description */}
          <div
            className={`flex flex-col gap-4 transition-all duration-700 ease-out ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            <div className="transition-transform duration-300 hover:scale-[1.02] origin-left rtl:origin-right w-fit">
              <RevixLogo width={146} height={48} />
            </div>
            <p className="text-[14px] leading-relaxed text-slate-600">
              {tBookingFooter("description")}
            </p>
            <div className="flex flex-col gap-1.5 pt-1 text-[13.5px] font-semibold text-slate-700">
              {brandEmail ? (
                <a
                  href={`mailto:${brandEmail}`}
                  className="inline-flex w-fit items-center gap-2 hover:text-[#14532D] transition-colors"
                >
                  <RevixIcon name="mail" size={14} className="text-[#14532D] shrink-0" />
                  <span>{brandEmail}</span>
                </a>
              ) : null}
              {brandPhone ? (
                <a
                  href={`tel:${brandPhone.replace(/\s+/g, "")}`}
                  className="inline-flex w-fit items-center gap-2 hover:text-[#14532D] transition-colors"
                  dir="ltr"
                >
                  <RevixIcon name="phone" size={14} className="text-[#14532D] shrink-0" />
                  <span>{brandPhone}</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* 2. Company Links */}
          <div
            className={`flex flex-col gap-3 transition-all duration-700 delay-100 ease-out ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            <h4 className="text-[14px] sm:text-[15px] font-black text-slate-900 uppercase tracking-wider">
              {tBookingFooter("navigationTitle")}
            </h4>
            <nav aria-label="Company footer navigation" className="flex flex-col gap-2.5">
              {companyLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[14px] sm:text-[15px] font-semibold text-slate-700 transition-all duration-200 hover:text-[#14532D] hover:translate-x-1.5 rtl:hover:-translate-x-1.5 focus-visible:outline-3 focus-visible:outline-[#14532D]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* 3. Support & Legal */}
          <div
            className={`flex flex-col gap-3 transition-all duration-700 delay-200 ease-out ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            <h4 className="text-[14px] sm:text-[15px] font-black text-slate-900 uppercase tracking-wider">
              {tBookingFooter("legalTitle")}
            </h4>
            <nav aria-label="Legal and support footer navigation" className="flex flex-col gap-2.5">
              {supportLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[14px] sm:text-[15px] font-semibold text-slate-700 transition-all duration-200 hover:text-[#14532D] hover:translate-x-1.5 rtl:hover:-translate-x-1.5 focus-visible:outline-3 focus-visible:outline-[#14532D]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* 4. Social Media Section */}
          <div
            className={`flex flex-col gap-3 transition-all duration-700 delay-300 ease-out ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            <h4 className="text-[14px] sm:text-[15px] font-black text-slate-900 uppercase tracking-wider">
              {tBookingFooter("socialTitle")}
            </h4>
            <p className="text-[14px] leading-relaxed text-slate-600">
              {tBookingFooter("socialDescription")}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {effectiveSocialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="group flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-all duration-300 hover:border-[#14532D] hover:bg-[#14532D] hover:text-white hover:shadow-md hover:-translate-y-1 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#14532D] focus-visible:outline-offset-2"
                >
                  <RevixIcon
                    name={item.icon}
                    size={18}
                    className="shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        <hr className="border-slate-200 my-2" />

        <div
          className={`flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left rtl:sm:text-right transition-all duration-700 delay-400 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <p className="text-[13px] text-slate-500">
            {brandName ? `© ${currentYear} ${brandName}.` : tFooter("legal.copyright", { year: currentYear })}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="/sitemap.xml"
              className="text-[13px] text-slate-500 hover:text-slate-800 transition-colors"
            >
              {tFooter("legal.sitemap")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
