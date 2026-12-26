import type { HTMLAttributes } from "react";

export interface AwardCardProps extends HTMLAttributes<HTMLElement> {
  title: string;
  subtitle: string;
}

/**
 * Figma 02 — Shared Components: `AwardCard`
 * - Radius: 12px
 * - Padding: 24px
 * - Gap: 12px
 * - Surface: #F9FAFB, Border: 1px solid #E5E7EB
 */
export function AwardCard({
  title,
  subtitle,
  className = "",
  ...props
}: AwardCardProps) {
  return (
    <article
      className={`flex min-h-[144px] flex-col justify-center gap-3 rounded-[12px] border border-revix-border bg-revix-surface p-6 ${className}`.trim()}
      {...props}
    >
      <p className="text-[16px] font-medium leading-[1.55] text-revix-dark">
        {title}
      </p>
      <p className="revix-caption text-revix-secondary">{subtitle}</p>
    </article>
  );
}
