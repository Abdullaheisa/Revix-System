import type { HTMLAttributes } from "react";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

export type ComparisonCardVariant = "is" | "isNot";

export interface ComparisonCardProps extends HTMLAttributes<HTMLElement> {
  variant: ComparisonCardVariant;
  title: string;
  description: string;
  highlight: string;
}

/**
 * Figma 02 — Shared Components: `ComparisonCard`
 * - Dynamic hover physics: smooth card elevation and icon expansion
 */
export function ComparisonCard({
  variant,
  title,
  description,
  highlight,
  className = "",
  ...props
}: ComparisonCardProps) {
  const isPositive = variant === "is";

  return (
    <article
      className={`group flex h-full flex-col gap-3 rounded-[16px] p-4.5 sm:p-5.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5 ${
        isPositive
          ? "bg-revix-tint border border-emerald-500/20 hover:border-emerald-500/40"
          : "border border-revix-border bg-revix-white hover:border-slate-300"
      } ${className}`.trim()}
      {...props}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/90 shadow-2xs text-revix-primary transition-transform duration-300 group-hover:scale-105">
        <RevixIcon
          name={isPositive ? "check-circle-2" : "minus-circle"}
          size={20}
        />
      </div>
      <h3 className="text-[18px] sm:text-[20px] font-bold text-revix-dark tracking-tight leading-snug">
        {title}
      </h3>
      <p className="text-[13.5px] sm:text-[14px] text-revix-dark/80 leading-relaxed">
        {description}
      </p>
      <p className="mt-1 text-[14px] sm:text-[14.5px] font-bold leading-normal text-revix-primary">
        {highlight}
      </p>
    </article>
  );
}
