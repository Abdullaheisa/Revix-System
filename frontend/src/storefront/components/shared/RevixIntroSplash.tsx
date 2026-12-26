"use client";

import { useCallback, useEffect, useState } from "react";
import { useStorefrontBrand } from "@storefront/lib/brand/StorefrontBrandContext";
import { resolveAssetUrl } from "@/store/api/baseApi";

declare global {
  interface Window {
    __revix_intro_has_played?: boolean;
  }
}

const SPLASH_KEYFRAMES = `
@keyframes revixLogoEnter {
  0% { opacity: 0; transform: translate3d(0, 6px, 0) scale(0.96); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
@keyframes revixLogoLoadReveal {
  0% {
    -webkit-mask-position: 100% 0;
    mask-position: 100% 0;
    opacity: 0.96;
  }
  100% {
    -webkit-mask-position: 0% 0;
    mask-position: 0% 0;
    opacity: 1;
  }
}
@keyframes revixTraceStrokeDraw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes revixTextFill {
  from { fill-opacity: 0; stroke-width: 1.5; }
  to { fill-opacity: 1; stroke-width: 0; }
}
`;

/**
 * RevixIntroSplash
 * Clean, minimal intro splash on a pure white background.
 * Inside a company storefront (/site/:siteSlug), displays ONLY the company's own
 * logo in its original colors with a soft fade & gentle pulse (no brand-color outline).
 */
