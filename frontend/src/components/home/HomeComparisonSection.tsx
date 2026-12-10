"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { RevixIcon } from "@/components/ui/RevixIcons";

export interface HomeComparisonSectionProps {
  isRtl: boolean;
}

interface ComparisonRow {
  label: string;
  otherHas: boolean;
  alwaysVisible?: boolean;
}

interface ComparisonGroup {
  number: string;
  title: string;
  rows: ComparisonRow[];
}

export function HomeComparisonSection({ isRtl }: HomeComparisonSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const [spineVisible, setSpineVisible] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = tableRef.current;
    if (!target || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSpineVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const headlineLineOne = isRtl
    ? "أنظمة التأجير تغطي التأجير."
    : "Rental software covers the rental.";
  const headlineLineTwo = isRtl
    ? "هذا النظام يغطي الشركة."
    : "This covers the company.";
  const revixLabel = isRtl ? "ريفكس" : "Revix";
  const othersLabel = isRtl ? "أنظمة أخرى" : "Other systems";

  const groups: ComparisonGroup[] = isRtl
    ? [
        {
          number: "01",
          title: "العقود والتوقيع",
          rows: [
            { label: "عقد يُفتح على سيارة وعميل", otherHas: true, alwaysVisible: true },
            { label: "توقيع العميل على الشاشة", otherHas: true },
            { label: "تمديد العقد بالأيام وإعادة التسعير", otherHas: true },
          ],
        },
        {
          number: "02",
          title: "المال",
          rows: [
            { label: "فاتورة بتاريخ استحقاق ورصيد متبقٍ ومتأخرة", otherHas: true, alwaysVisible: true },
            { label: "سندات قبض ودفع ومرتجع", otherHas: true },
            { label: "دليل حسابات ودفتر يومية", otherHas: true },
            { label: "حسابات بنكية وبطاقات", otherHas: true },
            { label: "طرق الدفع تُسجَّل على الفاتورة والسند", otherHas: true },
          ],
        },
        {
          number: "03",
          title: "الفروع والتسعير والأسطول",
          rows: [
            { label: "تقويم لكل فرع", otherHas: true },
            { label: "قائمة أسعار لكل فرع", otherHas: true },
            { label: "صيانة وفحص وتأمين على سجل السيارة", otherHas: true },
            { label: "فروع في أكثر من دولة، كل فرع بعملته", otherHas: true, alwaysVisible: true },
          ],
        },
        {
          number: "04",
          title: "الصلاحيات وأين يعمل",
          rows: [
            { label: "صلاحيات موظف على مستوى الشركة أو الفرع", otherHas: true, alwaysVisible: true },
            { label: "يعمل على المتصفح دون تثبيت", otherHas: true },
          ],
        },
        {
          number: "05",
          title: "عندنا فقط",
          rows: [
            { label: "موقع إلكتروني لكل شركة أم.", otherHas: false, alwaysVisible: true },
            { label: "واجهة برمجية للحجز تتيح للمواقع الشريكة البيع من الإتاحة الحقيقية.", otherHas: false, alwaysVisible: true },
            { label: "لكل شركة مفتاح واند بوينت خاص بها، فتظهر عربياتها على مواقع الحجز العالمية.", otherHas: false },
            { label: "السيارة تظهر على المواقع بصورها وسعرها وإضافاتها والواتساب، مع التسليم والاستلام.", otherHas: false },
            { label: "بيانات الموديل تُدخل مرة واحدة، فتُطبق تلقائيًا على كل سيارة من نفس الموديل والفئة.", otherHas: false },
            { label: "الحجز يصل من أي قناة، ويُحوّل إلى عقد إيجار يوم التسليم.", otherHas: false },
            { label: "أمر الشراء يُستلم كسيارة في الأسطول، سيارة سيارة.", otherHas: false },
            { label: "شركة أم تحتها شركات محلية، لكل منها فروعها وموظفوها وصلاحياتها، وكلها تعمل كشركة واحدة.", otherHas: false, alwaysVisible: true },
            { label: "السيارة المنقولة إلى فرع آخر تصل بسجل كل حركة مرّت بها.", otherHas: false },
          ],
        },
      ]
    : [
        {
          number: "01",
          title: "Contracts and signing",
          rows: [
            { label: "A contract opened on a vehicle and a customer", otherHas: true, alwaysVisible: true },
            { label: "The customer signs on the screen", otherHas: true },
            { label: "Extension by days with repricing", otherHas: true },
          ],
        },
        {
          number: "02",
          title: "The money",
          rows: [
            { label: "An invoice with due date, remaining balance and overdue", otherHas: true, alwaysVisible: true },
            { label: "Receipts, payments and refund vouchers", otherHas: true },
            { label: "Chart of accounts and general ledger", otherHas: true },
            { label: "Bank accounts and cards", otherHas: true },
            { label: "Payment methods recorded on the invoice and the voucher", otherHas: true },
          ],
        },
        {
          number: "03",
          title: "Branches, pricing and the fleet",
          rows: [
            { label: "A calendar per branch", otherHas: true },
            { label: "A price list per branch", otherHas: true },
            { label: "Maintenance, inspection and insurance on the vehicle record", otherHas: true },
            { label: "Branches in more than one country, each pricing in its own currency", otherHas: true, alwaysVisible: true },
          ],
        },
        {
          number: "04",
          title: "Access and where it runs",
          rows: [
            { label: "Staff permissions company-wide or per branch", otherHas: true, alwaysVisible: true },
            { label: "Runs in the browser with nothing to install", otherHas: true },
          ],
        },
        {
          number: "05",
          title: "Only here",
          rows: [
            { label: "A website for each parent company.", otherHas: false, alwaysVisible: true },
            { label: "A booking API that lets partner sites sell from live availability.", otherHas: false, alwaysVisible: true },
            { label: "Each company gets its own API key and endpoint, so its cars appear on the global booking sites.", otherHas: false },
            { label: "The car is published with its photos, price, extras and WhatsApp contact, delivery and collection included.", otherHas: false },
            { label: "Model data is entered once and applies automatically to every car of the same model and variant.", otherHas: false },
            { label: "A booking arrives from any channel and becomes a rental contract on the delivery day.", otherHas: false },
            { label: "A purchase order received into the fleet vehicle by vehicle.", otherHas: false },
            { label: "A parent company with local companies under it, each with its own branches, employees and roles, all working as one company.", otherHas: false, alwaysVisible: true },
            { label: "A car moved to another branch arriving with every movement it has made.", otherHas: false },
          ],
        },
      ];

  return (
    <section
      id="integrations"
      className="border-y border-[#DCE4DF] bg-[#EDF1EE]/75 py-12 sm:py-16 scroll-mt-16"
    >
      <ResponsiveContainer>
        {/* Two-Line Headline */}
        <ScrollReveal className="max-w-[780px]">
          <h2
            className={`text-[26px] font-semibold leading-[1.12] text-[#0E3B20] sm:text-[34px] lg:text-[40px] ${
              isRtl ? "" : "tracking-[-0.03em]"
            }`}
          >
            <span className="block">{headlineLineOne}</span>
            <span className="block">{headlineLineTwo}</span>
          </h2>
        </ScrollReveal>

        {/* Comparison Table with Compact Five-Step Green Spine */}
        <div
          ref={tableRef}
          className="relative mt-6 rounded-[16px] border border-[#DCE4DF] bg-white p-4 shadow-[0_14px_34px_-24px_rgba(14,59,32,0.12)] sm:p-6"
        >
          {/* Column Header / Legend */}
          <div className="hidden md:grid md:grid-cols-[1fr_64px_140px] lg:grid-cols-[1fr_160px_160px] items-center pb-2.5">
            <div />
            <div className="flex justify-center">
              <Image
                src="/revix-wordmark.png"
                alt={revixLabel}
                width={80}
                height={17}
                className="h-[13.5px] w-auto object-contain"
              />
            </div>
            <div className="text-center text-[13.5px] font-semibold text-[#5A6A61]">
              {othersLabel}
            </div>
          </div>

          <div className="relative">
            {/* Continuous Green Spine (hidden below md) */}
            <div
              aria-hidden="true"
              data-visible={spineVisible ? "true" : "false"}
              className="revix-comparison-spine pointer-events-none absolute top-0 bottom-0 hidden overflow-hidden md:block md:end-[140px] md:w-[64px] lg:end-[160px] lg:w-[160px] rounded-[12px]"
              style={{
                background:
                  "linear-gradient(180deg, #1B6B3C 0%, #14532D 50%, #0F4527 100%)",
              }}
            >
              <span className="revix-spine-sheen pointer-events-none absolute inset-0" />
            </div>

            {/* Groups */}
            <div className="relative z-10 space-y-2.5">
              {groups.map((group) => {
                const visibleRows = showAll
                  ? group.rows
                  : group.rows.filter((r) => r.alwaysVisible);

                if (visibleRows.length === 0) return null;

                return (
                  <div key={group.number}>
                    {/* Group Header */}
                    <div className="grid grid-cols-1 md:grid-cols-[1fr_64px_140px] lg:grid-cols-[1fr_160px_160px] items-center border-b border-[#E1E8E3] pb-1.5 pt-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#2E7D52]">
                          {group.number}
                        </span>
                        <h3 className="text-[13.5px] font-semibold text-[#175B31] sm:text-[14px]">
                          {group.title}
                        </h3>
                      </div>
                      <div className="hidden md:block" />
                      <div className="hidden md:block" />
                    </div>

                    {/* Group Rows */}
                    <div className="divide-y divide-[#EDF1EE]">
                      {visibleRows.map((row, rowIdx) => (
                        <div
                          key={row.label}
                          style={
                            spineVisible
                              ? { animationDelay: `${rowIdx * 55}ms` }
                              : undefined
                          }
                          className={`group grid grid-cols-1 gap-1.5 py-2.5 transition-colors duration-200 md:grid-cols-[1fr_64px_140px] md:items-center md:gap-0 lg:grid-cols-[1fr_160px_160px] ${
                            spineVisible ? "revix-chat-pop" : ""
                          }`}
                        >
                          <div className="pe-4 text-[14.5px] leading-[1.45] text-[#3A463F] sm:text-[15.5px]">
                            {row.label}
                          </div>

                          {/* Revix Mark (White Tick inside Spine on md+) */}
                          <div className="flex items-center gap-3 md:justify-center">
                            <span className="inline-flex items-center gap-1.5 md:hidden">
                              <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#14532D] text-white">
                                <RevixIcon name="check" size={11} />
                              </span>
                              <span className="text-[11.5px] font-semibold text-[#12351F]">
                                {revixLabel}
                              </span>
                            </span>
                            <span
                              aria-label={revixLabel}
                              className="hidden h-5 w-5 items-center justify-center text-white md:inline-flex"
                            >
                              <RevixIcon name="check" size={14} />
                            </span>

                            {/* Mobile Other-System Mark */}
                            <span className="inline-flex items-center gap-1 text-[11.5px] text-[#5A6A61] md:hidden">
                              <span>•</span>
                              <span>{othersLabel}:</span>
                              <span>{row.otherHas ? "✓" : "×"}</span>
                            </span>
                          </div>

                          {/* Desktop Other-System Mark */}
                          <div className="hidden justify-center md:flex">
                            {row.otherHas ? (
                              <span
                                aria-label={`${othersLabel}: yes`}
                                className="text-[13px] font-medium text-[#5A6A61]"
                              >
                                ✓
                              </span>
                            ) : (
                              <span
                                aria-label={`${othersLabel}: no`}
                                className="text-[14px] font-medium text-[#5A6A61]/70"
                              >
                                ×
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Show All / Show Less Toggle */}
          <div className="mt-4 flex justify-start border-t border-[#EDF1EE] pt-3">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              aria-expanded={showAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[14px] font-semibold text-[#175B31] transition-colors hover:bg-[#EDF1EE]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
            >
              <span>
                {showAll
                  ? isRtl
                    ? "عرض أقل"
                    : "Show less"
                  : isRtl
                    ? "عرض الكل"
                    : "Show all"}
              </span>
              <RevixIcon
                name="chevron-down"
                size={15}
                className={`transition-transform duration-180 ease-out ${
                  showAll ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
