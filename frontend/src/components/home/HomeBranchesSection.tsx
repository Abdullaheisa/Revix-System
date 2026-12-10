import Image from "next/image";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { ScrollReveal } from "@/components/home/ScrollReveal";

export interface HomeBranchesSectionProps {
  isRtl: boolean;
}

function MiniCardHeader() {
  return (
    <div className="mb-3 flex items-center justify-between border-b border-[#EDF1EE] pb-2.5">
      <div className="flex items-center gap-2.5">
        <Image
          src="/revix-wordmark.png"
          alt="Revix"
          width={88}
          height={19}
          className="h-[14px] w-auto object-contain"
        />
        <span className="h-3.5 w-px bg-[#E1E8E3]" />
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#E1E8E3] bg-white text-[#14532D]"
        >
          <span className="grid grid-cols-3 gap-0.5">
            {Array.from({ length: 9 }).map((_, idx) => (
              <span key={idx} className="h-[3px] w-[3px] rounded-[0.5px] bg-current" />
            ))}
          </span>
        </span>
      </div>
      <span
        aria-hidden="true"
        className="flex h-6 w-6 items-center justify-center rounded-md border border-[#E1E8E3] bg-white text-[#5A6A61]"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </span>
    </div>
  );
}

export function HomeBranchesSection({ isRtl }: HomeBranchesSectionProps) {
  const headline = isRtl
    ? "لكل فرع تقويمه الخاص."
    : "Each branch has its own calendar.";
  const subline = isRtl
    ? "الفرع الرئيسي بالرياض • أسبوع 7 ديسمبر 2026"
    : "Riyadh main branch • week of 7 December 2026";

  const daysHeader = isRtl
    ? ["الاثنين 7", "الثلاثاء 8", "الأربعاء 9", "الخميس 10", "الجمعة 11", "السبت 12"]
    : ["Mon 7", "Tue 8", "Wed 9", "Thu 10", "Fri 11", "Sat 12"];

  const calendarRows = [
    {
      model: "Hyundai Accent GL 2024",
      category: isRtl ? "سيدان 1 سيارات" : "Sedan 1 units",
      bar: isRtl
        ? "مؤجرة • #RC-0013 • شامل التأمين"
        : "Rented • #RC-0013 • Full insurance",
      barStart: 2,
      barSpan: 4,
      avail: isRtl ? "1/1 متاح" : "1/1 free",
    },
    {
      model: "Kia Sportage GT Line 2025",
      category: isRtl ? "كروس أوفر 1 سيارات" : "Crossover 1 units",
      bar: isRtl
        ? "مؤجرة • #RC-0010 • شامل التأمين"
        : "Rented • #RC-0010 • Full insurance",
      barStart: 1,
      barSpan: 2,
      avail: isRtl ? "1/1 متاح" : "1/1 free",
    },
    {
      model: "Toyota Camry GLE 2025",
      category: isRtl ? "سيدان 3 سيارات" : "Sedan 3 units",
      bar: null,
      barStart: 0,
      barSpan: 0,
      avail: isRtl ? "3/3 متاح" : "3/3 free",
    },
    {
      model: "Hyundai Elantra Smart 2025",
      category: isRtl ? "سيدان 3 سيارات" : "Sedan 3 units",
      bar: null,
      barStart: 0,
      barSpan: 0,
      avail: isRtl ? "3/3 متاح" : "3/3 free",
    },
  ];

  return (
    <section
      id="platform"
      className="border-t border-[#EDF1EE] bg-white scroll-mt-16"
    >
      {/* Top Green Showcase Band with Layered Cards */}
      <div className="overflow-hidden bg-gradient-to-br from-[#14532D] to-[#0E3B20] py-8 text-white sm:py-10">
        <ResponsiveContainer>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Headline & Lead */}
            <ScrollReveal className="lg:col-span-4">
              <h2
                className={`text-[25px] font-semibold leading-[1.15] text-white sm:text-[32px] lg:text-[40px] ${
                  isRtl ? "" : "tracking-[-0.03em]"
                }`}
              >
                {headline}
              </h2>

              <p className="mt-4 text-[14.5px] leading-[1.65] text-white/80 sm:text-[15.5px]">
                {subline}
              </p>
            </ScrollReveal>

            {/* Layered Cards: Rental Calendar + Peeking Assets + Floating Vehicle 0042 */}
            <ScrollReveal delay={120} variant="scale" className="relative lg:col-span-8">
              {/* Peeking Vehicle Assets Card (Desktop) */}
              <div
                aria-hidden="true"
                className="revix-float-peek hidden xl:block absolute top-10 -end-10 w-[260px] rounded-[14px] border border-[#DCE4DF] bg-white p-4 text-[#12351F] shadow-xl opacity-95"
              >
                <div className="flex items-center justify-between border-b border-[#EDF1EE] pb-2">
                  <span className="text-[12px] font-bold text-[#0E3B20]">
                    {isRtl ? "أصول السيارات" : "Vehicle Assets"}
                  </span>
                  <span className="rounded bg-[#EDF1EE] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#14532D]">
                    20
                  </span>
                </div>
                <ul className="mt-2 divide-y divide-[#EDF1EE] text-[10.5px]">
                  {[
                    { car: "Camry GLE 2025", b: isRtl ? "الرياض" : "Riyadh" },
                    { car: "Camry GLE 2025", b: isRtl ? "الرياض" : "Riyadh" },
                    { car: "Tahoe LT 2024", b: isRtl ? "الرياض" : "Riyadh" },
                    { car: "Camry GLE 2025", b: isRtl ? "جدة" : "Jeddah" },
                    { car: "Corolla XLI 2025", b: isRtl ? "الدمام" : "Dammam" },
                  ].map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between py-2"
                    >
                      <span className="font-mono text-[#3A463F]">{item.car}</span>
                      <span className="rounded-full bg-[#EDF1EE] px-2 py-0.5 text-[9.5px] font-medium text-[#14532D]">
                        {item.b}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Main Rental Calendar Card */}
              <div className="revix-float-main relative z-10 overflow-hidden rounded-[14px] border border-white/20 bg-white p-4 text-[#12351F] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] sm:p-5 xl:me-28">
                <MiniCardHeader />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[16px] font-bold text-[#0E3B20]">
                      {isRtl ? "تقويم الحجوزات" : "Rental Calendar"}
                    </span>
                    <span className="rounded bg-[#EDF1EE] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#14532D]">
                      18
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px]">
                    <span className="rounded-md bg-[#14532D] px-2.5 py-1 font-semibold text-white">
                      {isRtl ? "أسبوع" : "Week"}
                    </span>
                    <span className="rounded-md border border-[#E1E8E3] px-2.5 py-1 text-[#5A6A61]">
                      {isRtl ? "شهر" : "Month"}
                    </span>
                    <span className="rounded-md bg-[#14532D] px-2.5 py-1 font-semibold text-white">
                      {isRtl ? "+ حجز جديد" : "+ New Reservation"}
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#14532D] bg-[#EDF1EE] px-2 py-0.5 font-semibold text-[#14532D]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2E9E63]" />
                    {isRtl ? "الكل 18" : "All 18"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#E1E8E3] px-2 py-0.5 text-[#3A463F]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B42318]" />
                    {isRtl ? "مؤجرة 2" : "Rented 2"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#E1E8E3] px-2 py-0.5 text-[#3A463F]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#12351F]" />
                    {isRtl ? "محجوزة 0" : "Reserved 0"}
                  </span>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <div className="min-w-[540px]">
                    <div className="grid grid-cols-8 border-b border-[#E1E8E3] py-2 text-[10.5px] font-semibold text-[#5A6A61]">
                      <div className="col-span-2">
                        {isRtl ? "الموديل / الفئة" : "Model / Variant"}
                      </div>
                      {daysHeader.map((day, idx) => (
                        <div
                          key={day}
                          className={`text-center ${
                            idx === 3
                              ? "border-b-2 border-b-[#14532D] pb-0.5 font-bold text-[#0E3B20]"
                              : ""
                          }`}
                        >
                          {idx === 3 ? `• ${day}` : day}
                        </div>
                      ))}
                    </div>

                    <div className="divide-y divide-[#EDF1EE]">
                      {calendarRows.map((row) => (
                        <div
                          key={row.model}
                          className="relative grid grid-cols-8 items-center py-2.5 text-[10.5px]"
                        >
                          <div className="col-span-2 pe-2">
                            <p className="truncate font-mono font-semibold text-[#12351F]">
                              {row.model}
                            </p>
                            <p className="text-[9.5px] text-[#5A6A61]">
                              {row.category}
                            </p>
                          </div>
                          {daysHeader.map((day, dIdx) => {
                            const hasBar =
                              row.bar !== null &&
                              dIdx + 1 >= row.barStart &&
                              dIdx + 1 < row.barStart + row.barSpan;
                            return (
                              <div
                                key={`${row.model}-${day}`}
                                className={`py-1 text-center font-mono text-[10px] font-medium text-[#175B31] ${
                                  dIdx === 3 ? "bg-[#EDF1EE]/55" : ""
                                }`}
                              >
                                {hasBar ? "" : row.avail}
                              </div>
                            );
                          })}

                          {row.bar ? (
                            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 grid grid-cols-8 items-center">
                              <div className="col-span-2" />
                              <div className="col-span-6 grid grid-cols-6 px-1">
                                <div
                                  style={{
                                    gridColumnStart: row.barStart,
                                    gridColumnEnd: `span ${row.barSpan}`,
                                  }}
                                  className="revix-bar-sheen truncate rounded bg-[#14532D] px-2 py-0.5 text-center text-[9.5px] font-medium text-white"
                                >
                                  {row.bar}
                                </div>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Vehicle Profile Card (Toyota Camry GLE 2025 • 0042) */}
              <div className="revix-float-front relative z-20 -mt-10 ms-auto w-[280px] rounded-[14px] border border-[#DCE4DF] bg-white p-4 text-[#12351F] shadow-[0_24px_54px_-18px_rgba(0,0,0,0.35)] sm:w-[310px]">
                <MiniCardHeader />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[13.5px] font-bold text-[#0E3B20]">
                    Toyota Camry GLE 2025
                  </span>
                  <span className="rounded bg-[#EDF1EE] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5A6A61]">
                    0042
                  </span>
                </div>
                <div className="mt-2.5 flex gap-3 border-b border-[#EDF1EE] pb-1.5 text-[10px] text-[#5A6A61]">
                  <span className="border-b-2 border-b-[#14532D] pb-1 font-semibold text-[#14532D]">
                    {isRtl ? "نظرة عامة" : "Overview"}
                  </span>
                  <span>{isRtl ? "المستندات" : "Documents"}</span>
                  <span>{isRtl ? "الحركات" : "Movements"}</span>
                  <span>{isRtl ? "التأمين" : "Insurance"}</span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 text-[10.5px]">
                  <div>
                    <p className="text-[9px] text-[#5A6A61]">
                      {isRtl ? "الفرع الحالي" : "CURRENT BRANCH"}
                    </p>
                    <p className="font-semibold text-[#12351F]">
                      {isRtl ? "الفرع الرئيسي بالرياض" : "Riyadh main branch"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-[#5A6A61]">
                      {isRtl ? "الحالة" : "STATUS"}
                    </p>
                    <p className="font-semibold text-[#14532D]">
                      {isRtl ? "متاحة" : "Available"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-[#5A6A61]">
                      {isRtl ? "اللون" : "COLOR"}
                    </p>
                    <p className="font-semibold text-[#12351F]">
                      {isRtl ? "أبيض" : "White"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-[#5A6A61]">
                      {isRtl ? "سنة الصنع" : "MODEL YEAR"}
                    </p>
                    <p className="font-mono font-semibold text-[#12351F]">
                      2025
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </ResponsiveContainer>
      </div>

      {/* Bottom 3-Card Strip (Roles, Price List, Fleet Movements) */}
      <div className="py-10 sm:py-12">
        <ResponsiveContainer>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* 1. Team Members */}
            <ScrollReveal delay={0} className="flex flex-col">
              <h3 className="mb-3 text-[15.5px] font-semibold text-[#12351F]">
                {isRtl
                  ? "الصلاحيات على مستوى الشركة أو الفرع."
                  : "Roles are company-wide or per branch."}
              </h3>
              <div className="flex-1 rounded-[14px] border border-[#DCE4DF] bg-white p-5 shadow-[0_10px_28px_-20px_rgba(14,59,32,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-[#CBD7CF]">
                <MiniCardHeader />
                <div className="flex items-center justify-between pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[14.5px] font-bold text-[#0E3B20]">
                      {isRtl ? "أعضاء الفريق" : "Team Members"}
                    </span>
                    <span className="rounded bg-[#EDF1EE] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#14532D]">
                      6
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between border-y border-[#EDF1EE] bg-[#EDF1EE]/35 px-2 py-1.5 text-[10.5px] font-semibold text-[#5A6A61]">
                  <span>{isRtl ? "العضو" : "Member"}</span>
                  <span>{isRtl ? "النطاق" : "Scope"}</span>
                </div>
                <ul className="divide-y divide-[#EDF1EE] text-[12px]">
                  {[
                    {
                      name: isRtl ? "سارة البقمي" : "Sara Al-Baqami",
                      role: isRtl ? "مدير فرع" : "Branch manager",
                      scope: isRtl ? "الرياض" : "Riyadh",
                    },
                    {
                      name: "Khalid Al-Harbi",
                      role: isRtl ? "مسؤول أسطول" : "Fleet officer",
                      scope: isRtl ? "الرياض" : "Riyadh",
                    },
                    {
                      name: isRtl ? "نورة العتيبي" : "Noura Al-Otaibi",
                      role: isRtl ? "الحجوزات" : "Reservations",
                      scope: isRtl ? "كل الشركة" : "Company-wide",
                    },
                    {
                      name: "Omar Nasser",
                      role: isRtl ? "المالية" : "Finance",
                      scope: isRtl ? "كل الشركة" : "Company-wide",
                    },
                  ].map((m) => (
                    <li
                      key={m.name}
                      className="flex items-center justify-between px-2 py-2.5"
                    >
                      <div>
                        <p className="font-semibold text-[#12351F]">{m.name}</p>
                        <p className="text-[10.5px] text-[#5A6A61]">{m.role}</p>
                      </div>
                      <span className="rounded-full border border-[#DCE4DF] bg-[#EDF1EE]/70 px-2.5 py-0.5 text-[10.5px] font-medium text-[#14532D]">
                        {m.scope}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            {/* 2. Price List */}
            <ScrollReveal delay={100} className="flex flex-col">
              <h3 className="mb-3 text-[15.5px] font-semibold text-[#12351F]">
                {isRtl
                  ? "كل فرع يسعّر بعملته."
                  : "Each branch prices in its own currency."}
              </h3>
              <div className="flex-1 rounded-[14px] border border-[#DCE4DF] bg-white p-5 shadow-[0_10px_28px_-20px_rgba(14,59,32,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-[#CBD7CF]">
                <MiniCardHeader />
                <div className="flex items-center justify-between pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[14.5px] font-bold text-[#0E3B20]">
                      {isRtl ? "قائمة الأسعار" : "Price List"}
                    </span>
                    <span className="rounded bg-[#EDF1EE] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#14532D]">
                      18
                    </span>
                  </div>
                  <span className="rounded-md border border-[#E1E8E3] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#3A463F]">
                    {isRtl ? "SAR - الرياض" : "SAR - Riyadh"}
                  </span>
                </div>
                <div className="grid grid-cols-[1.85fr_1fr_1fr_1fr_1.15fr] items-center gap-1.5 border-y border-[#EDF1EE] bg-[#EDF1EE]/35 px-2 py-1.5 text-[10.5px] font-semibold text-[#5A6A61]">
                  <span>{isRtl ? "الموديل / الفئة" : "Model / Variant"}</span>
                  <span className="text-center">{isRtl ? "1–2 ي" : "1–2 d"}</span>
                  <span className="text-center">{isRtl ? "3–7 ي" : "3–7 d"}</span>
                  <span className="text-center">{isRtl ? "8–30 ي" : "8–30 d"}</span>
                  <span className="text-end">{isRtl ? "شهري" : "Monthly"}</span>
                </div>
                <div className="divide-y divide-[#EDF1EE] text-[11.5px]">
                  {[
                    { car: "Toyota Camry GLE", d1: "180", d3: "165", d8: "150", m: "3,900" },
                    { car: "Hyundai Accent GL", d1: "145", d3: "132", d8: "120", m: "3,100" },
                    { car: "Toyota Land Cruiser", d1: "450", d3: "420", d8: "390", m: "9,800" },
                    { car: "Chevrolet Tahoe LT", d1: "420", d3: "395", d8: "365", m: "9,200" },
                  ].map((r) => (
                    <div
                      key={r.car}
                      className="grid grid-cols-[1.85fr_1fr_1fr_1fr_1.15fr] items-center gap-1.5 px-2 py-2.5"
                    >
                      <span className="truncate font-medium text-[#12351F]">
                        {r.car}
                      </span>
                      <span className="text-center font-mono text-[#3A463F]">{r.d1}</span>
                      <span className="text-center font-mono text-[#3A463F]">{r.d3}</span>
                      <span className="text-center font-mono text-[#3A463F]">{r.d8}</span>
                      <span className="text-end font-mono font-semibold text-[#14532D]">{r.m}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* 3. Fleet Movements */}
            <ScrollReveal delay={200} className="flex flex-col md:col-span-2 lg:col-span-1">
              <h3 className="mb-3 text-[15.5px] font-semibold text-[#12351F]">
                {isRtl
                  ? "السيارات تُرسل وتُستلم بين الفروع."
                  : "Cars are dispatched and received between branches."}
              </h3>
              <div className="flex-1 rounded-[14px] border border-[#DCE4DF] bg-white p-5 shadow-[0_10px_28px_-20px_rgba(14,59,32,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-[#CBD7CF]">
                <MiniCardHeader />
                <div className="flex items-center justify-between pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[14.5px] font-bold text-[#0E3B20]">
                      {isRtl ? "حركات الأسطول" : "Fleet Movements"}
                    </span>
                    <span className="rounded bg-[#EDF1EE] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#14532D]">
                      4
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between border-y border-[#EDF1EE] bg-[#EDF1EE]/35 px-2 py-1.5 text-[10.5px] font-semibold text-[#5A6A61]">
                  <span>{isRtl ? "السيارة" : "Vehicle"}</span>
                  <span>{isRtl ? "الحالة" : "Status"}</span>
                </div>
                <ul className="divide-y divide-[#EDF1EE] text-[12px]">
                  {[
                    {
                      car: "Toyota Corolla XLI",
                      route: "Jeddah → Dammam",
                      status: isRtl ? "مرسلة" : "Dispatched",
                      dot: "bg-[#B42318]",
                    },
                    {
                      car: "Hyundai Elantra Smart",
                      route: "Riyadh → Jeddah",
                      status: isRtl ? "في الطريق" : "In transit",
                      dot: "bg-[#5A6A61]",
                    },
                    {
                      car: "Toyota Camry GLE 2025",
                      route: "Dammam → Riyadh",
                      status: isRtl ? "مستلمة" : "Received",
                      dot: "bg-[#2E9E63]",
                    },
                    {
                      car: "Toyota Land Cruiser VXR",
                      route: "Jeddah → Riyadh",
                      status: isRtl ? "مستلمة" : "Received",
                      dot: "bg-[#2E9E63]",
                    },
                  ].map((mv) => (
                    <li
                      key={mv.car}
                      className="flex items-center justify-between gap-2 px-2 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#12351F]">
                          {mv.car}
                        </p>
                        <p className="font-mono text-[10px] text-[#5A6A61]">
                          {mv.route}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E1E8E3] bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-[#12351F]">
                        <span className={`h-1.5 w-1.5 rounded-full ${mv.dot}`} />
                        <span>{mv.status}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
