"use client";

import { useTranslations } from "next-intl";

export default function ContactHero() {
  const t = useTranslations("ContactPage");

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/50 via-revix-tint/20 to-revix-white pt-6 pb-6 sm:pt-8 sm:pb-8 border-b border-revix-border/70">
      {/* Background ambient pattern */}
      <div
        className="pointer-events-none absolute -top-24 end-0 h-96 w-96 rounded-full bg-emerald-100/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-12 start-10 h-72 w-72 rounded-full bg-revix-tint/60 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 md:px-8 text-center">
        {/* Headline - Compact & Balanced */}
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-[32px] font-bold tracking-tight text-slate-900 max-w-2xl mx-auto leading-snug">
          {t("title")}
        </h1>

        {/* Subtitle - Refined & Clean */}
        <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm md:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
          {t("subtitle")}
        </p>
      </div>
    </section>
  );
}
