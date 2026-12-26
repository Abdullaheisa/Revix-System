"use client";

import { useTranslations } from "next-intl";
import { CountryFlag } from "@storefront/components/shared/CountryFlag";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import type { CountryStationItem } from "./types";

export function OperationalMarketsSection() {
  const t = useTranslations("Presence.markets");

  const countries: CountryStationItem[] = [
    { code: "kw", name: t("regions.middleEast.countries.0.name") },
    { code: "eg", name: t("regions.northAfrica.countries.0.name") },
    { code: "ae", name: t("regions.middleEast.countries.1.name") },
    { code: "om", name: t("regions.middleEast.countries.2.name") },
    { code: "jo", name: t("regions.middleEast.countries.3.name") },
    { code: "ma", name: t("regions.northAfrica.countries.1.name") },
    { code: "qa", name: t("regions.middleEast.countries.4.name") },
    { code: "sa", name: t("regions.middleEast.countries.5.name") },
  ];

  return (
    <section className="bg-slate-50/70 border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Section Introduction */}
          <div className="flex flex-col gap-1.5 max-w-3xl mb-5 sm:mb-6">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight leading-tight">
              {t("operationalTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t("operationalDescription")}
            </p>
          </div>

          {/* Operational countries in one balanced grid */}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {countries.map((country) => (
              <div
                key={country.code}
                className="group flex min-h-[76px] items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 ring-1 ring-emerald-900/5">
                  <CountryFlag
                    countryCode={country.code}
                    width={28}
                    height={20}
                    alt={`${country.name} flag`}
                    className="rounded-[3px] shadow-2xs"
                  />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-revix-primary">
                    {country.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
