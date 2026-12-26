"use client";

import { useTranslations } from "next-intl";
import { EligibilityItem } from "@storefront/components/shared/EligibilityItem";
import { ImageCard } from "@storefront/components/shared/ImageCard";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export default function WhoWereLookingForSection() {
  const t = useTranslations("HomeSections.whoWereLookingFor");

  return (
    <section className="w-full border-b border-revix-border bg-revix-white py-8 md:py-10 xl:py-12">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-8 xl:gap-10">
          {/* Left Column: Requirements */}
          <div className="flex flex-col">
            <ScrollReveal delay={0}>
              <h2 className="text-[24px] sm:text-[28px] md:text-[32px] font-bold text-revix-dark tracking-tight leading-tight">
                {t("heading")}
              </h2>
              <p className="mt-1.5 mb-4 md:mb-5 max-w-[540px] text-[14.5px] sm:text-[15.5px] text-revix-secondary leading-relaxed">
                {t("description")}
              </p>
            </ScrollReveal>

            <div className="flex flex-col gap-3.5 sm:gap-4">
              <ScrollReveal delay={120}>
                <EligibilityItem
                  title={t("items.licensed.title")}
                  description={t("items.licensed.description")}
                />
              </ScrollReveal>
              <ScrollReveal delay={240}>
                <EligibilityItem
                  title={t("items.reliableFleet.title")}
                  description={t("items.reliableFleet.description")}
                />
              </ScrollReveal>
              <ScrollReveal delay={360}>
                <EligibilityItem
                  title={t("items.pickupOperations.title")}
                  description={t("items.pickupOperations.description")}
                />
              </ScrollReveal>
            </div>
          </div>

          {/* Right Column: Handover Image */}
          <ScrollReveal delay={200} direction="none" className="w-full">
            <ImageCard
              desktopSrc="/images/partnership/partner-handover-desktop.jpg"
              tabletSrc="/images/partnership/partner-handover-tablet.jpg"
              mobileSrc="/images/partnership/partner-handover-mobile.jpg"
              alt={t("imageAlt")}
              caption={t("imageCaption")}
              heightClasses="h-[280px] sm:h-[360px] lg:h-[480px]"
              className="w-full"
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
