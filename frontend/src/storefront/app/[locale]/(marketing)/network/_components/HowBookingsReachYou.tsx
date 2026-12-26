"use client";

import { useTranslations } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Button } from "@storefront/components/ui/Button";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";
import { usePartnerInquiryModal } from "@storefront/components/shared/PartnerInquiryProvider";

export function HowBookingsReachYou() {
  const t = useTranslations("Network.bookings");
  const { openPartnerInquiry } = usePartnerInquiryModal();

  const channels = [
    {
      title: t("channels.0.title"),
      description: t("channels.0.description"),
      action: t("channels.0.action"),
    },
    {
      title: t("channels.1.title"),
      description: t("channels.1.description"),
      action: null,
    },
    {
      title: t("channels.2.title"),
      description: t("channels.2.description"),
      action: null,
    },
  ];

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
              {t("description")}
            </p>
          </div>

          {/* Booking Channels Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4 items-stretch">
            {channels.map((channel, index) => (
              <div
                key={index}
                className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-2xs hover:shadow-xs hover:border-emerald-300 transition-all group"
              >
                <div className="flex flex-col gap-3">
                  <div className="w-6 h-6 text-revix-primary">
                    <RevixIcon name="badge-check" size={24} />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-revix-primary transition-colors leading-snug">
                    {channel.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {channel.description}
                  </p>
                </div>

                {channel.action && (
                  <div className="pt-4 mt-auto border-t border-slate-100">
                    <Button
                      variant="tertiary"
                      onClick={openPartnerInquiry}
                      className="px-0 py-1 text-revix-primary font-bold text-xs sm:text-sm hover:underline"
                    >
                      {channel.action}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
