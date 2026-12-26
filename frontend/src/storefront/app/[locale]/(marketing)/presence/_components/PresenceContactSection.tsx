"use client";

import { useState, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import CONTACT_CONFIG, { fetchLiveContactConfig, getLiveContactConfig } from "@storefront/lib/constants/contactConfig";

export function PresenceContactSection() {
  const t = useTranslations("Presence.contact");
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const [cfg, setCfg] = useState(CONTACT_CONFIG);

  useEffect(() => {
    let active = true;
    setCfg(getLiveContactConfig());
    fetchLiveContactConfig().then((live) => {
      if (active) setCfg(live);
    });
    const onUpdate = () => setCfg(getLiveContactConfig());
    window.addEventListener("revix:website-settings-updated", onUpdate);
    return () => {
      active = false;
      window.removeEventListener("revix:website-settings-updated", onUpdate);
    };
  }, []);

  // Read email, address, and headquarters from shared CONTACT_CONFIG / live settings
  const officialEmail = cfg.email;
  const hqTitle = isAr
    ? cfg.address.label.ar
    : cfg.address.label.en;
  const hqAddress = isAr
    ? cfg.address.text.ar
    : cfg.address.text.en;
  const hqDetails = isAr
    ? cfg.address.details?.ar
    : cfg.address.details?.en;

  return (
    <section className="bg-white border-b border-slate-200/80">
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

          {/* Contact Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {/* Card 1: Official Email */}
            <div className="border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex flex-col gap-2.5 shadow-2xs hover:shadow-xs hover:border-emerald-300 transition-all bg-white group">
              <div className="w-6 h-6 text-revix-primary">
                <RevixIcon name="mail" size={24} />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t("emailCard.label")}
              </span>
              <a
                href={`mailto:${officialEmail}`}
                className="text-base sm:text-lg font-bold text-revix-primary hover:underline leading-snug break-all"
              >
                {officialEmail}
              </a>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {t("emailCard.description")}
              </p>
            </div>

            {/* Card 2: Strategic Operations Headquarters */}
            <div className="border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex flex-col gap-2.5 shadow-2xs hover:shadow-xs hover:border-emerald-300 transition-all bg-white group">
              <div className="w-6 h-6 text-revix-primary">
                <RevixIcon name="building-2" size={24} />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {hqTitle}
              </span>
              <span className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {hqAddress}
              </span>
              {hqDetails ? (
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {hqDetails}
                </p>
              ) : null}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
