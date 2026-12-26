"use client";

import { useRef } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { type FleetCategoryItem, FLEET_CATEGORIES } from "./fleetData";
import { useScrollReveal } from "./useScrollReveal";

// Swiper components & modules
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Navigation, Autoplay, A11y } from "swiper/modules";

// Swiper styles
import "swiper/css";
import "swiper/css/navigation";

/**
 * Fleet Category Card - Luxury Automotive Design
 */
function FleetCategoryCard({
  category,
  locale,
}: {
  category: FleetCategoryItem;
  locale: string;
}) {
  const isAr = locale.startsWith("ar");

  const name = isAr ? category.nameAr : category.nameEn;
  const subtitle = isAr ? category.subtitleAr : category.subtitleEn;
  const bio = isAr ? category.bioAr : category.bioEn;
  const transmission = isAr ? category.transmissionAr : category.transmissionEn;
  const luggage = isAr ? category.luggageAr : category.luggageEn;

  return (
    <div
      className="group relative flex flex-col justify-between w-full h-full rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_22px_45px_-12px_rgba(0,0,0,0.08)] hover:border-emerald-500/50 cursor-grab active:cursor-grabbing overflow-hidden min-h-[380px] select-none"
    >
      {/* Signature Top Accent Hairline */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-emerald-600 via-[#00D26A] to-emerald-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-center pointer-events-none"
      />

      {/* Top: Vehicle Showcase & Studio Staging */}
      <div>
        <div className="relative aspect-[16/10] w-full flex items-center justify-center pt-2">
          {/* Subtle Ambient Radial Lighting */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.025)_0%,transparent_70%)] pointer-events-none"
          />

          {/* Double-Layer Natural Tire Contact Shadow */}
          <div
            aria-hidden="true"
            className="absolute bottom-2.5 w-3/4 h-[8px] rounded-full bg-slate-900/10 blur-[3px] group-hover:scale-95 group-hover:opacity-70 transition-all duration-500 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-1.5 w-4/5 h-[12px] rounded-full bg-slate-900/[0.04] blur-[8px] pointer-events-none"
          />

          {/* Vehicle Cutout Image with Graceful Lift on Hover */}
          <div className="relative w-full h-full p-1 flex items-center justify-center">
            <Image
              src={category.imageSrc}
              alt={name}
              fill
              draggable={false}
              sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 32vw"
              className={`object-contain p-2 transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04] pointer-events-none ${
                category.blendWhiteBg ? "mix-blend-multiply" : ""
              }`}
              priority={false}
            />
          </div>
        </div>

        {/* Category Title & Proposition */}
        <div className="mt-4 flex flex-col gap-1.5">
          <h3 className="text-lg sm:text-xl font-extrabold tracking-tight leading-snug text-slate-900 group-hover:text-[#14532D] transition-colors duration-300">
            {name}
          </h3>

          <p className="text-xs sm:text-[13px] font-medium text-emerald-700">
            {subtitle}
          </p>

          <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed line-clamp-2 mt-1">
            {bio}
          </p>
        </div>
      </div>

      {/* Bottom Specs */}
      <div className="mt-5 pt-3.5 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-700">
          {/* Seats */}
          <div
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1 whitespace-nowrap"
            title={isAr ? `${category.seats} مقاعد` : `${category.seats} Seats`}
          >
            <RevixIcon name="car-seat" size={13} className="text-[#14532D] shrink-0" />
            <span>{category.seats} {isAr ? "مقاعد" : "Seats"}</span>
          </div>

          {/* Transmission */}
          <div
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1 whitespace-nowrap"
            title={transmission}
          >
            <RevixIcon name="transmission" size={13} className="text-[#14532D] shrink-0" />
            <span>{transmission}</span>
          </div>

          {/* Luggage */}
          <div
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1 whitespace-nowrap"
            title={luggage}
          >
            <RevixIcon name="luggage" size={13} className="text-[#14532D] shrink-0" />
            <span>{luggage}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface OurFleetSectionProps {
  className?: string;
}

export function OurFleetSection({ className = "" }: OurFleetSectionProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const t = useTranslations("Booking.ourFleet");

  const { sectionRef, isVisible } = useScrollReveal({
    threshold: 0.14,
    rootMargin: "0px 0px -50px 0px",
  });
  const swiperRef = useRef<SwiperType | null>(null);

  return (
    <section
      id="our-fleet-section"
      ref={sectionRef}
      aria-labelledby="our-fleet-title"
      className={`relative bg-gradient-to-b from-white via-slate-50/70 to-emerald-50/20 py-10 sm:py-12 md:py-14 xl:py-16 overflow-hidden ${className}`.trim()}
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Subtle Ambient Decorative Accent */}
      <div className="absolute top-1/4 start-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-200/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative mx-auto w-full max-w-[1360px] px-4 sm:px-6 md:px-8">
        {/* Centered Section Header */}
        <div
          className={`flex flex-col items-center text-center max-w-3xl mx-auto transition-all duration-700 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <h2
            id="our-fleet-title"
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black uppercase tracking-tight text-slate-900 leading-tight"
          >
            {t("heading")}
          </h2>
          <p className="mt-3 text-sm sm:text-base md:text-lg text-slate-600 font-medium leading-relaxed">
            {t("subheading")}
          </p>
        </div>

        {/* Swiper Slider Wrapper with Left & Right Navigation Arrows */}
        <div
          className={`relative mt-10 sm:mt-12 lg:mt-14 px-2 sm:px-6 md:px-14 transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-10 scale-[0.97]"
          }`}
        >
          {/* Left Side Button (Previous in LTR, Next in RTL) */}
          <button
            type="button"
            aria-label={isAr ? "السابق" : "Previous slide"}
            onClick={() => swiperRef.current?.slidePrev()}
            className="flex absolute top-1/2 -translate-y-1/2 start-0 z-20 w-9 h-9 md:w-11 md:h-11 rounded-full border border-slate-200/90 bg-white/95 backdrop-blur-xs shadow-md items-center justify-center text-slate-700 hover:bg-[#14532D] hover:text-white hover:border-[#14532D] active:scale-95 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#00D26A]"
          >
            <RevixIcon name={isAr ? "arrow-right" : "arrow-left"} size={16} />
          </button>

          {/* Swiper Container */}
          <Swiper
            dir={isAr ? "rtl" : "ltr"}
            key={`fleet-swiper-${locale}`}
            modules={[Navigation, Autoplay, A11y]}
            loop={true}
            autoplay={{
              delay: 30000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            simulateTouch={true}
            allowTouchMove={true}
            grabCursor={true}
            preventClicks={true}
            preventClicksPropagation={true}
            threshold={8}
            spaceBetween={20}
            slidesPerView={1.15}
            breakpoints={{
              540: {
                slidesPerView: 1.6,
                spaceBetween: 20,
              },
              768: {
                slidesPerView: 2,
                spaceBetween: 24,
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 28,
              },
            }}
            onBeforeInit={(swiper) => {
              swiperRef.current = swiper;
            }}
            className="!py-4"
          >
            {FLEET_CATEGORIES.map((category) => (
              <SwiperSlide key={category.id} className="!h-auto flex">
                <FleetCategoryCard category={category} locale={locale} />
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Right Side Button (Next in LTR, Previous in RTL) */}
          <button
            type="button"
            aria-label={isAr ? "التالي" : "Next slide"}
            onClick={() => swiperRef.current?.slideNext()}
            className="flex absolute top-1/2 -translate-y-1/2 end-0 z-20 w-9 h-9 md:w-11 md:h-11 rounded-full border border-slate-200/90 bg-white/95 backdrop-blur-xs shadow-md items-center justify-center text-slate-700 hover:bg-[#14532D] hover:text-white hover:border-[#14532D] active:scale-95 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#00D26A]"
          >
            <RevixIcon name={isAr ? "arrow-left" : "arrow-right"} size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default OurFleetSection;
