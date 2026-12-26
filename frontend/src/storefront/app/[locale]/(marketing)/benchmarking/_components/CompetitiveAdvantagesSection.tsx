"use client";

import { useTranslations } from "next-intl";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import { RevixIcon, type RevixIconName } from "@storefront/components/ui/RevixIcons";
import type { CompetitiveAdvantageItemData } from "./types";

const ADVANTAGE_ICONS: Record<string, RevixIconName> = {
  "dual-brand": "layers",
  "operator-control": "settings",
  "zero-entry-cost": "check-circle-2",
  "global-access": "globe-2",
};

const FALLBACK_ICONS: RevixIconName[] = [
  "layers",
  "settings",
  "check-circle-2",
  "globe-2",
];

export function CompetitiveAdvantagesSection() {
  const t = useTranslations("Benchmarking.advantages");
  const items = (t.raw("items") as CompetitiveAdvantageItemData[]) || [];

  return (
    <section className="bg-[#f9fafb] py-6 sm:py-8 lg:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Section Header */}
          <div className="mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              {t("title")}
            </h3>
          </div>

          {/* 1. Desktop Editorial List (lg and above) */}
          <div className="hidden lg:flex flex-col divide-y divide-slate-200/70">
            {items.map((item, idx) => {
              const iconName: RevixIconName =
                (item.id && ADVANTAGE_ICONS[item.id]) ||
                FALLBACK_ICONS[idx] ||
                "check-circle-2";

              return (
                <div
                  key={item.id || idx}
                  className="group flex items-start justify-between gap-8 py-3.5 px-3 rounded-xl hover:bg-white transition-all duration-200"
                >
                  <div className="w-[340px] shrink-0 flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-revix-primary group-hover:bg-revix-primary group-hover:text-white transition-colors shrink-0 shadow-2xs">
                      <RevixIcon name={iconName} size={16} />
                    </span>
                    <h4 className="text-xs sm:text-sm md:text-base font-bold text-slate-900 group-hover:text-revix-primary transition-colors">
                      {item.title}
                    </h4>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2. Tablet & Mobile Cards Grid (< lg) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:hidden gap-2.5 sm:gap-3.5">
            {items.map((item, idx) => {
              const iconName: RevixIconName =
                (item.id && ADVANTAGE_ICONS[item.id]) ||
                FALLBACK_ICONS[idx] ||
                "check-circle-2";

              return (
                <div
                  key={item.id || idx}
                  className="group rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition-all duration-200"
                >
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-revix-primary group-hover:bg-revix-primary group-hover:text-white transition-colors shrink-0 shadow-2xs">
                      <RevixIcon name={iconName} size={14} />
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-revix-primary transition-colors">
                      {item.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed ps-8.5">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
