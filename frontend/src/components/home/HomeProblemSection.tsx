"use client";

import { useEffect, useRef, useState } from "react";
import { ResponsiveContainer } from "@/components/shared/ResponsiveContainer";
import { RevixIcon } from "@/components/ui/RevixIcons";

export interface HomeProblemSectionProps {
  isRtl: boolean;
}

export function HomeProblemSection({ isRtl }: HomeProblemSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState<number>(1);
  const stepRef = useRef<number>(1);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const programmaticTimerRef = useRef<number | null>(null);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    let rafId: number | null = null;

    const updateStepFromScroll = () => {
      rafId = null;
      const el = sectionRef.current;
      if (!el) return;

      // Only use scroll-driven sticky stepping on desktop (lg >= 1024px)
      if (window.innerWidth < 1024) return;
      if (isProgrammaticScrollRef.current) return;

      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const scrolled = Math.min(Math.max(-rect.top, 0), scrollable);
      const progress = scrolled / scrollable;
      const nextStep = Math.min(5, Math.max(1, Math.floor(progress * 5) + 1));

      setStep((prev) => (prev === nextStep ? prev : nextStep));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateStepFromScroll);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 1024) return;
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const isSectionActive =
        rect.top <= 96 && rect.bottom >= window.innerHeight * 0.65;
      if (!isSectionActive) return;

      const currentStep = stepRef.current;
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const markProgrammaticScroll = () => {
        isProgrammaticScrollRef.current = true;
        if (programmaticTimerRef.current !== null) {
          window.clearTimeout(programmaticTimerRef.current);
        }
        programmaticTimerRef.current = window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 400);
      };

      if (e.key === "ArrowDown" && currentStep < 5) {
        e.preventDefault();
        const next = currentStep + 1;
        markProgrammaticScroll();
        setStep(next);
        const sectionTop = rect.top + window.scrollY;
        window.scrollTo({
          top: sectionTop + scrollable * ((next - 0.5) / 5),
          behavior: "smooth",
        });
      } else if (e.key === "ArrowUp" && currentStep > 1) {
        e.preventDefault();
        const prev = currentStep - 1;
        markProgrammaticScroll();
        setStep(prev);
        const sectionTop = rect.top + window.scrollY;
        window.scrollTo({
          top: sectionTop + scrollable * ((prev - 0.5) / 5),
          behavior: "smooth",
        });
      }
    };

    updateStepFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const scrollToStep = (targetStep: number) => {
    isProgrammaticScrollRef.current = true;
    if (programmaticTimerRef.current !== null) {
      window.clearTimeout(programmaticTimerRef.current);
    }
    programmaticTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 400);
    setStep(targetStep);
    const el = sectionRef.current;
    if (!el || window.innerWidth < 1024) return;

    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;

    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const targetProgress = (targetStep - 0.5) / 5;
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  const findings = isRtl
    ? [
        {
          id: 1,
          num: "01",
          title: "سيارة محجوزة مرتين",
          problem: "السيارة نفسها، تاريخان، وجدول واحد.",
          solution: "التقويم يرفض الحجز المتكرر.",
        },
        {
          id: 2,
          num: "02",
          title: "مكان السيارة غير معروف",
          problem:
            "في الورشة أو مؤجَّرة أو منقولة إلى فرع آخر: لا يعرف أحد إلا عبر الهاتف.",
          solution: "ملف واحد للسيارة وحالتها عليه.",
        },
        {
          id: 3,
          num: "03",
          title: "الفواتير تصدر متأخرة",
          problem: "الفاتورة تنتظر العقد، والدفع ينتظر الفاتورة.",
          solution: "العقد والفاتورة يصدران معًا.",
        },
        {
          id: 4,
          num: "04",
          title: "أرباح كل فرع غير واضحة",
          problem: "دولتان وعملتان ودفتر يُجمع يدويًا.",
          solution: "كل فرع بعملته، ويُحدَّث مباشرة.",
        },
      ]
    : [
        {
          id: 1,
          num: "01",
          title: "A car reserved twice",
          problem: "The same car, two dates, one spreadsheet.",
          solution: "The calendar rejects the overlap.",
        },
        {
          id: 2,
          num: "02",
          title: "The location of a car is unknown",
          problem:
            "In the workshop, rented, or moved to another branch: only the telephone knows.",
          solution: "A single vehicle file, with its status.",
        },
        {
          id: 3,
          num: "03",
          title: "Invoices are issued late",
          problem:
            "The invoice waits for the contract, and the payment waits for the invoice.",
          solution: "The contract and the invoice are issued together.",
        },
        {
          id: 4,
          num: "04",
          title: "Profit per branch is unclear",
          problem:
            "Two countries, two currencies, and a notebook that totals them by hand.",
          solution: "Each branch in its own currency, live.",
        },
      ];

  const stepLabel = isRtl ? `خطوة ${step} من 5` : `Step ${step} of 5`;

  return (
    <section
      ref={sectionRef}
      id="problem"
      className="relative border-t border-[#EDF1EE] bg-white lg:min-h-[165vh]"
    >
      <div className="py-6 sm:py-8 lg:sticky lg:top-16 lg:flex lg:min-h-[calc(100dvh-4rem)] lg:items-center lg:py-3">
        <ResponsiveContainer>
          {step < 5 ? (
            <>
              {/* Fixed Header for Steps 1..4 */}
              <div className="max-w-[700px]">
                <h2
                  className={`text-[25px] font-semibold leading-[1.12] text-[#0E3B20] sm:text-[32px] lg:text-[36px] ${
                    isRtl ? "" : "tracking-[-0.03em]"
                  }`}
                >
                  <span className="block">
                    {isRtl
                      ? "أربع مشكلات تتكرر كل أسبوع،"
                      : "Four problems recur every week,"}
                  </span>
                  <span className="block">
                    {isRtl
                      ? "وكل واحدة منها في مكان مختلف."
                      : "each in a different place."}
                  </span>
                </h2>

                <p className="mt-1.5 text-[14px] leading-[1.5] text-[#5A6A61] sm:text-[15px]">
                  {isRtl
                    ? "مرّر للأسفل: كل خطوة تعرض المشكلة، وما تفعله ريفكس بشأنها."
                    : "Scroll: each step shows the problem and how Revix resolves it."}
                </p>
              </div>

              {/* Two Columns: Findings List (Col 1) + Evidence Panel (Col 2) */}
              <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:mt-5 lg:grid-cols-12 lg:gap-10">
                {/* Findings List */}
                <div className="lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-[#E1E8E3] pb-2 text-[11px] font-semibold text-[#5A6A61]">
                    <span>{isRtl ? "ما وجدناه" : "OUR FINDINGS"}</span>
                    <span className="font-mono">0{step} / 04</span>
                  </div>

                  <div className="divide-y divide-[#EDF1EE] border-b border-[#EDF1EE]">
                    {findings.map((item) => {
                      const isActive = step === item.id;
                      const isDone = step > item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => scrollToStep(item.id)}
                          className={`w-full cursor-pointer py-2.5 text-start transition-opacity duration-300 ${
                            isActive
                              ? "border-s-2 border-s-[#B42318] ps-3.5 opacity-100"
                              : isDone
                                ? "ps-1 opacity-60 hover:opacity-85"
                                : "ps-1 opacity-100 hover:bg-[#EDF1EE]/30"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-[11px] font-semibold text-[#5A6A61]">
                                {item.num}
                              </span>
                              <span
                                className={`text-[15px] font-semibold ${
                                  isActive || isDone
                                    ? "text-[#12351F]"
                                    : "text-[#5A6A61]"
                                }`}
                              >
                                {item.title}
                              </span>
                            </div>
                            {isDone ? (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-white">
                                <RevixIcon name="check" size={11} />
                              </span>
                            ) : null}
                          </div>

                          {isActive ? (
                            <div className="mt-2 space-y-2 ps-6">
                              <p className="text-[13.5px] leading-[1.55] text-[#5A6A61]">
                                {item.problem}
                              </p>
                              <p className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#14532D]">
                                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-white">
                                  <RevixIcon name="check" size={10} />
                                </span>
                                <span>{item.solution}</span>
                              </p>
                            </div>
                          ) : !isDone ? (
                            <div className="mt-2 ps-6">
                              <span className="block h-1.5 w-20 rounded-full bg-[#EDF1EE]" />
                            </div>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Evidence Panel (Swaps identically on step change, centered with breathing room) */}
                <div className="lg:col-span-7 lg:-mt-2">
                  <div
                    key={step}
                    className="revix-step-enter relative min-h-[260px] pb-1 sm:min-h-[275px]"
                  >
                    {/* STEP 1 */}
                    {step === 1 ? (
                      <>
                        <div className="revix-float-main relative rounded-[12px] border border-[#DCE4DF] bg-white shadow-[0_18px_40px_-22px_rgba(14,59,32,0.16)]">
                          <span className="absolute -top-3.5 end-4 rounded-full bg-[#B42318] px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
                            {isRtl
                              ? "السيارة نفسها، تاريخان"
                              : "Same car, two dates"}
                          </span>
                          <div className="flex items-center justify-between border-b border-[#E1E8E3] px-4 py-2.5">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-[#14532D] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                XLS
                              </span>
                              <span className="text-[12px] font-semibold text-[#12351F]">
                                {isRtl
                                  ? "حجوزات الأسطول 2026"
                                  : "Fleet bookings 2026"}
                              </span>
                              <span className="font-mono text-[11px] text-[#5A6A61]">
                                .xlsx
                              </span>
                            </div>
                            <span className="text-[#5A6A61]" aria-hidden="true">
                              •••
                            </span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-start text-[11.5px]">
                              <thead>
                                <tr className="border-b border-[#EDF1EE] text-[#5A6A61]">
                                  <th className="px-3 py-2 font-medium">
                                    {isRtl ? "السيارة" : "Car"}
                                  </th>
                                  <th className="px-3 py-2 font-medium">
                                    {isRtl ? "من" : "From"}
                                  </th>
                                  <th className="px-3 py-2 font-medium">
                                    {isRtl ? "إلى" : "To"}
                                  </th>
                                  <th className="px-3 py-2 font-medium">
                                    {isRtl ? "العقد" : "Contract"}
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#EDF1EE] text-[#3A463F]">
                                <tr>
                                  <td className="px-3 py-2 font-mono">
                                    Toyota Camry GLE 2025
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "08 ديسمبر" : "08 Dec"}
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "11 ديسمبر" : "11 Dec"}
                                  </td>
                                  <td className="px-3 py-2 font-mono">RC-0013</td>
                                </tr>
                                <tr>
                                  <td className="px-3 py-2 font-mono">
                                    Hyundai Accent GL 2024
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "07 ديسمبر" : "07 Dec"}
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "09 ديسمبر" : "09 Dec"}
                                  </td>
                                  <td className="px-3 py-2 font-mono">RC-0010</td>
                                </tr>
                                <tr className="revix-alert-pulse border-s-2 border-s-[#B42318] bg-[#B42318]/[0.06] font-semibold text-[#B42318]">
                                  <td className="px-3 py-2 font-mono">
                                    Toyota Camry GLE 2025
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "10 ديسمبر" : "10 Dec"}
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "13 ديسمبر" : "13 Dec"}
                                  </td>
                                  <td className="px-3 py-2 font-mono">RC-0021</td>
                                </tr>
                                <tr>
                                  <td className="px-3 py-2 font-mono">
                                    Kia Sportage GT Line 2025
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "12 ديسمبر" : "12 Dec"}
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "14 ديسمبر" : "14 Dec"}
                                  </td>
                                  <td className="px-3 py-2 font-mono">RC-0018</td>
                                </tr>
                                <tr>
                                  <td className="px-3 py-2 font-mono">
                                    Toyota Corolla XLI 2025
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "09 ديسمبر" : "09 Dec"}
                                  </td>
                                  <td className="px-3 py-2">
                                    {isRtl ? "12 ديسمبر" : "12 Dec"}
                                  </td>
                                  <td className="px-3 py-2 font-mono">RC-0001</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="revix-float-front relative z-10 -mt-8 ms-auto w-[280px] rounded-[12px] border border-[#DCE4DF] bg-white p-4 shadow-[0_20px_44px_-20px_rgba(14,59,32,0.25)] sm:w-[315px]">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF1EE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#14532D]">
                            <span className="revix-live-dot h-1.5 w-1.5 rounded-full bg-[#2E7D52]" />
                            {isRtl ? "في ريفكس" : "In Revix"}
                          </span>
                          <p className="mt-2 text-[10.5px] font-semibold text-[#5A6A61]">
                            {isRtl ? "التقويم" : "RENTAL CALENDAR"}
                          </p>
                          <div className="mt-2 grid grid-cols-4 gap-1.5 text-center font-mono text-[11px] text-[#3A463F]">
                            {["10", "11", "12", "13"].map((d) => (
                              <span
                                key={d}
                                className="rounded bg-[#EDF1EE]/70 py-1 font-medium"
                              >
                                {d}
                              </span>
                            ))}
                          </div>
                          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                            <span className="font-semibold text-[#12351F]">
                              {isRtl ? "تويوتا كامري GLE" : "Toyota Camry GLE"}
                            </span>
                            <span className="rounded bg-[#EDF1EE] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#14532D]">
                              {isRtl ? "مؤجرة · RC-0021" : "Rented · RC-0021"}
                            </span>
                          </div>
                          <p className="mt-2.5 flex items-center gap-1.5 border-t border-[#EDF1EE] pt-2 text-[11.5px] font-semibold text-[#14532D]">
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#14532D] text-white">
                              <RevixIcon name="check" size={10} />
                            </span>
                            <span>
                              {isRtl ? "الحجز المتكرر يُرفض" : "Overlap rejected"}
                            </span>
                          </p>
                        </div>
                      </>
                    ) : null}

                    {/* STEP 2 */}
                    {step === 2 ? (
                      <>
                        <div className="revix-float-main relative mx-auto max-w-[440px] rounded-[12px] border border-[#DCE4DF] bg-white p-4 shadow-[0_18px_40px_-22px_rgba(14,59,32,0.18)]">
                          <span className="absolute -top-3.5 start-4 rounded-full bg-[#B42318] px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
                            {isRtl ? "المكان غير معروف" : "Location unknown"}
                          </span>
                          <div className="flex items-center gap-2.5 border-b border-[#EDF1EE] pb-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EDF1EE] text-[11px] font-bold text-[#14532D]">
                              R
                            </span>
                            <div>
                              <p className="text-[13px] font-semibold text-[#12351F]">
                                {isRtl ? "فرع الرياض" : "Riyadh branch"}
                              </p>
                              <p className="text-[11px] text-[#5A6A61]">
                                {isRtl ? "4 أعضاء" : "4 members"}
                              </p>
                            </div>
                          </div>
                          <div className="mt-3 space-y-2.5 text-[12.5px]">
                            <div
                              style={{ animationDelay: "60ms" }}
                              className="revix-chat-pop max-w-[85%] rounded-lg border border-[#E1E8E3] bg-white px-3 py-2 text-[#3A463F]"
                            >
                              <p>
                                {isRtl
                                  ? "أين الكامري؟ العميل ينتظر."
                                  : "Where is the Camry? The customer is waiting."}
                              </p>
                              <span className="mt-1 block text-end font-mono text-[10px] text-[#5A6A61]">
                                09:41
                              </span>
                            </div>
                            <div
                              style={{ animationDelay: "220ms" }}
                              className="revix-chat-pop revix-alert-pulse ms-auto max-w-[88%] rounded-lg border border-[#B42318]/25 bg-[#B42318]/[0.06] px-3 py-2 text-[#12351F]"
                            >
                              <p>
                                {isRtl
                                  ? "ليست في الجدول، وأعتقد أنها في الورشة."
                                  : "It is not in the schedule. I believe it is at the workshop."}
                              </p>
                              <span className="mt-1 block text-end font-mono text-[10px] text-[#B42318]">
                                09:42
                              </span>
                            </div>
                            <div
                              style={{ animationDelay: "380ms" }}
                              className="revix-chat-pop max-w-[78%] rounded-lg border border-[#E1E8E3] bg-white px-3 py-2 text-[#3A463F]"
                            >
                              <p>
                                {isRtl
                                  ? "حقًا؟ لم يخبرني أحد."
                                  : "Indeed? No one informed me."}
                              </p>
                              <span className="mt-1 block text-end font-mono text-[10px] text-[#5A6A61]">
                                09:44
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="revix-float-front relative z-10 -mt-8 ms-auto w-[280px] rounded-[12px] border border-[#DCE4DF] bg-white p-4 shadow-[0_20px_44px_-20px_rgba(14,59,32,0.25)] sm:w-[320px]">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF1EE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#14532D]">
                            <span className="revix-live-dot h-1.5 w-1.5 rounded-full bg-[#2E7D52]" />
                            {isRtl ? "في ريفكس" : "In Revix"}
                          </span>
                          <p className="mt-2 text-[10.5px] font-semibold text-[#5A6A61]">
                            {isRtl ? "ملف السيارة" : "VEHICLE FILE"}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px]">
                            <span className="font-semibold text-[#12351F]">
                              {isRtl
                                ? "تويوتا كامري GLE 2025"
                                : "Toyota Camry GLE 2025"}
                            </span>
                            <span className="rounded bg-[#EDF1EE] px-2 py-0.5 text-[10px] font-semibold text-[#14532D]">
                              {isRtl
                                ? "في الورشة · الرياض"
                                : "In workshop · Riyadh"}
                            </span>
                          </div>
                          <p className="mt-2.5 flex items-center gap-1.5 border-t border-[#EDF1EE] pt-2 text-[11.5px] font-semibold text-[#14532D]">
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#14532D] text-white">
                              <RevixIcon name="check" size={10} />
                            </span>
                            <span>
                              {isRtl
                                ? "الحالة حُدّثت قبل دقيقتين"
                                : "Status updated two minutes ago"}
                            </span>
                          </p>
                        </div>
                      </>
                    ) : null}

                    {/* STEP 3 */}
                    {step === 3 ? (
                      <>
                        <div className="revix-float-main relative mx-auto max-w-[390px] rounded-[12px] border border-[#DCE4DF] bg-white p-5 shadow-[0_18px_40px_-22px_rgba(14,59,32,0.18)]">
                          <span className="absolute -top-3.5 start-4 rounded-full bg-[#B42318] px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
                            {isRtl ? "تأخير في كل مرة" : "Late every time"}
                          </span>
                          <div className="flex items-center justify-between border-b border-[#EDF1EE] pb-3">
                            <span className="text-[13px] font-semibold text-[#12351F]">
                              {isRtl ? "فاتورة" : "Invoice"}
                            </span>
                            <span className="font-mono text-[11px] text-[#5A6A61]">
                              {isRtl ? "رقم INV-0013" : "No. INV-0013"}
                            </span>
                          </div>
                          <dl className="mt-3 space-y-2.5 text-[12px]">
                            <div className="flex justify-between border-b border-[#EDF1EE] pb-2">
                              <dt className="text-[#5A6A61]">
                                {isRtl ? "العميل" : "Customer"}
                              </dt>
                              <dd className="font-medium text-[#12351F]">
                                {isRtl ? "سارة البقمي" : "Sarah Al-Buqami"}
                              </dd>
                            </div>
                            <div className="flex justify-between border-b border-[#EDF1EE] pb-2">
                              <dt className="text-[#5A6A61]">
                                {isRtl ? "العقد" : "Contract"}
                              </dt>
                              <dd className="font-mono text-[#12351F]">
                                RC-0013
                              </dd>
                            </div>
                            <div className="flex justify-between border-b border-[#EDF1EE] pb-2">
                              <dt className="text-[#5A6A61]">
                                {isRtl ? "المدة" : "Period"}
                              </dt>
                              <dd className="text-[#3A463F]">
                                {isRtl
                                  ? "08 - 11 ديسمبر 2026"
                                  : "08 - 11 Dec 2026"}
                              </dd>
                            </div>
                            <div className="flex justify-between">
                              <dt className="text-[#5A6A61]">
                                {isRtl ? "الإجمالي" : "Total"}
                              </dt>
                              <dd className="font-semibold text-[#12351F]">
                                {isRtl ? "295 ريال" : "295 SAR"}
                              </dd>
                            </div>
                          </dl>
                          <p className="mt-4 border-t border-dashed border-[#B42318]/35 pt-2.5 text-end text-[11px] font-medium text-[#B42318]">
                            {isRtl
                              ? "يتصل بهم كل أسبوع."
                              : "Followed up by telephone every week."}
                          </p>
                        </div>

                        <div className="revix-float-front relative z-10 -mt-8 ms-auto w-[280px] rounded-[12px] border border-[#DCE4DF] bg-white p-4 shadow-[0_20px_44px_-20px_rgba(14,59,32,0.25)] sm:w-[320px]">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF1EE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#14532D]">
                            <span className="revix-live-dot h-1.5 w-1.5 rounded-full bg-[#2E7D52]" />
                            {isRtl ? "في ريفكس" : "In Revix"}
                          </span>
                          <p className="mt-2 text-[10.5px] font-semibold text-[#5A6A61]">
                            {isRtl ? "العقد والفاتورة" : "CONTRACT AND INVOICE"}
                          </p>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <div className="revix-bar-sheen rounded-lg border border-[#E1E8E3] px-3 py-2">
                              <p className="text-[10px] text-[#5A6A61]">
                                {isRtl ? "العقد" : "CONTRACT"}
                              </p>
                              <p className="font-mono text-[12px] font-semibold text-[#12351F]">
                                RC-0021
                              </p>
                            </div>
                            <div className="revix-bar-sheen rounded-lg border border-[#E1E8E3] px-3 py-2">
                              <p className="text-[10px] text-[#5A6A61]">
                                {isRtl ? "الفاتورة" : "INVOICE"}
                              </p>
                              <p className="font-mono text-[12px] font-semibold text-[#12351F]">
                                INV-0021
                              </p>
                            </div>
                          </div>
                          <p className="mt-2.5 flex items-center gap-1.5 border-t border-[#EDF1EE] pt-2 text-[11.5px] font-semibold text-[#14532D]">
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#14532D] text-white">
                              <RevixIcon name="check" size={10} />
                            </span>
                            <span>
                              {isRtl
                                ? "كلاهما صادر من الحجز"
                                : "Both issued from the reservation"}
                            </span>
                          </p>
                        </div>
                      </>
                    ) : null}

                    {/* STEP 4 */}
                    {step === 4 ? (
                      <>
                        <div className="revix-float-main relative mx-auto max-w-[400px] rounded-[12px] border border-[#DCE4DF] bg-white p-5 shadow-[0_18px_40px_-22px_rgba(14,59,32,0.18)]">
                          <span className="absolute -top-3.5 start-4 rounded-full bg-[#B42318] px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
                            {isRtl ? "يُجمع يدويًا" : "Totalled by hand"}
                          </span>
                          <p className="border-b border-[#EDF1EE] pb-3 text-[13px] font-semibold text-[#12351F]">
                            {isRtl
                              ? "الفروع، هذا الشهر"
                              : "Branches, this month"}
                          </p>
                          <div className="mt-4 grid grid-cols-2 gap-4 text-center">
                            <div>
                              <p className="text-[11px] text-[#5A6A61]">
                                {isRtl ? "الرياض" : "Riyadh"}
                              </p>
                              <p className="mt-1 font-mono text-[22px] font-bold text-[#12351F]">
                                18,450
                              </p>
                              <p className="text-[11px] text-[#5A6A61]">
                                {isRtl ? "ريال" : "SAR"}
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] text-[#5A6A61]">
                                {isRtl ? "عمّان" : "Amman"}
                              </p>
                              <p className="mt-1 font-mono text-[22px] font-bold text-[#12351F]">
                                2,140
                              </p>
                              <p className="text-[11px] text-[#5A6A61]">
                                {isRtl ? "دينار" : "JOD"}
                              </p>
                            </div>
                          </div>
                          <div className="mt-5 flex justify-center border-t border-[#EDF1EE] pt-4">
                            <span className="revix-question-pulse inline-flex h-7 w-12 items-center justify-center rounded-full border border-[#B42318] font-mono text-[13px] font-bold text-[#B42318]">
                              ?
                            </span>
                          </div>
                        </div>

                        <div className="revix-float-front relative z-10 -mt-8 ms-auto w-[280px] rounded-[12px] border border-[#DCE4DF] bg-white p-4 shadow-[0_20px_44px_-20px_rgba(14,59,32,0.25)] sm:w-[320px]">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF1EE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#14532D]">
                            <span className="revix-live-dot h-1.5 w-1.5 rounded-full bg-[#2E7D52]" />
                            {isRtl ? "في ريفكس" : "In Revix"}
                          </span>
                          <p className="mt-2 text-[10.5px] font-semibold text-[#5A6A61]">
                            {isRtl ? "أرصدة الفروع" : "BRANCH BALANCES"}
                          </p>
                          <div className="mt-2 space-y-1.5 text-[12px]">
                            <div className="flex items-center justify-between">
                              <span className="text-[#3A463F]">
                                {isRtl ? "الرياض" : "Riyadh"}
                              </span>
                              <span className="font-mono font-semibold text-[#12351F]">
                                18,450 {isRtl ? "ريال" : "SAR"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[#3A463F]">
                                {isRtl ? "عمّان" : "Amman"}
                              </span>
                              <span className="font-mono font-semibold text-[#12351F]">
                                2,140 {isRtl ? "دينار" : "JOD"}
                              </span>
                            </div>
                          </div>
                          <p className="mt-2.5 flex items-center gap-1.5 border-t border-[#EDF1EE] pt-2 text-[11.5px] font-semibold text-[#14532D]">
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#14532D] text-white">
                              <RevixIcon name="check" size={10} />
                            </span>
                            <span>
                              {isRtl
                                ? "مباشر، كل فرع بعملته"
                                : "Live, each in its own currency"}
                            </span>
                          </p>
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* STEP 5: The Turn — Signature Block + Contract/Signature Dialog */
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <h2
                  className={`text-[28px] font-semibold leading-[1.15] text-[#0E3B20] sm:text-[38px] lg:text-[45px] ${
                    isRtl ? "" : "tracking-[-0.03em]"
                  }`}
                >
                  {isRtl
                    ? "العقد يُوقَّع على الشاشة."
                    : "The contract is signed on the screen."}
                </h2>

                <p className="mt-3 text-[15px] leading-[1.65] text-[#5A6A61] sm:text-[17px]">
                  {isRtl
                    ? "الموظف يوقّع العقد على الشاشة، والنسخة المطبوعة تصدر موقّعة."
                    : "The employee signs the contract on screen, and the printed copy already carries the signature."}
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-[#DCE4DF] bg-[#EDF1EE]/60 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#14532D] text-white">
                        <RevixIcon name="check" size={12} />
                      </span>
                      <span className="text-[13.5px] font-semibold text-[#12351F]">
                        {isRtl ? "توقيع العقد" : "Contract signature"}
                      </span>
                    </div>
                    <span className="text-[12.5px] font-semibold text-[#14532D]">
                      {isRtl ? "موقّع" : "Signed"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#DCE4DF] bg-[#EDF1EE]/60 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#14532D] text-white">
                        <RevixIcon name="check" size={12} />
                      </span>
                      <span className="text-[13.5px] font-semibold text-[#12351F]">
                        {isRtl ? "تمديد العقد" : "Extending a contract"}
                      </span>
                    </div>
                    <span className="text-[12.5px] font-semibold text-[#14532D]">
                      {isRtl
                        ? "ضغطة واحدة، لا ورقة جديدة"
                        : "A tap, not a new sheet"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="revix-step-enter relative pb-2">
                  <div className="revix-float-main rounded-[14px] border border-[#DCE4DF] bg-white p-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF1EE] pb-3 text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#12351F]">
                          RC-0013
                        </span>
                        <span className="rounded-full bg-[#EDF1EE] px-2 py-0.5 text-[10px] font-semibold text-[#14532D]">
                          {isRtl ? "مفتوح" : "Open"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="rounded border border-[#E1E8E3] px-2 py-0.5 text-[#3A463F]">
                          {isRtl ? "طباعة / توقيع" : "Print / Sign"}
                        </span>
                        <span className="rounded bg-[#14532D] px-2 py-0.5 font-semibold text-white">
                          {isRtl ? "استلام وإغلاق" : "Return & Close"}
                        </span>
                      </div>
                    </div>

                    {/* Contract Tabs */}
                    <div className="mt-2.5 flex flex-wrap gap-3 border-b border-[#EDF1EE] pb-2 text-[10px] text-[#5A6A61]">
                      <span className="border-b-2 border-b-[#14532D] pb-1 font-semibold text-[#14532D]">
                        {isRtl ? "بيانات العقد" : "Contract Details"}
                      </span>
                      <span>{isRtl ? "بيانات العميل" : "Customer Details"}</span>
                      <span>{isRtl ? "بيانات السيارة" : "Vehicle Details"}</span>
                      <span>{isRtl ? "التمديد" : "Extension"}</span>
                      <span>{isRtl ? "المدفوعات" : "Payments"}</span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-[10.5px]">
                      <div className="rounded-lg bg-[#EDF1EE]/50 p-2.5">
                        <p className="text-[#5A6A61]">
                          {isRtl ? "رقم العقد" : "Contract #"}
                        </p>
                        <p className="mt-0.5 font-mono font-semibold text-[#12351F]">
                          RC-0013
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#EDF1EE]/50 p-2.5">
                        <p className="text-[#5A6A61]">
                          {isRtl ? "الحالة" : "Status"}
                        </p>
                        <p className="mt-0.5 font-semibold text-[#14532D]">
                          {isRtl ? "مفتوح" : "Open"}
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#EDF1EE]/50 p-2.5">
                        <p className="text-[#5A6A61]">
                          {isRtl ? "الفرع" : "Branch"}
                        </p>
                        <p className="mt-0.5 font-semibold text-[#12351F]">
                          {isRtl ? "الرياض الرئيسي" : "Riyadh HQ"}
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#EDF1EE]/50 p-2.5">
                        <p className="text-[#5A6A61]">
                          {isRtl ? "تاريخ البداية" : "Start Date"}
                        </p>
                        <p className="mt-0.5 font-mono font-semibold text-[#12351F]">
                          2026-12-08
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#EDF1EE]/50 p-2.5">
                        <p className="text-[#5A6A61]">
                          {isRtl ? "تاريخ النهاية" : "End Date"}
                        </p>
                        <p className="mt-0.5 font-mono font-semibold text-[#12351F]">
                          2026-12-11
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#EDF1EE]/50 p-2.5">
                        <p className="text-[#5A6A61]">
                          {isRtl ? "حد الكيلومترات" : "Daily KM Limit"}
                        </p>
                        <p className="mt-0.5 font-mono font-semibold text-[#12351F]">
                          300 km
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Electronic Signature Dialog */}
                  <div className="revix-float-front relative z-10 -mt-14 ms-auto max-w-[390px] rounded-[14px] border border-[#DCE4DF] bg-white p-5 shadow-[0_24px_54px_-22px_rgba(14,59,32,0.28)]">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[14px] font-bold text-[#12351F]">
                        {isRtl ? "التوقيع الإلكتروني" : "Electronic Signature"}
                      </h3>
                      <span className="text-[#5A6A61]" aria-hidden="true">
                        ×
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11.5px] text-[#5A6A61]">
                      {isRtl
                        ? "وقّع داخل المربع أدناه ليتم حفظ التوقيع وإظهاره في المستند:"
                        : "Draw your signature below. It will be stored and printed on the document:"}
                    </p>
                    <div className="mt-3 flex h-24 items-center justify-center rounded-xl border border-dashed border-[#CBD7CF] bg-white">
                      <svg
                        width="170"
                        height="44"
                        viewBox="0 0 170 44"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 31C22 10 34 8 42 26C48 39 58 14 70 25C79 34 90 16 105 26M126 26H156"
                          stroke="#12351F"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          className="revix-signature-draw"
                        />
                      </svg>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-lg border border-[#E1E8E3] px-3 py-1.5 font-medium text-[#3A463F]">
                        {isRtl ? "مسح" : "Clear"}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg border border-[#E1E8E3] px-3 py-1.5 font-medium text-[#3A463F]">
                          {isRtl ? "إلغاء" : "Cancel"}
                        </span>
                        <span className="rounded-lg bg-[#14532D] px-3.5 py-1.5 font-semibold text-white">
                          {isRtl ? "حفظ التوقيع" : "Save Signature"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Progress Rail under the two columns */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-[#EDF1EE] pt-2.5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11.5px] font-semibold text-[#5A6A61]">
                {stepLabel}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollToStep(Math.max(1, step - 1))}
                  disabled={step === 1}
                  aria-label={isRtl ? "الخطوة السابقة" : "Previous step"}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#DCE4DF] text-[#12351F] transition-colors hover:bg-[#EDF1EE] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RevixIcon
                    name={isRtl ? "arrow-right" : "arrow-left"}
                    size={12}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToStep(Math.min(5, step + 1))}
                  disabled={step === 5}
                  aria-label={isRtl ? "الخطوة التالية" : "Next step"}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#DCE4DF] text-[#12351F] transition-colors hover:bg-[#EDF1EE] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RevixIcon
                    name={isRtl ? "arrow-left" : "arrow-right"}
                    size={12}
                  />
                </button>
              </div>
            </div>

            <div className="grid max-w-[460px] flex-1 grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToStep(idx)}
                  aria-label={`${isRtl ? "خطوة" : "Step"} ${idx}`}
                  className={`h-1 cursor-pointer rounded-full transition-colors ${
                    idx <= step
                      ? "bg-[#14532D]"
                      : "bg-[#E1E8E3] hover:bg-[#CBD7CF]"
                  }`}
                />
              ))}
            </div>
          </div>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
