"use client";

import { useTranslations } from "next-intl";
import { ImageCard } from "@storefront/components/shared/ImageCard";
import { RevixLogo } from "@storefront/components/shared/RevixLogo";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export default function TwoBrandsOneFleetSection() {
  const t = useTranslations("HomeSections.twoBrandsOneFleet");

  return (
    <section className="w-full border-b border-revix-border bg-revix-white py-8 md:py-10 xl:py-12">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Header */}
        <ScrollReveal delay={0}>
          <div className="mb-5 md:mb-6 flex flex-col gap-1.5">
            <h2 className="text-[24px] sm:text-[28px] md:text-[32px] font-bold text-revix-dark tracking-tight leading-tight">
              {t("heading")}
            </h2>
            <p className="max-w-[620px] text-[14.5px] sm:text-[15.5px] text-revix-secondary leading-relaxed">
              {t("description")}
            </p>
          </div>
        </ScrollReveal>

        {/* Dual Brand Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 mb-5 md:mb-6">
          {/* Local Brand Card */}
          <ScrollReveal delay={100} className="h-full">
            <article className="h-full flex flex-col justify-between rounded-[16px] border border-revix-border bg-revix-surface p-4.5 sm:p-5.5">
              <div>
                <span className="text-[11px] sm:text-[12px] font-bold uppercase tracking-wider text-revix-secondary">
                  {t("localCard.eyebrow")}
                </span>
                <h3 className="mt-1 mb-1.5 text-[18px] sm:text-[19px] font-bold text-revix-dark">
                  {t("localCard.title")}
                </h3>
                <p className="text-[13.5px] sm:text-[14px] text-revix-secondary leading-relaxed">
                  {t("localCard.description")}
                </p>
              </div>

              <div className="mt-3.5 flex items-center justify-between rounded-[10px] border border-revix-border bg-revix-white px-4 py-2.5">
                <span className="text-[13px] sm:text-[14px] font-bold tracking-wide text-revix-dark uppercase">
                  {t("localCard.placeholderTitle")}
                </span>
                <span className="text-[11px] sm:text-[12px] text-revix-secondary">
                  {t("localCard.placeholderCaption")}
                </span>
              </div>
            </article>
          </ScrollReveal>

          {/* Revix Distribution Card */}
          <ScrollReveal delay={220} className="h-full">
            <article className="h-full flex flex-col justify-between rounded-[16px] border border-revix-primary/20 bg-revix-tint p-4.5 sm:p-5.5">
              <div>
                <span className="text-[11px] sm:text-[12px] font-bold uppercase tracking-wider text-revix-primary">
                  {t("revixCard.eyebrow")}
                </span>
                <h3 className="mt-1 mb-1.5 text-[18px] sm:text-[19px] font-bold text-revix-dark">
                  {t("revixCard.title")}
                </h3>
                <p className="text-[13.5px] sm:text-[14px] text-revix-secondary leading-relaxed">
                  {t("revixCard.description")}
                </p>
              </div>

              <div className="mt-3.5 flex items-center justify-between rounded-[10px] border border-revix-primary/20 bg-revix-white px-4 py-2.5 shadow-2xs">
                <RevixLogo className="w-[100px]" />
                <span className="text-[11px] sm:text-[12px] font-semibold text-revix-primary">
                  Global Travel Reach
                </span>
              </div>
            </article>
          </ScrollReveal>
        </div>

        {/* Fleet Image */}
        <ScrollReveal delay={300} direction="none" className="w-full">
          <ImageCard
            desktopSrc="/images/partnership/two-brands-fleet-desktop.jpg"
            tabletSrc="/images/partnership/two-brands-fleet-tablet.jpg"
            mobileSrc="/images/partnership/two-brands-fleet-mobile.jpg"
            alt={t("imageAlt")}
            caption={t("imageCaption")}
            heightClasses="h-[240px] sm:h-[300px] md:h-[360px] xl:h-[380px]"
            className="w-full"
          />
        </ScrollReveal>
      </div>
    </section>
  );
}
