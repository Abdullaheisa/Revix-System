"use client";

import { useTranslations } from "next-intl";
import { Button } from "@storefront/components/ui/Button";
import { usePartnerInquiryModal } from "@storefront/components/shared/PartnerInquiryProvider";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import type { DifferenceItemData } from "./types";

export function TheRevixDifferenceSection() {
  const t = useTranslations("Benchmarking.difference");
  const items = (t.raw("items") as DifferenceItemData[]) || [];
  const { openPartnerInquiry } = usePartnerInquiryModal();

  return (
    <section className="bg-white border-b border-slate-200/80 py-6 sm:py-8 lg:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Section Header */}
          <div className="mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              {t("title")}
            </h3>
          </div>

          {/* 1. Desktop Editorial List (lg and above) */}
          <div className="hidden lg:flex flex-col divide-y divide-slate-100">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="group flex items-start justify-between gap-8 py-3.5 px-3 rounded-xl hover:bg-emerald-50/30 transition-all duration-200"
              >
                <div className="w-[340px] shrink-0 flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-revix-primary group-hover:bg-revix-primary group-hover:text-white transition-colors shrink-0">
                    {`0${idx + 1}`}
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
            ))}
          </div>

          {/* 2. Tablet & Mobile Cards (< lg) */}
          <div className="flex lg:hidden flex-col gap-2.5 sm:gap-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="group rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition-all duration-200"
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-revix-primary group-hover:bg-revix-primary group-hover:text-white transition-colors shrink-0">
                    {`0${idx + 1}`}
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-revix-primary transition-colors">
                    {item.title}
                  </h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed ps-7">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <div className="mt-6 sm:mt-8">
            <Button
              variant="primary"
              onClick={openPartnerInquiry}
              className="group min-h-[40px] px-5 py-2 text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span>{t("ctaButton")}</span>
              <span
                className="inline-block transition-transform duration-200 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                aria-hidden="true"
              >
                →
              </span>
            </Button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
