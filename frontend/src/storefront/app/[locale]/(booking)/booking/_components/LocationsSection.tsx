"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useScrollReveal } from "./useScrollReveal";

interface LocationCardItem {
  code: string;
  name: string;
  imageSrc: string;
  hubsEn: string;
  hubsAr: string;
  gridClass: string;
}

export interface LocationsSectionProps {
  className?: string;
}

export function LocationsSection({ className = "" }: LocationsSectionProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const t = useTranslations("Presence.markets");

  const { sectionRef, isVisible, isEntering } = useScrollReveal({
    threshold: 0.18,
    rootMargin: "0px 0px -60px 0px",
  });
  const [activeCode, setActiveCode] = useState<string | null>(null);

  // Exact 8 operational countries with iconic landmark photos
  const countries: LocationCardItem[] = useMemo(
    () => [
      {
        code: "eg",
        name: t("regions.northAfrica.countries.0.name"),
        imageSrc: "/images/locations/eg-landmark.jpg",
        hubsEn: "Cairo · Sharm El Sheikh · Hurghada",
        hubsAr: "القاهرة · شرم الشيخ · الغردقة",
        gridClass: "lg:col-start-1 lg:col-span-3 lg:row-start-1 lg:row-span-2",
      },
      {
        code: "kw",
        name: t("regions.middleEast.countries.0.name"),
        imageSrc: "/images/locations/kw-landmark.jpg",
        hubsEn: "Kuwait City · KWI Airport",
        hubsAr: "مدينة الكويت · مطار الكويت",
        gridClass: "lg:col-start-4 lg:col-span-3 lg:row-start-1 lg:row-span-1",
      },
      {
        code: "om",
        name: t("regions.middleEast.countries.2.name"),
        imageSrc: "/images/locations/om-landmark.jpg",
        hubsEn: "Muscat · Salalah · Sohar",
        hubsAr: "مسقط · صلالة · صحار",
        gridClass: "lg:col-start-7 lg:col-span-3 lg:row-start-1 lg:row-span-2",
      },
      {
        code: "qa",
        name: t("regions.middleEast.countries.4.name"),
        imageSrc: "/images/locations/qa-landmark.jpg",
        hubsEn: "Doha · Hamad Intl · Lusail",
        hubsAr: "الدوحة · مطار حمد · لوسيل",
        gridClass: "lg:col-start-10 lg:col-span-3 lg:row-start-1 lg:row-span-1",
      },
      {
        code: "ma",
        name: t("regions.northAfrica.countries.1.name"),
        imageSrc: "/images/locations/ma-landmark.jpg",
        hubsEn: "Casablanca · Marrakech · Tangier",
        hubsAr: "الدار البيضاء · مراكش · طنجة",
        gridClass: "lg:col-start-1 lg:col-span-3 lg:row-start-3 lg:row-span-1",
      },
      {
        code: "ae",
        name: t("regions.middleEast.countries.1.name"),
        imageSrc: "/images/locations/ae-landmark.jpg",
        hubsEn: "Dubai · Abu Dhabi · Sharjah",
        hubsAr: "دبي · أبوظبي · الشارقة",
        gridClass: "lg:col-start-4 lg:col-span-3 lg:row-start-2 lg:row-span-2",
      },
      {
        code: "jo",
        name: t("regions.middleEast.countries.3.name"),
        imageSrc: "/images/locations/jo-landmark.jpg",
        hubsEn: "Amman · Queen Alia Intl · Aqaba",
        hubsAr: "عمان · مطار الملكة علياء · العقبة",
        gridClass: "lg:col-start-7 lg:col-span-3 lg:row-start-3 lg:row-span-1",
      },
      {
        code: "sa",
        name: t("regions.middleEast.countries.5.name"),
        imageSrc: "/images/locations/sa-landmark.jpg",
        hubsEn: "Riyadh · Jeddah · Dammam",
        hubsAr: "الرياض · جدة · الدمام",
        gridClass: "lg:col-start-10 lg:col-span-3 lg:row-start-2 lg:row-span-2",
      },
    ],
    [t]
  );

  return (
    <section
      id="locations-section"
      ref={sectionRef}
      aria-labelledby="locations-title"
      dir={isAr ? "rtl" : "ltr"}
      className={`bg-[#F4F5F7] border-t border-slate-200/80 py-10 sm:py-12 md:py-14 ${className}`.trim()}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Centered Header */}
        <div
          className={`flex flex-col items-center text-center max-w-2xl mx-auto transition-all duration-700 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <h2
            id="locations-title"
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black uppercase tracking-tight text-slate-900 leading-tight"
          >
            {isAr ? "تواجدنا" : "PRESENCE"}
          </h2>

          <p className="mt-2.5 text-sm sm:text-base md:text-lg text-slate-600 font-medium leading-relaxed">
            {isAr
              ? "استلم سيارتك مباشرة من المطارات والمدن الرئيسية عبر شبكتنا في 8 دول."
              : "Pick up seamlessly across major airports and city centers in our 8 operational destinations."}
          </p>
        </div>

        {/* Staggered Architectural Masonry */}
        <div
          onMouseLeave={() => setActiveCode(null)}
          className="mt-8 grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-12 auto-rows-[210px] sm:auto-rows-[230px] lg:auto-rows-[150px] xl:auto-rows-[160px] gap-3.5 sm:gap-4"
        >
          {countries.map((country, idx) => {
            const isHovered = activeCode === country.code;
            const isDimmed = activeCode !== null && !isHovered;

            return (
              <article
                key={country.code}
                tabIndex={0}
                onMouseEnter={() => setActiveCode(country.code)}
                onFocus={() => setActiveCode(country.code)}
                onBlur={() => setActiveCode(null)}
                onClick={() =>
                  setActiveCode((prev) =>
                    prev === country.code ? null : country.code
                  )
                }
                style={{
                  animation: isEntering
                    ? `revix-location-enter 750ms cubic-bezier(0.22, 1, 0.36, 1) ${
                        idx * 105
                      }ms both`
                    : "none",
                }}
                className={`group relative overflow-hidden rounded-2xl bg-slate-900 cursor-pointer outline-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  country.gridClass
                } ${!isVisible ? "opacity-0 translate-y-10 scale-95" : ""} ${
                  isHovered
                    ? "z-20 -translate-y-1.5 scale-[1.025] ring-2 ring-emerald-400/80 shadow-[0_24px_48px_-12px_rgba(15,23,42,0.4)]"
                    : isDimmed
                    ? "opacity-50 scale-[0.985] saturate-50"
                    : "shadow-[0_6px_20px_-8px_rgba(15,23,42,0.16)]"
                }`}
              >
                {/* Landmark Photograph with Smooth Spotlight Zoom */}
                <Image
                  src={country.imageSrc}
                  alt={country.name}
                  fill
                  unoptimized
                  priority={idx < 4}
                  sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={`object-cover transition-transform duration-700 ease-out ${
                    isHovered ? "scale-110" : "scale-100"
                  }`}
                />

                {/* Diagonal Light Sheen Sweep on Scroll Reveal & Hover */}
                <div
                  aria-hidden="true"
                  style={{
                    animation: isEntering
                      ? `revix-location-sheen 900ms ease-out ${
                          idx * 105 + 250
                        }ms both`
                      : "none",
                  }}
                  className={`pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg] transition-transform duration-1000 ease-out ${
                    isHovered ? "translate-x-[200%]" : ""
                  }`}
                />

                {/* Bottom Gradient Scrim (fades out cleanly on hover) */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-500 ${
                    isHovered ? "opacity-0" : "opacity-100"
                  }`}
                />

                {/* Bottom Country Name & Hubs (smoothly fades & slides away on hover) */}
                <div
                  className={`absolute inset-x-0 bottom-0 p-4 sm:p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isHovered
                      ? "opacity-0 translate-y-4 blur-[2px] pointer-events-none"
                      : "opacity-100 translate-y-0 blur-0"
                  }`}
                >
                  <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-snug">
                    {country.name}
                  </h3>
                  <p className="mt-1 text-[11px] sm:text-xs font-medium text-white/80 line-clamp-1">
                    {isAr ? country.hubsAr : country.hubsEn}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Scroll-Triggered Card Entrance & Sheen Keyframes */}
      <style jsx>{`
        @keyframes revix-location-enter {
          0% {
            opacity: 0;
            transform: translate3d(0, 44px, 0) scale(0.92);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
        @keyframes revix-location-sheen {
          0% {
            transform: translateX(-120%) skewX(-20deg);
          }
          100% {
            transform: translateX(220%) skewX(-20deg);
          }
        }
      `}</style>
    </section>
  );
}

export default LocationsSection;
