"use client";

import { useTranslations } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import type { FAQHeroProps } from "./types";

export function FAQHero({
  searchQuery,
  onSearchChange,
  totalFiltered,
  totalCount,
}: FAQHeroProps) {
  const t = useTranslations("FAQPage");

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-[#F0F7F2] via-white to-white pt-8 sm:pt-10 md:pt-12 pb-6 sm:pb-8">
      {/* Decorative background subtle glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[260px] bg-emerald-500/10 blur-3xl rounded-full"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <ScrollReveal direction="up" distance={14} duration={400}>


          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-2 sm:mb-3">
            {t("title")}
          </h1>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm md:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed mb-6">
            {t("subtitle")}
          </p>

          {/* Search Bar matching modern UI/UX */}
          <div className="relative max-w-xl mx-auto">
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute start-4 flex items-center text-slate-400">
                <RevixIcon name="search" size={18} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="w-full h-11 sm:h-12 rounded-xl border border-slate-300 bg-white ps-11 pe-11 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-[#14532D] focus:ring-4 focus:ring-[#14532D]/10 focus:outline-none shadow-2xs"
                aria-label={t("searchPlaceholder")}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label={t("clearSearch")}
                  className="absolute end-3 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  <RevixIcon name="close" size={14} />
                </button>
              )}
            </div>

            {/* Results counter indicator */}
            <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] sm:text-xs text-slate-500 font-medium">
              <span>
                {t("questionsCount", { count: totalFiltered })}
              </span>
              {totalFiltered !== totalCount && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-400">
                    ({t("questionsCount", { count: totalCount })}{" "}
                    {t("categories.all")})
                  </span>
                </>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
