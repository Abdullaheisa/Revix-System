import type { HTMLAttributes } from "react";

export interface TestimonialCardProps extends HTMLAttributes<HTMLElement> {
  quote: string;
  attribution: string;
}

/**
 * Figma 02 — Shared Components: `TestimonialCard`
 * - Radius: 16px
 * - Padding: 32px (24px on mobile)
 * - Gap: 24px
 * - Border: 1px solid #E5E7EB, Background: #FFFFFF
 */
export function TestimonialCard({
  quote,
  attribution,
  className = "",
  ...props
}: TestimonialCardProps) {
  return (
    <article
      className={`flex flex-col gap-6 rounded-[16px] border border-revix-border bg-revix-white p-6 md:p-8 ${className}`.trim()}
      {...props}
    >
      <p className="text-[24px] font-medium leading-[1.55] text-revix-dark md:text-[28px]">
        {quote}
      </p>
      <p className="revix-body-md text-revix-secondary">{attribution}</p>
    </article>
  );
}
