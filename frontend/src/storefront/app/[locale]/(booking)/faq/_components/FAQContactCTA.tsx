"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@storefront/i18n/navigation";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { CONTACT_CONFIG, fetchLiveContactConfig, getLiveContactConfig } from "@storefront/lib/constants/contactConfig";

export function FAQContactCTA() {
  const t = useTranslations("FAQPage");
  const [email, setEmail] = useState(CONTACT_CONFIG.email);

  useEffect(() => {
    let active = true;
    setEmail(getLiveContactConfig().email);
    fetchLiveContactConfig().then((live) => {
      if (active) setEmail(live.email);
    });
    const onUpdate = () => setEmail(getLiveContactConfig().email);
    window.addEventListener("revix:website-settings-updated", onUpdate);
    return () => {
      active = false;
      window.removeEventListener("revix:website-settings-updated", onUpdate);
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-600/20 bg-gradient-to-br from-[#F0F7F2] via-white to-[#E3EFE5]/40 p-6 sm:p-8 shadow-xs">
      {/* Decorative accent blob */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -end-10 w-44 h-44 rounded-full bg-emerald-500/10 blur-2xl"
      />

      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex flex-col gap-1.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14532D]">
            <RevixIcon name="shield-check" size={14} className="text-[#14532D]" />
            <span>24/7 Dedicated Support</span>
          </div>
          <h3 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 tracking-tight">
            {t("stillHaveQuestions")}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t("stillHaveQuestionsDesc")}
          </p>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
            <RevixIcon name="mail" size={13} className="text-emerald-700" />
            <a
              href={`mailto:${email}`}
              className="font-medium text-[#14532D] hover:underline"
            >
              {email}
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-900 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{t("contactSupport")}</span>
            <RevixIcon name="arrow-right" size={14} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}
