"use client";

import { useLocale, useTranslations } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { FAQ_CATEGORIES } from "@storefront/data/faqData";
import type { FAQCategoryFilterProps } from "./types";

export function FAQCategoryFilter({
  selectedCategory,
  onSelectCategory,
  categoryCounts,
}: FAQCategoryFilterProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const t = useTranslations("FAQPage");

  return (
    <div className="flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-8">
      {/* Category Tabs: All, General, Booking, Rental */}
      <div
        role="tablist"
        aria-label={t("allCategories")}
        className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5"
      >
        {FAQ_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.key;
          const count = categoryCounts[cat.key] ?? 0;
          const label = isAr ? cat.name.ar : cat.name.en;

          return (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(cat.key)}
              className={`inline-flex items-center gap-2 min-h-[40px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer select-none ${
                isActive
                  ? "bg-[#14532D] text-white shadow-xs scale-[1.02]"
                  : "bg-white text-slate-700 border border-slate-200/90 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 shadow-2xs"
              }`}
            >
              <RevixIcon
                name={cat.iconName}
                size={15}
                className={isActive ? "text-white" : "text-slate-500"}
              />
              <span>{label}</span>
              <span
                className={`ms-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
