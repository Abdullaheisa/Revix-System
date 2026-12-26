"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@storefront/components/ui/Badge";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import type { PartnerCategoryKey, PartnerItem } from "./types";

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1"
).replace(/\/$/, "");

export function PartnerNetworkDirectory() {
  const t = useTranslations("Network.partnerNetwork");
  const [selectedCategory, setSelectedCategory] =
    useState<PartnerCategoryKey>("all");
  const [connectedPartners, setConnectedPartners] = useState<PartnerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPartners() {
      setIsLoading(true);
      setHasLoadError(false);

      try {
        const response = await fetch(
          `${apiBaseUrl}/distribution-partners/public-directory`,
          { cache: "no-store", signal: controller.signal },
        );
        if (!response.ok) throw new Error("Could not load partner directory");

        const result = await response.json();
        const records = Array.isArray(result?.data) ? result.data : [];
        setConnectedPartners(
          records
            .filter(
              (partner: { id?: unknown; name?: unknown; websiteUrl?: unknown }) =>
                typeof partner.id === "string" &&
                typeof partner.name === "string" &&
                typeof partner.websiteUrl === "string",
            )
            .map(
              (partner: {
                id: string;
                name: string;
                websiteUrl: string;
                logoUrl?: unknown;
              }) => ({
                id: partner.id,
                name: partner.name,
                category: t("filters.connectedPartners"),
                categoryKey: "connectedPartners" as const,
                description: t("connectedPartnerDescription"),
                url: partner.websiteUrl,
                logoUrl:
                  typeof partner.logoUrl === "string" ? partner.logoUrl : null,
              }),
            ),
        );
      } catch {
        if (!controller.signal.aborted) {
          setConnectedPartners([]);
          setHasLoadError(true);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadPartners();
    return () => controller.abort();
  }, [t]);

  const filterKeys: PartnerCategoryKey[] = [
    "all",
    "connectedPartners",
    "revixDirect",
  ];

  const partners: PartnerItem[] = [
    {
      id: "revix-direct",
      name: t("revixDirect.name"),
      category: t("filters.revixDirect"),
      categoryKey: "revixDirect",
      description: t("revixDirect.description"),
      url: "https://revixmobility.com/",
      logoUrl: "/images/revix/01_Logo_Revix_442f380b.png",
    },
  ];

  const allPartners = [...connectedPartners, ...partners];

  const filteredPartners =
    selectedCategory === "all"
      ? allPartners
      : allPartners.filter((partner) => partner.categoryKey === selectedCategory);

  return (
    <section className="bg-white border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Section Introduction */}
          <div className="flex flex-col gap-1 max-w-3xl mb-5">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight leading-tight">
              {t("title")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t("description")}
            </p>
          </div>

          {/* Category Filter Controls */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2 items-center mb-5 sm:mb-6">
            {filterKeys.map((key) => {
              const isActive = selectedCategory === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedCategory(key)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-revix-primary text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {t(`filters.${key}`)}
                </button>
              );
            })}
          </div>

          {/* Partner Directory List */}
          <div className="flex flex-col divide-y divide-slate-100 border border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-2xs">
            {isLoading && selectedCategory !== "revixDirect" ? (
              <p className="px-4 py-5 text-sm text-slate-500 sm:px-5">
                {t("loadingPartners")}
              </p>
            ) : null}
            {hasLoadError && selectedCategory !== "revixDirect" ? (
              <p className="px-4 py-5 text-sm text-rose-700 sm:px-5" role="status">
                {t("partnersLoadError")}
              </p>
            ) : null}
            {!isLoading && !hasLoadError && filteredPartners.length === 0 ? (
              <p className="px-4 py-5 text-sm text-slate-500 sm:px-5">
                {t("noConnectedPartners")}
              </p>
            ) : null}
            {filteredPartners.map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 hover:bg-slate-50/70 transition-colors"
              >
                {/* Partner Identity with Company Logo */}
                <div className="w-full sm:w-[270px] lg:w-[300px] shrink-0 flex items-center gap-3.5">
                  <div
                    className={`h-10 shrink-0 rounded-lg border border-slate-200/90 flex items-center justify-center overflow-hidden ${
                      partner.logoUrl
                        ? "w-28 bg-white px-2 py-1.5"
                        : "w-10 bg-slate-50 p-1.5"
                    }`}
                  >
                    {partner.logoUrl ? (
                      <img
                        src={partner.logoUrl}
                        alt={partner.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs font-black tracking-tight text-revix-primary">
                        {partner.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex flex-col items-start gap-1">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug truncate max-w-full">
                      {partner.name}
                    </h3>
                    <Badge className="bg-[#f0f7f2] text-revix-primary font-semibold text-2xs sm:text-xs px-2.5 py-0.5">
                      {partner.category}
                    </Badge>
                  </div>
                </div>

                {/* Partner Description */}
                <p className="flex-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {partner.description}
                </p>

                {/* Visit Website Action */}
                <div className="shrink-0 flex items-center">
                  <a
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-bold text-revix-primary hover:bg-revix-tint hover:border-revix-primary/30 transition-all cursor-pointer shadow-2xs"
                  >
                    <span>{t("visitWebsite")}</span>
                    <RevixIcon name="external-link" size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
