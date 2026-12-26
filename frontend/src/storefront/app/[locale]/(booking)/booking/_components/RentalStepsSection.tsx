"use client";

import { useTranslations } from "next-intl";
import { useScrollReveal } from "./useScrollReveal";

export interface RentalStepItem {
  stepNumber: string;
  title: string;
  description: string;
}

export interface RentalStepsSectionProps {
  title?: string;
  steps?: RentalStepItem[];
  className?: string;
}

export function RentalStepsSection({
  title,
  steps,
  className = "",
}: RentalStepsSectionProps) {
  const t = useTranslations("Booking.rentalSteps");

  const headingText = title || t("heading");

  const defaultSteps: RentalStepItem[] = [
    {
      stepNumber: "1",
      title: t("step1.title"),
      description: t("step1.description"),
    },
    {
      stepNumber: "2",
      title: t("step2.title"),
      description: t("step2.description"),
    },
    {
      stepNumber: "3",
      title: t("step3.title"),
      description: t("step3.description"),
    },
    {
      stepNumber: "4",
      title: t("step4.title"),
      description: t("step4.description"),
    },
  ];

  const stepsList = steps || defaultSteps;

  const { sectionRef, isVisible } = useScrollReveal({
    threshold: 0.16,
    rootMargin: "0px 0px -50px 0px",
  });

  return (
    <section
      id="rental-steps-section"
      ref={sectionRef}
      aria-labelledby="rental-steps-title"
      className={`bg-white border-t border-slate-200/80 py-10 md:py-12 xl:py-14 ${className}`.trim()}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* Section Heading matching Figma with smooth scroll reveal */}
        <h2
          id="rental-steps-title"
          className={`text-center font-extrabold uppercase tracking-tight text-slate-900 text-[22px] sm:text-[28px] md:text-[32px] xl:text-[36px] transition-all duration-700 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          {headingText}
        </h2>

        {/* Steps Grid: Desktop 4-col, Tablet 2-col, Mobile 2-col with staggered scroll reveal */}
        <div className="mt-12 sm:mt-16 grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
          {stepsList.map((item, index) => (
            <div
              key={item.stepNumber}
              className={`flex flex-col gap-3 min-w-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isVisible
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-10 scale-95"
              }`}
              style={{ transitionDelay: isVisible ? `${index * 110 + 120}ms` : "0ms" }}
            >
              {/* Step indicator: Number + Horizontal sequence line */}
              <div className="flex items-center gap-3 w-full">
                <span className="text-[32px] sm:text-[37px] font-black leading-none text-[#14532D]">
                  {item.stepNumber}
                </span>
                <div className="h-[1px] flex-1 bg-slate-200" />
              </div>

              {/* Title */}
              <h3 className="text-[15px] sm:text-[18px] font-bold uppercase tracking-wide text-slate-900">
                {item.title}
              </h3>

              {/* Description */}
              <p className="text-[13px] sm:text-[15px] leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default RentalStepsSection;
