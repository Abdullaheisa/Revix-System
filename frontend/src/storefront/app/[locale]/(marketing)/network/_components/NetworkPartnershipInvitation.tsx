"use client";

import { useTranslations } from "next-intl";
import { Button } from "@storefront/components/ui/Button";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import { usePartnerInquiryModal } from "@storefront/components/shared/PartnerInquiryProvider";

export function NetworkPartnershipInvitation() {
  const t = useTranslations("Network.invitation");
  const { openPartnerInquiry } = usePartnerInquiryModal();

  return (
    <section className="bg-[#f0f7f2] border-b border-emerald-900/10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <ScrollReveal direction="up" distance={16} duration={450}>
          <div className="bg-gradient-to-r from-emerald-50/90 via-[#f0f7f2] to-emerald-50/70 border border-emerald-200/70 rounded-xl p-4 sm:p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
            {/* Invitation Copy */}
            <div className="flex-1 flex flex-col gap-1 max-w-2xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight leading-tight">
                {t("title")}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t("description")}
              </p>
            </div>

            {/* Action CTA Button */}
            <div className="shrink-0">
              <Button
                variant="primary"
                onClick={openPartnerInquiry}
                className="group min-h-[40px] px-5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span>{t("button")}</span>
                <span
                  className="inline-block transition-transform duration-200 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
