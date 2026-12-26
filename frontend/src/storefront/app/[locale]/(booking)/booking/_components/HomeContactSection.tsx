"use client";

import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { Link } from "@storefront/i18n/navigation";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import CONTACT_CONFIG, { fetchLiveContactConfig, getLiveContactConfig } from "@storefront/lib/constants/contactConfig";
import { useScrollReveal } from "./useScrollReveal";

export interface HomeContactSectionProps {
  className?: string;
}

export function HomeContactSection({ className = "" }: HomeContactSectionProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  const { sectionRef, isVisible } = useScrollReveal({
    threshold: 0.14,
    rootMargin: "0px 0px -30px 0px",
  });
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

  return (
    <section
      id="contact-us-section"
      ref={sectionRef}
      aria-labelledby="home-contact-title"
      dir={isAr ? "rtl" : "ltr"}
      className={`bg-[#F4F5F7] border-t border-slate-200/80 py-10 sm:py-12 md:py-14 ${className}`.trim()}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        <div
          className={`flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-10 transition-all duration-700 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          {/* Left / Start: Minimal Prompt */}
          <div className="max-w-xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
              {isAr ? "الدعم والاستفسارات" : "SUPPORT & INQUIRIES"}
            </span>
            <h2
              id="home-contact-title"
              className="mt-1.5 text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight"
            >
              {isAr ? "هل لديك استفسار؟ نحن هنا لمساعدتك." : "Have questions? We’re here to help."}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-500 font-medium leading-relaxed">
              {isAr
                ? "فريقنا جاهز للرد على استفسارات الحجوزات، الشركات، والشراكات في أي وقت."
                : "Reach our team directly for bookings, corporate mobility, or partnership inquiries."}
            </p>
          </div>

          {/* Right / End: Clean Action Pills */}
          <div
            className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-6 scale-95"
            }`}
          >
            <a
              href={cfg.whatsapp.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition-all duration-300 hover:border-[#00D26A] hover:text-[#14532D] hover:shadow-sm"
            >
              <RevixIcon name="messages-square" size={16} className="text-[#14532D]" />
              <span>{isAr ? "محادثة واتساب" : "WhatsApp"}</span>
            </a>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#14532D] px-7 py-3 text-sm font-bold text-white shadow-sm transition-all duration-300 hover:bg-[#0D3B1F] hover:shadow-md"
            >
              <span>{isAr ? "تواصل معنا" : "Contact Us"}</span>
              <RevixIcon name={isAr ? "arrow-left" : "arrow-right"} size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeContactSection;
