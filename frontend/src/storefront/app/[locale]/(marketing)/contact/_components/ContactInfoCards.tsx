"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { CONTACT_CONFIG, fetchLiveContactConfig, getLiveContactConfig } from "@storefront/lib/constants/contactConfig";

export default function ContactInfoCards() {
  const t = useTranslations("ContactPage");
  const locale = useLocale();
  const isAr = locale === "ar";
  const [copied, setCopied] = useState(false);
  const [config, setConfig] = useState(CONTACT_CONFIG);

  useEffect(() => {
    let active = true;
    setConfig(getLiveContactConfig());
    fetchLiveContactConfig().then((live) => {
      if (active) setConfig(live);
    });
    const onUpdate = () => setConfig(getLiveContactConfig());
    window.addEventListener("revix:website-settings-updated", onUpdate);
    return () => {
      active = false;
      window.removeEventListener("revix:website-settings-updated", onUpdate);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(config.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {t("directChannelsTitle")}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {t("directChannelsSubtitle")}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {/* Email Card (info email highlighted as requested) */}
        <div className="relative group rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 via-white to-white p-5 shadow-2xs hover:shadow-md transition-all duration-300">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-revix-primary text-white shadow-xs group-hover:scale-105 transition-transform duration-300">
              <RevixIcon name="mail" size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-revix-primary bg-emerald-100/70 px-2 py-0.5 rounded-md mb-1">
                {isAr ? "البريد المعتمد" : "Official Info"}
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                {t("emailCard.title")}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-2">
                {t("emailCard.description")}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${config.email}`}
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-base sm:text-lg font-black text-revix-primary hover:text-revix-primary-hover underline underline-offset-4 transition-colors"
                >
                  {config.email}
                  <RevixIcon name="external-link" size={14} className="shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
                  title={copied ? t("emailCard.copyTooltip") : isAr ? "نسخ البريد" : "Copy email"}
                >
                  <RevixIcon name={copied ? "check" : "copy"} size={13} className={copied ? "text-emerald-600" : ""} />
                  <span>{copied ? (isAr ? "تم النسخ" : "Copied!") : isAr ? "نسخ" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Phone Card */}
        <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md hover:border-emerald-200 transition-all duration-300">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800 group-hover:bg-emerald-50 group-hover:text-revix-primary transition-colors duration-300">
              <RevixIcon name="phone" size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-slate-900">
                {t("phoneCard.title")}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-2">
                {t("phoneCard.description")}
              </p>
              <div className="flex items-center gap-3">
                <a
                  href={`tel:${config.phone.raw}`}
                  dir="ltr"
                  className="text-base sm:text-lg font-black text-slate-900 hover:text-revix-primary transition-colors"
                >
                  {config.phone.display}
                </a>
                <a
                  href={`tel:${config.phone.raw}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 text-xs font-bold text-revix-primary hover:bg-revix-primary hover:text-white transition-colors"
                >
                  <RevixIcon name="phone" size={12} />
                  <span>{t("phoneCard.action")}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Card */}
        <div className="group rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-emerald-50/30 to-white p-5 shadow-2xs hover:shadow-md transition-all duration-300">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs group-hover:scale-105 transition-transform duration-300">
              <RevixIcon name="messages-square" size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-slate-900">
                {t("whatsappCard.title")}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-2">
                {t("whatsappCard.description")}
              </p>
              <a
                href={config.whatsapp.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 active:scale-98 transition-all"
              >
                <RevixIcon name="messages-square" size={14} />
                <span>{t("whatsappCard.action")}</span>
                <RevixIcon name="external-link" size={12} className="opacity-80" />
              </a>
            </div>
          </div>
        </div>

        {/* 24/7 Hours & Headquarters Information */}
        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4.5 flex flex-col gap-3">
          {/* Working Hours */}
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 mt-0.5">
              <RevixIcon name="clock" size={16} />
            </div>
            <div className="text-xs">
              <span className="font-bold text-slate-900 block">
                {isAr ? config.workingHours.label.ar : config.workingHours.label.en}
              </span>
              <span className="text-slate-600 leading-relaxed block mt-0.5">
                {isAr ? config.workingHours.text.ar : config.workingHours.text.en}
              </span>
            </div>
          </div>

          {/* Headquarters / Address */}
          <div className="flex items-start gap-3 pt-2.5 border-t border-slate-200/60">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 mt-0.5">
              <RevixIcon name="map-pin" size={16} />
            </div>
            <div className="text-xs flex-1">
              <span className="font-bold text-slate-900 block">
                {isAr ? config.address.label.ar : config.address.label.en}
              </span>
              <span className="text-slate-700 font-semibold leading-relaxed block mt-0.5">
                {isAr ? config.address.text.ar : config.address.text.en}
              </span>
              {config.address.details && (
                <span className="text-slate-500 leading-relaxed block text-[11px] mt-0.5">
                  {isAr ? config.address.details.ar : config.address.details.en}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Social Media Channels */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900">
            {t("socialTitle")}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-3">
            {t("socialSubtitle")}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {config.socialLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-all duration-200 hover:border-revix-primary hover:bg-revix-primary hover:text-white hover:shadow-xs active:scale-95 focus-visible:outline-2 focus-visible:outline-revix-primary focus-visible:outline-offset-2 cursor-pointer"
              >
                <RevixIcon
                  name={item.icon}
                  size={18}
                  className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
