"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import type { PresenceFAQItem } from "./types";

export function PresenceFAQSection() {
  const t = useTranslations("Presence.faq");

  // Keep first question open by default for immediate discoverability
  const [openItems, setOpenItems] = useState<Record<number, boolean>>({
    0: true,
  });

  const toggleItem = (index: number) => {
    setOpenItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const faqItems: PresenceFAQItem[] = [
    {
      question: t("items.0.question"),
      answer: t("items.0.answer"),
    },
    {
      question: t("items.1.question"),
      answer: t("items.1.answer"),
    },
    {
      question: t("items.2.question"),
      answer: t("items.2.answer"),
    },
    {
      question: t("items.3.question"),
      answer: t("items.3.answer"),
    },
    {
      question: t("items.4.question"),
      answer: t("items.4.answer"),
    },
    {
      question: t("items.5.question"),
      answer: t("items.5.answer"),
    },
  ];

  const col1 = faqItems.slice(0, 3);
  const col2 = faqItems.slice(3, 6);

  return (
    <section className="bg-slate-50/70 border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Section Introduction */}
          <div className="flex flex-col gap-1 max-w-3xl mb-5 sm:mb-6">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight leading-tight">
              {t("title")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t("subtitle")}
            </p>
          </div>

          {/* 2 Reading Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4 items-start">
            {/* Column 1 */}
            <div className="flex flex-col gap-3">
              {col1.map((item, idx) => {
                const isOpen = !!openItems[idx];
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border transition-all duration-300 bg-white overflow-hidden shadow-2xs ${
                      isOpen
                        ? "border-emerald-600/40 border-s-4 border-s-revix-primary shadow-xs"
                        : "border-slate-200/90 hover:border-slate-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 text-start cursor-pointer select-none group"
                    >
                      <span
                        className={`text-sm sm:text-base font-bold transition-colors leading-snug ${
                          isOpen
                            ? "text-revix-primary"
                            : "text-slate-800 group-hover:text-revix-primary"
                        }`}
                      >
                        {item.question}
                      </span>
                      <span
                        className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isOpen
                            ? "bg-revix-tint text-revix-primary rotate-180"
                            : "bg-slate-100 text-slate-500 group-hover:bg-revix-tint group-hover:text-revix-primary"
                        }`}
                      >
                        <RevixIcon name="chevron-down" size={16} />
                      </span>
                    </button>

                    {/* Smooth height animation via CSS grid-template-rows */}
                    <div
                      className={`grid transition-all duration-300 ease-in-out px-4 sm:px-5 ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100 pb-4 pt-1"
                          : "grid-rows-[0fr] opacity-0 pb-0 pt-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Column 2 */}
            <div className="flex flex-col gap-3">
              {col2.map((item, idx) => {
                const actualIdx = idx + 3;
                const isOpen = !!openItems[actualIdx];
                return (
                  <div
                    key={actualIdx}
                    className={`rounded-xl border transition-all duration-300 bg-white overflow-hidden shadow-2xs ${
                      isOpen
                        ? "border-emerald-600/40 border-s-4 border-s-revix-primary shadow-xs"
                        : "border-slate-200/90 hover:border-slate-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(actualIdx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 text-start cursor-pointer select-none group"
                    >
                      <span
                        className={`text-sm sm:text-base font-bold transition-colors leading-snug ${
                          isOpen
                            ? "text-revix-primary"
                            : "text-slate-800 group-hover:text-revix-primary"
                        }`}
                      >
                        {item.question}
                      </span>
                      <span
                        className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isOpen
                            ? "bg-revix-tint text-revix-primary rotate-180"
                            : "bg-slate-100 text-slate-500 group-hover:bg-revix-tint group-hover:text-revix-primary"
                        }`}
                      >
                        <RevixIcon name="chevron-down" size={16} />
                      </span>
                    </button>

                    {/* Smooth height animation via CSS grid-template-rows */}
                    <div
                      className={`grid transition-all duration-300 ease-in-out px-4 sm:px-5 ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100 pb-4 pt-1"
                          : "grid-rows-[0fr] opacity-0 pb-0 pt-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
