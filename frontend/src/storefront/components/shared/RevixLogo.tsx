"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Link } from "@storefront/i18n/navigation";
import { useStorefrontBrand } from "@storefront/lib/brand/StorefrontBrandContext";
import { withSitePrefix } from "@storefront/lib/sitePath";
import { resolveAssetUrl } from "@/store/api/baseApi";

export interface RevixLogoProps {
  variant?: "primary" | "white";
  asLink?: boolean;
  className?: string;
  width?: number;
  height?: number;
}

export function RevixLogo({
  variant = "primary",
  asLink = true,
  className = "",
  width = 146,
  height = 48,
}: RevixLogoProps) {
  const isWhite = variant === "white";
  const pathname = usePathname();
  const siteConfig = useStorefrontBrand();
  const hasWidthClass = /\bw-\[|\bw-(full|auto|\d+)/.test(className);

  const brandName = siteConfig?.brand?.name?.trim() || "Revix";
  const resolvedLogoUrl = siteConfig?.brand?.logoUrl
    ? resolveAssetUrl(siteConfig.brand.logoUrl)
    : "";

  const logoGraphic = (
    <div
      dir="ltr"
      className={`relative inline-flex items-center select-none ${
        isWhite ? "brightness-0 invert" : ""
      } ${className}`.trim()}
      style={{
        width: hasWidthClass ? undefined : width,
        height: hasWidthClass ? undefined : height,
        aspectRatio: `${width} / ${height}`,
      }}
    >
      <Image
        src={resolvedLogoUrl || "/images/revix/01_Logo_Revix_442f380b.png"}
        alt={`${brandName} Logo`}
        width={width}
        height={height}
        unoptimized={Boolean(resolvedLogoUrl)}
        priority
        className="h-full w-full object-contain"
      />
    </div>
  );

  if (!asLink) {
    return logoGraphic;
  }

  return (
    <Link
      href={withSitePrefix("/", pathname)}
      aria-label={`${brandName} Home`}
      className="inline-flex items-center rounded-[8px] focus-visible:outline-3 focus-visible:outline-revix-primary focus-visible:outline-offset-4"
    >
      {logoGraphic}
    </Link>
  );
}
