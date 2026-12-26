"use client";

import { useTranslations } from "next-intl";
import { FeatureCard } from "@storefront/components/shared/FeatureCard";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export default function TransparentPartnershipTermsSection() {
  const t = useTranslations("HomeSections.transparentTerms");

  return (
    <section className="w-full border-b border-revix-border bg-revix-surface py-10 md:py-14 xl:py-16">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Section Header */}
        <ScrollReveal delay={0}>
          <div className="mb-8 md:mb-10 flex flex-col gap-2">
            <h2 className="text-[26px] sm:text-[30px] md:text-[34px] font-bold text-revix-dark tracking-tight leading-tight">
              {t("heading")}
            </h2>
            <p className="max-w-[620px] text-[15px] sm:text-[16px] text-revix-secondary leading-relaxed">
              {t("description")}
            </p>
          </div>
        </ScrollReveal>

        {/* 3 Terms Cards with Staggered Reveal */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          <ScrollReveal delay={80} className="h-full">
            <FeatureCard
              icon="badge-check"
              title={t("items.noFranchiseFee.title")}
              description={t("items.noFranchiseFee.description")}
              interactiveHover={true}
              className="h-full p-4.5 sm:p-5.5"
            />
          </ScrollReveal>
          <ScrollReveal delay={180} className="h-full">
            <FeatureCard
              icon="car-front"
              title={t("items.fleetParticipation.title")}
              description={t("items.fleetParticipation.description")}
              interactiveHover={true}
              className="h-full p-4.5 sm:p-5.5"
            />
          </ScrollReveal>
          <ScrollReveal delay={280} className="h-full">
            <FeatureCard
              icon="file-text"
              title={t("items.partnershipTerms.title")}
              description={t("items.partnershipTerms.description")}
              interactiveHover={true}
              className="h-full p-4.5 sm:p-5.5"
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
