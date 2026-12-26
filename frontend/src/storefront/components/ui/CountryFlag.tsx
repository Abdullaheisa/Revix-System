"use client";

import React from "react";

export interface CountryFlagProps extends React.SVGProps<SVGSVGElement> {
  code?: string;
  className?: string;
  title?: string;
}

const COUNTRY_ALIAS_MAP: Record<string, string> = {
  egypt: "EG",
  "saudi arabia": "SA",
  ksa: "SA",
  "united arab emirates": "AE",
  uae: "AE",
  kuwait: "KW",
  qatar: "QA",
  oman: "OM",
  omon: "OM",
  jordan: "JO",
  morocco: "MA",
  aruba: "AW",
  thailand: "TH",
  tailand: "TH",
  turkey: "TR",
  turkiye: "TR",
  "united kingdom": "GB",
  uk: "GB",
  britain: "GB",
  "great britain": "GB",
  england: "GB",
  "united states": "US",
  "united states of america": "US",
  usa: "US",
  bahrain: "BH",
  lebanon: "LB",
  tunisia: "TN",
  algeria: "DZ",
  iraq: "IQ",
  syria: "SY",
  yemen: "YE",
  sudan: "SD",
  libya: "LY",
  palestine: "PS",
  france: "FR",
  germany: "DE",
  italy: "IT",
  spain: "ES",
  greece: "GR",
  cyprus: "CY",
  malaysia: "MY",
  indonesia: "ID",
  india: "IN",
  china: "CN",
  japan: "JP",
  "south korea": "KR",
  // Arabic variations
  مصر: "EG",
  السعودية: "SA",
  "المملكة العربية السعودية": "SA",
  الإمارات: "AE",
  "الإمارات العربية المتحدة": "AE",
  امارات: "AE",
  الكويت: "KW",
  كويت: "KW",
  قطر: "QA",
  عمان: "OM",
  عُمان: "OM",
  الأردن: "JO",
  اردن: "JO",
  المغرب: "MA",
  مغرب: "MA",
  أروبا: "AW",
  اروبا: "AW",
  تايلاند: "TH",
  تركيا: "TR",
  البحرين: "BH",
  لبنان: "LB",
  تونس: "TN",
  الجزائر: "DZ",
  العراق: "IQ",
  بريطانيا: "GB",
  "المملكة المتحدة": "GB",
  أمريكا: "US",
  "الولايات المتحدة": "US",
  فرنسا: "FR",
  ألمانيا: "DE",
  إيطاليا: "IT",
  إسبانيا: "ES",
};

let cachedIsoNameMap: Map<string, string> | null = null;

function getIsoNameMap(): Map<string, string> {
  if (cachedIsoNameMap) return cachedIsoNameMap;
  const map = new Map<string, string>();
  try {
    const enNames = new Intl.DisplayNames(["en"], { type: "region" });
    const arNames = new Intl.DisplayNames(["ar"], { type: "region" });
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let i = 0; i < 26; i++) {
      for (let j = 0; j < 26; j++) {
        const code = letters[i]! + letters[j]!;
        const en = enNames.of(code);
        if (en && en !== code && !en.includes("Unknown")) {
          map.set(en.toLowerCase(), code);
        }
        const ar = arNames.of(code);
        if (ar && ar !== code) {
          map.set(ar.toLowerCase(), code);
        }
      }
    }
  } catch {
    // Fallback to static alias map if Intl.DisplayNames is unavailable
  }
  cachedIsoNameMap = map;
  return map;
}

/**
 * Normalizes any country name or code (English or Arabic) into a 2-letter ISO code.
 */
export function normalizeCountryCode(codeOrName?: string): string {
  if (!codeOrName) return "";
  const trimmed = codeOrName.trim();
  if (/^[a-zA-Z]{2}$/.test(trimmed)) return trimmed.toUpperCase();

  const lower = trimmed.toLowerCase();
  if (COUNTRY_ALIAS_MAP[lower]) return COUNTRY_ALIAS_MAP[lower]!;

  const isoMap = getIsoNameMap();
  return isoMap.get(lower) || "";
}

