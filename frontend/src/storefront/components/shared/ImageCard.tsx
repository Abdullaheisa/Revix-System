import type { HTMLAttributes } from "react";

export interface ImageCardProps extends HTMLAttributes<HTMLElement> {
  desktopSrc: string;
  tabletSrc?: string;
  mobileSrc?: string;
  alt: string;
  caption?: string;
  priority?: boolean;
  heightClasses?: string;
}

/**
 * Figma 02 — Shared Components: `ImageCard`
 * - Radius: 20px (`rounded-[20px]`)
 * - Smooth luxury image zoom on hover
 */
export function ImageCard({
  desktopSrc,
  tabletSrc,
  mobileSrc,
  alt,
  caption,
  priority = false,
  heightClasses = "h-[330px] md:h-[360px] xl:h-[490px]",
  className = "",
  ...props
}: ImageCardProps) {
  return (
    <figure className={`group flex flex-col gap-4 ${className}`.trim()} {...props}>
      <div
        className={`relative w-full overflow-hidden rounded-[20px] bg-revix-surface shadow-md transition-shadow duration-500 group-hover:shadow-2xl ${heightClasses}`}
      >
        <picture className="block h-full w-full">
          {desktopSrc ? (
            <source media="(min-width: 1280px)" srcSet={desktopSrc} />
          ) : null}
          {tabletSrc ? (
            <source media="(min-width: 768px)" srcSet={tabletSrc} />
          ) : null}
          <img
            src={mobileSrc ?? tabletSrc ?? desktopSrc}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </picture>
      </div>
      {caption ? (
        <figcaption className="revix-body-sm text-revix-secondary">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
