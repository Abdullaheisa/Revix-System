"use client";

import { memo, useState } from "react";

export interface CountryFlagProps {
  countryCode: string;
  className?: string;
  width?: number;
  height?: number;
  alt?: string;
}

/**
 * CountryFlag: Renders crisp, cross-platform country and regional flags.
 * Solves the Windows emoji issue where flag emojis render as 2 regional indicator letters (e.g. "KW", "EG").
 * Uses reliable FlagCDN with built-in fallback and styling matching Dryyve design system.
 */
export const CountryFlag = memo(function CountryFlag({
  countryCode,
  className = "w-[24px] h-[17px]",
  width = 24,
  height = 17,
  alt,
}: CountryFlagProps) {
  const [hasError, setHasError] = useState(false);
  const normalizedCode = (countryCode || "US").trim().toLowerCase();

  // Mapping for special entities like European Union
  const resolvedCode = normalizedCode === "eu" ? "eu" : normalizedCode;

  if (hasError) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-[3px] bg-slate-100 border border-slate-300 text-[10px] font-extrabold uppercase text-slate-600 select-none ${className}`}
        style={{ width, height }}
        title={alt || countryCode.toUpperCase()}
      >
        {countryCode.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/w40/${resolvedCode}.png`}
      srcSet={`https://flagcdn.com/w40/${resolvedCode}.png 1x, https://flagcdn.com/w80/${resolvedCode}.png 2x`}
      width={width}
      height={height}
      alt={alt || `${countryCode} flag`}
      loading="lazy"
      onError={() => setHasError(true)}
      className={`inline-block shrink-0 rounded-[3px] object-cover shadow-2xs border border-slate-200/90 ${className}`}
      style={{
        aspectRatio: "4/3",
      }}
    />
  );
});

export default CountryFlag;
