import type { HTMLAttributes } from "react";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

export interface EligibilityItemProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
}

/**
 * Figma 03/04 — `Eligibility item` inside `Who we're looking for`
 * - Horizontal layout, gap: 16px
 * - 20×20 `#14532D` square indicator (`indeterminate_check_box`)
 * - Title: 20px (desktop/tablet) / 18px (mobile), weight 600, `#111827`
 * - Description: 16px, weight 400, `#4B5563`
 */
export function EligibilityItem({
  title,
  description,
  className = "",
  ...props
}: EligibilityItemProps) {
  return (
    <div
      className={`flex items-start gap-3 ${className}`.trim()}
      {...props}
    >
      <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center text-revix-primary">
        <RevixIcon name="eligibility-square" size={18} />
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="text-[16px] sm:text-[17px] font-bold text-revix-dark leading-snug">
          {title}
        </h3>
        <p className="text-[13px] sm:text-[13.5px] text-revix-secondary leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}
