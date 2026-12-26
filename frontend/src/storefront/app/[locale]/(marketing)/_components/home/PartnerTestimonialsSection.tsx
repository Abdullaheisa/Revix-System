"use client";

import { useTranslations } from "next-intl";
import { TestimonialCard } from "@storefront/components/shared/TestimonialCard";

export default function PartnerTestimonialsSection() {
  const t = useTranslations("HomeSections.partnerTestimonials");

  return (
    <section className="w-full border-b border-revix-border bg-revix-surface py-10 md:py-14 xl:py-16">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Header */}
        <div className="mb-8 md:mb-10 flex flex-col gap-2">
          <h2 className="text-[26px] sm:text-[30px] md:text-[34px] font-bold text-revix-dark tracking-tight leading-tight">
            {t("heading")}
          </h2>
          <p className="max-w-[620px] text-[15px] sm:text-[16px] text-revix-secondary leading-relaxed">
            {t("description")}
          </p>
        </div>

        {/* Dual Testimonials */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 md:gap-8">
          <TestimonialCard
            quote={t("quote")}
            attribution={t("attribution")}
            className="p-6 sm:p-8"
          />
          <TestimonialCard
            quote={t("secondaryQuote")}
            attribution={t("secondaryAttribution")}
            className="p-6 sm:p-8"
          />
        </div>
      </div>
    </section>
  );
}
