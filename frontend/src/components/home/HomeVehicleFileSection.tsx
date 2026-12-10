"use client";

import { useState } from "react";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { RevixIcon } from "@/components/ui/RevixIcons";

export interface HomeVehicleFileSectionProps {
  isRtl: boolean;
}

interface LifecycleStage {
  number: string;
  title: string;
  desc: string;
  postingTitle: string;
  postingDesc: string;
  hasPosting: boolean;
}

export function HomeVehicleFileSection({ isRtl }: HomeVehicleFileSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const headline = isRtl
    ? "ملف السيارة هو الملف المالي."
    : "The car's file is the money file.";
  const lead = isRtl
    ? "من أمر الشراء إلى آخر فاتورة: كل ما يحدث للسيارة يُكتب على الملف، وكل ما يدفعه المال يُقيَّد عليه."
    : "From the purchase order to the last invoice: everything that happens to the car is written on the file, and everything the money pays is posted to it.";

  const stages: LifecycleStage[] = isRtl
    ? [
        {
          number: "01",
          title: "أمر الشراء",
          desc: "يُستلم في الأسطول سيارة سيارة.",
          postingTitle: "فاتورة شراء",
          postingDesc: "بحالات موافقة واعتماد مرتبطة بأمر الشراء.",
          hasPosting: true,
        },
        {
          number: "02",
          title: "ملف السيارة",
          desc: "يُفتح بمستنداته وفرعه.",
          postingTitle: "سجل الأصل الموحّد",
          postingDesc: "يربط كل مستند وحركة مالية برقم الأصل.",
          hasPosting: false,
        },
        {
          number: "03",
          title: "التأمين والفحص",
          desc: "مواعيدهما وتجديدهما على السجل.",
          postingTitle: "تنبيهات وتكاليف الوثيقة",
          postingDesc: "تُحفظ تواريخ الانتهاء وتكاليف التجديد على الملف.",
          hasPosting: false,
        },
        {
          number: "04",
          title: "الصيانة",
          desc: "كل عملية صيانة تُكتب على السجل نفسه.",
          postingTitle: "تكلفة التشغيل",
          postingDesc: "تُضاف مصاريف الصيانة لسجل السيارة مباشرة.",
          hasPosting: false,
        },
        {
          number: "05",
          title: "عقد الإيجار",
          desc: "السيارة تخرج بعقد وترجع إلى الملف.",
          postingTitle: "فاتورة إيجار",
          postingDesc: "بتاريخ استحقاق ورصيد متبقٍ ومتابعة المتأخرات.",
          hasPosting: true,
        },
        {
          number: "06",
          title: "السداد",
          desc: "قبض أو مرتجع على الفاتورة.",
          postingTitle: "سند قبض أو مرتجع",
          postingDesc: "يُقيَّد مباشرة على الفاتورة نفسها.",
          hasPosting: true,
        },
        {
          number: "07",
          title: "فرع آخر",
          desc: "السيارة تنتقل، والسجل ينتقل معها.",
          postingTitle: "استمرارية السجل",
          postingDesc: "تصل السيارة للفرع الجديد بكامل تاريخها المالي.",
          hasPosting: false,
        },
      ]
    : [
        {
          number: "01",
          title: "Purchase order",
          desc: "Received into the fleet one car at a time.",
          postingTitle: "Purchase invoice",
          postingDesc: "With approval states linked directly to the PO.",
          hasPosting: true,
        },
        {
          number: "02",
          title: "The car's file",
          desc: "Opened with its documents and its branch.",
          postingTitle: "Unified asset record",
          postingDesc: "Links every document and financial entry to the asset.",
          hasPosting: false,
        },
        {
          number: "03",
          title: "Insurance & inspection",
          desc: "Their dates sit on the record.",
          postingTitle: "Policy dates & renewals",
          postingDesc: "Expiry dates and renewal records stay on the file.",
          hasPosting: false,
        },
        {
          number: "04",
          title: "Maintenance",
          desc: "Every job written on the same record.",
          postingTitle: "Operating history",
          postingDesc: "Every workshop visit is logged on the car's file.",
          hasPosting: false,
        },
        {
          number: "05",
          title: "Rental contract",
          desc: "The car leaves on a contract and comes back to the file.",
          postingTitle: "Rent invoice",
          postingDesc: "With a due date, remaining balance and overdue status.",
          hasPosting: true,
        },
        {
          number: "06",
          title: "Settlement",
          desc: "A receipt or a refund against the invoice.",
          postingTitle: "Receipt or refund voucher",
          postingDesc: "Posted directly against the same invoice.",
          hasPosting: true,
        },
        {
          number: "07",
          title: "Another branch",
          desc: "The car moves and the record moves with it.",
          postingTitle: "Portable history",
          postingDesc: "Arrives at the new branch with its full financial log.",
          hasPosting: false,
        },
      ];

  const activeStage = stages[activeIndex] ?? stages[0];

  const filePrinciple = isRtl
    ? "كل قيد يُكتب على الملف مرة واحدة، ويظهر في الفواتير وفي الحسابات."
    : "Every entry is written once and shows in the invoices and in the accounts.";

  const ledgerTitle = isRtl ? "البنوك والنقدية" : "Banks and cash";
  const ledgerDesc = isRtl
    ? "حسابات وخزائن، ودليل حسابات ودفتر يومية خلف كل قيد."
    : "Bank accounts and cash boxes, and the chart of accounts and ledger behind every entry.";

  return (
    <section
      id="vehicle-file"
      className="bg-white py-12 sm:py-16"
    >
      <ResponsiveContainer>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left/Start: Editorial Narrative + Principle */}
          <ScrollReveal className="lg:col-span-5">
            <h2
              className={`text-[28px] font-semibold leading-[1.12] text-[#0E3B20] sm:text-[36px] lg:text-[42px] ${
                isRtl ? "" : "tracking-[-0.03em]"
              }`}
            >
              {headline}
            </h2>

            <p className="mt-3 text-[15px] leading-[1.65] text-[#5A6A61] sm:text-[16.5px]">
              {lead}
            </p>

            {/* Core Rule Callout */}
            <div className="mt-6 rounded-[12px] border border-[#DCE4DF] bg-[#EDF1EE]/55 p-4">
              <p className="text-[11px] font-bold text-[#175B31]">
                {isRtl ? "الملف نفسه" : "THE FILE ITSELF"}
              </p>
              <p className="mt-1.5 text-[14px] font-medium leading-[1.6] text-[#12351F]">
                {filePrinciple}
              </p>
            </div>

            {/* Banks & Cash Block */}
            <div className="mt-4 rounded-[12px] bg-[#14532D] p-5 text-white transition-transform duration-300 hover:-translate-y-0.5">
              <div className="flex items-center gap-2">
                <RevixIcon name="landmark" size={16} className="text-[#7FC79C]" />
                <h3 className="text-[15.5px] font-semibold">{ledgerTitle}</h3>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.6] text-white/85">
                {ledgerDesc}
              </p>
            </div>
          </ScrollReveal>

          {/* Right/End: Interactive Vehicle Financial File Card */}
          <ScrollReveal delay={120} variant="scale" className="lg:col-span-7">
            <div className="overflow-hidden rounded-[14px] border border-[#DCE4DF] bg-white shadow-[0_18px_44px_-24px_rgba(14,59,32,0.18)]">
              {/* Vehicle File Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E1E8E3] bg-[#EDF1EE]/40 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#14532D] text-white">
                    <RevixIcon name="car-front" size={15} />
                  </span>
                  <div>
                    <p className="font-mono text-[13px] font-bold text-[#0E3B20]">
                      Toyota Camry GLE 2025
                    </p>
                    <p className="text-[11px] text-[#5A6A61]">
                      {isRtl ? "كود الأصل 0042 • الفرع الرئيسي" : "Asset 0042 • Main branch"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#CBD7CF] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#14532D]">
                  {isRtl ? "سجل مالي موحّد" : "Unified financial record"}
                </span>
              </div>

              {/* Interactive 7-Stage List + Active Financial Posting */}
              <div className="grid grid-cols-1 divide-y divide-[#EDF1EE] md:grid-cols-12 md:divide-y-0 md:divide-x rtl:md:divide-x-reverse">
                {/* 7 Compact Event Steps */}
                <div className="divide-y divide-[#EDF1EE] md:col-span-7">
                  {stages.map((stage, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={stage.number}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start transition-colors ${
                          isActive
                            ? "bg-[#EDF1EE]/75"
                            : "bg-white hover:bg-[#EDF1EE]/30"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[10.5px] font-bold ${
                              isActive
                                ? "bg-[#14532D] text-white"
                                : "border border-[#E1E8E3] bg-white text-[#5A6A61]"
                            }`}
                          >
                            {stage.number}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`truncate text-[13.5px] font-semibold ${
                                isActive ? "text-[#0E3B20]" : "text-[#12351F]"
                              }`}
                            >
                              {stage.title}
                            </p>
                            <p className="truncate text-[11.5px] text-[#5A6A61]">
                              {stage.desc}
                            </p>
                          </div>
                        </div>
                        {stage.hasPosting ? (
                          <span className="shrink-0 rounded-full border border-[#CBD7CF] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#14532D]">
                            {isRtl ? "قيد مالي" : "Money entry"}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {/* Active Stage Financial Detail Panel */}
                <div className="flex flex-col justify-between bg-[#EDF1EE]/25 p-5 md:col-span-5">
                  <div key={activeStage.number} className="revix-step-enter">
                    <p className="font-mono text-[11px] font-bold text-[#2E7D52]">
                      {activeStage.number} / 07
                    </p>
                    <p className="mt-1 text-[11px] font-semibold uppercase text-[#5A6A61]">
                      {isRtl ? "ما يحدث للسيارة" : "VEHICLE EVENT"}
                    </p>
                    <h3 className="mt-1 text-[18px] font-semibold text-[#0E3B20]">
                      {activeStage.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-[1.6] text-[#3A463F]">
                      {activeStage.desc}
                    </p>

                    <div className="mt-5 rounded-[10px] border border-[#DCE4DF] bg-white p-4">
                      <p className="text-[10.5px] font-bold text-[#175B31]">
                        {isRtl ? "المال على الملف" : "THE MONEY ON THE FILE"}
                      </p>
                      <p className="mt-1.5 text-[15px] font-semibold text-[#14532D]">
                        {activeStage.postingTitle}
                      </p>
                      <p className="mt-1 text-[12.5px] leading-[1.55] text-[#5A6A61]">
                        {activeStage.postingDesc}
                      </p>
                    </div>
                  </div>

                  {/* Quick Financial Ledger Pills */}
                  <div className="mt-5 border-t border-[#E1E8E3] pt-3.5">
                    <p className="text-[10.5px] font-semibold text-[#5A6A61]">
                      {isRtl ? "القيود المرتبطة بالملف:" : "Linked financial records:"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {[
                        isRtl ? "فاتورة شراء" : "Purchase invoice",
                        isRtl ? "فاتورة إيجار" : "Rent invoice",
                        isRtl ? "سند قبض / مرتجع" : "Receipt / Refund",
                      ].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-[#DCE4DF] bg-white px-2 py-0.5 font-medium text-[#12351F]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