export function CountryFlag({
  code,
  className = "w-5 h-3.5",
  title,
  ...props
}: CountryFlagProps) {
  const normalized = normalizeCountryCode(code);

  const baseClasses = `inline-block shrink-0 rounded-2xs overflow-hidden border border-slate-200/90 shadow-2xs align-middle select-none ${className}`;

  switch (normalized) {
    case "EG":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Egypt Flag"}
          {...props}
        >
          {/* Red top stripe */}
          <rect width="640" height="160" fill="#C8102E" />
          {/* White middle stripe */}
          <rect y="160" width="640" height="160" fill="#FFFFFF" />
          {/* Black bottom stripe */}
          <rect y="320" width="640" height="160" fill="#000000" />
          {/* Eagle of Saladin in center */}
          <g transform="translate(320, 240) scale(0.92)">
            {/* Eagle wings & silhouette */}
            <path
              d="M-22,-42 C-20,-48 -14,-52 -6,-52 C2,-52 8,-48 10,-42 C14,-34 16,-20 18,10 C22,-15 32,-35 48,-38 C42,-18 36,5 26,32 C34,22 42,16 48,14 C42,26 32,38 20,44 C16,46 10,48 4,48 L-4,48 C-10,48 -16,46 -20,44 C-32,38 -42,26 -48,14 C-42,16 -34,22 -26,32 C-36,5 -42,-18 -48,-38 C-32,-35 -22,-15 -18,10 C-16,-20 -14,-34 -10,-42 Z"
              fill="#C09300"
            />
            {/* Head facing hoist */}
            <path
              d="M-4,-48 C-8,-54 -16,-52 -20,-46 C-24,-40 -20,-34 -14,-34 C-10,-34 -6,-38 -4,-48 Z"
              fill="#C09300"
            />
            <path d="M-20,-46 L-28,-44 L-22,-40 Z" fill="#997500" />
            {/* Shield */}
            <path
              d="M-12,-16 L12,-16 L12,18 C12,28 0,38 0,38 C0,38 -12,28 -12,18 Z"
              fill="#D4AF37"
              stroke="#8C6B00"
              strokeWidth="2"
            />
            <path d="M-10,-14 L-3,-14 L-3,24 C-6,21 -8,18 -10,14 Z" fill="#C8102E" />
            <path d="M-3,-14 L3,-14 L3,35 C1,36 -1,36 -3,35 Z" fill="#FFFFFF" />
            <path d="M3,-14 L10,-14 L10,14 C8,18 6,21 3,24 Z" fill="#000000" />
            {/* Base scroll */}
            <rect
              x="-26"
              y="44"
              width="52"
              height="10"
              rx="3"
              fill="#D4AF37"
              stroke="#8C6B00"
              strokeWidth="1.5"
            />
          </g>
        </svg>
      );

    case "SA":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Saudi Arabia Flag"}
          {...props}
        >
          {/* Green background */}
          <rect width="640" height="480" fill="#006C35" />
          {/* White calligraphy & sword */}
          <g fill="#FFFFFF" transform="translate(320, 210) scale(1.15)">
            <path d="M-135,-32 C-125,-46 -115,-20 -105,-32 C-95,-46 -85,-20 -75,-32 L-75,-10 L-135,-10 Z" />
            <path d="M-68,-42 L-60,-42 L-60,-10 L-68,-10 Z" />
            <path d="M-52,-36 C-42,-48 -32,-26 -22,-36 L-22,-10 L-52,-10 Z" />
            <path d="M-14,-45 L-6,-45 L-6,-10 L-14,-10 Z" />
            <path d="M-2,-38 C8,-48 18,-26 28,-38 L28,-10 L-2,-10 Z" />
            <path d="M36,-45 L44,-45 L44,-10 L36,-10 Z" />
            <path d="M54,-36 C64,-48 74,-28 84,-36 L84,-10 L54,-10 Z" />
            <path d="M92,-44 L100,-44 L100,-10 L92,-10 Z" />
            <path d="M108,-32 C120,-45 132,-28 140,-32 L140,-10 L108,-10 Z" />
            <rect x="-140" y="-8" width="280" height="8" rx="3" />
            {/* Sword */}
            <g transform="translate(0, 34)">
              <path d="M100,-3.5 L-110,-3.5 L-130,0 L-110,3.5 L100,3.5 Z" />
              <rect x="100" y="-12" width="7" height="24" rx="2" />
              <rect x="107" y="-3" width="20" height="6" rx="1.5" />
              <circle cx="130" cy="0" r="5" />
            </g>
          </g>
        </svg>
      );

    case "AE":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "UAE Flag"}
          {...props}
        >
          {/* 3 horizontal stripes */}
          <rect x="160" y="0" width="480" height="160" fill="#00732F" />
          <rect x="160" y="160" width="480" height="160" fill="#FFFFFF" />
          <rect x="160" y="320" width="480" height="160" fill="#000000" />
          {/* Vertical red stripe */}
          <rect x="0" y="0" width="160" height="480" fill="#E00000" />
        </svg>
      );

    case "KW":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Kuwait Flag"}
          {...props}
        >
          {/* 3 horizontal stripes */}
          <rect y="0" width="640" height="160" fill="#007A3D" />
          <rect y="160" width="640" height="160" fill="#FFFFFF" />
          <rect y="320" width="640" height="160" fill="#CE1126" />
          {/* Black trapezoid at hoist */}
          <path d="M 0,0 L 160,160 L 160,320 L 0,480 Z" fill="#000000" />
        </svg>
      );

    case "QA":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Qatar Flag"}
          {...props}
        >
          {/* Maroon field */}
          <rect width="640" height="480" fill="#8D1B3D" />
          {/* White hoist with 9 serrated points */}
          <path
            d="M 0,0 L 180,0 
               L 230,26.67 L 180,53.33 
               L 230,80 L 180,106.67 
               L 230,133.33 L 180,160 
               L 230,186.67 L 180,213.33 
               L 230,240 L 180,266.67 
               L 230,293.33 L 180,320 
               L 230,346.67 L 180,373.33 
               L 230,400 L 180,426.67 
               L 230,453.33 L 180,480 
               L 0,480 Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "OM":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Oman Flag"}
          {...props}
        >
          {/* Stripes */}
          <rect x="160" y="0" width="480" height="160" fill="#FFFFFF" />
          <rect x="160" y="160" width="480" height="160" fill="#DB161B" />
          <rect x="160" y="320" width="480" height="160" fill="#008000" />
          {/* Red hoist */}
          <rect x="0" y="0" width="160" height="480" fill="#DB161B" />
          {/* National emblem in canton */}
          <g transform="translate(80, 80) scale(0.65)" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="2">
            <line x1="-35" y1="-35" x2="35" y2="35" strokeWidth="4" />
            <line x1="35" y1="-35" x2="-35" y2="35" strokeWidth="4" />
            <path d="M-6,-45 C-12,-35 -4,-25 0,-20 C4,-25 12,-35 6,-45 Z" />
            <path d="M-7,-15 L7,-15 L5,20 C5,35 0,45 -12,45 C-8,40 -4,30 -4,20 Z" />
            <circle cx="0" cy="-22" r="4" fill="#DB161B" />
          </g>
        </svg>
      );

    case "JO":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Jordan Flag"}
          {...props}
        >
          {/* Stripes */}
          <rect y="0" width="640" height="160" fill="#000000" />
          <rect y="160" width="640" height="160" fill="#FFFFFF" />
          <rect y="320" width="640" height="160" fill="#007A3D" />
          {/* Red triangle */}
          <polygon points="0,0 260,240 0,480" fill="#CE1126" />
          {/* 7-pointed star */}
          <g transform="translate(85, 240) scale(24)">
            <polygon
              fill="#FFFFFF"
              points="0,-1 0.434,-0.623 0.975,-0.223 0.782,0.347 0.975,0.901 0.383,0.923 0,1.38 -0.383,0.923 -0.975,0.901 -0.782,0.347 -0.975,-0.223 -0.434,-0.623"
            />
          </g>
        </svg>
      );

    case "MA":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Morocco Flag"}
          {...props}
        >
          <rect width="640" height="480" fill="#C1272D" />
          <polygon
            points="320,120 357,235 478,235 380,306 417,421 320,350 223,421 260,306 162,235 283,235"
            fill="none"
            stroke="#006233"
            strokeWidth="16"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "AW":
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Aruba Flag"}
          {...props}
        >
          <rect width="640" height="480" fill="#4189DD" />
          <rect y="320" width="640" height="24" fill="#F9D616" />
          <rect y="368" width="640" height="24" fill="#F9D616" />
          <g transform="translate(120, 100)">
            <path
              d="M0,-54 L12,-12 L54,0 L12,12 L0,54 L-12,12 L-54,0 L-12,-12 Z"
              fill="#FFFFFF"
            />
            <path
              d="M0,-46 L9,-9 L46,0 L9,9 L0,46 L-9,9 L-46,0 L-9,-9 Z"
              fill="#D21034"
            />
          </g>
        </svg>
      );

    default:
      if (/^[A-Z]{2}$/.test(normalized)) {
        return (
          <svg
            viewBox="0 0 640 480"
            className={baseClasses}
            role="img"
            aria-label={title || `${normalized} Flag`}
            {...props}
          >
            <rect width="640" height="480" fill="#F1F5F9" />
            <image
              href={`https://flagcdn.com/w80/${normalized.toLowerCase()}.png`}
              width="640"
              height="480"
              preserveAspectRatio="xMidYMid slice"
            />
          </svg>
        );
      }
      return (
        <svg
          viewBox="0 0 640 480"
          className={baseClasses}
          role="img"
          aria-label={title || "Globe"}
          {...props}
        >
          <rect width="640" height="480" fill="#F1F5F9" />
          <g
            transform="translate(320, 240) scale(7)"
            fill="none"
            stroke="#64748B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="0" cy="0" r="16" />
            <line x1="-16" y1="0" x2="16" y2="0" />
            <path d="M0 -16a24 24 0 0 0 0 32" />
            <path d="M0 -16a24 24 0 0 1 0 32" />
          </g>
        </svg>
      );
  }
}

export default CountryFlag;
