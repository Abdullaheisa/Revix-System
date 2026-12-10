"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { RevixIcon } from "@/components/ui/RevixIcons";
import { RevixWordmark } from "@/components/home/HomeNavbar";
import type {
  HomeCtaBannerCopy,
  HomeFaqCopy,
  HomeFooterCopy,
} from "@/components/home/types";

export interface HomeFaqSectionProps {
  isRtl: boolean;
  faq: HomeFaqCopy;
  ctaBanner: HomeCtaBannerCopy;
  footer: HomeFooterCopy;
}

export function HomeFaqSection({
  isRtl,
  faq,
  ctaBanner,
  footer,
}: HomeFaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { label: footer.links.platform, href: "#platform" },
    { label: footer.links.networks, href: "#networks" },
    { label: footer.links.integrations, href: "#integrations" },
    { label: footer.links.plans, href: "#plans" },
    { label: footer.links.faq, href: "#faq" },
  ];

  return (
    <>
      <section
        id="faq"
        className="border-t border-gray-200 bg-[#F8FAF9] py-16 sm:py-24 scroll-mt-20"
      >
        <ResponsiveContainer>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-gray-900">
                {faq.headline}
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.7] text-gray-600">
                {faq.subtitle}
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#14532D] hover:underline"
              >
                <span>
                  {isRtl ? "هل لديك سؤال آخر؟ تواصل معنا" : "Have another question? Contact us"}
                </span>
                <RevixIcon
                  name={isRtl ? "arrow-left" : "arrow-right"}
                  size={14}
                />
              </Link>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
                {faq.items.map((item, index) => {
                  const isOpen = openIndex === index;
                  const panelId = `${item.id}-panel`;
                  const buttonId = `${item.id}-button`;

                  return (
                    <div key={item.id} className="px-5 sm:px-6">
                      <h3>
                        <button
                          id={buttonId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() =>
                            setOpenIndex((current) =>
                              current === index ? -1 : index,
                            )
                          }
                          className="flex min-h-[62px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-start text-[16px] font-semibold text-gray-900 transition-colors hover:text-[#14532D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-revix-primary"
                        >
                          <span>{item.q}</span>
                          <RevixIcon
                            name="plus"
                            size={18}
                            className={`shrink-0 text-gray-500 transition-transform duration-200 ${
                              isOpen ? "rotate-45 text-[#14532D]" : ""
                            }`}
                          />
                        </button>
                      </h3>
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        aria-hidden={!isOpen}
                        className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="pb-5 text-[15px] leading-[1.7] text-gray-600">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ResponsiveContainer>
      </section>

      {/* Sage-Emerald Architectural CTA Band */}
      <section className="relative overflow-hidden border-t border-gray-200 bg-[#EDF4EF] py-16 text-gray-950 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(20,83,45,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,83,45,0.045) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <ResponsiveContainer className="relative z-10">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-[620px]">
              <h2 className="text-[clamp(1.75rem,3.4vw,2.6rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-gray-950">
                {ctaBanner.headline}
              </h2>
              <p className="mt-3 text-[16px] leading-[1.7] text-gray-600">
                {ctaBanner.description}
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#14532D] px-6 text-[15px] font-semibold text-white shadow-md shadow-[#14532D]/15 transition-colors hover:bg-[#0F3F22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-revix-primary"
              >
                <span>{ctaBanner.primaryCta}</span>
                <RevixIcon
                  name={isRtl ? "arrow-left" : "arrow-right"}
                  size={16}
                />
              </Link>
              <a
                href="#platform"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-gray-300 bg-white px-6 text-[15px] font-semibold text-gray-800 transition-colors hover:border-[#14532D]/40 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-revix-primary"
              >
                {ctaBanner.secondaryCta}
              </a>
            </div>
          </div>
        </ResponsiveContainer>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-gray-200 bg-white py-10 text-gray-900">
        <ResponsiveContainer>
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <RevixWordmark
                alt={footer.brandName}
                descriptor={footer.brandDescriptor}
                className="h-[20px]"
              />
              <p className="max-w-[420px] text-[13.5px] leading-[1.6] text-gray-500">
                {footer.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 sm:gap-6">
              {footerLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[13.5px] font-medium text-gray-600 transition-colors hover:text-[#14532D]"
                >
                  {link.label}
                </a>
              ))}
              <LanguageSwitcher />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-6 text-[12.5px] text-gray-500">
            <span>© {currentYear} {footer.copyrightName}</span>
            <nav
              aria-label={isRtl ? "روابط الشركة والقانونية" : "Company and legal links"}
              className="flex flex-wrap items-center gap-5"
            >
              <Link href="/about" className="transition-colors hover:text-gray-900">
                {isRtl ? "عن الشركة" : "About"}
              </Link>
              <Link href="/contact" className="transition-colors hover:text-gray-900">
                {isRtl ? "تواصل معنا" : "Contact"}
              </Link>
              <Link href="/terms" className="transition-colors hover:text-gray-900">
                {isRtl ? "الشروط والأحكام" : "Terms"}
              </Link>
              <Link href="/privacy" className="transition-colors hover:text-gray-900">
                {isRtl ? "سياسة الخصوصية" : "Privacy"}
              </Link>
              <a
                href="mailto:support@revixmobility.com"
                className="font-mono text-[12px] transition-colors hover:text-gray-900"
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
