import type { HTMLAttributes, ReactNode } from "react";

export type SectionSurface = "white" | "surface" | "tint";

export interface ResponsiveContainerProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  size?: "default" | "wide" | "full";
}

/**
 * Responsive Container:
 * - default: 1440px max width with Figma standard gutters
 * - wide: 1536px max width with modern compact gutters to maximize screen space
 * - full: 100% width with minimal padding
 */
export function ResponsiveContainer({
  children,
  size = "default",
  className = "",
  ...props
}: ResponsiveContainerProps) {
  const containerClasses =
    size === "wide"
      ? "mx-auto w-full max-w-[1536px] px-4 sm:px-6 md:px-8 xl:px-10"
      : size === "full"
      ? "w-full px-4 sm:px-6"
      : "mx-auto w-full max-w-[1440px] px-5 md:px-8 xl:px-20";

  return (
    <div
      className={`${containerClasses} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export interface SectionWrapperProps extends HTMLAttributes<HTMLElement> {
  surface?: SectionSurface;
  spacing?: "default" | "hero";
  children: ReactNode;
}

const surfaceClasses: Record<SectionSurface, string> = {
  white: "bg-revix-white",
  surface: "bg-revix-surface",
  tint: "bg-revix-tint",
};

export function SectionWrapper({
  surface = "white",
  spacing = "default",
  className = "",
  children,
  ...props
}: SectionWrapperProps) {
  const paddingClass =
    spacing === "hero"
      ? "pt-10 pb-12 md:pt-10 md:pb-16 xl:py-16"
      : "py-16 md:py-24";

  return (
    <section
      className={`w-full ${surfaceClasses[surface]} ${paddingClass} ${className}`.trim()}
      {...props}
    >
      <ResponsiveContainer>{children}</ResponsiveContainer>
    </section>
  );
}
