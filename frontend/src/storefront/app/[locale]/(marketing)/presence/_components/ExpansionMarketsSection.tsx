"use client";

import { useTranslations } from "next-intl";
import { CountryFlag } from "@storefront/components/shared/CountryFlag";
import { Button } from "@storefront/components/ui/Button";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import { usePartnerInquiryModal } from "@storefront/components/shared/PartnerInquiryProvider";
import type { ExpansionCountryItem } from "./types";

export function ExpansionMarketsSection() {
  const t = useTranslations("Presence.markets");
  const { openPartnerInquiry } = usePartnerInquiryModal();

  const expansionCountries: (ExpansionCountryItem & { code: string })[] = [
    { code: "lb", name: t("expansionCountries.0.name") },
    { code: "in", name: t("expansionCountries.1.name") },
    { code: "tn", name: t("expansionCountries.2.name") },
    { code: "za", name: t("expansionCountries.3.name") },
    { code: "tr", name: t("expansionCountries.4.name") },
  ];

  return (
    <section className="bg-white border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Section Introduction */}
          <div className="flex flex-col gap-1 max-w-3xl mb-4 sm:mb-5">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight leading-tight">
              {t("expansionTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {t("expansionSubtitle")}
            </p>
          </div>

          {/* 5 Expansion Countries Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 mb-6 sm:mb-8">
            {expansionCountries.map((country, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 shadow-2xs hover:shadow-xs hover:border-emerald-300 transition-all group"
              >
                <CountryFlag
                  countryCode={country.code}
                  width={24}
                  height={17}
                  alt={`${country.name} flag`}
                  className="rounded-[2px] shadow-2xs shrink-0"
                />
                <h3 className="text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-revix-primary transition-colors truncate">
                  {country.name}
                </h3>
              </div>
            ))}
          </div>

          {/* Market Invitation Banner */}
          <div className="bg-gradient-to-r from-emerald-50/90 via-[#f0f7f2] to-emerald-50/70 border border-emerald-200/70 rounded-2xl p-5 sm:p-6 lg:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
            <div className="flex flex-col gap-1 max-w-2xl">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                {t("invitation.title")}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t("invitation.description")}
              </p>
            </div>

            <div className="shrink-0">
              <Button
                variant="primary"
                onClick={openPartnerInquiry}
                className="min-h-[42px] px-5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shadow-xs hover:shadow-md"
              >
                {t("invitation.button")}
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