export function RevixIntroSplash() {
  const siteConfig = useStorefrontBrand();
  const brandName = siteConfig?.brand?.name?.trim() || "";
  const brandColor = siteConfig?.brand?.brandColor || "#14532D";
  const resolvedLogoUrl = siteConfig?.brand?.logoUrl
    ? resolveAssetUrl(siteConfig.brand.logoUrl)
    : "";
  const isBrandedSite = Boolean(siteConfig);

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDestroyed, setIsDestroyed] = useState(() => {
    if (typeof window !== "undefined" && window.__revix_intro_has_played) {
      return true;
    }
    return false;
  });

  const handleSkip = useCallback(() => {
    if (typeof window !== "undefined") {
      window.__revix_intro_has_played = true;
    }
    setIsFadingOut(true);
    window.dispatchEvent(new CustomEvent("revix-intro-complete"));
    window.setTimeout(() => {
      setIsDestroyed(true);
      document.body.style.overflow = "";
    }, 250);
  }, []);

  useEffect(() => {
    if (isDestroyed) {
      window.dispatchEvent(new CustomEvent("revix-intro-complete"));
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const fadeMs = isBrandedSite ? 1650 : 2100;
    const removeMs = fadeMs + 450;

    const fadeTimer = window.setTimeout(() => {
      if (typeof window !== "undefined") {
        window.__revix_intro_has_played = true;
      }
      setIsFadingOut(true);
      window.dispatchEvent(new CustomEvent("revix-intro-complete"));
    }, fadeMs);

    const removeTimer = window.setTimeout(() => {
      setIsDestroyed(true);
      document.body.style.overflow = originalOverflow;
    }, removeMs);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isBrandedSite, isDestroyed, handleSkip]);

  if (isDestroyed) return null;

  return (
    <div
      id="revix-splash-overlay"
      onClick={handleSkip}
      role="dialog"
      aria-modal="true"
      aria-label={`${brandName || "Revix"} Loading`}
      className={`fixed inset-0 z-[999999] flex items-center justify-center bg-white cursor-pointer transition-opacity duration-500 ease-out select-none ${
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ backgroundColor: "#ffffff" }}
    >
      <style>{SPLASH_KEYFRAMES}</style>

      {isBrandedSite ? (
        <div className="relative flex items-center justify-center px-6">
          {resolvedLogoUrl ? (
            <div className="relative inline-flex items-center justify-center">
              {/* Very faint placeholder silhouette so you feel it loading */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedLogoUrl}
                alt=""
                aria-hidden="true"
                className="max-h-24 sm:max-h-28 max-w-[260px] sm:max-w-[340px] object-contain select-none"
                style={{ opacity: 0.14, filter: "grayscale(100%)" }}
              />
              {/* The logo itself smoothly loads in its original colors */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedLogoUrl}
                alt={brandName || "Company Logo"}
                className="absolute inset-0 m-auto max-h-24 sm:max-h-28 max-w-[260px] sm:max-w-[340px] object-contain select-none"
                style={{
                  opacity: 0.96,
                  WebkitMaskImage:
                    "linear-gradient(90deg, #000 0%, #000 42%, transparent 58%, transparent 100%)",
                  maskImage:
                    "linear-gradient(90deg, #000 0%, #000 42%, transparent 58%, transparent 100%)",
                  WebkitMaskSize: "260% 100%",
                  maskSize: "260% 100%",
                  WebkitMaskPosition: "100% 0",
                  maskPosition: "100% 0",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  willChange: "mask-position, opacity",
                  transform: "translate3d(0, 0, 0)",
                  animation: "revixLogoLoadReveal 1.35s cubic-bezier(0.37, 0, 0.2, 1) 0.12s forwards",
                }}
              />
            </div>
          ) : (
            <div
              className="text-3xl sm:text-5xl font-black tracking-tight text-center"
              style={{
                color: brandColor,
                opacity: 0,
                animation: "revixLogoEnter 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards",
              }}
            >
              {brandName || "Welcome"}
            </div>
          )}
        </div>
      ) : (
        <div className="relative flex items-center justify-center px-6">
          <svg
            viewBox="0 0 250 55"
            className="w-64 sm:w-80 md:w-[440px] h-auto overflow-visible"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <filter id="revix-soft-shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0A4A2F" floodOpacity="0.08" />
              </filter>
            </defs>
            <g id="revix-vector-letters" filter="url(#revix-soft-shadow)">
              <path d="M 2 18 H 17 V 50 H 2 Z" pathLength={1} stroke="#0A4A2F" strokeWidth={1.5} fill="#0A4A2F" style={{ fillOpacity: 0, strokeDasharray: 1, strokeDashoffset: 1, animation: "revixTraceStrokeDraw 0.5s ease 0.1s forwards, revixTextFill 0.6s ease 1.45s forwards" }} />
              <path d="M 3 5 C 7 5, 25 5, 43 5 C 51 5, 56 10, 56 19 C 56 26, 51 31.5, 41 34 L 57 50 H 40 L 26 34.5 H 19 V 27.5 H 37 C 41 27.5, 43 24, 43 19 C 43 14, 40 13.5, 36 13.5 H 14 C 9 13.5, 5 9, 3 5 Z" pathLength={1} stroke="#0A4A2F" strokeWidth={1.5} fill="#0A4A2F" style={{ fillOpacity: 0, strokeDasharray: 1, strokeDashoffset: 1, animation: "revixTraceStrokeDraw 0.75s ease 0.2s forwards, revixTextFill 0.6s ease 1.45s forwards" }} />
              <path d="M 61 4 H 102 V 13.5 H 75 V 22 H 99 V 30.5 H 75 V 41.5 H 105 V 51 H 61 Z" pathLength={1} stroke="#0A4A2F" strokeWidth={1.5} fill="#0A4A2F" style={{ fillOpacity: 0, strokeDasharray: 1, strokeDashoffset: 1, animation: "revixTraceStrokeDraw 0.65s ease 0.45s forwards, revixTextFill 0.6s ease 1.45s forwards" }} />
              <path d="M 104 4 L 127 51 H 143 L 167 4 H 152 L 135 37 L 119 4 Z" pathLength={1} stroke="#0A4A2F" strokeWidth={1.5} fill="#0A4A2F" style={{ fillOpacity: 0, strokeDasharray: 1, strokeDashoffset: 1, animation: "revixTraceStrokeDraw 0.65s ease 0.7s forwards, revixTextFill 0.6s ease 1.45s forwards" }} />
              <path d="M 170 4 H 183 V 51 H 170 Z" pathLength={1} stroke="#0A4A2F" strokeWidth={1.5} fill="#0A4A2F" style={{ fillOpacity: 0, strokeDasharray: 1, strokeDashoffset: 1, animation: "revixTraceStrokeDraw 0.45s ease 0.9s forwards, revixTextFill 0.6s ease 1.45s forwards" }} />
              <path d="M 188 4 L 205 27.5 L 187 51 H 205 L 217 35.5 L 229 51 H 247 L 229 27.5 L 246 4 H 228 L 217 19.5 L 205 4 Z" pathLength={1} stroke="#0A4A2F" strokeWidth={1.5} fill="#0A4A2F" style={{ fillOpacity: 0, strokeDasharray: 1, strokeDashoffset: 1, animation: "revixTraceStrokeDraw 0.7s ease 1.05s forwards, revixTextFill 0.6s ease 1.45s forwards" }} />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
}
