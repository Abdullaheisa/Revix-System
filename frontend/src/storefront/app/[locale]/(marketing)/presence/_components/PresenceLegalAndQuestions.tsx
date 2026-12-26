"use client";

import { useTranslations } from "next-intl";
import { ButtonLink } from "@storefront/components/ui/Button";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export function PresenceLegalAndQuestions() {
  const t = useTranslations("Presence.guidance");

  return (
    <section className="bg-[#f0f7f2] border-t border-slate-200/80">
      {/* Still Have Questions Invitation */}
      <div className="py-6 sm:py-8 lg:py-10 px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={16} duration={450}>
          <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
            <div className="flex-1 flex flex-col gap-1 max-w-2xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight leading-tight">
                {t("questionsTitle")}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t("questionsSubtitle")}
              </p>
            </div>

            <div className="shrink-0">
              <ButtonLink
                href="/contact"
                variant="primary"
                className="group min-h-[40px] px-5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span>{t("contactButton")}</span>
                <span
                  className="inline-block transition-transform duration-200 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </ButtonLink>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
