"use client";

import { useLocale, useTranslations } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import CONTACT_CONFIG from "@storefront/lib/constants/contactConfig";

export function PresenceHero() {
  const t = useTranslations("Presence.hero");
  const locale = useLocale();
  const headquarters = locale.startsWith("ar")
    ? CONTACT_CONFIG.headquarters.ar
    : CONTACT_CONFIG.headquarters.en;

  return (
    <section className="bg-white border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Editorial Introduction */}
          <div className="flex flex-col lg:flex-row lg:items-start gap-3 sm:gap-5 lg:gap-8 mb-6 sm:mb-8">
            {/* Left Column: Title */}
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-[32px] font-bold text-slate-900 tracking-tight leading-snug">
                {t("title")}
              </h1>
            </div>

            {/* Right Column: Introduction */}
            <div className="flex-1">
              <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
                {t("description")}
              </p>
            </div>
          </div>

          {/* Dual Headquarters Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
            {/* Corporate HQ */}
            <div className="bg-[#edf4ef]/90 hover:bg-[#edf4ef] transition-colors rounded-xl px-3.5 sm:px-4 py-3 flex items-center justify-between border border-emerald-900/10 shadow-2xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-revix-primary">
                  {t("headquarters.corporate.label")}
                </span>
                <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  {headquarters}
                </span>
              </div>
              <div className="w-5 h-5 sm:w-6 sm:h-6 text-revix-primary shrink-0">
                <RevixIcon name="building-2" size={22} />
              </div>
            </div>

            {/* Partnership HQ */}
            <div className="bg-[#edf4ef]/90 hover:bg-[#edf4ef] transition-colors rounded-xl px-3.5 sm:px-4 py-3 flex items-center justify-between border border-emerald-900/10 shadow-2xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-revix-primary">
                  {t("headquarters.partnership.label")}
                </span>
                <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  {headquarters}
                </span>
              </div>
              <div className="w-5 h-5 sm:w-6 sm:h-6 text-revix-primary shrink-0">
                <RevixIcon name="globe-2" size={22} />
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
