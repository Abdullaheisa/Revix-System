import type { HTMLAttributes } from "react";

export interface ProcessStepProps extends HTMLAttributes<HTMLDivElement> {
  stepNumber: string;
  title: string;
  description: string;
}

/**
 * Figma 02 — Shared Components: `ProcessStep`
 * - Dynamic hover physics: number badge scales and pulses, connector bar lights up
 */
export function ProcessStep({
  stepNumber,
  title,
  description,
  className = "",
  ...props
}: ProcessStepProps) {
  return (
    <div
      className={`group flex flex-col gap-2.5 rounded-2xl p-3 -m-3 transition-all duration-300 hover:bg-revix-white hover:shadow-md hover:shadow-emerald-950/5 hover:-translate-y-1 ${className}`.trim()}
      {...props}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[15px] font-bold text-revix-primary transition-all duration-300 group-hover:scale-105 group-hover:bg-revix-primary group-hover:text-white group-hover:shadow-sm">
          {stepNumber}
        </span>
        <span
          aria-hidden="true"
          className="h-0.5 flex-1 bg-gradient-to-r from-revix-border via-emerald-200 to-revix-border group-hover:from-emerald-500 group-hover:to-emerald-200 transition-all duration-300"
        />
      </div>
      <h3 className="text-[17px] sm:text-[18px] font-bold text-revix-dark tracking-tight leading-snug group-hover:text-revix-primary transition-colors duration-200">
        {title}
      </h3>
      <p className="text-[13.5px] sm:text-[14px] text-revix-secondary leading-relaxed">
        {description}
      </p>
    </div>
  );
}
