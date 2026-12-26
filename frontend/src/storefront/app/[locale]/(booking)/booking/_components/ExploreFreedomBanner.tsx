"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useScrollReveal } from "./useScrollReveal";

export interface ExploreFreedomBannerProps {
  title?: string;
  description?: string;
  imageSrc?: string;
  className?: string;
}

export function ExploreFreedomBanner({
  title,
  description,
  imageSrc = "/images/revix/29_ImageCard_4039f0f5.png",
  className = "",
}: ExploreFreedomBannerProps) {
  const t = useTranslations("Booking.exploreFreedom");

  const titleText = title || t("title");
  const descriptionText = description || t("description");

  const { sectionRef, isVisible } = useScrollReveal({
    threshold: 0.16,
    rootMargin: "0px 0px -50px 0px",
  });

  return (
    <section
      ref={sectionRef}
      aria-labelledby="explore-freedom-title"
      className={`bg-[#F4F5F7] border-t border-slate-200/80 py-10 md:py-12 xl:py-14 ${className}`.trim()}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Desktop (xl): Side by Side (Left text 688px, Right photo 560px)
            Tablet/Mobile (<xl): Stacked (Top text, Bottom photo) */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 xl:gap-12">
          {/* Text Column with smooth scroll entrance */}
          <div
            className={`flex flex-col gap-4 max-w-[704px] xl:max-w-[640px] transition-all duration-700 ease-out ${
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-6 rtl:translate-x-6"
            }`}
          >
            <h2
              id="explore-freedom-title"
              className="text-[24px] sm:text-[30px] md:text-[34px] xl:text-[38px] font-extrabold uppercase tracking-tight text-slate-900 leading-tight"
            >
              {titleText}
            </h2>
            <p className="text-[14.5px] sm:text-[16px] leading-relaxed text-slate-600">
              {descriptionText}
            </p>
          </div>

          {/* Photograph Column with smooth scroll entrance */}
          <div
            className={`group relative w-full xl:w-[560px] h-[260px] sm:h-[340px] md:h-[360px] xl:h-[384px] shrink-0 overflow-hidden rounded-[20px] shadow-sm transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isVisible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-8"
            }`}
          >
            <Image
              src={imageSrc}
              alt={titleText}
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 704px, 560px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default ExploreFreedomBanner;
