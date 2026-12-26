"use client";

import { useTranslations } from "next-intl";
import { FeatureCard } from "@storefront/components/shared/FeatureCard";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export default function PartnershipBenefitsSection() {
  const t = useTranslations("HomeSections.partnershipBenefits");

  const benefits = [
    {
      icon: "globe-2" as const,
      title: t("items.visibility.title"),
      description: t("items.visibility.description"),
    },
    {
      icon: "route" as const,
      title: t("items.distribution.title"),
      description: t("items.distribution.description"),
    },
    {
      icon: "badge-check" as const,
      title: t("items.identity.title"),
      description: t("items.identity.description"),
    },
    {
      icon: "file-text" as const,
      title: t("items.clearModel.title"),
      description: t("items.clearModel.description"),
    },
    {
      icon: "users-round" as const,
      title: t("items.newAudiences.title"),
      description: t("items.newAudiences.description"),
    },
    {
      icon: "messages-square" as const,
      title: t("items.onboardingSupport.title"),
      description: t("items.onboardingSupport.description"),
    },
  ];

  return (
    <section className="w-full border-b border-revix-border bg-revix-white py-10 md:py-14 xl:py-16">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Header */}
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

        {/* 6 Benefits Grid with Cascading Staggered Entrance */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 md:gap-4.5">
          {benefits.map((benefit, index) => (
            <ScrollReveal
              key={index}
              delay={60 + index * 50}
              className="h-full"
            >
              <FeatureCard
                icon={benefit.icon}
                title={benefit.title}
                description={benefit.description}
                interactiveHover={true}
                className="h-full p-4 sm:p-5"
              />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
