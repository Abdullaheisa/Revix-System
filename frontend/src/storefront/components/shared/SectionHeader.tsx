import type { HTMLAttributes } from "react";

export interface SectionHeaderProps extends HTMLAttributes<HTMLDivElement> {
  heading: string;
  description?: string;
  headingAs?: "h1" | "h2" | "h3";
}

export function SectionHeader({
  heading,
  description,
  headingAs: HeadingTag = "h2",
  className = "",
  ...props
}: SectionHeaderProps) {
  return (
    <div className={`flex flex-col gap-4 ${className}`.trim()} {...props}>
      <HeadingTag className="revix-heading-h2 text-revix-dark">
        {heading}
      </HeadingTag>
      {description ? (
        <p className="revix-body-lg text-revix-secondary">{description}</p>
      ) : null}
    </div>
  );
}
