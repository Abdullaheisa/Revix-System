"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { RevixIcon } from "@/components/ui/RevixIcons";
import type { HomeHeroCopy, HomeHeroPreviewCopy } from "@/components/home/types";

export interface HomeHeroSectionProps {
  isRtl: boolean;
  hero: HomeHeroCopy;
  preview: HomeHeroPreviewCopy;
}

type CalendarFilter = "all" | "rented" | "reserved" | "available" | "maintenance";

export function HomeHeroSection({ isRtl }: HomeHeroSectionProps) {
  const [heroReady, setHeroReady] = useState(() => {
    if (typeof window !== "undefined" && window.__revix_intro_has_played) {
      return true;
    }
    return false;
  });
  const [activeFilter, setActiveFilter] = useState<CalendarFilter>("all");

  useEffect(() => {
    if (typeof window !== "undefined" && window.__revix_intro_has_played) {
      return;
    }
    const onIntroComplete = () => setHeroReady(true);
    window.addEventListener("revix-intro-complete", onIntroComplete);
    const fallback = setTimeout(() => setHeroReady(true), 2900);
    return () => {
      window.removeEventListener("revix-intro-complete", onIntroComplete);
      clearTimeout(fallback);
    };
  }, []);

  const headlineLineOne = isRtl ? "أسطولك وفروعك،" : "Your fleet. Your branches.";
  const headlineLineTwo = isRtl
    ? "في منصة واحدة لإدارة التأجير."
    : "One connected rental platform.";

  const lead = isRtl
    ? "اجمع الحجوزات وتشغيل الأسطول والمتابعة المالية في مساحة عمل واحدة، سواء كنت تدير شركة تأجير مستقلة أو تنسّق العمل مع شبكة من الشركات المحلية."
    : "Bring bookings, fleet operations, and financial tracking into one workspace — whether you run an independent rental company or coordinate a network of local partners.";

  const primaryCta = isRtl ? "إنشاء حساب" : "Create account";
  const secondaryCta = isRtl ? "شاهد كيف يعمل" : "See how it works";

  const days = isRtl
    ? [
        "الاثنين 7",
        "الثلاثاء 8",
        "الأربعاء 9",
        "الخميس 10",
        "الجمعة 11",
        "السبت 12",
        "الأحد 13",
      ]
    : ["Mon 7", "Tue 8", "Wed 9", "Thu 10", "Fri 11", "Sat 12", "Sun 13"];

  const filterPills: {
    id: CalendarFilter;
    label: string;
    dotColor: string;
  }[] = isRtl
    ? [
        { id: "all", label: "الكل 18", dotColor: "bg-[#2E9E63]" },
        { id: "rented", label: "مؤجرة 2", dotColor: "bg-[#B42318]" },
        { id: "reserved", label: "محجوزة 1", dotColor: "bg-[#12351F]" },
        { id: "available", label: "متاحة 14", dotColor: "bg-[#2E9E63]" },
        { id: "maintenance", label: "صيانة 1", dotColor: "bg-[#5A6A61]" },
      ]
    : [
        { id: "all", label: "All 18", dotColor: "bg-[#2E9E63]" },
        { id: "rented", label: "Rented 2", dotColor: "bg-[#B42318]" },
        { id: "reserved", label: "Reserved 1", dotColor: "bg-[#12351F]" },
        { id: "available", label: "Available 14", dotColor: "bg-[#2E9E63]" },
        { id: "maintenance", label: "Maintenance 1", dotColor: "bg-[#5A6A61]" },
      ];

  const rows: {
    model: string;
    meta: string;
    avail: string;
    bar: string | null;
    barStart: number;
    barSpan: number;
    status: Exclude<CalendarFilter, "all">;
    faded: boolean;
  }[] = [
    {
      model: "Hyundai Accent GL 2024",
      meta: isRtl ? "سيدان  1 سيارات" : "Sedan  1 units",
      avail: isRtl ? "1/1 متاح" : "1/1 free",
      bar: isRtl
        ? "مؤجرة • #RC-0013 • شامل التأمين"
        : "Rented • #RC-0013 • Full insurance",
      barStart: 2,
      barSpan: 4,
      status: "rented",
      faded: false,
    },
    {
      model: "Kia Sportage GT Line 2025",
      meta: isRtl ? "كروس أوفر  1 سيارات" : "Crossover  1 units",
      avail: isRtl ? "1/1 متاح" : "1/1 free",
      bar: isRtl
        ? "مؤجرة • #RC-0010 • شامل التأمين"
        : "Rented • #RC-0010 • Full insurance",
      barStart: 1,
      barSpan: 2,
      status: "rented",
      faded: false,
    },
    {
      model: "Toyota Camry GLE 2025",
      meta: isRtl ? "سيدان  3 سيارات" : "Sedan  3 units",
      avail: isRtl ? "3/3 متاح" : "3/3 free",
      bar:
        activeFilter === "reserved"
          ? isRtl
            ? "محجوزة • #RES-041 • استلام غداً"
            : "Reserved • #RES-041 • Pickup tomorrow"
          : null,
      barStart: 5,
      barSpan: 3,
      status: activeFilter === "reserved" ? "reserved" : "available",
      faded: false,
    },
    {
      model: "Hyundai Elantra Smart 2025",
      meta: isRtl ? "سيدان  3 سيارات" : "Sedan  3 units",
      avail: isRtl ? "3/3 متاح" : "3/3 free",
      bar:
        activeFilter === "maintenance"
          ? isRtl
            ? "صيانة دورية • الورشة"
            : "Scheduled service • Workshop"
          : null,
      barStart: 3,
      barSpan: 2,
      status: activeFilter === "maintenance" ? "maintenance" : "available",
      faded: activeFilter === "all",
    },
  ];

  const visibleRows =
    activeFilter === "all"
      ? rows
      : rows.filter((row) => row.status === activeFilter);

  const readyAttr = heroReady ? "true" : "false";

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-white pt-7 pb-8 sm:pt-10 sm:pb-10"
    >
      {/* Subtle architectural grid fading cleanly in all directions */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(20,83,45,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,83,45,0.035) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 22%, black 25%, transparent 80%)",
        }}
      />

      {/* Seamless soft radial tint behind headline (no hard edges) */}
      <div
        aria-hidden="true"
        className="revix-hero-aura pointer-events-none absolute inset-x-0 -top-12 h-[440px]"
        style={{
          background:
            "radial-gradient(ellipse 70% 65% at 50% 30%, rgba(127,199,156,0.22) 0%, rgba(237,241,238,0.35) 45%, rgba(255,255,255,0) 76%)",
        }}
      />

      <ResponsiveContainer className="relative z-10">
        {/* Centered Editorial Header */}
        <div className="mx-auto max-w-[780px] text-center">
          <h1
            data-ready={readyAttr}
            style={{ "--hero-delay": "60ms" } as CSSProperties}
            className={`revix-hero-reveal text-[clamp(2.2rem,4.5vw,3.65rem)] font-semibold leading-[1.12] text-[#0E3B20] ${
              isRtl ? "" : "tracking-[-0.03em]"
            }`}
          >
            <span className="block">{headlineLineOne}</span>
            <span className="block">{headlineLineTwo}</span>
          </h1>

          <p
            data-ready={readyAttr}
            style={{ "--hero-delay": "140ms" } as CSSProperties}
            className={`revix-hero-reveal mx-auto mt-4 max-w-[620px] text-[15.5px] leading-[1.65] text-[#5A6A61] sm:text-[17.5px] ${
              isRtl ? "" : "tracking-[-0.015em]"
            }`}
          >
            {lead}
          </p>

          <div
            data-ready={readyAttr}
            style={{ "--hero-delay": "210ms" } as CSSProperties}
            className="revix-hero-reveal mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link
              href="/signup"
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#14532D] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#0E3B20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] sm:w-auto"
            >
              {primaryCta}
            </Link>

            <a
              href="#platform"
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[#DCE4DF] bg-white px-7 text-[15px] font-semibold text-[#12351F] transition-colors hover:border-[#CBD7CF] hover:bg-[#EDF1EE]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] sm:w-auto"
            >
              {secondaryCta}
            </a>
          </div>
        </div>

        {/* Full-Width Crisp Code-Rendered Rental Calendar Window */}
        <div
          data-ready={readyAttr}
          style={{ "--hero-delay": "200ms" } as CSSProperties}
          className="revix-hero-reveal relative mt-7 overflow-hidden rounded-t-[16px] border border-b-0 border-[#DCE4DF] bg-white shadow-[0_24px_60px_-28px_rgba(14,59,32,0.16)] sm:mt-8"
        >
          {/* Authentic Revix Studio Top Bar */}
          <div className="flex items-center justify-between gap-3 border-b border-[#EDF1EE] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <Image
                src="/revix-wordmark.png"
                alt="Revix"
                width={100}
                height={21}
                className="h-[16px] w-auto object-contain"
              />
              <span className="h-4 w-px bg-[#E1E8E3]" />
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E1E8E3] bg-white text-[#14532D]"
              >
                <span className="grid grid-cols-3 gap-0.5">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-1 w-1 rounded-[1px] bg-current"
                    />
                  ))}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-full border border-[#E1E8E3] bg-white px-3.5 py-1.5 text-[11.5px] text-[#5A6A61] sm:flex">
                <RevixIcon name="search" size={12} />
                <span>{isRtl ? "بحث سريع..." : "Quick search..."}</span>
                <span className="rounded border border-[#E1E8E3] px-1.5 py-0.5 font-mono text-[9.5px]">
                  Ctrl K
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#E1E8E3] px-2.5 py-1.5 text-[11px] font-semibold leading-none text-[#3A463F]">
                <span>{isRtl ? "AR" : "EN"}</span>
                <RevixIcon name="chevron-down" size={11} className="text-[#5A6A61]" />
              </span>
            </div>
          </div>

          {/* Rental Calendar Toolbar */}
          <div className="px-4 pt-4 pb-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-[18px] font-bold text-[#0E3B20] sm:text-[20px]">
                  {isRtl ? "تقويم الحجوزات" : "Rental Calendar"}
                </span>
                <span className="rounded-md bg-[#EDF1EE] px-2 py-0.5 font-mono text-[11.5px] font-semibold text-[#14532D]">
                  18
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                <div className="inline-flex overflow-hidden rounded-lg border border-[#E1E8E3]">
                  <span className="bg-[#14532D] px-3 py-1.5 font-semibold text-white">
                    {isRtl ? "أسبوع" : "Week"}
                  </span>
                  <span className="bg-white px-3 py-1.5 text-[#5A6A61]">
                    {isRtl ? "شهر" : "Month"}
                  </span>
                </div>
                <span className="hidden rounded-lg border border-[#E1E8E3] px-3 py-1.5 font-medium text-[#12351F] sm:inline-block">
                  {isRtl ? "‹ 7 – 13 ديسمبر 2026 ›" : "‹ Dec 7 – Dec 13, 2026 ›"}
                </span>
                <span className="rounded-lg border border-[#DCE4DF] bg-[#EDF1EE]/70 px-3 py-1.5 font-medium text-[#14532D]">
                  {isRtl ? "اليوم" : "Today"}
                </span>
                <span className="hidden items-center gap-1.5 rounded-full border border-[#E1E8E3] px-3 py-1.5 text-[#5A6A61] lg:inline-flex">
                  <RevixIcon name="search" size={12} />
                  <span>
                    {isRtl
                      ? "بحث موديل، لوحة، عميل..."
                      : "Search model, plate..."}
                  </span>
                </span>
                <span className="rounded-lg bg-[#14532D] px-3.5 py-1.5 font-semibold text-white">
                  {isRtl ? "+ حجز جديد" : "+ New Reservation"}
                </span>
              </div>
            </div>

            {/* Interactive Status Pills + Completed/Expand */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
              <div className="flex flex-wrap items-center gap-2">
                {filterPills.map((pill) => {
                  const isActive = activeFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setActiveFilter(pill.id)}
                      aria-pressed={isActive}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 transition-colors ${
                        isActive
                          ? "border-[#14532D] bg-[#EDF1EE] font-semibold text-[#14532D]"
                          : "border-[#E1E8E3] bg-white text-[#3A463F] hover:border-[#CBD7CF]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${pill.dotColor} ${
                          isActive ? "revix-live-dot" : ""
                        }`}
                      />
                      <span>{pill.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hidden items-center gap-2.5 sm:flex">
                <span className="inline-flex items-center gap-1.5 text-[#5A6A61]">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#2E9E63]" />
                  <span>{isRtl ? "مكتمل" : "Completed"}</span>
                </span>
                <span className="rounded-lg border border-[#E1E8E3] px-3 py-1 font-medium text-[#3A463F]">
                  {isRtl ? "توسيع الكل" : "Expand All"}
                </span>
              </div>
            </div>
          </div>

          {/* 7-Day Calendar Grid */}
          <div className="overflow-x-auto px-4 pb-6 sm:px-6">
            <div className="min-w-[780px]">
              <div className="grid grid-cols-9 border-b border-[#E1E8E3] py-2.5 text-[11.5px] font-semibold text-[#5A6A61]">
                <div className="col-span-2 flex items-center justify-between pe-4">
                  <span>{isRtl ? "الموديل / الفئة" : "Model / Variant"}</span>
                  <span className="text-[11px] font-normal">
                    {isRtl ? "11 موديل" : "11 models"}
                  </span>
                </div>
                {days.map((day, idx) => {
                  const isToday = idx === 3;
                  return (
                    <div
                      key={day}
                      className={`text-center ${
                        isToday
                          ? "border-b-2 border-b-[#14532D] pb-1 font-bold text-[#0E3B20]"
                          : ""
                      }`}
                    >
                      {isToday ? (
                        <span className="inline-flex items-center justify-center gap-1.5">
                          <span className="revix-live-dot h-1.5 w-1.5 rounded-full bg-[#2E9E63]" />
                          <span>{day}</span>
                        </span>
                      ) : (
                        day
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="divide-y divide-[#EDF1EE]">
                {visibleRows.map((row, rowIdx) => (
                  <div
                    key={`${activeFilter}-${row.model}`}
                    style={{ animationDelay: `${rowIdx * 45}ms` }}
                    className={`revix-step-enter relative rounded-lg py-3.5 transition-colors duration-200 hover:bg-[#EDF1EE]/40 ${row.faded ? "opacity-45" : ""}`}
                  >
                    <div className="grid grid-cols-9 items-center text-[12px]">
                      <div className="col-span-2 pe-4">
                        <p className="font-mono font-semibold text-[#12351F]">
                          {row.model}
                        </p>
                        <p className="mt-0.5 text-[10.5px] text-[#5A6A61]">
                          {row.meta}
                        </p>
                      </div>

                      {days.map((day, dayIdx) => {
                        const isToday = dayIdx === 3;
                        const hasBarHere =
                          row.bar !== null &&
                          dayIdx + 1 >= row.barStart &&
                          dayIdx + 1 < row.barStart + row.barSpan;
                        return (
                          <div
                            key={`${row.model}-${day}`}
                            className={`py-1 text-center font-mono text-[11.5px] font-medium ${
                              isToday ? "bg-[#EDF1EE]/50" : ""
                            } ${
                              activeFilter === "rented"
                                ? "text-[#5A6A61]/50"
                                : "text-[#175B31]"
                            }`}
                          >
                            {hasBarHere ? "" : row.avail}
                          </div>
                        );
                      })}
                    </div>

                    {/* Booking Bar Overlay */}
                    {row.bar ? (
                      <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 grid grid-cols-9 items-center">
                        <div className="col-span-2" />
                        <div className="col-span-7 grid grid-cols-7 px-1">
                          <div
                            data-ready={readyAttr}
                            style={
                              {
                                gridColumnStart: row.barStart,
                                gridColumnEnd: `span ${row.barSpan}`,
                                "--bar-delay": `${280 + rowIdx * 110}ms`,
                              } as CSSProperties
                            }
                            className={`revix-hero-bar revix-hero-bar-pulse truncate rounded-md px-3 py-1 text-center text-[10.5px] font-medium text-white transition-opacity duration-200 ${
                              row.status === "maintenance"
                                ? "bg-[#5A6A61]"
                                : row.status === "reserved"
                                  ? "bg-[#0E3B20]"
                                  : "bg-[#14532D]"
                            } ${
                              activeFilter === "available"
                                ? "opacity-25"
                                : "opacity-100"
                            }`}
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

          {/* Soft bottom fade matching 01-hero stills */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/80 to-transparent"
          />
        </div>
      </ResponsiveContainer>
    </section>
  );
}
