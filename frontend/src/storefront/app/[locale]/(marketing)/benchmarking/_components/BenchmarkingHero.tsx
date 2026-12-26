"use client";

import { useTranslations } from "next-intl";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export function BenchmarkingHero() {
  const t = useTranslations("Benchmarking.hero");

  return (
    <section className="bg-white border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <ScrollReveal direction="up" distance={16} duration={450}>
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 sm:gap-5 lg:gap-8">
            {/* Title - Refined compact font size */}
            <div className="flex-1">
              <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-[32px] font-bold text-slate-900 tracking-tight leading-snug">
                {t("title")}
              </h2>
            </div>

            {/* Description - Balanced line height for Arabic & English */}
            <div className="flex-1 max-w-xl">
              <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
                {t("description")}
              </p>
            </div>
          </div>

          {/* Green accent bar with subtle hover animation */}
          <div
            className="mt-5 sm:mt-6 h-[3px] w-12 sm:w-16 bg-revix-primary rounded-full transition-all duration-500 hover:w-24"
            aria-hidden="true"
          />
        </ScrollReveal>
      </div>
    </section>
  );
}
