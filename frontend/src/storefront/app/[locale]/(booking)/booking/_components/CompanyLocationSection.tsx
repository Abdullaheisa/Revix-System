"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import CONTACT_CONFIG, { getLiveContactConfig } from "@storefront/lib/constants/contactConfig";
import { getWebsiteSettings } from "@storefront/lib/mock/adminRepository";
import { useScrollReveal } from "./useScrollReveal";

export interface CompanyLocationSectionProps {
  className?: string;
}

export function CompanyLocationSection({ className = "" }: CompanyLocationSectionProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  const { sectionRef, isVisible } = useScrollReveal({
    threshold: 0.14,
    rootMargin: "0px 0px -40px 0px",
  });

  const [cfg, setCfg] = useState(CONTACT_CONFIG);

  useEffect(() => {
    setCfg(getLiveContactConfig());

    let mounted = true;
    getWebsiteSettings()
      .then(() => {
        if (mounted) {
          setCfg(getLiveContactConfig());
        }
      })
      .catch(() => {
        // Fallback to cached/static config
      });

    return () => {
      mounted = false;
    };
  }, []);

  const rawAddressEn = (cfg.address.text.en || "Kuwait").trim();
  const rawAddressAr = (cfg.address.text.ar || "الكويت").trim();

  const isDefaultKuwaitEn = rawAddressEn.toLowerCase() === "kuwait";
  const isDefaultKuwaitAr = rawAddressAr === "الكويت";

  const displayCity = isAr
    ? isDefaultKuwaitAr
      ? "مدينة الكويت، الكويت"
      : rawAddressAr
    : isDefaultKuwaitEn
      ? "Kuwait City, Kuwait"
      : rawAddressEn;

  const displayAddress = isAr
    ? cfg.address.details?.ar ||
      (isDefaultKuwaitAr
        ? "المقر الرئيسي لشركة ريفيكس للتنقل، مدينة الكويت، دولة الكويت"
        : rawAddressAr)
    : cfg.address.details?.en ||
      (isDefaultKuwaitEn
        ? "Revix Mobility Corporate HQ, Kuwait City, State of Kuwait"
        : rawAddressEn);

  const mapQuery = isDefaultKuwaitEn ? "Kuwait City, Kuwait" : rawAddressEn;

  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    mapQuery
  )}&t=m&z=13&ie=UTF8&iwloc=&output=embed`;

  const googleMapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    mapQuery
  )}`;

  return (
    <section
      id="company-location-section"
      ref={sectionRef}
      aria-labelledby="company-location-title"
      dir={isAr ? "rtl" : "ltr"}
      className={`bg-white border-t border-slate-200/80 py-12 sm:py-14 md:py-16 ${className}`.trim()}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Centered Section Header */}
        <div
          className={`flex flex-col items-center text-center max-w-2xl mx-auto transition-all duration-700 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <h2
            id="company-location-title"
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black uppercase tracking-tight text-slate-900 leading-tight"
          >
            {isAr ? "موقعنا" : "LOCATION"}
          </h2>

          <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600 font-medium leading-relaxed">
            {isAr
              ? "المقر الرئيسي والمؤسسي لشركة ريفيكس للتنقل."
              : "Our corporate headquarters and official company address."}
          </p>
        </div>

        {/* Unified Architectural Split Card */}
        <div
          className={`mt-8 sm:mt-10 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm grid grid-cols-1 lg:grid-cols-12 transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isVisible
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-8 scale-[0.99]"
          }`}
        >
          {/* Left / Start: Clean Headquarters Details */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#14532D]">
                {isAr ? "المقر الرئيسي · ريفيكس" : "CORPORATE HEADQUARTERS"}
              </span>

              <h3 className="mt-2 text-2xl sm:text-[28px] font-black tracking-tight text-slate-900 leading-snug">
                {displayCity}
              </h3>

              <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                {isAr
                  ? "المركز الرئيسي لإدارة عمليات ريفيكس، الشراكات الإقليمية، وشبكات توزيع الأساطيل في الشرق الأوسط وشمال أفريقيا."
                  : "Central command for Revix mobility operations, regional fleet partnerships, and distribution across MENA."}
              </p>

              {/* Clean Structured Address & Hours */}
              <div className="mt-7 space-y-4 pt-6 border-t border-slate-100">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#14532D]">
                    <RevixIcon name="map-pin" size={17} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {isAr ? "العنوان الرسمي" : "Headquarters Address"}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900 leading-snug">
                      {displayAddress}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#14532D]">
                    <RevixIcon name="clock" size={17} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {isAr ? "ساعات العمل والدعم" : "Operating Hours"}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900 leading-snug">
                      {isAr
                        ? "الأحد – الخميس · 9:00 ص – 6:00 م"
                        : "Sun – Thu · 9:00 AM – 6:00 PM (AST)"}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-emerald-700">
                      {isAr ? "دعم الحجوزات والطوارئ 24/7" : "24/7 Booking & Fleet Support"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Action Button */}
            <div className="pt-2">
              <a
                href={googleMapsExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#14532D] px-6 py-3 text-sm font-bold text-white shadow-xs transition-all duration-200 hover:bg-[#0D3B1F] hover:shadow-sm"
              >
                <RevixIcon name="map-pin" size={15} />
                <span>{isAr ? "عرض الاتجاهات على الخريطة" : "Get Directions"}</span>
                <RevixIcon name="external-link" size={13} className="opacity-85" />
              </a>
            </div>
          </div>

          {/* Right / End: Edge-to-Edge Embedded Map */}
          <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[360px] lg:min-h-[420px] bg-slate-100 border-t lg:border-t-0 lg:border-s border-slate-200/80">
            <iframe
              title={
                isAr ? "موقع المقر الرئيسي لشركة ريفيكس" : "Revix Corporate Headquarters Location"
              }
              src={googleMapsEmbedUrl}
              className="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            {/* Floating Bottom Location Pill */}
            <div className="pointer-events-none absolute bottom-4 start-4 z-10 inline-flex items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-3.5 py-2 shadow-md">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
              <div className="leading-tight">
                <div className="text-xs font-extrabold text-slate-900">
                  {isAr ? "مقر ريفيكس الرئيسي" : "Revix Mobility HQ"}
                </div>
                <div className="text-[11px] font-medium text-slate-500">{displayCity}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CompanyLocationSection;
