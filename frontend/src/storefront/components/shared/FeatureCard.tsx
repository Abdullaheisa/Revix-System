import type { HTMLAttributes } from "react";
import { RevixIcon, type RevixIconName } from "@storefront/components/ui/RevixIcons";

export interface FeatureCardProps extends HTMLAttributes<HTMLElement> {
  icon: RevixIconName;
  title: string;
  description: string;
  interactiveHover?: boolean;
}

/**
 * Figma 02 — Shared Components: `FeatureCard` & `BenefitCard`
 * - Radius: 16px
 * - Dynamic hover physics: smooth -6px lift, shadow depth, icon badge expansion
 */
export function FeatureCard({
  icon,
  title,
  description,
  interactiveHover = true,
  className = "",
  ...props
}: FeatureCardProps) {
  return (
    <article
      className={`group flex h-full flex-col gap-2.5 rounded-[16px] border border-revix-border bg-revix-white p-4 sm:p-5 transition-all duration-300 ease-out ${
        interactiveHover
          ? "hover:border-emerald-500/50 hover:bg-emerald-50/20 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5 cursor-default"
          : ""
      } ${className}`.trim()}
      {...props}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-revix-primary transition-all duration-300 group-hover:scale-105 group-hover:bg-revix-primary group-hover:text-white group-hover:shadow-sm">
        <RevixIcon name={icon} size={20} />
      </div>
      <h3 className="text-[17px] sm:text-[18px] font-bold text-revix-dark tracking-tight leading-snug group-hover:text-revix-primary transition-colors duration-200">
        {title}
      </h3>
      <p className="text-[13.5px] sm:text-[14px] text-revix-secondary leading-relaxed">
        {description}
      </p>
    </article>
  );
}

export const BenefitCard = FeatureCard;
