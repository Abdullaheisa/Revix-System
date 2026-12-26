"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Link } from "@storefront/i18n/navigation";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { useScrollReveal } from "./useScrollReveal";

interface PublicPartnerItem {
  id: string;
  name: string;
  websiteUrl: string;
  logoUrl?: string | null;
}

export interface HomePartnersSectionProps {
  className?: string;
}

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1"
).replace(/\/$/, "");

export function HomePartnersSection({ className = "" }: HomePartnersSectionProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  const { sectionRef, isVisible } = useScrollReveal({
    threshold: 0.14,
    rootMargin: "0px 0px -40px 0px",
  });

  const [partners, setPartners] = useState<PublicPartnerItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${apiBaseUrl}/distribution-partners/public-directory`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((result) => {
        const records = Array.isArray(result?.data) ? result.data : [];
        const valid = records.filter(
          (item: { id?: unknown; name?: unknown; websiteUrl?: unknown }) =>
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.websiteUrl === "string"
        );
        setPartners(valid.slice(0, 7));
      })
      .catch(() => {
        if (!controller.signal.aborted) setPartners([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const itemsToDisplay: PublicPartnerItem[] = [
    ...partners,
    {
      id: "revix-direct",
      name: isAr ? "ريفيكس المباشر" : "Revix Direct",
      websiteUrl: "https://revixmobility.com/",
      logoUrl: "/images/revix/01_Logo_Revix_442f380b.png",
    },
  ];

  return (
    <section
      id="partners-overview-section"
      ref={sectionRef}
      aria-labelledby="home-partners-title"
      dir={isAr ? "rtl" : "ltr"}
      className={`bg-[#F4F5F7] border-t border-slate-200/80 py-10 sm:py-12 md:py-14 ${className}`.trim()}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Part 1: Our Partner Networks — Centered Logo & Link Strip */}
        <div
          className={`flex flex-col items-center text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <h2
            id="home-partners-title"
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black uppercase tracking-tight text-slate-900 leading-tight"
          >
            {isAr ? "شركاء التوزيع" : "OUR PARTNER NETWORKS"}
          </h2>

          <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600 font-medium leading-relaxed max-w-2xl">
            {isAr
              ? "منصات السفر وتأجير السيارات المرتبطة تقنيًا بشبكة ريفيكس حول المنطقة."
              : "Connected travel platforms and mobility channels integrated directly with Revix."}
          </p>

          {/* Clean Centered Partner Logos Row (no heavy nested boxes) */}
          <div className="mt-8 w-full flex flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-12">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-11 w-36 rounded-lg bg-slate-100 animate-pulse"
                  />
                ))
              : itemsToDisplay.map((partner, idx) => (
                  <a
                    key={partner.id}
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      transitionDelay: isVisible ? `${idx * 70 + 100}ms` : "0ms",
                    }}
                    className={`group inline-flex items-center gap-3 py-1.5 transition-all duration-500 hover:-translate-y-0.5 ${
                      isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                    }`}
                  >
                    <span
                      className={`h-10 shrink-0 rounded-lg border border-slate-200/80 flex items-center justify-center overflow-hidden transition-all group-hover:border-slate-300 ${
                        partner.logoUrl
                          ? "w-28 bg-white px-2 py-1.5 group-hover:shadow-2xs"
                          : "w-10 bg-slate-50/70 p-1.5 group-hover:bg-white"
                      }`}
                    >
                      {partner.logoUrl ? (
                        <img
                          src={partner.logoUrl}
                          alt={partner.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-xs font-extrabold tracking-tight text-slate-700">
                          {partner.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </span>

                    <span className="text-base sm:text-[17px] font-bold tracking-tight text-slate-800 group-hover:text-[#14532D] transition-colors">
                      {partner.name}
                    </span>

                    <RevixIcon
                      name="external-link"
                      size={13}
                      className="text-slate-300 group-hover:text-[#14532D] transition-colors"
                    />
                  </a>
                ))}
          </div>

          <Link
            href="/network"
            className="mt-6 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#14532D] hover:underline underline-offset-4"
          >
            <span>{isAr ? "عرض جميع شركاء الشبكة" : "View all partner networks"}</span>
            <RevixIcon name={isAr ? "arrow-left" : "arrow-right"} size={14} />
          </Link>
        </div>

        {/* Part 2: Partner With Us — Editorial Fleet Photography Showcase (from /partner page) */}
        <div
          className={`mt-10 sm:mt-12 relative overflow-hidden rounded-3xl bg-slate-900 min-h-[300px] sm:min-h-[330px] flex items-end transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-8 scale-[0.98]"
          }`}
        >
          <Image
            src="/images/partnership/two-brands-fleet-desktop.jpg"
            alt={isAr ? "علامتان، أسطول واحد — شارك مع ريفيكس" : "Two Brands, One Fleet — Partner with Revix"}
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-center"
          />

          {/* Natural Photographic Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20 sm:bg-gradient-to-r sm:rtl:bg-gradient-to-l sm:from-slate-950/90 sm:via-slate-950/65 sm:to-slate-950/25"
          />

          <div className="relative z-10 w-full p-6 sm:p-9 md:p-11 flex flex-col lg:flex-row lg:items-end justify-between gap-7">
            <div className="max-w-2xl">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-300">
                {isAr ? "شارك معنا · للمشغلين وشركات التأجير" : "PARTNER WITH US · FLEET OPERATORS"}
              </span>

              <h3 className="mt-2 text-2xl sm:text-3xl md:text-[34px] font-black tracking-tight text-white leading-tight">
                {isAr
                  ? "علامتان، أسطول واحد — نمّي حجوزاتك مع ريفيكس"
                  : "Two Brands, One Fleet — Grow with Revix"}
              </h3>

              <p className="mt-2.5 text-sm sm:text-base text-white/85 font-medium leading-relaxed max-w-xl">
                {isAr
                  ? "احتفظ بعلامتك التجارية وتحكمك الكامل بالأسعار، واستقبل حجوزات إضافية مباشرة من شبكة التوزيع العالمية."
                  : "Keep your independent brand and full pricing control while receiving direct bookings through our global distribution network."}
              </p>

              {/* 3 Core Partnership Terms Pillars */}
              <div className="mt-6 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <div className="text-sm font-extrabold text-white">
                    {isAr ? "بدون رسوم امتياز" : "No Franchise Fees"}
                  </div>
                  <div className="mt-0.5 text-xs text-white/75">
                    {isAr ? "صفر رسوم إدراج أو تفعيل" : "Zero listing or onboarding cost"}
                  </div>
                </div>

                <div className="sm:border-s sm:border-white/15 sm:ps-6">
                  <div className="text-sm font-extrabold text-white">
                    {isAr ? "مرونة كاملة للأسطول" : "Flexible Participation"}
                  </div>
                  <div className="mt-0.5 text-xs text-white/75">
                    {isAr ? "تحكم في التوافر والأسعار" : "Full control of rates & fleet"}
                  </div>
                </div>

                <div className="sm:border-s sm:border-white/15 sm:ps-6">
                  <div className="text-sm font-extrabold text-white">
                    {isAr ? "شروط شفافة" : "Transparent Terms"}
                  </div>
                  <div className="mt-0.5 text-xs text-white/75">
                    {isAr ? "حجوزات مؤكدة ومباشرة" : "Direct verified bookings"}
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                href="/partner"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-md transition-all duration-300 hover:bg-emerald-50 hover:-translate-y-0.5"
              >
                <span>{isAr ? "كن شريكًا معنا" : "Partner With Us"}</span>
                <RevixIcon name={isAr ? "arrow-left" : "arrow-right"} size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomePartnersSection;
