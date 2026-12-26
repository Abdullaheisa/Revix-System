"use client";

import { useTranslations } from "next-intl";
import { ProcessStep } from "@storefront/components/shared/ProcessStep";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export default function HowItWorksSection() {
  const t = useTranslations("HomeSections.howItWorks");

  return (
    <section
      id="how-it-works"
      className="w-full scroll-mt-24 border-b border-revix-border bg-revix-surface py-8 md:py-10 xl:py-12"
    >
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

        {/* Steps Grid with Cascade Animation */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          <ScrollReveal delay={100} className="h-full">
            <ProcessStep
              stepNumber={t("steps.step1.number")}
              title={t("steps.step1.title")}
              description={t("steps.step1.description")}
            />
          </ScrollReveal>
          <ScrollReveal delay={220} className="h-full">
            <ProcessStep
              stepNumber={t("steps.step2.number")}
              title={t("steps.step2.title")}
              description={t("steps.step2.description")}
            />
          </ScrollReveal>
          <ScrollReveal delay={340} className="h-full">
            <ProcessStep
              stepNumber={t("steps.step3.number")}
              title={t("steps.step3.title")}
              description={t("steps.step3.description")}
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
