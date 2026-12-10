"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixWordmark } from "@/components/home/HomeNavbar";

export interface HomeCloseSectionProps {
  isRtl: boolean;
}

export function HomeCloseSection({ isRtl }: HomeCloseSectionProps) {
  const [openFaq, setOpenFaq] = useState<number>(0);

  const headlineLineOne = isRtl
    ? "الشكوى واحدة."
    : "The complaint is the same.";
  const headlineLineTwo = isRtl ? "والنظام واحد." : "The system is one.";
  const lead = isRtl
    ? "خمسة أشياء تتكرر في كل شركة تأجير، وما يفعله النظام في كل واحدة."
    : "Five things every rental company repeats, and what the system does with each.";

  const complaints = isRtl
    ? [
        {
          q: "الحجز على واتساب والورق.",
          a: "الحجز والعقد والتوقيع على الشاشة، وعقد واحد يفتح على السيارة والعميل.",
        },
        {
          q: "الأسطول في ملف إكسل.",
          a: "كل سيارة بملفها: مستنداتها، تأمينها وفحصها، صيانتها، وحركاتها بين الفروع.",
        },
        {
          q: "الفواتير في دفتر.",
          a: "فاتورة وسند وبنك ودليل حسابات، كلها على ملف السيارة نفسه.",
        },
        {
          q: "كل فرع بنظامه.",
          a: "كل فرع بعملته وتقويمه، وكلها تحت شركة واحدة أو شركة أم.",
        },
        {
          q: "التقارير بعد يومين.",
          a: "الحجز والفاتورة والرصيد ظاهرين في اللحظة نفسها.",
        },
      ]
    : [
        {
          q: "Bookings on WhatsApp and paper.",
          a: "The booking, the contract and the signature on screen, on one contract opened on a car and a customer.",
        },
        {
          q: "The fleet in an Excel file.",
          a: "Every car with its file: documents, insurance and inspection, maintenance, and its movements between branches.",
        },
        {
          q: "Invoices in a notebook.",
          a: "Invoice, voucher, bank and chart of accounts, all on the car's own file.",
        },
        {
          q: "Every branch on its own system.",
          a: "Every branch in its own currency and its own calendar, under one company or one parent company.",
        },
        {
          q: "Reports two days later.",
          a: "The booking, the invoice and the balance, in the same moment.",
        },
      ];

  const faqHeading = isRtl ? "أسئلة شائعة" : "QUESTIONS";
  const faqs = isRtl
    ? [
        {
          q: "النظام بالعربي؟",
          a: "عربي وإنجليزي، والواجهة كاملة في الاتنين، والفواتير والعقود كذلك.",
        },
        {
          q: "يشتغل على أكتر من فرع ودولة؟",
          a: "أيوه. كل فرع بعملته وتقويمه، والشركات المحلية كلها تحت شركة أم واحدة.",
        },
        {
          q: "فيه ربط بمواقع الحجز؟",
          a: "أيوه. لكل شركة مفتاح واندبوينت، وعربياتها تظهر على مواقع الحجز العالمية وتُحجز منها.",
        },
        {
          q: "إيه اللي محتاجينه عشان نبدأ؟",
          a: "بيانات الفروع والسيارات وقائمة الأسعار، وفريقك. الباقي بيتظبط على النظام.",
        },
      ]
    : [
        {
          q: "Is the system in Arabic?",
          a: "Arabic and English, the whole interface in both, contracts and invoices included.",
        },
        {
          q: "Does it work across branches and countries?",
          a: "Yes. Every branch in its own currency and calendar, and the local companies under one parent company.",
        },
        {
          q: "Does it connect to booking sites?",
          a: "Yes. Every company gets its own key and endpoint, and its cars appear on the global booking sites and are booked there.",
        },
        {
          q: "What do we need to start?",
          a: "Your branches, your cars and your price list, and your team. The rest is set up in the system.",
        },
      ];

  const ctaHeadline = isRtl
    ? "احجز عرض على نظامك."
    : "Book a demo on your own system.";
  const ctaSub = isRtl
    ? "عرض على النظام، وعلى بيانات شركتك."
    : "On the system, on your company's data.";
  const ctaButton = isRtl ? "احجز عرض" : "Book a demo";
  const secondaryButton = isRtl ? "إنشاء حساب" : "Create account";

  const navLinks = isRtl
    ? [
        { label: "المنصة", href: "#platform" },
        { label: "شبكات الشركات", href: "#networks" },
        { label: "التكاملات", href: "#integrations" },
        { label: "الأسئلة الشائعة", href: "#faq" },
      ]
    : [
        { label: "Platform", href: "#platform" },
        { label: "Company networks", href: "#networks" },
        { label: "Integrations", href: "#integrations" },
        { label: "FAQ", href: "#faq" },
      ];

  const copyright = isRtl
    ? "© 2026 ريفكس. كل الحقوق محفوظة."
    : "© 2026 Revix. All rights reserved.";

  return (
    <>
      {/* Compact Side-by-Side Complaints + FAQ */}
      <section
        id="faq"
        className="bg-white py-12 sm:py-16 scroll-mt-16"
      >
        <ResponsiveContainer>
          <ScrollReveal className="max-w-[680px]">
            <h2
              className={`text-[28px] font-semibold leading-[1.12] text-[#0E3B20] sm:text-[36px] lg:text-[42px] ${
                isRtl ? "" : "tracking-[-0.03em]"
              }`}
            >
              <span>{headlineLineOne}</span>{" "}
              <span className="text-[#14532D]">{headlineLineTwo}</span>
            </h2>

            <p className="mt-2 text-[14.5px] leading-[1.6] text-[#5A6A61] sm:text-[16px]">
              {lead}
            </p>
          </ScrollReveal>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* 5 Complaints -> Answers (7 cols) */}
            <ScrollReveal delay={80} className="divide-y divide-[#EDF1EE] border-t border-b border-[#EDF1EE] lg:col-span-7">
              {complaints.map((item) => (
                <div key={item.q} className="py-3 transition-colors duration-200 hover:bg-[#EDF1EE]/25">
                  <p className="text-[12px] font-medium text-[#5A6A61]">
                    — {item.q}
                  </p>
                  <p className="mt-1 text-[14.5px] font-semibold leading-[1.45] text-[#12351F] sm:text-[15.5px]">
                    {item.a}
                  </p>
                </div>
              ))}
            </ScrollReveal>

            {/* 4-Item FAQ (5 cols) */}
            <ScrollReveal delay={160} variant="scale" className="lg:col-span-5">
              <div className="rounded-[14px] border border-[#DCE4DF] bg-[#EDF1EE]/35 p-5">
                <h3
                  className={`text-[11px] font-bold text-[#175B31] ${
                    isRtl ? "tracking-[0.04em]" : "uppercase tracking-[0.16em]"
                  }`}
                >
                  {faqHeading}
                </h3>

                <div className="mt-3 divide-y divide-[#DCE4DF]">
                  {faqs.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={item.q}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setOpenFaq((cur) => (cur === idx ? -1 : idx))
                          }
                          className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-start text-[14.5px] font-semibold text-[#12351F] transition-colors hover:text-[#175B31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                        >
                          <span>{item.q}</span>
                          <RevixIcon
                            name="plus"
                            size={15}
                            className={`shrink-0 text-[#175B31] transition-transform duration-200 ${
                              isOpen ? "rotate-45" : ""
                            }`}
                          />
                        </button>
                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none ${
                            isOpen
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <p className="pb-3 text-[13.5px] leading-[1.6] text-[#5A6A61]">
                              {item.a}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </ResponsiveContainer>
      </section>

      {/* Crisp Brand CTA Band */}
      <section className="bg-[#0E3B20] py-10 text-white sm:py-12">
        <ResponsiveContainer>
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-[600px]">
              <h2
                className={`text-[28px] font-semibold leading-[1.12] text-white sm:text-[36px] lg:text-[42px] ${
                  isRtl ? "" : "tracking-[-0.03em]"
                }`}
              >
                {ctaHeadline}
              </h2>
              <p className="mt-2 text-[15px] leading-[1.6] text-white/80">
                {ctaSub}
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-7 text-[14.5px] font-semibold text-[#0E3B20] transition-colors hover:bg-[#EDF1EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {ctaButton}
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/30 px-7 text-[14.5px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {secondaryButton}
              </Link>
            </div>
          </div>
        </ResponsiveContainer>
      </section>

      {/* Clean Structured Footer */}
      <footer className="border-t border-[#E1E8E3] bg-white py-8 text-[#12351F]">
        <ResponsiveContainer>
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <RevixWordmark
                alt="Revix System"
                descriptor="System"
                className="h-[19px]"
              />
              <p className="max-w-[380px] text-[13px] leading-[1.55] text-[#5A6A61]">
                {isRtl
                  ? "منصة موحدة لإدارة شركات تأجير السيارات والأساطيل والفروع."
                  : "Unified operations platform for car rental companies, fleets, and branches."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[13px] font-medium text-[#3A463F] transition-colors hover:text-[#14532D]"
                >
                  {link.label}
                </a>
              ))}
              <LanguageSwitcher />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EDF1EE] pt-5 text-[12px] text-[#5A6A61]">
            <span>{copyright}</span>
            <nav
              aria-label={isRtl ? "روابط الشركة والقانونية" : "Company and legal links"}
              className="flex flex-wrap items-center gap-5"
            >
              <Link href="/about" className="transition-colors hover:text-[#12351F]">
                {isRtl ? "عن الشركة" : "About"}
              </Link>
              <Link href="/contact" className="transition-colors hover:text-[#12351F]">
                {isRtl ? "تواصل معنا" : "Contact"}
              </Link>
              <Link href="/terms" className="transition-colors hover:text-[#12351F]">
                {isRtl ? "الشروط والأحكام" : "Terms"}
              </Link>
              <Link href="/privacy" className="transition-colors hover:text-[#12351F]">
                {isRtl ? "سياسة الخصوصية" : "Privacy"}
              </Link>
              <a
                href="mailto:support@revixmobility.com"
                className="font-mono text-[11.5px] transition-colors hover:text-[#12351F]"
              >
                support@revixmobility.com
              </a>
            </nav>
          </div>
        </ResponsiveContainer>
      </footer>
    </>
  );
}
