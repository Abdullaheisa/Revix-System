"use client";

import { useTranslations } from "next-intl";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import type { ComparisonRowData } from "./types";

export function CostModelComparisonSection() {
  const t = useTranslations("Benchmarking.comparison");
  const rows = (t.raw("rows") as ComparisonRowData[]) || [];
  const columns = {
    criteria: t("columns.criteria"),
    independent: t("columns.independent"),
    franchise: t("columns.franchise"),
    revix: t("columns.revix"),
  };

  return (
    <section className="bg-[#f9fafb] border-b border-slate-200/80 py-6 sm:py-8 lg:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Section Header */}
          <div className="mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              {t("title")}
            </h3>
          </div>

          {/* 1. Desktop 4-Column Table (lg and above) */}
          <div className="hidden lg:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
            <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50/90 text-xs sm:text-[13px] font-bold text-slate-700">
              <div className="col-span-3 px-4 py-3 ltr:border-r rtl:border-l border-slate-200 flex items-center text-slate-900">
                {columns.criteria}
              </div>
              <div className="col-span-3 px-4 py-3 ltr:border-r rtl:border-l border-slate-200 flex items-center text-slate-600">
                {columns.independent}
              </div>
              <div className="col-span-3 px-4 py-3 ltr:border-r rtl:border-l border-slate-200 flex items-center text-slate-600">
                {columns.franchise}
              </div>
              <div className="col-span-3 px-4 py-3 bg-[#f0f7f2] text-revix-primary font-extrabold flex items-center">
                {columns.revix}
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs sm:text-[13px]">
              {rows.map((row, idx) => (
                <div
                  key={row.id}
                  className={`grid grid-cols-12 transition-all duration-150 hover:bg-emerald-50/20 ${
                    idx % 2 === 0 ? "bg-white" : "bg-slate-50/30"
                  }`}
                >
                  <div className="col-span-3 px-4 py-3 ltr:border-r rtl:border-l border-slate-200 font-semibold text-slate-900 flex items-center">
                    {row.criteria}
                  </div>
                  <div className="col-span-3 px-4 py-3 ltr:border-r rtl:border-l border-slate-200 text-slate-600 flex items-center">
                    {row.independent}
                  </div>
                  <div className="col-span-3 px-4 py-3 ltr:border-r rtl:border-l border-slate-200 text-slate-600 flex items-center">
                    {row.franchise}
                  </div>
                  <div className="col-span-3 px-4 py-3 bg-[#f0f7f2]/90 font-semibold text-revix-primary flex items-center">
                    {row.revix}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Tablet Comparison Matrix (sm to lg) - Matches Figma Tablet 54643:7789 */}
          <div className="hidden sm:flex lg:hidden flex-col gap-3.5">
            {rows.map((row) => (
              <div key={row.id} className="flex flex-col gap-1.5">
                <p className="text-xs sm:text-sm font-bold text-slate-900">
                  {row.criteria}
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {/* Independent */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col gap-1 shadow-2xs hover:border-slate-300 transition-colors">
                    <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {columns.independent}
                    </span>
                    <span className="text-xs sm:text-[13px] font-medium text-slate-800">
                      {row.independent}
                    </span>
                  </div>

                  {/* Franchise */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col gap-1 shadow-2xs hover:border-slate-300 transition-colors">
                    <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {columns.franchise}
                    </span>
                    <span className="text-xs sm:text-[13px] font-medium text-slate-800">
                      {row.franchise}
                    </span>
                  </div>

                  {/* Revix */}
                  <div className="rounded-xl border border-emerald-300 bg-[#f0f7f2] p-3 flex flex-col gap-1 shadow-2xs hover:shadow-xs transition-shadow">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-revix-primary">
                      {columns.revix}
                    </span>
                    <span className="text-xs sm:text-[13px] font-bold text-revix-primary">
                      {row.revix}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 3. Mobile Comparison Cards (< sm) - Matches Figma Mobile 54643:5581 */}
          <div className="flex sm:hidden flex-col gap-3">
            {rows.map((row) => (
              <div
                key={row.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:border-slate-300 transition-colors"
              >
                <div className="bg-slate-50/90 px-3 py-2 border-b border-slate-200">
                  <p className="text-xs font-bold text-slate-900">
                    {row.criteria}
                  </p>
                </div>
                <div className="divide-y divide-slate-100 text-[11px]">
                  <div className="px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-slate-500 font-medium">
                      {columns.independent}
                    </span>
                    <span className="text-slate-900 font-medium text-end">
                      {row.independent}
                    </span>
                  </div>
                  <div className="px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-slate-500 font-medium">
                      {columns.franchise}
                    </span>
                    <span className="text-slate-900 font-medium text-end">
                      {row.franchise}
                    </span>
                  </div>
                  <div className="px-3 py-2 flex items-center justify-between gap-2 bg-[#f0f7f2] text-revix-primary">
                    <span className="font-bold">
                      {columns.revix}
                    </span>
                    <span className="font-bold text-end">
                      {row.revix}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 4. The Bottom Line Callout Banner */}
          <div className="mt-6 sm:mt-8 rounded-xl bg-[#f0f7f2] border border-emerald-200/80 p-4 sm:p-5 md:p-6 shadow-2xs ltr:border-l-4 rtl:border-r-4 ltr:border-l-revix-primary rtl:border-r-revix-primary transition-all duration-300 hover:shadow-xs">
            <h4 className="text-sm sm:text-base md:text-lg font-bold text-revix-primary mb-1.5">
              {t("bottomLineTitle")}
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {t("bottomLineText")}
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
