"use client";

import { useTranslations } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import type { FAQItem } from "@storefront/data/faqData";
import type { FAQAccordionListProps } from "./types";

export function FAQAccordionList({
  items,
  locale,
  openIds,
  onToggle,
  onExpandAll,
  onCollapseAll,
  onResetFilters,
  searchQuery,
}: FAQAccordionListProps) {
  const isAr = locale.startsWith("ar");
  const t = useTranslations("FAQPage");

  // Empty state when no items match
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-2xs my-6">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <RevixIcon name="search" size={24} />
        </div>
        <h3 className="text-base font-bold text-slate-900 mb-1">
          {t("noResultsTitle")}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 mb-4 max-w-md mx-auto">
          {t("noResultsDesc")}
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-900 transition-colors"
        >
          <RevixIcon name="close" size={13} />
          <span>{t("resetSearch")}</span>
        </button>
      </div>
    );
  }

  // Split into 2 columns on desktop for optimal reading balance
  const midpoint = Math.ceil(items.length / 2);
  const col1 = items.slice(0, midpoint);
  const col2 = items.slice(midpoint);

  const renderCard = (item: FAQItem) => {
    const isOpen = !!openIds[item.id];
    const questionText = isAr ? item.question.ar : item.question.en;
    const answerText = isAr ? item.answer.ar : item.answer.en;

    return (
      <div
        key={item.id}
        className={`rounded-xl border transition-all duration-300 bg-white overflow-hidden shadow-2xs ${
          isOpen
            ? "border-emerald-600/40 border-s-4 border-s-[#14532D] shadow-xs"
            : "border-slate-200/90 hover:border-slate-300 hover:shadow-2xs"
        }`}
      >
        <button
          id={`faq-trigger-${item.id}`}
          type="button"
          onClick={() => onToggle(item.id)}
          aria-expanded={isOpen}
          aria-controls={`faq-answer-${item.id}`}
          className="w-full flex items-start justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 text-start cursor-pointer select-none group"
        >
          <div className="flex flex-col gap-1.5 flex-1 pe-1">
            {/* Category Badge */}
            <div className="flex items-center">
              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#E3EFE5] text-[#14532D]">
                {t(`categories.${item.category}` as never) || item.category}
              </span>
            </div>

            {/* Question Text */}
            <span
              className={`text-xs sm:text-sm md:text-[15px] font-bold transition-colors leading-snug ${
                isOpen
                  ? "text-[#14532D]"
                  : "text-slate-800 group-hover:text-[#14532D]"
              }`}
            >
              {questionText}
            </span>
          </div>

          {/* Animated Rotating Chevron Pill */}
          <span
            className={`shrink-0 w-7 h-7 mt-0.5 rounded-full flex items-center justify-center transition-all duration-300 ${
              isOpen
                ? "bg-[#E3EFE5] text-[#14532D] rotate-180"
                : "bg-slate-100 text-slate-500 group-hover:bg-[#E3EFE5] group-hover:text-[#14532D]"
            }`}
          >
            <RevixIcon name="chevron-down" size={15} />
          </span>
        </button>

        {/* Smooth CSS Grid Height Animation */}
        <div
          id={`faq-answer-${item.id}`}
          role="region"
          aria-labelledby={`faq-trigger-${item.id}`}
          className={`grid transition-all duration-300 ease-in-out px-4 sm:px-5 ${
            isOpen
              ? "grid-rows-[1fr] opacity-100 pb-4 pt-1"
              : "grid-rows-[0fr] opacity-0 pb-0 pt-0 pointer-events-none"
          }`}
        >
          <div className="overflow-hidden">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
              {answerText}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Quick Action Toolbar */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1 pb-1">
        <span className="font-medium">
          {t("questionsCount", { count: items.length })}
          {searchQuery ? ` ("${searchQuery}")` : ""}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExpandAll}
            className="text-[11px] sm:text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
          >
            {t("expandAll")}
          </button>
          <span className="text-slate-300">•</span>
          <button
            type="button"
            onClick={onCollapseAll}
            className="text-[11px] sm:text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            {t("collapseAll")}
          </button>
        </div>
      </div>

      {/* 2-Column Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4 items-start">
        {/* Column 1 */}
        <div className="flex flex-col gap-3 sm:gap-3.5">
          {col1.map(renderCard)}
        </div>

        {/* Column 2 */}
        <div className="flex flex-col gap-3 sm:gap-3.5">
          {col2.map(renderCard)}
        </div>
      </div>
    </div>
  );
}
