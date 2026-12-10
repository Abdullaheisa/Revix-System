"use client";

import { useCallback, useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    __revix_intro_has_played?: boolean;
  }
}

/**
 * RevixSystemIntroSplash
 * Instant white-backdrop intro splash that draws the REVIX wordmark and SYSTEM
 * subtitle, then fades out smoothly without blocking subsequent client navigation.
 */
export function RevixSystemIntroSplash() {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDestroyed, setIsDestroyed] = useState(() => {
    if (typeof window !== "undefined" && window.__revix_intro_has_played) {
      return true;
    }
    return false;
  });

  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSkip = useCallback(() => {
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current);

    if (typeof window !== "undefined") {
      window.__revix_intro_has_played = true;
      window.dispatchEvent(new CustomEvent("revix-intro-complete"));
    }

    setIsFadingOut(true);
    skipTimerRef.current = setTimeout(() => {
      setIsDestroyed(true);
      document.body.style.overflow = "";
    }, 250);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.__revix_intro_has_played) {
      window.dispatchEvent(new CustomEvent("revix-intro-complete"));
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    fadeTimerRef.current = setTimeout(() => {
      if (typeof window !== "undefined") {
        window.__revix_intro_has_played = true;
        window.dispatchEvent(new CustomEvent("revix-intro-complete"));
      }
      setIsFadingOut(true);
    }, 2350);

    removeTimerRef.current = setTimeout(() => {
      setIsDestroyed(true);
      document.body.style.overflow = originalOverflow;
    }, 2850);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
      if (skipTimerRef.current) clearTimeout(skipTimerRef.current);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [handleSkip]);

  if (isDestroyed) return null;

  return (
    <div
      id="revix-splash-overlay"
      onClick={handleSkip}
      role="dialog"
      aria-modal="true"
      aria-label="Revix System Welcome Animation"
      className={`fixed inset-0 z-[999999] flex cursor-pointer select-none items-center justify-center bg-white transition-opacity duration-500 ease-out ${
        isFadingOut ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ backgroundColor: "#ffffff" }}
    >
      <div className="relative flex flex-col items-center justify-center px-6">
        <svg
          viewBox="0 0 250 82"
          className="h-auto w-64 overflow-visible sm:w-80 md:w-[440px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter
              id="revix-soft-shadow"
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
            >
              <feDropShadow
                dx="0"
                dy="4"
                stdDeviation="6"
                floodColor="#0A4A2F"
                floodOpacity="0.08"
              />
            </filter>
          </defs>

          <g id="revix-vector-letters" filter="url(#revix-soft-shadow)">
            {/* R - vertical stem */}
            <path
              className="revix-line revix-r-stem"
              d="M 2 18 H 17 V 50 H 2 Z"
            />
            {/* R - bowl and leg */}
            <path
              className="revix-line revix-r-head"
              d="M 3 5 C 7 5, 25 5, 43 5 C 51 5, 56 10, 56 19 C 56 26, 51 31.5, 41 34 L 57 50 H 40 L 26 34.5 H 19 V 27.5 H 37 C 41 27.5, 43 24, 43 19 C 43 14, 40 13.5, 36 13.5 H 14 C 9 13.5, 5 9, 3 5 Z"
            />
            {/* E */}
            <path
              className="revix-line revix-e"
              d="M 61 4 H 102 V 13.5 H 75 V 22 H 99 V 30.5 H 75 V 41.5 H 105 V 51 H 61 Z"
            />
            {/* V */}
            <path
              className="revix-line revix-v"
              d="M 104 4 L 127 51 H 143 L 167 4 H 152 L 135 37 L 119 4 Z"
            />
            {/* I */}
            <path
              className="revix-line revix-i"
              d="M 170 4 H 183 V 51 H 170 Z"
            />
            {/* X */}
            <path
              className="revix-line revix-x"
              d="M 188 4 L 205 27.5 L 187 51 H 205 L 217 35.5 L 229 51 H 247 L 229 27.5 L 246 4 H 228 L 217 19.5 L 205 4 Z"
            />

            {/* SYSTEM subtitle drawn & filled below REVIX */}
            <text
              x="125"
              y="74"
              textAnchor="middle"
              className="revix-line revix-system-text"
              style={{
                fontFamily:
                  "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif",
                fontSize: "15px",
                fontWeight: 800,
                letterSpacing: "7.5px",
              }}
            >
              SYSTEM
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
