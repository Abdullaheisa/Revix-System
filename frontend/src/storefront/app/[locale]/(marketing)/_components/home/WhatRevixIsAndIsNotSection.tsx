"use client";

import { useTranslations } from "next-intl";
import { ComparisonCard } from "@storefront/components/shared/ComparisonCard";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export default function WhatRevixIsAndIsNotSection() {
  const t = useTranslations("HomeSections.whatRevixIsAndIsNot");

  return (
    <section className="w-full border-b border-revix-border bg-revix-surface py-8 md:py-10 xl:py-12">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        <ScrollReveal delay={0}>
          <h2 className="mb-5 md:mb-6 text-[24px] sm:text-[28px] md:text-[32px] font-bold text-revix-dark tracking-tight leading-tight max-w-[700px]">
            {t("heading")}
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          <ScrollReveal delay={120} className="h-full">
            <ComparisonCard
              variant="is"
              title={t("isCard.title")}
              description={t("isCard.description")}
              highlight={t("isCard.highlight")}
              className="h-full p-4.5 sm:p-5.5"
            />
          </ScrollReveal>
          <ScrollReveal delay={240} className="h-full">
            <ComparisonCard
              variant="isNot"
              title={t("isNotCard.title")}
              description={t("isNotCard.description")}
              highlight={t("isNotCard.highlight")}
              className="h-full p-4.5 sm:p-5.5"
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
